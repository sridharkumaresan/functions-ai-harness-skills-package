import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { evaluate } from '../plugin/hooks/guardrails.mjs';
const decision = (tool_name, tool_input, cwd = '/work') => evaluate({ tool_name, tool_input, cwd })?.hookSpecificOutput.permissionDecision;
test('direct secrets are denied on Windows and Unix', () => {
  for (const file of ['C:\\work\\.env.local', '/work/.env', '/home/me/.ssh/id_ed25519', 'C:\\Users\\me\\.aws\\credentials', '/work/key.pem', '/work/.npmrc']) {
    assert.equal(decision('Read', { file_path: file }), 'deny', file);
    assert.equal(decision('Write', { file_path: file }), 'deny', file);
  }
});
test('sanitized samples and ordinary files retain normal permissions', () => {
  for (const file of ['/work/.env.example', '/work/src/App.tsx', 'C:\\work\\app.scss']) assert.equal(decision('Read', { file_path: file }), undefined);
});
test('direct control edits blocked, reads permitted', () => {
  for (const file of ['C:\\Users\\me\\.claude\\settings.json', '/work/.git/config', '/work/.architect-harness/state.json']) {
    assert.equal(decision('Edit', { file_path: file }), 'deny');
    assert.equal(decision('Read', { file_path: file }), undefined);
  }
});
test('recognized shell side effects ask and never auto-allow', () => {
  for (const command of ['git push origin main', 'git -C app push', 'git reset --hard HEAD', 'rm -rf build', 'npm install react', 'npx playwright test', 'curl https://example.com', 'glab mr merge 1', 'terraform apply', 'Remove-Item -Recurse build']) assert.equal(decision('Bash', { command }), 'ask', command);
  for (const command of ['git status --short', 'npm test', 'node --version']) assert.equal(decision('Bash', { command }), undefined);
});
test('network tools ask; malformed file inputs deny', () => {
  assert.equal(decision('WebFetch', { url: 'https://example.com' }), 'ask');
  assert.equal(decision('Edit', {}), 'deny');
  assert.equal(evaluate(null).hookSpecificOutput.permissionDecision, 'deny');
});
test('hook protocol is silent on safe inputs; malformed JSON returns deny without echoing input', () => {
  const script = new URL('../plugin/hooks/guardrails.mjs', import.meta.url);
  const good = spawnSync(process.execPath, [fileURLToPath(script)], { input: JSON.stringify({ tool_name: 'Bash', tool_input: { command: 'npm test' } }), encoding: 'utf8' });
  assert.equal(good.status, 0); assert.equal(good.stdout, ''); assert.equal(good.stderr, '');
  const bad = spawnSync(process.execPath, [fileURLToPath(script)], { input: 'SECRET invalid json', encoding: 'utf8' });
  assert.equal(JSON.parse(bad.stdout).hookSpecificOutput.permissionDecision, 'deny');
  assert.equal((bad.stdout + bad.stderr).includes('SECRET'), false);
});

test('hook executes through a directory alias instead of silently skipping its entrypoint', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'harness alias '));
  try {
    const actual = fileURLToPath(new URL('../plugin/hooks/', import.meta.url));
    fs.symlinkSync(actual, path.join(dir, 'alias'), 'junction');
    const result = spawnSync(process.execPath, [path.join(dir, 'alias/guardrails.mjs')], { input: JSON.stringify({ tool_name: 'Read', tool_input: { file_path: '/work/.env' } }), encoding: 'utf8' });
    assert.equal(result.status, 0);
    assert.equal(JSON.parse(result.stdout).hookSpecificOutput.permissionDecision, 'deny');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
