import json
from pathlib import Path
import stat
import subprocess
import sys
import tempfile
import unittest

SCRIPT = Path(__file__).with_name("prepare_support_fixture.py")
FRONTEND = "ghcr.io/human-centered-computing/nextdesign-frontend@sha256:" + "b" * 64


class FixtureTests(unittest.TestCase):
    def test_prepare_only_new_scoped_bundle(self):
        with tempfile.TemporaryDirectory() as work:
            root = Path(work)
            cert, key = root / "cert.pem", root / "key.pem"
            subprocess.run([
                "openssl", "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "1",
                "-keyout", str(key), "-out", str(cert), "-subj", "/CN=nextlife.example.test",
                "-addext", "subjectAltName=DNS:nextlife.example.test,DNS:nextid.example.test",
            ], check=True, capture_output=True)
            state = root / "bundle"
            command = [sys.executable, str(SCRIPT), "--state", str(state), "--cert", str(cert),
                       "--key", str(key), "--frontend-image", FRONTEND,
                       "--network-cidr", "10.247.246.0/24"]
            result = subprocess.run(command, capture_output=True, text=True)
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertIn("No services started", result.stdout)
            self.assertTrue((state / "test-nextlife.bundle").exists())
            self.assertTrue((state / "support-fixture.bundle").exists())
            self.assertEqual(stat.S_IMODE(state.stat().st_mode), 0o700)
            self.assertTrue((state / "network.override.yaml").exists())
            runtime = json.loads((state / "runtime-config.json").read_text())
            self.assertEqual(runtime["deploymentMode"], "local-test-support")
            self.assertEqual(runtime["auth"]["url"], "https://nextid.example.test:19443")
            self.assertEqual(runtime["portalHomeUrl"], "https://nextlife.example.test:19443")
            environment = (state / "compose.env").read_text()
            self.assertIn("NEXTLIFE_LISTEN_IP=127.0.0.1", environment)
            self.assertNotIn("PASSWORD", result.stdout)
            realm = json.loads((state / "realm.json").read_text())
            self.assertEqual(realm["users"][0]["realmRoles"], ["nextid.view", "nextsupport.view"])
            self.assertEqual(realm["users"][1]["realmRoles"], ["nextid.view"])
            mappers = realm["clients"][0]["protocolMappers"]
            self.assertEqual(mappers[0]["config"]["included.custom.audience"], "nextsupport-api")
            self.assertEqual(mappers[1]["config"]["claim.name"], "institution_id")
            self.assertEqual(realm["clients"][0]["redirectUris"], ["https://nextlife.example.test:19443/auth/callback"])
            compose = (state / "compose.yaml").read_text()
            self.assertIn("NEXTSUPPORT_NEXTAI_URL: \"\"", compose)
            self.assertEqual(compose.count(FRONTEND), 1)
            self.assertIn("networks: [identity]", compose)
            self.assertIn(":19443:443", compose)
            self.assertIn("nextid.example.test:19443/realms/nextlife-local", compose)
            self.assertIn("depends_on: [nextid, nextsupport]", compose)
            routes = (state / "gateway.conf").read_text()
            self.assertIn("location = /api/nextsupport/online/nextsupport/guides", routes)
            self.assertIn("limit_except GET { deny all; }", routes)
            self.assertNotIn("/answer", routes)
            self.assertIn("x-forwarded-port 19443", routes.lower())
            self.assertIn("https://nextid.example.test:19443", routes)
            self.assertIn("proxy_set_header Host nextid.example.test:19443", routes)
            self.assertNotEqual(subprocess.run(command, capture_output=True).returncode, 0)
            self.assertEqual(environment, (state / "compose.env").read_text())
            invalid = [str(root / "invalid") if x == str(state) else x for x in command]
            self.assertNotEqual(subprocess.run(invalid + ["--domain", "example.org"],
                                               capture_output=True).returncode, 0)
            self.assertFalse((root / "invalid").exists())


if __name__ == "__main__":
    unittest.main()
