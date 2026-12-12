#!/usr/bin/env python3
"""Offline installer. Python 3.9+, standard library only."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]
START = '<!-- architect-harness:start -->'
END = '<!-- architect-harness:end -->'

def digest(data):
    return hashlib.sha256(data).hexdigest()

def atomic(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, name = tempfile.mkstemp(dir=path.parent)
    try:
        with os.fdopen(fd, 'wb') as f:
            f.write(data)
        os.replace(name, path)
    finally:
        if os.path.exists(name):
            os.unlink(name)

def payload():
    files = {str(p.relative_to(ROOT / 'plugin')): p.read_bytes()
             for p in (ROOT / 'plugin/skills').rglob('*') if p.is_file()}
    files['CLAUDE.md'] = (ROOT / 'global/CLAUDE.md').read_bytes()
    return files

def safe(target, rel):
    path = target / rel
    if Path(rel).is_absolute() or '..' in Path(rel).parts:
        raise ValueError('Unsafe path in install record')
    for part in [path, *path.parents]:
        if part.is_symlink():
            raise ValueError('Refusing symlink destination: ' + str(part))
        if part == target:
            break
    return path

def install(target, apply):
    safe(target, '.architect-harness/state.json')
    statepath = target / '.architect-harness/state.json'
    if statepath.exists():
        state = json.loads(statepath.read_text())
        for rel, item in state['files'].items():
            p = safe(target, rel)
            if not p.exists() or digest(p.read_bytes()) != item['installed_sha256']:
                raise ValueError('Installed file changed; preserve/reconcile before update: ' + rel)
        if state['version'] == (ROOT / 'VERSION').read_text().strip():
            print('Already installed; managed files verified.'); return
        raise ValueError('Uninstall the current version before installing a new release.')
    plan = payload()
    for rel in plan:
        p = safe(target, rel)
        if p.exists() and rel != 'CLAUDE.md':
            raise ValueError('Existing skill collision: ' + rel)
    base = target / 'CLAUDE.md'
    if base.exists():
        old = base.read_bytes()
        if START.encode() in old or END.encode() in old:
            raise ValueError('Untracked harness block exists; reconcile it first.')
        plan['CLAUDE.md'] = old + b'\n\n' + plan['CLAUDE.md']
    print(('Installing' if apply else 'Dry run: would install') + ' to ' + str(target))
    for rel in sorted(plan):
        print('  ' + rel)
    if not apply:
        return
    record = {'version': (ROOT / 'VERSION').read_text().strip(), 'files': {}}
    originals = {}
    try:
        for rel, data in plan.items():
            p = safe(target, rel)
            old = p.read_bytes() if p.exists() else None
            originals[rel] = old
            if old is not None:
                atomic(safe(target, '.architect-harness/backup/' + rel), old)
            record['files'][rel] = {'existed': old is not None, 'installed_sha256': digest(data)}
            atomic(p, data)
        atomic(statepath, json.dumps(record, indent=2).encode())
    except BaseException:
        for rel, old in originals.items():
            p = target / rel
            if old is None:
                p.unlink(missing_ok=True)
            else:
                atomic(p, old)
        raise
    print('Installed. Restart Claude and verify skill discovery.')

def uninstall(target, apply):
    statepath = safe(target, '.architect-harness/state.json')
    state = json.loads(statepath.read_text())
    for rel, item in state['files'].items():
        p = safe(target, rel)
        if not p.exists() or digest(p.read_bytes()) != item['installed_sha256']:
            raise ValueError('Refusing to discard local edits: ' + rel)
        if item['existed'] and not safe(target, '.architect-harness/backup/' + rel).is_file():
            raise ValueError('Missing backup: ' + rel)
    print(('Removing' if apply else 'Dry run: would remove') + ' managed installation at ' + str(target))
    if not apply:
        return
    for rel, item in state['files'].items():
        p = target / rel
        if item['existed']:
            atomic(p, (target / '.architect-harness/backup' / rel).read_bytes())
        else:
            p.unlink()
    statepath.unlink()
    print('Removed. Original files restored; backup retained.')

def package():
    paths = sorted(p for p in ROOT.rglob('*') if p.is_file() and
                   not any(x in p.relative_to(ROOT).parts for x in ('.git', 'dist', '__pycache__')))
    manifest = {str(p.relative_to(ROOT)): digest(p.read_bytes()) for p in paths}
    (ROOT / 'dist').mkdir(exist_ok=True)
    output = ROOT / 'dist' / ('architect-harness-' + (ROOT / 'VERSION').read_text().strip() + '.zip')
    with zipfile.ZipFile(output, 'w', zipfile.ZIP_DEFLATED) as z:
        for p in paths:
            z.write(p, str(p.relative_to(ROOT)))
        z.writestr('SHA256SUMS.json', json.dumps(manifest, indent=2))
    output.with_suffix('.zip.sha256').write_text(digest(output.read_bytes()) + '  ' + output.name + '\n')
    print(output)

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('action', choices=['install', 'uninstall', 'package', 'verify'])
    p.add_argument('--target', type=Path, default=Path.home() / '.claude')
    p.add_argument('--apply', action='store_true', help='Write changes; otherwise preview only')
    a = p.parse_args()
    if a.action == 'package':
        package()
    elif a.action == 'verify':
        sums = json.loads((ROOT / 'SHA256SUMS.json').read_text())
        for rel, expected in sums.items():
            if digest(safe(ROOT, rel).read_bytes()) != expected:
                raise ValueError('Checksum mismatch: ' + rel)
        print('All packaged checksums verified. This proves integrity, not publisher identity.')
    elif a.action == 'install':
        install(a.target.absolute(), a.apply)
    else:
        uninstall(a.target.absolute(), a.apply)

if __name__ == '__main__':
    try:
        main()
    except (ValueError, OSError, KeyError) as e:
        raise SystemExit(str(e))
