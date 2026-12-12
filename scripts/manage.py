#!/usr/bin/env python3
"""Maintainer-only offline ZIP builder/verifier. Install v2 with Node/npm."""
import argparse
import hashlib
import json
from pathlib import Path
import zipfile

ROOT = Path(__file__).resolve().parents[1]
FILES = ['.gitattributes', '.gitignore', 'README.md', 'VERSION', 'package.json', 'THIRD-PARTY-NOTICES.md']
DIRECTORIES = ['docs', 'global', 'plugin', 'scripts', 'templates', 'tests', 'third-party']

def digest(data):
    return hashlib.sha256(data).hexdigest()

def inputs(root):
    paths = [root / name for name in FILES]
    for name in DIRECTORIES:
        paths.extend(p for p in (root / name).rglob('*') if p.is_file() and
                     '__pycache__' not in p.parts and p.suffix != '.pyc')
    for p in paths:
        current = p
        while current != root:
            if current.is_symlink():
                raise ValueError('Linked release input: ' + str(current))
            current = current.parent
        rel = p.relative_to(root)
        if any(x.startswith('.env') or x in ('.npmrc', 'node_modules', '.git') for x in rel.parts):
            raise ValueError('Unexpected private/generated release input: ' + str(rel))
    return sorted(paths)

def package(root=ROOT):
    paths = inputs(root)
    manifest = {p.relative_to(root).as_posix(): digest(p.read_bytes()) for p in paths}
    (root / 'dist').mkdir(exist_ok=True)
    output = root / 'dist' / ('architect-harness-' + (root / 'VERSION').read_text().strip() + '.zip')
    with zipfile.ZipFile(output, 'w', zipfile.ZIP_DEFLATED) as z:
        for p in paths:
            z.write(p, p.relative_to(root).as_posix())
        z.writestr('SHA256SUMS.json', json.dumps(manifest, indent=2))
    output.with_suffix('.zip.sha256').write_text(digest(output.read_bytes()) + '  ' + output.name + '\n')
    print(output)
    return output

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('action', choices=['package', 'verify'])
    a = p.parse_args()
    if a.action == 'package':
        package()
    else:
        for rel, expected in json.loads((ROOT / 'SHA256SUMS.json').read_text()).items():
            if Path(rel).is_absolute() or '..' in Path(rel).parts or '\\' in rel:
                raise ValueError('Unsafe manifest path')
            if digest((ROOT / rel).read_bytes()) != expected:
                raise ValueError('Checksum mismatch: ' + rel)
        print('Packaged checksums verified; publisher identity is not authenticated.')

if __name__ == '__main__':
    main()
