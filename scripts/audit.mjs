#!/usr/bin/env node
// Offline release audit. No evaluation or execution of upstream content.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const check = (condition, message) => { if (!condition) throw Error(message); };
const manifest = JSON.parse(read('third-party/manifest.json'));
let checked = 0, descriptions = '';
for (const skill of manifest.skills) {
  check(/^[a-f0-9]{40}$/.test(skill.commit), `Unpinned upstream: ${skill.name}`);
  check(['MIT', 'Apache-2.0'].includes(skill.license), `Unreviewed license: ${skill.name}`);
  for (const [p, expected] of Object.entries(skill.files)) {
    check(!p.includes('..') && !path.isAbsolute(p) && !p.includes('\\'), 'Unsafe provenance path');
    const actual = createHash('sha256').update(fs.readFileSync(path.join(root, p))).digest('hex');
    check(actual === expected, `Provenance hash mismatch: ${p}`); checked++;
  }
}
for (const name of fs.readdirSync(path.join(root, 'plugin/skills'))) {
  const text = read(`plugin/skills/${name}/SKILL.md`);
  check(text.startsWith(`---\nname: ${name}\n`), `Invalid skill name: ${name}`);
  const description = text.match(/^description: (.+)$/m)?.[1];
  check(!!description, `Missing description: ${name}`);
  descriptions += name + description;
  check(text.length <= 2200, `Skill entrypoint exceeds 2200-character budget: ${name}`);
  check(!/^\s*(allowed-tools|hooks|context|agent|model):/m.test(text), `Unreviewed auto-execution/frontmatter: ${name}`);
  check(!/^\s*!`/m.test(text), `Dynamic command injection in skill: ${name}`);
}
check(read('global/CLAUDE.md').length <= 3600, 'Global preferences exceed 3600-character budget');
check(descriptions.length <= 2500, 'Discovery descriptions exceed 2500-character budget');
const concepts = JSON.parse(read('third-party/concepts.json'));
check(concepts.schemaVersion === 1 && concepts.sources.length === 5, 'Invalid concept provenance');
for (const source of concepts.sources) {
  check(/^[a-f0-9]{40}$/.test(source.commit) && source.redistributed === false, 'Invalid concept source pin');
  check(source.inspectedFiles.every(f => /^[a-f0-9]{64}$/.test(f.sha256)), 'Invalid research evidence hash');
}
let agentDescriptions = '';
for (const name of fs.readdirSync(path.join(root, 'plugin/agents'))) {
  const body = read(`plugin/agents/${name}`);
  check(body.length <= 1800 && !/permissionMode:|mcpServers:|hooks:|memory:/.test(body), 'Unsafe or oversized agent: ' + name);
  const tools = body.match(/^tools: (.+)$/m)?.[1];
  check(!!tools && tools.split(', ').every(t => ['Read','Glob','Grep','Edit','Write','Bash'].includes(t)), 'Unexpected agent tool');
  if (name === 'arch-reviewer.md' || name === 'arch-architect.md') check(tools === 'Read, Glob, Grep', 'Read-only role must not execute or write');
  agentDescriptions += body.match(/^description: (.+)$/m)?.[1] || '';
}
check(agentDescriptions.length <= 600, 'Agent discovery budget exceeded');
const hooks = JSON.parse(read('plugin/hooks/hooks.json')).hooks;
check(Object.keys(hooks).every(e => ['PreToolUse','PostToolUse','SessionStart'].includes(e)), 'Unreviewed hook event');
for (const groups of Object.values(hooks)) for (const group of groups) for (const hook of group.hooks) {
  check(hook.type === 'command' && hook.command === 'node' && hook.timeout === 5, 'Unreviewed hook execution');
  check(hook.args.length === 1 && ['${CLAUDE_PLUGIN_ROOT}/hooks/guardrails.mjs','${CLAUDE_PLUGIN_ROOT}/hooks/validation.mjs'].includes(hook.args[0]), 'Unexpected hook program');
}
const version = read('VERSION').trim();
check(JSON.parse(read('package.json')).version === version && JSON.parse(read('plugin/.claude-plugin/plugin.json')).version === version, 'Version mismatch');
console.log(`Verified ${checked} provenance hashes, licenses, skill entrypoint budgets and version consistency. Static review only; not a security certification or token bill.`);
