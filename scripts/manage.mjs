#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { isDeepStrictEqual } from 'node:util';
import { execFileSync } from 'node:child_process';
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
function payload(profile = 'standard') {
  const result = new Map();
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, entry.name);
      if (entry.isSymbolicLink()) throw Error('Linked package source: ' + p);
      if (entry.isDirectory()) {
        if (dir === path.join(root, 'plugin/skills') && profile === 'lean' && !['arch-engineering', 'arch-gitlab', 'arch-jira', 'arch-writing', 'arch-handoff', 'arch-onboarding', 'arch-code-review', 'arch-quality-gate', 'arch-gitlab-pipeline'].includes(entry.name)) continue;
        walk(p);
      }
      else result.set(path.relative(path.join(root, 'plugin'), p).split(path.sep).join('/'), read(p));
    }
  }
  walk(path.join(root, 'plugin/skills'));
  result.set('CLAUDE.md', read(path.join(root, 'global/CLAUDE.md')));
  result.set('hooks/architect-harness/guardrails.mjs', read(path.join(root, 'plugin/hooks/guardrails.mjs')));
  return result;
}
function checkState(target, state) {
  if (!state.files || !Object.keys(state.files).length) throw Error('Invalid installation record');
  for (const [rel, item] of Object.entries(state.files)) {
    if (rel !== 'CLAUDE.md' && !rel.startsWith('skills/arch-') && rel !== 'hooks/architect-harness/guardrails.mjs') throw Error('Unexpected owned path: ' + rel);
    const p = safe(target, rel);
    if (!exists(p) || hash(read(p)) !== item.installed_sha256) throw Error('Refusing to discard local edits or missing file: ' + rel);
  }
}
export function manage(action, target, apply = false, options = {}) {
  const profile = options.profile || 'standard';
  if (!['standard', 'lean'].includes(profile)) throw Error('Profile must be standard or lean');
  target = path.resolve(target);
  const statePath = safe(target, '.architect-harness/state.json');
  if (action === 'install') {
    try { execFileSync(process.execPath, [path.join(root, 'scripts/audit.mjs')], { stdio: 'pipe' }); }
    catch { throw Error('Package provenance/budget audit failed. Run npm run audit for details before installing.'); }
    const version = read(path.join(root, 'VERSION')).toString().trim();
    if (exists(statePath)) {
      const state = JSON.parse(read(statePath)); checkState(target, state);
      if (state.version !== version) throw Error('Remove the previous release before installing this version.');
      if (state.profile !== profile || !!state.settings !== !!options.guardrails) throw Error('Profile or guardrails changed; remove the installed release before changing configuration.');
      if (state.settings) removeOwnedHook(target, state.settings);
      console.log('Already installed; managed files verified.'); return;
    }
    const plan = payload(profile);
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
    const settings = options.guardrails ? prepareSettings(target) : null;
    console.log(`${apply ? 'Installing' : 'Dry run: would install'} ${plan.size} files in ${target}; profile=${profile}; guardrails=${!!settings}`);
    if (!apply) return;
    const originals = new Map(), state = { version, profile, files: {} };
    try {
      for (const [rel, data] of plan) {
        const p = safe(target, rel), old = exists(p) ? read(p) : null;
        originals.set(rel, old);
        if (old !== null) atomic(safe(target, '.architect-harness/backup/' + rel), old);
        state.files[rel] = { existed: old !== null, installed_sha256: hash(data) };
        atomic(p, data);
      }
      if (settings) {
        const settingsPath = safe(target, 'settings.json');
        originals.set('settings.json', settings.original);
        if (settings.original !== null) atomic(safe(target, '.architect-harness/backup/settings.json'), settings.original);
        atomic(settingsPath, JSON.stringify(settings.value, null, 2) + '\n');
        state.settings = { entry: settings.entry, original: settings.original === null ? null : settings.original.toString('base64') };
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
    const settingsRestore = state.settings ? removeOwnedHook(target, state.settings) : undefined;
    const restore = new Map();
    for (const [rel, item] of Object.entries(state.files)) restore.set(rel, item.existed ? read(safe(target, '.architect-harness/backup/' + rel)) : null);
    console.log(`${apply ? 'Removing' : 'Dry run: would remove'} managed installation in ${target}`);
    if (!apply) return;
    for (const [rel, data] of restore) {
      const p = safe(target, rel);
      if (data === null) fs.unlinkSync(p); else atomic(p, data);
    }
    if (settingsRestore !== undefined) {
      const p = safe(target, 'settings.json');
      if (settingsRestore === null) fs.unlinkSync(p); else atomic(p, settingsRestore);
    }
    fs.unlinkSync(statePath);
    console.log('Removed. Original files restored; backups retained.');
  } else throw Error('Unknown action: ' + action);
}

const same = isDeepStrictEqual;
function parseSettings(data) {
  const value = data === null ? {} : JSON.parse(data.toString());
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('settings.json must be an object');
  if (value.hooks !== undefined && (!value.hooks || typeof value.hooks !== 'object' || Array.isArray(value.hooks))) throw Error('Invalid hooks settings');
  if (value.hooks?.PreToolUse !== undefined && !Array.isArray(value.hooks.PreToolUse)) throw Error('Invalid PreToolUse settings');
  return value;
}
function prepareSettings(target) {
  const p = safe(target, 'settings.json');
  const original = exists(p) ? read(p) : null, value = parseSettings(original);
  if (value.disableAllHooks === true) throw Error('Hooks are disabled in user settings; use unguarded setup or consult your administrator.');
  const entry = { matcher: '^(Read|Write|Edit|MultiEdit|NotebookEdit|Bash|PowerShell|WebFetch|WebSearch)$', hooks: [{ type: 'command', command: process.execPath, args: [safe(target, 'hooks/architect-harness/guardrails.mjs')], timeout: 5 }] };
  if (JSON.stringify(value.hooks || {}).includes('hooks/architect-harness') || JSON.stringify(value.hooks || {}).includes('hooks\\architect-harness')) throw Error('Untracked harness hook exists; reconcile it before setup.');
  value.hooks ||= {}; value.hooks.PreToolUse ||= []; value.hooks.PreToolUse.push(entry);
  return { original, value, entry };
}
function removeOwnedHook(target, record) {
  const p = safe(target, 'settings.json'), current = parseSettings(read(p));
  const groups = current.hooks?.PreToolUse || [];
  const index = groups.findIndex(group => same(group, record.entry));
  if (index < 0) throw Error('Managed hook registration is missing or modified; reconcile before removal.');
  groups.splice(index, 1);
  const originalBytes = record.original === null ? null : Buffer.from(record.original, 'base64');
  const original = parseSettings(originalBytes);
  if (!groups.length && original.hooks?.PreToolUse === undefined) delete current.hooks.PreToolUse;
  if (!Object.keys(current.hooks || {}).length && original.hooks === undefined) delete current.hooks;
  if (same(current, original)) return originalBytes;
  return Buffer.from(JSON.stringify(current, null, 2) + '\n');
}
function contextReport() {
  const estimate = value => Math.ceil(value.length / 4);
  const global = read(path.join(root, 'global/CLAUDE.md')).toString();
  console.log(`Global preferences: ${global.length} characters; ~${estimate(global)} tokens.`);
  let descriptions = '';
  for (const name of fs.readdirSync(path.join(root, 'plugin/skills')).sort()) {
    const text = read(path.join(root, 'plugin/skills', name, 'SKILL.md')).toString();
    const description = text.match(/^description: (.*)$/m)?.[1] || '';
    descriptions += name + description;
    console.log(`${name}: entrypoint ~${estimate(text)} tokens; description ~${estimate(description)} tokens.`);
  }
  console.log(`Standard skill names/descriptions ~${estimate(descriptions)} tokens. Character/4 estimates only: not model-tokenizer counts, live usage or billing. References load separately; installed files do not all enter context.`);
}

function main() {
  const args = process.argv.slice(2), action = args.shift();
  let target = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), apply = false;
  const options = {};
  while (args.length) {
    const arg = args.shift();
    if (arg === '--apply') apply = true;
    else if (arg === '--guardrails') options.guardrails = true;
    else if (arg === '--profile' && args.length) options.profile = args.shift();
    else if (arg === '--target' && args.length && !args[0].startsWith('--')) target = args.shift();
    else throw Error('Unknown or incomplete option: ' + arg);
  }
  if (action === 'doctor') {
    const state = JSON.parse(read(safe(path.resolve(target), '.architect-harness/state.json')));
    checkState(path.resolve(target), state);
    if (state.settings) removeOwnedHook(path.resolve(target), state.settings);
    console.log(`Installed ${state.version}; profile=${state.profile || 'legacy'}; guardrails registered=${!!state.settings}. Hashes verified. Validate actual hook loading in Claude; managed settings may override local settings.`);
  } else if (action === 'context') {
    contextReport();
  } else if (action === 'verify') {
    const sums = JSON.parse(read(path.join(root, 'SHA256SUMS.json')));
    for (const [rel, expected] of Object.entries(sums)) if (hash(read(safe(root, rel))) !== expected) throw Error('Checksum mismatch: ' + rel);
    console.log('Packaged checksums verified; this does not authenticate the publisher.');
  } else if (action === 'install' || action === 'uninstall') manage(action, target, apply, options);
  else throw Error('Usage: architect-harness install|uninstall [--apply] [--target PATH] [--profile standard|lean] [--guardrails], doctor [--target PATH], context, or verify (ZIP release only)');
}
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  try { main(); } catch (e) { console.error(e.message); process.exitCode = 1; }
}
