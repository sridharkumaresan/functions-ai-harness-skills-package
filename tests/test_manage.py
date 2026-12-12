import importlib.util
from pathlib import Path
import tempfile
import unittest

spec = importlib.util.spec_from_file_location('manage', Path(__file__).resolve().parents[1] / 'scripts/manage.py')
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)

class InstallerTests(unittest.TestCase):
    def test_dry_run(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / 'absent'
            m.install(p, False)
            self.assertFalse(p.exists())

    def test_preserve_idempotent_restore(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d)
            original = b'Existing instructions\r\n'
            (p / 'CLAUDE.md').write_bytes(original)
            (p / 'settings.json').write_text('{"existing": true}')
            m.install(p, True)
            installed = (p / 'CLAUDE.md').read_bytes()
            self.assertTrue(installed.startswith(original))
            m.install(p, True)
            self.assertEqual(installed, (p / 'CLAUDE.md').read_bytes())
            m.uninstall(p, True)
            self.assertEqual(original, (p / 'CLAUDE.md').read_bytes())
            self.assertEqual('{"existing": true}', (p / 'settings.json').read_text())

    def test_edit_protection(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d)
            m.install(p, True)
            (p / 'CLAUDE.md').write_text('User edit')
            with self.assertRaises(ValueError): m.uninstall(p, True)
            self.assertEqual('User edit', (p / 'CLAUDE.md').read_text())

    def test_collision_is_atomic(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d)
            f = p / 'skills/arch-writing/SKILL.md'
            f.parent.mkdir(parents=True)
            f.write_text('Local skill')
            with self.assertRaises(ValueError): m.install(p, True)
            self.assertFalse((p / 'CLAUDE.md').exists())
            self.assertEqual('Local skill', f.read_text())

    def test_symlink_refused(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d)
            (p / 'real').mkdir()
            (p / 'linked').symlink_to(p / 'real', target_is_directory=True)
            with self.assertRaises(ValueError): m.install(p / 'linked', True)

if __name__ == '__main__': unittest.main()
