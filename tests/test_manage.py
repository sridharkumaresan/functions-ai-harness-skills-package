"""Maintainer ZIP tests; users do not need Python."""
import importlib.util
from pathlib import Path
import tempfile
import unittest
import zipfile
import json

spec = importlib.util.spec_from_file_location('manage', Path(__file__).resolve().parents[1] / 'scripts/manage.py')
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)

class PackageTests(unittest.TestCase):
    def seed(self, p):
        for name in m.FILES:
            (p / name).write_text('2.0.0' if name == 'VERSION' else 'test')
        for name in m.DIRECTORIES:
            (p / name).mkdir()
        (p / 'plugin/SKILL.md').write_text('fixture')

    def test_archive_uses_allowlist_and_valid_hashes(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d); self.seed(p)
            (p / '.env').write_text('must not ship')
            (p / 'unrelated.txt').write_text('must not ship')
            with zipfile.ZipFile(m.package(p)) as z:
                self.assertNotIn('.env', z.namelist())
                self.assertNotIn('unrelated.txt', z.namelist())
                for name, checksum in json.loads(z.read('SHA256SUMS.json')).items():
                    self.assertEqual(m.digest(z.read(name)), checksum)

    def test_reject_private_file_inside_included_folder(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d); self.seed(p); (p / 'scripts/.env').write_text('secret')
            with self.assertRaises(ValueError): m.package(p)

if __name__ == '__main__': unittest.main()
