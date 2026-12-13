#!/usr/bin/env node
// Maintainer command: publish one verified snapshot; never force or delete refs.
import { spawnSync } from 'node:child_process';
const git = (...args) => {
  const r = spawnSync('git', args, { encoding: 'utf8', env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } });
  if (r.status !== 0) throw Error(r.stderr?.trim() || r.error?.message || `git ${args[0]} failed`);
  return r.stdout.trim();
};
const remotes = ['origin', 'gitlab'];
try {
  const tags = process.argv.slice(2);
  if (tags.some(t => !/^v\d+\.\d+\.\d+(?:[-+][A-Za-z0-9.-]+)?$/.test(t))) throw Error('Arguments must be explicit release tags, for example v2.1.0.');
  if (git('branch', '--show-current') !== 'main') throw Error('Publish from main after merging reviewed changes.');
  if (git('status', '--porcelain')) throw Error('Commit or set aside local changes before publishing.');
  const sha = git('rev-parse', 'refs/heads/main');
  const refs = [['refs/heads/main', sha]];
  for (const tag of new Set(tags)) {
    const ref = `refs/tags/${tag}`;
    git('merge-base', '--is-ancestor', `${ref}^{commit}`, sha);
    refs.push([ref, git('rev-parse', ref)]);
  }
  let preflightFailed = false;
  for (const remote of remotes) {
    try {
      git('fetch', '--no-tags', remote);
      const advertised = git('ls-remote', remote, ...refs.map(([ref]) => ref));
      const existing = new Map(advertised.split('\n').filter(Boolean).map(line => { const [id, ref] = line.split(/\s+/); return [ref, id]; }));
      const current = existing.get('refs/heads/main');
      if (current) git('merge-base', '--is-ancestor', current, sha);
      for (const [ref, id] of refs.slice(1)) {
        if (existing.has(ref) && existing.get(ref) !== id) throw Error(`Conflicting tag: ${ref}`);
      }
      git('push', '--dry-run', '--atomic', remote, ...refs.map(([ref, id]) => `${id}:${ref}`));
      console.log(`${remote}: preflight passed`);
    } catch (e) { preflightFailed = true; console.error(`${remote}: preflight FAILED: ${e.message}`); }
  }
  if (preflightFailed) throw Error('No pushes attempted. Resolve access or history differences without force-pushing.');
  for (const remote of remotes) {
    try {
      git('push', '--atomic', remote, ...refs.map(([ref, id]) => `${id}:${ref}`));
      const actual = new Map(git('ls-remote', remote, ...refs.map(([ref]) => ref)).split('\n').filter(Boolean).map(line => { const [id, ref] = line.split(/\s+/); return [ref, id]; }));
      if (refs.some(([ref, id]) => actual.get(ref) !== id)) throw Error('Remote verification mismatch; inspect refs before retrying.');
      console.log(`${remote}: SUCCESS; main=${sha}; tags=${tags.join(',') || '(none)'}`);
    } catch (e) {
      process.exitCode = 1;
      console.error(`${remote}: FAILED or unverified: ${e.message}`);
      console.error('A previous remote may already be updated. No rollback attempted. Inspect both remotes before retrying.');
      if (remote === 'origin') { console.error('gitlab: SKIPPED because primary publication was not verified.'); break; }
    }
  }
} catch (e) { console.error(e.message); process.exitCode = 1; }
