import json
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
        self.assertNotIn('effect: "irreversible"', bridge)
        self.assertNotIn('effect: "write"', bridge)


if __name__ == "__main__":
    unittest.main()
