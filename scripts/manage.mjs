#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createHash, randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const hash = data => createHash('sha256').update(data).digest('hex');
const read = p => fs.readFileSync(p);
const exists = p => { try { fs.lstatSync(p); return true; } catch (e) { if (e.code === 'ENOENT') return false; throw e; } };
function safe(target, rel) {
  if (!rel || path.isAbsolute(rel) || rel.includes('\\') || rel.split('/').some(p => p === '..' || p === '.' || p.includes(':'))) throw Error('Unsafe path: ' + rel);
  const dest = path.join(target, rel);
  for (let p = dest; ; p = path.dirname(p)) {
    if (exists(p) && fs.lstatSync(p).isSymbolicLink()) throw Error('Refusing linked destination: ' + p);
    if (p === target) break;
  }
  return dest;
}
function atomic(p, data) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  const temp = path.join(path.dirname(p), '.architect-' + randomUUID());
  try { fs.writeFileSync(temp, data, { flag: 'wx', mode: 0o600 }); fs.renameSync(temp, p); }
  finally { if (exists(temp)) fs.unlinkSync(temp); }
}
function payload() {
  const result = new Map();
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, entry.name);
      if (entry.isSymbolicLink()) throw Error('Linked package source: ' + p);
      if (entry.isDirectory()) walk(p);
      else result.set(path.relative(path.join(root, 'plugin'), p).split(path.sep).join('/'), read(p));
    }
  }
  walk(path.join(root, 'plugin/skills'));
  result.set('CLAUDE.md', read(path.join(root, 'global/CLAUDE.md')));
  return result;
}
function checkState(target, state) {
  if (!state.files || !Object.keys(state.files).length) throw Error('Invalid installation record');
  for (const [rel, item] of Object.entries(state.files)) {
    if (rel !== 'CLAUDE.md' && !rel.startsWith('skills/arch-')) throw Error('Unexpected owned path: ' + rel);
    const p = safe(target, rel);
    if (!exists(p) || hash(read(p)) !== item.installed_sha256) throw Error('Refusing to discard local edits or missing file: ' + rel);
  }
}
export function manage(action, target, apply = false) {
  target = path.resolve(target);
  const statePath = safe(target, '.architect-harness/state.json');
  if (action === 'install') {
    const version = read(path.join(root, 'VERSION')).toString().trim();
    if (exists(statePath)) {
      const state = JSON.parse(read(statePath)); checkState(target, state);
      if (state.version !== version) throw Error('Remove the previous release before installing this version.');
      console.log('Already installed; managed files verified.'); return;
    }
    const plan = payload();
    for (const rel of plan.keys()) {
      const p = safe(target, rel);
      safe(target, '.architect-harness/backup/' + rel);
      if (rel !== 'CLAUDE.md' && exists(p)) throw Error('Existing skill collision: ' + rel);
    }
    const base = safe(target, 'CLAUDE.md');
    if (exists(base)) {
      const old = read(base);
      if (old.includes('<!-- architect-harness:start -->') || old.includes('<!-- architect-harness:end -->')) throw Error('Untracked harness block exists. Reconcile before installing.');
      plan.set('CLAUDE.md', Buffer.concat([old, Buffer.from('\n\n'), plan.get('CLAUDE.md')]));
    }
    console.log(`${apply ? 'Installing' : 'Dry run: would install'} ${plan.size} files in ${target}`);
    if (!apply) return;
    const originals = new Map(), state = { version, files: {} };
    try {
      for (const [rel, data] of plan) {
        const p = safe(target, rel), old = exists(p) ? read(p) : null;
        originals.set(rel, old);
        if (old !== null) atomic(safe(target, '.architect-harness/backup/' + rel), old);
        state.files[rel] = { existed: old !== null, installed_sha256: hash(data) };
        atomic(p, data);
      }
      atomic(statePath, JSON.stringify(state, null, 2));
    } catch (e) {
      for (const [rel, old] of originals) {
        const p = safe(target, rel);
        if (old !== null) atomic(p, old); else if (exists(p)) fs.unlinkSync(p);
      }
      throw e;
    }
    console.log('Installed. Restart Claude Code.');
  } else if (action === 'uninstall') {
    const state = JSON.parse(read(statePath)); checkState(target, state);
    const restore = new Map();
    for (const [rel, item] of Object.entries(state.files)) restore.set(rel, item.existed ? read(safe(target, '.architect-harness/backup/' + rel)) : null);
    console.log(`${apply ? 'Removing' : 'Dry run: would remove'} managed installation in ${target}`);
    if (!apply) return;
    for (const [rel, data] of restore) {
      const p = safe(target, rel);
      if (data === null) fs.unlinkSync(p); else atomic(p, data);
    }
    fs.unlinkSync(statePath);
    console.log('Removed. Original files restored; backups retained.');
  } else throw Error('Unknown action: ' + action);
}
function main() {
  const args = process.argv.slice(2), action = args.shift();
  let target = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), apply = false;
  while (args.length) {
    const arg = args.shift();
    if (arg === '--apply') apply = true;
    else if (arg === '--target' && args.length && !args[0].startsWith('--')) target = args.shift();
    else throw Error('Unknown or incomplete option: ' + arg);
  }
  if (action === 'verify') {
    const sums = JSON.parse(read(path.join(root, 'SHA256SUMS.json')));
    for (const [rel, expected] of Object.entries(sums)) if (hash(read(safe(root, rel))) !== expected) throw Error('Checksum mismatch: ' + rel);
    console.log('Packaged checksums verified; this does not authenticate the publisher.');
  } else if (action === 'install' || action === 'uninstall') manage(action, target, apply);
  else throw Error('Usage: architect-harness install|uninstall [--apply] [--target PATH], or verify (ZIP release only)');
}
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  try { main(); } catch (e) { console.error(e.message); process.exitCode = 1; }
}
