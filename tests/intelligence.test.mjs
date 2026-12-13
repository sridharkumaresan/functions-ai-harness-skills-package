import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { run } from '../plugin/skills/arch-codebase-intelligence/scripts/intelligence.mjs';
function fixture(t, ignored = true) {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'harness-intelligence-')));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  execFileSync('git', ['init', '--quiet', root]);
  if (ignored) fs.writeFileSync(path.join(root, '.gitignore'), '.architect-harness-intelligence/\n');
  const write = (name, source) => { fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true }); fs.writeFileSync(path.join(root, name), source); };
  const track = (...names) => execFileSync('git', ['-C', root, 'add', '--', ...names]);
  return { root, write, track, invoke: args => run(args, root) };
}
test('indexes symbols and dependency links; incremental update, deletion, and stale refusal', t => {
  const f = fixture(t);
  f.write('a.ts', 'export const apple = 1;');
  f.write('b.ts', "import { apple } from './a.js'; export function bake() { return apple; }");
  f.write('c.ts', "export { bake } from './b';");
  f.track('a.ts', 'b.ts', 'c.ts');
  assert.equal(f.invoke(['index']).parsed, 3);
  assert.equal(f.invoke(['index']).reused, 3);
  assert.deepEqual(f.invoke(['query', '--affected', 'a.ts']).results, [{ file: 'b.ts' }, { file: 'c.ts' }]);
  assert.deepEqual(f.invoke(['query', 'bake']).results[0].dependencies, ['a.ts']);
  f.write('a.ts', 'export const apricot = 2;');
  assert.equal(f.invoke(['status']).stale, true);
  assert.throws(() => f.invoke(['query', 'apple']), /stale/);
  assert.equal(f.invoke(['index']).parsed, 1);
  assert.equal(f.invoke(['query', 'apple']).total, 0);
  fs.unlinkSync(path.join(f.root, 'a.ts'));
  assert.equal(f.invoke(['index']).pruned, 1);
  assert.deepEqual(f.invoke(['query', 'bake']).results[0].dependencies, []);
  const stored = fs.readFileSync(path.join(f.root, '.architect-harness-intelligence/index.json'), 'utf8');
  assert.ok(!stored.includes('return apple'));
  assert.ok(!stored.includes('apricot'));
});
test('requires ignored untracked state, does not modify Git configuration', t => {
  const f = fixture(t, false);
  assert.throws(() => f.invoke(['index']), /Ignore/);
  assert.equal(fs.existsSync(path.join(f.root, '.architect-harness-intelligence')), false);
  f.write('.gitignore', '.architect-harness-intelligence/\n');
  f.invoke(['index']);
  execFileSync('git', ['-C', f.root, 'add', '-f', '.architect-harness-intelligence/index.json']);
  assert.throws(() => f.invoke(['status']), /must not be tracked/);
});
test('ignores sensitive, generated, untracked and symlink sources', t => {
  const f = fixture(t);
  f.write('good.ts', 'export const good = 1;');
  f.write('secret.ts', 'const bad = 1;');
  f.write('node_modules/lib/a.ts', 'const dependency = 1;');
  f.write('dist/a.ts', 'const output = 1;');
  f.write('untracked.ts', 'const untracked = 1;');
  f.track('good.ts', 'secret.ts', 'node_modules/lib/a.ts', 'dist/a.ts');
  fs.symlinkSync(path.join(f.root, 'good.ts'), path.join(f.root, 'link.ts'));
  f.track('link.ts');
  assert.equal(f.invoke(['index']).files, 1);
  assert.equal(f.invoke(['query', 'bad']).total, 0);
  assert.throws(() => f.invoke(['query', '--affected', '../good.ts']), /relative/);
  assert.throws(() => f.invoke(['query', '--affected', '/good.ts']), /relative/);
});
test('rejects symlink state directory and skips symlink ancestor', t => {
  const f = fixture(t);
  f.write('nested/a.ts', 'const nested = 1;');
  f.track('nested/a.ts');
  fs.renameSync(path.join(f.root, 'nested'), path.join(f.root, 'actual'));
  fs.symlinkSync(path.join(f.root, 'actual'), path.join(f.root, 'nested'), 'dir');
  assert.equal(f.invoke(['index']).files, 0);
  fs.renameSync(path.join(f.root, '.architect-harness-intelligence'), path.join(f.root, 'saved'));
  fs.symlinkSync(path.join(f.root, 'saved'), path.join(f.root, '.architect-harness-intelligence'), 'dir');
  assert.throws(() => f.invoke(['status']), /symlink/);
});
test('bounds large files and query output, and fails optional missing compiler without download', t => {
  const f = fixture(t);
  f.write('huge.ts', 'x'.repeat(512 * 1024 + 1));
  f.write('a.ts', 'export const abc = 1;');
  f.write('b.ts', 'export const abd = 2;');
  f.track('huge.ts', 'a.ts', 'b.ts');
  assert.equal(f.invoke(['index']).skipped, 1);
  const result = f.invoke(['query', 'ab', '--limit', '1']);
  assert.equal(result.total, 2);
  assert.equal(result.results.length, 1);
  assert.equal(result.truncated, true);
  assert.throws(() => f.invoke(['query', 'ab', '--limit', '101']), /between/);
  assert.throws(() => f.invoke(['index', '--typescript']), /existing, trusted TypeScript/);
  assert.equal(fs.existsSync(path.join(f.root, 'node_modules')), false);
});
test('CLI returns JSON and stale errors without source snippets', t => {
  const f = fixture(t);
  f.write('a.rs', 'pub fn safe() {}'); f.track('a.rs');
  const script = path.resolve('plugin/skills/arch-codebase-intelligence/scripts/intelligence.mjs');
  const result = JSON.parse(execFileSync(process.execPath, [script, 'index', '--root', f.root], { encoding: 'utf8' }));
  assert.equal(result.files, 1);
  assert.equal(f.invoke(['query', 'safe']).results[0].file, 'a.rs');
});
test('refuses oversized repositories before writing state', t => {
  const f = fixture(t);
  for (let i = 0; i < 5001; i++) f.write('source/' + i + '.ts', 'const x = 1;');
  f.track('source');
  assert.throws(() => f.invoke(['index']), /bounded index budget/);
  assert.equal(fs.existsSync(path.join(f.root, '.architect-harness-intelligence')), false);
});
test('does not retain unexpected fields from existing state', t => {
  const f = fixture(t);
  f.write('a.ts', 'export const a = 1;'); f.track('a.ts'); f.invoke(['index']);
  const target = path.join(f.root, '.architect-harness-intelligence/index.json');
  const state = JSON.parse(fs.readFileSync(target, 'utf8'));
  state.files['a.ts'].source = 'unexpected private snippet';
  fs.writeFileSync(target, JSON.stringify(state));
  assert.equal(f.invoke(['index']).reused, 1);
  assert.ok(!fs.readFileSync(target, 'utf8').includes('unexpected private snippet'));
  fs.writeFileSync(target, '{private-invalid-content');
  assert.throws(() => f.invoke(['status']), /^Error: Invalid index JSON; remove the index and rebuild\.$/);
});
test('bounds parser metadata and marks older parser revisions stale', t => {
  const f = fixture(t);
  f.write('a.ts', 'export const a = 1;'); f.track('a.ts'); f.invoke(['index']);
  const target = path.join(f.root, '.architect-harness-intelligence/index.json');
  const original = JSON.parse(fs.readFileSync(target, 'utf8'));
  for (const parser of [{ name: 'lightweight' }, 'x'.repeat(9000), 'unknown:2', 'typescript:not-a-version:2']) {
    fs.writeFileSync(target, JSON.stringify({ ...original, parser }));
    assert.throws(() => f.invoke(['status']), /^Error: Invalid index parser metadata\.$/);
  }
  fs.writeFileSync(target, JSON.stringify({ ...original, parser: 'lightweight:1' }));
  assert.equal(f.invoke(['status']).stale, true);
  assert.throws(() => f.invoke(['query', 'a']), /stale/);
  assert.equal(f.invoke(['index']).parsed, 1);
  assert.equal(f.invoke(['status']).stale, false);
});
test('long identifiers and capped metadata are omitted consistently and reported', t => {
  const f = fixture(t);
  const declarations = Array.from({ length: 201 }, (_, i) => 'const item' + i + ' = 1;').join('\n');
  f.write('a.ts', declarations + '\nexport const ' + 'x'.repeat(2000) + ' = 2;\nconst ' + 'y'.repeat(257) + ' = 3;');
  f.write('b.ts', 'const local = 1; export { local as publicName };');
  f.track('a.ts', 'b.ts');
  const result = f.invoke(['index']);
  assert.equal(result.omittedMetadata, 4);
  assert.equal(f.invoke(['status']).stale, false);
  assert.equal(f.invoke(['index']).omittedMetadata, 4);
  assert.equal(f.invoke(['query', 'publicName']).results[0].file, 'b.ts');
  const stored = JSON.parse(fs.readFileSync(path.join(f.root, '.architect-harness-intelligence/index.json'), 'utf8'));
  assert.equal(stored.files['a.ts'].symbols.length, 200);
  assert.ok(stored.files['a.ts'].symbols.every(s => s.length <= 256));
});
test('aggregate query JSON stays within 16 KiB and exposes metadata truncation', t => {
  const f = fixture(t);
  const declarations = Array.from({ length: 20 }, (_, i) => 'export const prefix' + 'x'.repeat(220) + i + ' = 1;').join('\n');
  for (let i = 0; i < 10; i++) f.write('file' + i + '.ts', declarations);
  f.track('.'); f.invoke(['index']);
  const result = f.invoke(['query', 'prefix', '--limit', '100']);
  assert.equal(result.total, 10);
  assert.equal(result.truncated, true);
  assert.equal(result.metadataTruncated, true);
  assert.ok(result.results.length > 0);
  assert.ok(Buffer.byteLength(JSON.stringify(result)) <= 16384);
  assert.ok(result.results.every(r => r.symbols.length <= 10 && r.exports.length <= 10));
});
