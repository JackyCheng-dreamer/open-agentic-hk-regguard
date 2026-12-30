# Open Agentic HK RegGuard

Official **Cognizant Open Agentic Web (MVP Profile 0.3)** partner registry node exposing public read tools over an Action Bridge (`bridge/action-bridge.html`) queried by [Open Agentic HK FinMesh](https://jackycheng-dreamer.github.io/open-agentic-hk-finmesh/).

> **Hosting Note:** Currently deployed as a separate path-isolated GitHub Pages repository sharing the `jackycheng-dreamer.github.io` origin with FinMesh; configure a second HTTPS origin (e.g., Cloudflare Pages / Netlify) and update `allowed_peers` for strict multi-origin deployment.

## Quick Start Tests
```bash
PYTHONDONTWRITEBYTECODE=1 python3 -B -m unittest discover -s tests -v
```

- **Live URL:** https://jackycheng-dreamer.github.io/open-agentic-hk-regguard/
- **Stage-1 Conformance (`--scripted-only`):** `PASS` (`26/28` checks, `0` fail; `P2` skipped, `P4` N/A read-only)
- **License:** Apache-2.0
