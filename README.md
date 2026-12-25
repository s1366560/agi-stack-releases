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

- **Automatic release event chain (`release-signal.yml` → `pages.yml` via `workflow_run` on `main`)**:
  - `.github/workflows/release-signal.yml` subscribes only to `release` events (`published`, `unpublished`, `edited`, `deleted`) with `permissions: {}` and performs no checkout, secret access, or artifact upload.
  - `.github/workflows/pages.yml` listens to `workflow_run` (`completed`) for `Release Event Signal` (running on default branch `refs/heads/main`), enforces same-repo / `event == 'release'` / `conclusion == 'success'` / exact workflow path guards, checks out only `main`, and builds strictly from this repository's official non-draft Releases and pinned `trusted-keys.json`.
  - No additional token permissions (`actions: write`, `contents: write`) or cross-repo credentials are added.
  - **Verification status**: end-to-end live `release` → `workflow_run` → `deploy-pages` same-SHA propagation is currently **UNTESTED** until the next normal official release; `Verify Live Pages Readback` will verify it automatically on that release (failing loudly instead of false-green if origin remains stale).
- **`push` to `main`**
- **Hourly fallback `schedule` (`17 * * * *`)** and **manual `workflow_dispatch` on `main`**

> **Why direct `release` tag-ref deploys are avoided:** GitHub Pages deployments triggered directly by tag-ref `release` events that reuse an already-deployed `main` commit SHA can report success while leaving origin serving the older bundle (`actions/deploy-pages#383`).

### Post-Release Live Check & Manual Fallback

After publishing an official GitHub Release, confirm that the downstream `Deploy Download Site` run (`Verify Live Pages Readback`) passes and that both `https://s1366560.github.io/agi-stack-releases/` and `https://s1366560.github.io/agi-stack-releases/data/releases.json` show the new version, all 6 installer links/SHA-256 hashes, `SHA256SUMS.txt`, and 5 `.sig` manifests. If a manual refresh on `main` is ever needed immediately:

```bash
gh workflow run pages.yml -R s1366560/agi-stack-releases --ref main
```

Optional standalone live readback check:

```bash
node scripts/verify-live-pages.mjs --expected-latest-stable <version>
```

Installers are never committed into Git or GitHub Pages; the static site links directly to GitHub Releases assets and embeds SHA-256 hashes from `SHA256SUMS.txt` at build time so visitors never hit browser GitHub API rate limits.

## Verification

Pinned Ed25519 release signing keys are listed in [`trusted-keys.json`](trusted-keys.json).
