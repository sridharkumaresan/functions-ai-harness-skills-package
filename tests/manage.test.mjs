import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { manage } from '../scripts/manage.mjs';
function fixture(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-'));
  try { fn(dir); } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
test('preview writes nothing', () => fixture(dir => {
  const target = path.join(dir, 'new'); manage('install', target);
  assert.equal(fs.existsSync(target), false);
}));
test('install, repeat and remove preserve existing bytes and settings', () => fixture(dir => {
  const p = path.join(dir, 'CLAUDE.md'), original = Buffer.from('Personal rules\r\n');
  fs.writeFileSync(p, original); fs.writeFileSync(path.join(dir, 'settings.json'), '{}');
  manage('install', dir, true); const installed = fs.readFileSync(p);
  manage('install', dir, true); assert.deepEqual(fs.readFileSync(p), installed);
  manage('uninstall', dir, true); assert.deepEqual(fs.readFileSync(p), original);
  assert.equal(fs.readFileSync(path.join(dir, 'settings.json'), 'utf8'), '{}');
}));
test('local edits block removal', () => fixture(dir => {
  manage('install', dir, true); fs.appendFileSync(path.join(dir, 'CLAUDE.md'), 'new rule');
  assert.throws(() => manage('uninstall', dir, true), /local edits/);
}));
test('collision fails before writing', () => fixture(dir => {
  const skill = path.join(dir, 'skills/arch-writing'); fs.mkdirSync(skill, { recursive: true });
  fs.writeFileSync(path.join(skill, 'SKILL.md'), 'existing');
  assert.throws(() => manage('install', dir, true), /collision/);
  assert.equal(fs.existsSync(path.join(dir, 'CLAUDE.md')), false);
}));
test('missing backup prevents any removal', () => fixture(dir => {
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), 'personal'); manage('install', dir, true);
  fs.unlinkSync(path.join(dir, '.architect-harness/backup/CLAUDE.md'));
  assert.throws(() => manage('uninstall', dir, true));
  assert.equal(fs.existsSync(path.join(dir, 'skills/arch-writing/SKILL.md')), true);
}));
test('linked skills directory refused', () => fixture(dir => {
  const target = path.join(dir, 'target'), external = path.join(dir, 'external');
  fs.mkdirSync(target); fs.mkdirSync(external);
  fs.symlinkSync(external, path.join(target, 'skills'), 'junction');
  assert.throws(() => manage('install', target, true), /linked/);
  assert.deepEqual(fs.readdirSync(external), []);
}));
test('guarded setup preserves other hooks and later unrelated settings edits', () => fixture(dir => {
  const p = path.join(dir, 'settings.json');
  const prior = { permissions: { deny: ['Bash(example)'] }, hooks: { PreToolUse: [{ matcher: 'Read', hooks: [{ type: 'command', command: 'existing-hook' }] }] } };
  fs.writeFileSync(p, JSON.stringify(prior));
  manage('install', dir, true, { guardrails: true });
  const current = JSON.parse(fs.readFileSync(p)); assert.equal(current.hooks.PreToolUse.length, 2);
  assert.deepEqual(current.permissions, prior.permissions);
  current.theme = 'dark'; fs.writeFileSync(p, JSON.stringify(current));
  manage('uninstall', dir, true);
  assert.deepEqual(JSON.parse(fs.readFileSync(p)), { ...prior, theme: 'dark' });
}));
test('guarded removal restores exact original settings bytes', () => fixture(dir => {
  const p = path.join(dir, 'settings.json'), original = '{\r\n  "theme": "dark"\r\n}\r\n';
  fs.writeFileSync(p, original); manage('install', dir, true, { guardrails: true });
  manage('uninstall', dir, true); assert.equal(fs.readFileSync(p, 'utf8'), original);
}));
test('guarded fresh setup removes its settings file on removal', () => fixture(dir => {
  manage('install', dir, true, { guardrails: true }); manage('uninstall', dir, true);
  assert.equal(fs.existsSync(path.join(dir, 'settings.json')), false);
}));
test('invalid settings and disabled hooks fail before files are written', () => fixture(dir => {
  for (const text of ['invalid json', '{"disableAllHooks":true}', '{"hooks":[]}']) {
    fs.writeFileSync(path.join(dir, 'settings.json'), text);
    assert.throws(() => manage('install', dir, true, { guardrails: true }));
    assert.equal(fs.existsSync(path.join(dir, 'CLAUDE.md')), false);
  }
}));
test('edited hook registration blocks removal before touching files', () => fixture(dir => {
  manage('install', dir, true, { guardrails: true });
  const p = path.join(dir, 'settings.json'), current = JSON.parse(fs.readFileSync(p));
  current.hooks.PreToolUse[0].hooks[0].timeout = 10; fs.writeFileSync(p, JSON.stringify(current));
  assert.throws(() => manage('uninstall', dir, true), /registration/);
  assert.equal(fs.existsSync(path.join(dir, 'CLAUDE.md')), true);
}));
test('lean profile excludes vendored specialists and refuses silent profile change', () => fixture(dir => {
  manage('install', dir, true, { profile: 'lean' });
  assert.equal(fs.existsSync(path.join(dir, 'skills/arch-react-performance')), false);
  for (const name of ['arch-onboarding', 'arch-code-review', 'arch-quality-gate', 'arch-gitlab-pipeline']) {
    assert.equal(fs.existsSync(path.join(dir, `skills/${name}/SKILL.md`)), true);
  }
  assert.equal(fs.readdirSync(path.join(dir, 'skills')).length, 9);
  assert.throws(() => manage('install', dir, true), /Profile/);
  manage('uninstall', dir, true);
}));
test('repeated guarded setup does not duplicate hooks', () => fixture(dir => {
  manage('install', dir, true, { guardrails: true });
  manage('install', dir, true, { guardrails: true });
  assert.equal(JSON.parse(fs.readFileSync(path.join(dir, 'settings.json'))).hooks.PreToolUse.length, 1);
  manage('uninstall', dir, true);
}));

test('architect installs scoped agents and preserves unrelated validation hooks on removal', () => fixture(dir => {
 const p=path.join(dir,'settings.json');const original={hooks:{PostToolUse:[{matcher:'Read',hooks:[]}],SessionStart:[]}};
 fs.writeFileSync(p,JSON.stringify(original));manage('install',dir,true,{profile:'architect',guardrails:true});
 assert.equal(fs.readdirSync(path.join(dir,'agents')).length,4);
 assert.equal(fs.existsSync(path.join(dir,'skills/arch-workflow/SKILL.md')),true);
 assert.equal(JSON.parse(fs.readFileSync(p)).hooks.PostToolUse.length,2);
 manage('uninstall',dir,true);assert.deepEqual(JSON.parse(fs.readFileSync(p)),original);
 assert.deepEqual(fs.readdirSync(path.join(dir,'agents')),[]);
}));
test('standard omits architect routing and agents',()=>fixture(dir=>{
 manage('install',dir,true);assert.equal(fs.existsSync(path.join(dir,'agents')),false);
 assert.equal(fs.existsSync(path.join(dir,'skills/arch-workflow')),false);
 manage('uninstall',dir,true);
}));

test('legacy single-hook ownership record still removes without losing user settings',()=>fixture(dir=>{
 fs.writeFileSync(path.join(dir,'settings.json'),'{"theme":"dark"}');manage('install',dir,true,{guardrails:true});
 const p=path.join(dir,'.architect-harness/state.json'), state=JSON.parse(fs.readFileSync(p));
 state.settings.entry=state.settings.entries[0].entry;delete state.settings.entries;state.version='2.1.0';fs.writeFileSync(p,JSON.stringify(state));
 manage('uninstall',dir,true);assert.equal(fs.readFileSync(path.join(dir,'settings.json'),'utf8'),'{"theme":"dark"}');
}));
test('modified architect validation hook blocks removal before deleting managed files',()=>fixture(dir=>{
 manage('install',dir,true,{profile:'architect',guardrails:true});
 const p=path.join(dir,'settings.json'), state=JSON.parse(fs.readFileSync(p));state.hooks.PostToolUse[0].hooks[0].timeout=10;fs.writeFileSync(p,JSON.stringify(state));
 assert.throws(()=>manage('uninstall',dir,true),/registration/);
 assert.equal(fs.existsSync(path.join(dir,'agents/arch-reviewer.md')),true);
}));
