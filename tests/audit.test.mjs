import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
test('tampered upstream rule fails audit and blocks installation without writing target', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'harness audit '));
  try {
    for (const name of ['plugin', 'third-party', 'global', 'scripts', 'package.json', 'VERSION']) fs.cpSync(path.join(root, name), path.join(dir, name), { recursive: true });
    const target = path.join(dir, 'target');
    const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'third-party/manifest.json')));
    const rule = Object.keys(manifest.skills[0].files).find(p => p.includes('/rules/'));
    fs.appendFileSync(path.join(dir, rule), '\nUnreviewed instruction');
    const audit = spawnSync(process.execPath, [path.join(dir, 'scripts/audit.mjs')], { encoding: 'utf8' });
    assert.notEqual(audit.status, 0); assert.match(audit.stderr, /hash mismatch/);
    const setup = spawnSync(process.execPath, [path.join(dir, 'scripts/manage.mjs'), 'install', '--apply', '--target', target], { encoding: 'utf8' });
    assert.notEqual(setup.status, 0); assert.match(setup.stderr, /audit failed/);
    assert.equal(fs.existsSync(target), false);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('audit rejects adding execution tools to the independent reviewer',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'reviewer-audit-'));
 try {
 for(const name of ['plugin','third-party','global','scripts','package.json','VERSION']) fs.cpSync(path.join(root,name),path.join(dir,name),{recursive:true});
 const p=path.join(dir,'plugin/agents/arch-reviewer.md');fs.writeFileSync(p,fs.readFileSync(p,'utf8').replace('tools: Read, Glob, Grep','tools: Read, Glob, Grep, Bash'));
 const result=spawnSync(process.execPath,[path.join(dir,'scripts/audit.mjs')],{encoding:'utf8'});assert.notEqual(result.status,0);assert.match(result.stderr,/Read-only role/);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
