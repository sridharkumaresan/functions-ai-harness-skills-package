#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const DIRECTORY = '.architect-harness-intelligence';
const EXTENSIONS = new Set(['.js', '.mjs', '.cjs', '.ts', '.mts', '.cts', '.jsx', '.tsx', '.css', '.scss', '.html', '.vue', '.java', '.rs']);
const MAX_FILES = 5000;
const MAX_BYTES = 512 * 1024;
const MAX_TOTAL_BYTES = 32 * 1024 * 1024;
const MAX_STATE_BYTES = 32 * 1024 * 1024;
const MAX_METADATA = 200;
const PARSER_REVISION = 2;
const identifier = value => typeof value === 'string' && value.length <= 256 && /^[A-Za-z_$][\w$]*$/.test(value);
const importSpecifier = value => typeof value === 'string' && value.length < 256 && /^[\w@./~+-]+$/.test(value);
const compilerVersion = value => typeof value === 'string' && value.length <= 64 && /^\d+\.\d+\.\d+(?:[-+][A-Za-z0-9.-]+)?$/.test(value);
function validParser(value) {
  if (typeof value !== 'string' || value.length > 80) return false;
  if (/^lightweight:\d{1,3}$/.test(value)) return true;
  const parts = value.split(':');
  return parts[0] === 'typescript' && (parts.length === 2 || parts.length === 3 && /^\d{1,3}$/.test(parts[2])) && compilerVersion(parts[1]);
}
function metadata(symbols, imports, exports) {
  let omitted = 0;
  const take = (values, valid) => {
    const distinct = [...new Set(values)];
    const kept = distinct.filter(valid).slice(0, MAX_METADATA);
    omitted += distinct.length - kept.length;
    return kept;
  };
  const result = { symbols: take(symbols, identifier), imports: take(imports, importSpecifier), exports: take(exports, identifier) };
  return { ...result, omitted };
}
const blockedPart = /^(?:node_modules|vendor|dist|build|coverage|generated|\.next|\.nuxt|target|\.git|\.claude|\.aws|\.ssh|secrets?|credentials?)$/i;
const blockedFile = /(?:^\.env|(?:^|[._-])(?:secret|credentials?|private[-_]?key)(?:[._-]|$)|\.(?:min|generated|g)\.[^.]+$)/i;
const hash = value => crypto.createHash('sha256').update(value).digest('hex');
const git = (root, args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 8 * 1024 * 1024 });
const validRelative = name => typeof name === 'string' && name.length <= 1024 && !name.includes('\\') && !/[\x00-\x1f\x7f]/.test(name) && !path.posix.isAbsolute(name) && !name.split('/').some(p => p === '..' || p === '.' || !p);
function noSymlinks(root, relative) {
  let current = root;
  for (const part of relative.split('/')) {
    current = path.join(current, part);
    try { if (fs.lstatSync(current).isSymbolicLink()) return false; }
    catch (error) { if (error.code === 'ENOENT') return true; throw error; }
  }
  return true;
}
function repository(root) {
  const actual = fs.realpathSync(root);
  const top = fs.realpathSync(git(actual, ['rev-parse', '--show-toplevel']).trim());
  if (actual !== top) throw new Error('Run from the repository root or pass --root with that directory.');
  return actual;
}
function statePath(root) {
  if (!noSymlinks(root, DIRECTORY + '/index.json')) throw new Error('Intelligence state must not contain symlinks.');
  if (git(root, ['ls-files', '--', DIRECTORY]).trim()) throw new Error('Intelligence state must not be tracked by Git.');
  try { git(root, ['check-ignore', '--quiet', '--', DIRECTORY + '/index.json']); }
  catch { throw new Error('Ignore .architect-harness-intelligence/ in your local Git exclude or .gitignore before indexing. No Git configuration was changed.'); }
  return path.join(root, DIRECTORY, 'index.json');
}
function scan(root) {
  const paths = [...new Set(git(root, ['ls-files', '-z', '--cached']).split('\0').filter(Boolean))].sort();
  const files = {}; let skipped = 0; let bytes = 0;
  for (const relative of paths) {
    if (!validRelative(relative) || relative.split('/').some(p => blockedPart.test(p)) || blockedFile.test(path.posix.basename(relative)) || !EXTENSIONS.has(path.posix.extname(relative).toLowerCase())) continue;
    if (!noSymlinks(root, relative)) { skipped++; continue; }
    let stat;
    try { stat = fs.statSync(path.join(root, relative)); } catch (error) { if (error.code === 'ENOENT') continue; throw error; }
    if (!stat.isFile() || stat.size > MAX_BYTES) { skipped++; continue; }
    if (Object.keys(files).length >= MAX_FILES || bytes + stat.size > MAX_TOTAL_BYTES) throw new Error('Repository exceeds the bounded index budget (5000 files / 32 MiB).');
    const buffer = fs.readFileSync(path.join(root, relative));
    if (buffer.length > MAX_BYTES || buffer.includes(0)) { skipped++; continue; }
    bytes += buffer.length;
    files[relative] = { hash: hash(buffer), source: buffer.toString('utf8') };
  }
  return { files, skipped };
}
const unique = values => [...new Set(values)].slice(0, MAX_METADATA);
function lightweight(source) {
  // Approximate lexical metadata, not name binding or a full language parser.
  // Comments are removed to reduce noise; string contents are never persisted as snippets.
  const text = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const symbols = [...text.matchAll(/\b(?:class|interface|type|enum|function|const|let|var|fn|struct|trait|mod)\s+([A-Za-z_$][\w$]*)/g)].map(m => m[1]);
  const imports = [...text.matchAll(/\b(?:import|export)\s+(?:[^;\n]*?\s+from\s*)?["']([^"'\n]+)["']|\b(?:require|import)\s*\(\s*["']([^"'\n]+)["']|@(?:use|forward|import)\s*["']([^"'\n]+)["']/g)].map(m => m[1] || m[2] || m[3]);
  const exports = [...text.matchAll(/\bexport\s+(?:default\s+)?(?:(?:async|declare|abstract)\s+)*(?:class|interface|type|enum|function|const|let|var)\s+([A-Za-z_$][\w$]*)/g)].map(m => m[1]);
  for (const match of text.matchAll(/\bexport\s*\{([^}]+)\}/g)) {
    for (const part of match[1].split(',')) { const name = part.trim().match(/^(?:type\s+)?([A-Za-z_$][\w$]*)(?:\s+as\s+([A-Za-z_$][\w$]*))?$/); if (name) exports.push(name[2] || name[1]); }
  }
  if (/\bexport\s+default\b/.test(text)) exports.push('default');
  return metadata(symbols, imports, exports);
}
function typescriptParser(root) {
  let ts;
  try { ts = createRequire(path.join(root, 'package.json'))('typescript'); }
  catch { throw new Error('--typescript requires an existing, trusted TypeScript installation resolvable from this repository. Nothing was downloaded.'); }
  if (!compilerVersion(ts.version)) throw new Error('Installed TypeScript has an unsupported compiler version identifier.');
  if (typeof ts.createSourceFile !== 'function') throw new Error('Installed TypeScript does not expose the compiler API.');
  return { version: String(ts.version), parse(source, name) {
    if (!/\.(?:[cm]?[jt]s|[jt]sx)$/.test(name)) return lightweight(source);
    const ast = ts.createSourceFile(name, source, ts.ScriptTarget.Latest, false);
    const symbols = [], imports = [], exports = [];
    function visit(node) {
      if ((ts.isVariableDeclaration(node) || ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node) || ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node) || ts.isEnumDeclaration(node)) && node.name && ts.isIdentifier(node.name)) symbols.push(node.name.text);
      if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) imports.push(node.moduleSpecifier.text);
      if (ts.isCallExpression(node) && node.arguments.length && ts.isStringLiteral(node.arguments[0]) && (node.expression.kind === ts.SyntaxKind.ImportKeyword || (ts.isIdentifier(node.expression) && node.expression.text === 'require'))) imports.push(node.arguments[0].text);
      if (node.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)) {
        if (node.name && ts.isIdentifier(node.name)) exports.push(node.name.text);
        if (ts.isVariableStatement(node)) for (const d of node.declarationList.declarations) if (ts.isIdentifier(d.name)) exports.push(d.name.text);
        if (node.modifiers.some(m => m.kind === ts.SyntaxKind.DefaultKeyword)) exports.push('default');
      }
      if (ts.isExportDeclaration(node) && node.exportClause && ts.isNamedExports(node.exportClause)) for (const el of node.exportClause.elements) exports.push(el.name.text);
      ts.forEachChild(node, visit);
    }
    visit(ast);
    return metadata(symbols, imports, exports);
  } };
}
function dependencies(name, imports, available) {
  const links = [];
  for (const spec of imports) {
    if (!spec.startsWith('.')) continue;
    const base = path.posix.normalize(path.posix.join(path.posix.dirname(name), spec));
    if (!validRelative(base)) continue;
    const stem = base.replace(/\.(?:mjs|cjs|js|jsx)$/, '');
    const candidates = [base, ...[...EXTENSIONS].map(ext => base + ext), ...[...EXTENSIONS].map(ext => base + '/index' + ext), ...(stem !== base ? ['.ts', '.tsx', '.mts', '.cts'].map(ext => stem + ext) : [])];
    const target = candidates.find(candidate => available.has(candidate));
    if (target) links.push(target);
  }
  return unique(links);
}
function load(file) {
  if (!fs.existsSync(file)) return null;
  if (fs.statSync(file).size > MAX_STATE_BYTES) throw new Error('Index exceeds the state size limit.');
  let state;
  try { state = JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch { throw new Error('Invalid index JSON; remove the index and rebuild.'); }
  if (!state || !validParser(state.parser)) throw new Error('Invalid index parser metadata.');
  if (state.schema !== 1 || !state.files || typeof state.files !== 'object' || Array.isArray(state.files) || Object.keys(state.files).length > MAX_FILES) throw new Error('Invalid index; remove the index and rebuild.');
  for (const [name, record] of Object.entries(state.files)) {
    if (!validRelative(name) || !record || !/^[a-f0-9]{64}$/.test(record.hash)) throw new Error('Invalid index record.');
    for (const field of ['symbols', 'imports', 'exports', 'dependencies']) if (!Array.isArray(record[field]) || record[field].length > MAX_METADATA || !record[field].every(v => typeof v === 'string' && v.length <= 1024 && !/[\x00-\x1f\x7f]/.test(v))) throw new Error('Invalid index metadata.');
    if (!record.dependencies.every(validRelative)) throw new Error('Invalid dependency path.');
    if (![...record.symbols, ...record.exports].every(identifier) || !record.imports.every(importSpecifier)) throw new Error('Invalid index metadata identifiers.');
    const omitted = record.omitted ?? 0;
    if (!Number.isSafeInteger(omitted) || omitted < 0 || omitted > MAX_BYTES * 3) throw new Error('Invalid index omission count.');
    state.files[name] = { hash: record.hash, symbols: record.symbols, imports: record.imports, exports: record.exports, dependencies: record.dependencies, omitted };
  }
  return state;
}
function stale(state, current) {
  return !state || !state.parser.endsWith(':' + PARSER_REVISION) || Object.keys(state.files).length !== Object.keys(current).length || Object.entries(current).some(([name, record]) => state.files[name]?.hash !== record.hash);
}
export function run(argv = process.argv.slice(2), cwd = process.cwd()) {
  const args = [...argv]; const command = args.shift(); let root = cwd; let useTs = false; let affected; let limit = 20; let term = '';
  while (args.length) {
    const arg = args.shift();
    if (arg === '--root') { root = args.shift(); if (!root) throw new Error('--root requires a path.'); }
    else if (arg === '--typescript') useTs = true;
    else if (arg === '--affected') { affected = args.shift(); if (!validRelative(affected)) throw new Error('--affected requires a repository-relative path.'); }
    else if (arg === '--limit') { limit = Number(args.shift()); if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new Error('--limit must be between 1 and 100.'); }
    else if (!arg.startsWith('-') && !term) term = arg;
    else throw new Error('Unknown or duplicate argument.');
  }
  if (!['index', 'status', 'query'].includes(command)) throw new Error('Usage: intelligence.mjs index [--typescript] | status | query <symbol> | query --affected <path> [--limit 1..100] [--root <repository>]');
  if (term.length > 128 || /[\x00-\x1f\x7f]/.test(term)) throw new Error('Query must be at most 128 printable characters.');
  root = repository(root);
  const file = statePath(root), previous = load(file), current = scan(root);
  if (command === 'index') {
    const ts = useTs ? typescriptParser(root) : null;
    const parser = ts ? 'typescript:' + ts.version + ':' + PARSER_REVISION : 'lightweight:' + PARSER_REVISION;
    const files = {}; let reused = 0; let parsed = 0;
    for (const [name, record] of Object.entries(current.files)) {
      if (previous?.parser === parser && previous.files[name]?.hash === record.hash) { const cached = previous.files[name]; files[name] = { hash: cached.hash, symbols: cached.symbols, imports: cached.imports, exports: cached.exports, omitted: cached.omitted, dependencies: [] }; reused++; }
      else { files[name] = { hash: record.hash, ...(ts ? ts.parse(record.source, name) : lightweight(record.source)), dependencies: [] }; parsed++; }
    }
    const available = new Set(Object.keys(files));
    for (const [name, record] of Object.entries(files)) record.dependencies = dependencies(name, record.imports, available);
    const body = JSON.stringify({ schema: 1, parser, files });
    if (Buffer.byteLength(body) > MAX_STATE_BYTES) throw new Error('Index exceeds the state size limit.');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const temporary = file + '.' + crypto.randomBytes(8).toString('hex') + '.tmp';
    try { fs.writeFileSync(temporary, body, { flag: 'wx', mode: 0o600 }); fs.renameSync(temporary, file); }
    finally { if (fs.existsSync(temporary)) fs.unlinkSync(temporary); }
    return { command, parser, files: available.size, parsed, reused, pruned: Object.keys(previous?.files || {}).filter(name => !available.has(name)).length, skipped: current.skipped, omittedMetadata: Object.values(files).reduce((sum, record) => sum + record.omitted, 0), approximate: true };
  }
  const isStale = stale(previous, current.files);
  if (command === 'status') return { command, indexed: !!previous, stale: isStale, files: Object.keys(current.files).length, skipped: current.skipped, parser: previous?.parser || null };
  if (isStale) throw new Error('Index is missing or stale. Run index before querying.');
  if (!affected && !term) throw new Error('Query requires a symbol term or --affected path.');
  if (affected && term) throw new Error('Use a symbol term or --affected, not both.');
  const results = [];
  if (affected) {
    if (!previous.files[affected]) throw new Error('Affected path is not an indexed source file.');
    const reverse = new Map();
    for (const [name, record] of Object.entries(previous.files)) for (const dep of record.dependencies) { if (!reverse.has(dep)) reverse.set(dep, []); reverse.get(dep).push(name); }
    const seen = new Set([affected]), queue = [affected];
    for (let i = 0; i < queue.length; i++) for (const dep of reverse.get(queue[i]) || []) if (!seen.has(dep)) { seen.add(dep); queue.push(dep); }
    for (const name of queue.slice(1)) results.push({ file: name });
  } else {
    for (const [name, record] of Object.entries(previous.files)) {
      const symbols = record.symbols.filter(s => s.toLowerCase().includes(term.toLowerCase()));
      if (symbols.length || record.exports.some(s => s.toLowerCase().includes(term.toLowerCase()))) results.push({ file: name, symbols, exports: record.exports, dependencies: record.dependencies });
    }
  }
  const bounded = []; let outputBytes = 2; let metadataTruncated = false;
  for (const result of results.slice(0, limit)) {
    const item = { file: result.file };
    for (const field of ['symbols', 'exports', 'dependencies']) if (result[field]) {
      const cap = field === 'dependencies' ? 5 : 10;
      item[field] = result[field].slice(0, cap);
      if (item[field].length < result[field].length) metadataTruncated = true;
    }
    const size = Buffer.byteLength(JSON.stringify(item)) + 1;
    if (outputBytes + size > 15000) { metadataTruncated = true; break; }
    bounded.push(item); outputBytes += size;
  }
  const omittedMetadata = Object.values(previous.files).reduce((sum, record) => sum + record.omitted, 0);
  return { command, approximate: true, total: results.length, truncated: results.length > bounded.length, metadataTruncated: metadataTruncated || omittedMetadata > 0, omittedMetadata, results: bounded };
}
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  try { process.stdout.write(JSON.stringify(run()) + '\n'); }
  catch (error) { process.stderr.write('Intelligence: ' + (error.message.startsWith('Command failed:') ? 'Git operation failed; check the repository and local permissions.' : error.message) + '\n'); process.exitCode = 1; }
}
