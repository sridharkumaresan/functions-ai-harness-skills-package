#!/usr/bin/env node
// Local defense in depth. Never grants permission or logs tool inputs.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const decide = (permissionDecision, permissionDecisionReason) => ({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision, permissionDecisionReason } });
export function evaluate(event) {
  if (!event || typeof event.tool_name !== 'string' || !event.tool_input || typeof event.tool_input !== 'object') return decide('deny', 'Harness could not validate the tool request.');
  const tool = event.tool_name, input = event.tool_input;
  if (['Read', 'Write', 'Edit', 'MultiEdit', 'NotebookEdit'].includes(tool)) {
    const raw = input.file_path ?? input.notebook_path;
    if (typeof raw !== 'string' || !raw) return decide('deny', 'Harness requires a file path for this tool.');
    // Normalize Windows separators even when unit tests run on macOS/Linux.
    let resolved = path.resolve(event.cwd || process.cwd(), raw);
    try { resolved = fs.realpathSync(resolved); } catch { /* A new file may not exist. */ }
    const paths = [raw, resolved].map(p => p.replaceAll('\\', '/').toLowerCase());
    const secret = p => /(^|\/)\.env(?:\.[^/]*)?$/.test(p) && !/\.env\.(example|sample|template)$/.test(p)
      || /(^|\/)(\.ssh|\.aws|\.azure|\.kube)(\/|$)/.test(p)
      || /(^|\/)(\.npmrc|\.pypirc|credentials(?:\.json)?|id_rsa|id_ed25519)$/.test(p)
      || /\.(pem|p12|pfx|key)$/.test(p);
    if (paths.some(secret)) return decide('deny', 'Direct access to a protected credential path is blocked. Use an approved secret mechanism or a redacted sample.');
    if (tool !== 'Read' && paths.some(p => /(^|\/)(\.git|\.claude|\.architect-harness)(\/|$)/.test(p))) return decide('deny', 'Direct edits to Git metadata or Claude controls are blocked. Use the reviewed setup process outside the agent.');
  }
  if (['WebFetch', 'WebSearch'].includes(tool)) return decide('ask', 'Confirm that this network request is permitted for the current project.');
  if (['Bash', 'PowerShell'].includes(tool)) {
    const command = input.command;
    if (typeof command !== 'string') return decide('deny', 'Harness could not validate the shell request.');
    // These are common-form heuristics, not a shell parser or containment boundary.
    const risky = /\b(git\s+(?:[^\n;&|]*\s)?(?:push|reset\s+--hard|clean\s+-[a-z]*f)|(?:npm|pnpm|yarn)\s+(?:install|add|publish)|npx\b|curl\b|wget\b|rm\s+[^\n;&|]*-[a-z]*r|remove-item\b|(?:glab|gh)\s+(?:mr|pr|issue)\s+(?:merge|comment|create)|(?:terraform\s+(?:apply|destroy)|kubectl\s+(?:apply|delete)))/i;
    if (risky.test(command)) return decide('ask', 'Confirm this recognized download, external write or destructive command before execution.');
  }
  return null; // Let Claude's existing permissions apply. Never auto-allow.
}
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  let output;
  try {
    const chunks = []; let size = 0;
    for await (const chunk of process.stdin) {
      size += chunk.length;
      if (size > 2 * 1024 * 1024) throw Error('oversize');
      chunks.push(chunk);
    }
    output = evaluate(JSON.parse(Buffer.concat(chunks).toString('utf8')));
  } catch { output = decide('deny', 'Harness could not parse the tool request.'); }
  if (output) process.stdout.write(JSON.stringify(output));
}
