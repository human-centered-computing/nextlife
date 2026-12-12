import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest

SCRIPT = Path(__file__).with_name("setup.sh")


class DispatcherTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.log = self.root / "called"
        scripts = self.root / "scripts"
        scripts.mkdir()
        self.script = scripts / "setup.sh"
        shutil.copy(SCRIPT, self.script)
        installer = self.root / "examples/default/domain/install.sh"
        installer.parent.mkdir(parents=True)
        installer.write_text(
            '#!/bin/bash\nprintf "%s\\n" "$NEXTLIFE_SETUP_PROJECT" "$@" > "$DISPATCH_LOG"\n',
        )
        self.cert = self.root / "valid chain.pem"
        self.key = self.root / "key.pem"
        self.cert.touch()
        self.key.touch()
        self.env = {"PATH": os.environ["PATH"], "HOME": str(self.root),
                    "DISPATCH_LOG": str(self.log), "NEXTLIFE_TLS_CERT": str(self.cert),
                    "NEXTLIFE_TLS_KEY": str(self.key)}

    def call(self, *args):
        return subprocess.run(["bash", str(self.script), "--non-interactive", *args],
                              env=self.env, check=False, capture_output=True, text=True)

    def test_default_selects_public_project_and_replacement_domain(self):
        for args, domain in (((), "muratdelen.com"), (("--domain", "example.test"), "example.test")):
            out = self.call("--profile", "default", *args)
            self.assertEqual(out.returncode, 0, out.stderr)
            actual = self.log.read_text().splitlines()
            self.assertEqual(actual[0], "hc-nextlife")
            self.assertEqual(actual[2:], ["--domain", domain, "--cert", str(self.cert),
                                         "--key", str(self.key)])

    def test_harran_validates_without_launching_unverified_images(self):
        resolver = self.root / "examples/institution/resolve.py"
        resolver.parent.mkdir(parents=True)
        resolver.write_text(
            'import sys\nassert sys.argv[1:] == ["--nextconfig", "/trusted/nextconfig", '
            '"--profile", "harran.edu.tr"]\nprint("PRIVATE PROFILE OUTPUT")\n',
        )
        out = self.call("--profile", "harran", "--nextconfig", "/trusted/nextconfig")
        self.assertNotEqual(out.returncode, 0)
        self.assertIn("registry-only release is not verified", out.stderr)
        self.assertNotIn("PRIVATE PROFILE OUTPUT", out.stdout)
        self.assertFalse(self.log.exists())

    def test_harran_cannot_override_domain(self):
        out = self.call("--profile", "harran", "--domain", "example.test")
        self.assertEqual(out.returncode, 2)
        self.assertFalse(self.log.exists())

    def test_missing_certificate_does_not_start_docker(self):
        self.key.unlink()
        out = self.call("--profile", "default")
        self.assertNotEqual(out.returncode, 0)
        self.assertIn("HTTPS prerequisite not met", out.stderr)
        self.assertFalse(self.log.exists())


if __name__ == "__main__":
    unittest.main()
