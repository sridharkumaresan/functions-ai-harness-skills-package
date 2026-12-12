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
const version = read('VERSION').trim();
check(JSON.parse(read('package.json')).version === version && JSON.parse(read('plugin/.claude-plugin/plugin.json')).version === version, 'Version mismatch');
console.log(`Verified ${checked} provenance hashes, licenses, skill entrypoint budgets and version consistency. Static review only; not a security certification or token bill.`);
