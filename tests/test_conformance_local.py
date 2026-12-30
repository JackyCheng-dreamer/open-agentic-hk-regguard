import json
import shutil
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


class TestRegGuardBundle(unittest.TestCase):
    def test_required_files_and_valid_json(self):
        required = [
            "index.html",
            "site.js",
            "site-actions.js",
            "agent-manifest.json",
            "agent-mcp.json",
            "links.json",
            "hk_regguard.network.json",
            ".well-known/nsdeploy.json",
            ".well-known/nsdeploy-agent.json",
            "bridge/action-bridge.html",
            "bridge/agent-manifest.json",
            "bridge/bridge-actions.js",
            "runtime/index.js",
        ]
        for rel in required:
            p = ROOT / rel
            self.assertTrue(p.exists(), f"Missing {rel}")
            if rel.endswith(".json"):
                json.loads(p.read_text(encoding="utf-8"))

    def test_manifest_actions_and_bridge_read_only(self):
        manifest = json.loads((ROOT / "agent-manifest.json").read_text(encoding="utf-8"))
        self.assertEqual(manifest["networks"][0]["name"], "hk_regguard")
        self.assertEqual(manifest["linking"]["imports"], [])
        self.assertIn("verify_counterparty_code", manifest["actions"]["agentTools"])
        bridge = (ROOT / "bridge" / "bridge-actions.js").read_text(encoding="utf-8")
        self.assertIn('name: "get_compliance_policies"', bridge)
        self.assertNotIn('effect: "irreversible"', bridge)
        self.assertNotIn('effect: "write"', bridge)

    @unittest.skipUnless(shutil.which("node"), "node not installed")
    def test_regguard_js_behavioral_contracts(self):
        script = (
            "import assert from 'node:assert/strict';"
            "import { RegGuardData } from './js/regguard-data.js';"
            "import { registerActions as registerSiteActions } from './site-actions.js';"
            "import { registerActions } from './bridge/bridge-actions.js';"
            "assert.equal(RegGuardData.verify('UNVERIFIED').ok, false);"
            "assert.equal(RegGuardData.verify('HK-LEI-001').settlementAllowed, true);"
            "assert.equal(RegGuardData.verify('OFF-UNV-909').settlementAllowed, false);"
            "const siteReg = [];"
            "registerSiteActions({ register: (a) => siteReg.push(a.name) });"
            "assert.equal(siteReg.length, 4);"
            "assert.equal(new Set(siteReg).size, 4);"
            "const registered = [];"
            "registerActions({ register: (a) => registered.push(a.name) });"
            "assert.ok(registered.includes('get_compliance_policies'));"
            "assert.ok(registered.includes('verify_counterparty_code'));"
            "assert.equal(registered.length, 4);"
        )
        proc = subprocess.run(["node", "--input-type=module", "-e", script], cwd=ROOT, capture_output=True, text=True, check=False)
        self.assertEqual(proc.returncode, 0, f"stderr: {proc.stderr}")


if __name__ == "__main__":
    unittest.main()
