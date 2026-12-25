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

## Automated Download Site Synchronization

`.github/workflows/pages.yml` automatically regenerates `data/releases.json`, deploys GitHub Pages, and verifies the live public `data/releases.json` and root page before marking the run successful:

- `release` events (`published`, `unpublished`, `edited`, `deleted`) re-dispatch `pages.yml` via `workflow_dispatch` on `main` (avoiding GitHub Pages silent same-SHA drop on tag-ref `release` deploys, `actions/deploy-pages#383`)
- `push` to `main`
- Scheduled refresh every 6 hours and manual `workflow_dispatch`

Installers are never committed into Git or GitHub Pages; the static site links directly to GitHub Releases assets and embeds SHA-256 hashes from `SHA256SUMS.txt` at build time so visitors never hit browser GitHub API rate limits.

## Verification

Pinned Ed25519 release signing keys are listed in [`trusted-keys.json`](trusted-keys.json).
