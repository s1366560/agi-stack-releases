# AGI Stack Desktop Releases

Official public release distribution repository and GitHub Pages download site for **AGI Stack Desktop**.

- **Download Site**: https://s1366560.github.io/agi-stack-releases/
- **GitHub Releases**: https://github.com/s1366560/agi-stack-releases/releases
- **Source Repository**: https://github.com/s1366560/agi-stack

## Supported Targets

Every `v*` release publishes 23 verified artifacts covering all 6 desktop targets:

- **macOS 14.0+**: `arm64` and `x64` (`.dmg` for first install, `.zip` + `.zip.blockmap` + `latest-mac.yml` + `.sig` for differential auto-updates)
- **Windows 10/11**: `x64` and `arm64` (NSIS `Setup .exe` + `.exe.blockmap` + `latest.yml` / `latest-arm64.yml` + `.sig`)
- **Linux Ubuntu 22.04+**: `x64` and `arm64` (static-pie `.AppImage` + `latest-linux.yml` / `latest-linux-arm64.yml` + `.sig`)
- **Checksums**: `SHA256SUMS.txt`

## Download Site Synchronization & Post-Release Verification

`.github/workflows/pages.yml` regenerates `data/releases.json`, deploys GitHub Pages strictly from `main`, and runs a bounded post-deploy public readback check (`scripts/verify-live-pages.mjs`) against both the root page and `data/releases.json` before reporting success:

- **Manual `workflow_dispatch` on `main` (required immediately after each official release)**
- **`push` to `main`**
- **Hourly fallback `schedule` (`17 * * * *`)**

> **Why direct `release` tag-ref deploys are disabled:** GitHub Pages deployments triggered by tag-ref `release` events that reuse an already-deployed `main` commit SHA can report success while leaving origin serving the older bundle (`actions/deploy-pages#383`). Keeping deployments strictly on `main` avoids silent stale deploys without adding `actions: write` or `workflow_run` privileges.

### Standard Release Refresh Procedure

Immediately after publishing an official GitHub Release (do not wait for the hourly fallback), the existing release owner triggers a normal Pages refresh on `main` using existing repository permissions and verifies the live site:

```bash
gh workflow run pages.yml -R s1366560/agi-stack-releases --ref main
```

After the workflow (including `Verify Live Pages Readback`) completes, confirm:

1. Root page (`https://s1366560.github.io/agi-stack-releases/`) displays the new Stable version, all 6 installer links/SHA-256 hashes, `SHA256SUMS.txt` + 5 `.sig` manifests, release notes/history, and updated sync timestamp.
2. Public catalog (`https://s1366560.github.io/agi-stack-releases/data/releases.json`) matches the newly published GitHub Release (optionally verified via `node scripts/verify-live-pages.mjs --expected-latest-stable <version>`).

Installers are never committed into Git or GitHub Pages; the static site links directly to GitHub Releases assets and embeds SHA-256 hashes from `SHA256SUMS.txt` at build time so visitors never hit browser GitHub API rate limits.

## Verification

Pinned Ed25519 release signing keys are listed in [`trusted-keys.json`](trusted-keys.json).
