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
