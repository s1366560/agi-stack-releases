import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  DEFAULT_RELEASE_REPO,
  buildCatalog,
  buildSiteDist,
  compareSemver,
  isTrustedReleaseUrl,
  normalizeRelease,
  parseSha256Sums,
} from './sync-releases.mjs';

const REPO = DEFAULT_RELEASE_REPO;

function makeFullRelease(version, { prerelease = false, draft = false, publishedAt = '2026-12-22T07:00:00Z' } = {}) {
  const tag = `v${version}`;
  const base = `https://github.com/${REPO}/releases/download/${tag}`;
  const names = [
    `AGI-Stack-${version}-mac-arm64.dmg`,
    `AGI-Stack-${version}-mac-arm64.zip`,
    `AGI-Stack-${version}-mac-arm64.zip.blockmap`,
    `AGI-Stack-${version}-mac-x64.dmg`,
    `AGI-Stack-${version}-mac-x64.zip`,
    `AGI-Stack-${version}-mac-x64.zip.blockmap`,
    `AGI-Stack-Setup-${version}-x64.exe`,
    `AGI-Stack-Setup-${version}-x64.exe.blockmap`,
    `AGI-Stack-Setup-${version}-arm64.exe`,
    `AGI-Stack-Setup-${version}-arm64.exe.blockmap`,
    `AGI-Stack-${version}-linux-x64.AppImage`,
    `AGI-Stack-${version}-linux-arm64.AppImage`,
    'latest-mac.yml',
    'latest-mac.yml.sig',
    'latest.yml',
    'latest.yml.sig',
    'latest-arm64.yml',
    'latest-arm64.yml.sig',
    'latest-linux.yml',
    'latest-linux.yml.sig',
    'latest-linux-arm64.yml',
    'latest-linux-arm64.yml.sig',
    'SHA256SUMS.txt',
  ];

  return {
    tag_name: tag,
    name: `AGI Stack Desktop ${tag}`,
    draft,
    prerelease,
    published_at: publishedAt,
    html_url: `https://github.com/${REPO}/releases/tag/${tag}`,
    body: `Release notes for ${tag}\n- Differential updates enabled`,
    assets: names.map((name, idx) => ({
      name,
      size: 1024 * (idx + 1),
      browser_download_url: `${base}/${name}`,
    })),
  };
}

test('compareSemver orders stable and prerelease versions by SemVer 2.0.0 rules', () => {
  assert.equal(compareSemver('0.2.0', '0.2.0'), 0);
  assert.equal(compareSemver('0.3.0', '0.2.9'), 1);
  assert.equal(compareSemver('0.2.0', '0.2.0-beta.1'), 1);
  assert.equal(compareSemver('0.2.0-beta.10', '0.2.0-beta.2'), 1);
  assert.equal(compareSemver('0.2.0-rc.1', '0.2.0-beta.9'), 1);
  assert.equal(compareSemver('0.2.0-beta.1', '0.2.0'), -1);
});

test('parseSha256Sums parses valid checksum lines and skips malformed or path-traversal entries', () => {
  const validHash = 'a'.repeat(64);
  const hashB = 'B'.repeat(64);
  const parsed = parseSha256Sums([
    `${validHash}  AGI-Stack-0.2.0-mac-arm64.dmg`,
    `${hashB} *AGI-Stack-Setup-0.2.0-x64.exe`,
    `${validHash}  ../evil.exe`,
    'not-a-hash  file.txt',
    '',
  ].join('\n'));

  assert.deepEqual(parsed, {
    'AGI-Stack-0.2.0-mac-arm64.dmg': validHash,
    'AGI-Stack-Setup-0.2.0-x64.exe': 'b'.repeat(64),
  });
});

test('isTrustedReleaseUrl allows only HTTPS release paths on target repo', () => {
  assert.equal(isTrustedReleaseUrl(`https://github.com/${REPO}/releases/download/v0.2.0/a.dmg`, REPO), true);
  assert.equal(isTrustedReleaseUrl(`http://github.com/${REPO}/releases/download/v0.2.0/a.dmg`, REPO), false);
  assert.equal(isTrustedReleaseUrl(`https://evil.example/${REPO}/releases/download/v0.2.0/a.dmg`, REPO), false);
  assert.equal(isTrustedReleaseUrl(`https://github.com/${REPO}/releases/../evil`, REPO), false);
});

test('buildCatalog handles empty releases cleanly while preserving trusted keys', () => {
  const catalog = buildCatalog({
    rawReleases: [],
    trustedKeys: {
      '122cd1cfb6d574593dc12b2e17e644de': {
        public_key_ed25519: 'cGh05tfarb7KQCEU9AcepCLhCs6iAgKsxg1FTnl5VkQ=',
        label: 'AGI Stack Desktop Release Key (2026-12)',
      },
    },
    generatedAt: '2026-12-22T07:00:00.000Z',
  });

  assert.equal(catalog.releaseRepo, REPO);
  assert.equal(catalog.latestStable, null);
  assert.equal(catalog.latestBeta, null);
  assert.deepEqual(catalog.releases, []);
  assert.equal(catalog.trustedKeys.length, 1);
  assert.equal(catalog.trustedKeys[0].keyId, '122cd1cfb6d574593dc12b2e17e644de');
});

test('buildCatalog maps all 6 architectures, separates stable/beta, filters drafts, and binds SHA256SUMS', () => {
  const dmgHash = '1'.repeat(64);
  const exeHash = '2'.repeat(64);
  const rawReleases = [
    makeFullRelease('0.2.0-beta.1', { prerelease: true, publishedAt: '2026-12-20T00:00:00Z' }),
    makeFullRelease('0.2.0', { prerelease: false, publishedAt: '2026-12-21T00:00:00Z' }),
    makeFullRelease('0.3.0-beta.1', { prerelease: true, publishedAt: '2026-12-22T00:00:00Z' }),
    makeFullRelease('0.4.0', { draft: true, publishedAt: '2026-12-23T00:00:00Z' }),
  ];

  const catalog = buildCatalog({
    rawReleases,
    checksumsByTag: {
      'v0.2.0': {
        'AGI-Stack-0.2.0-mac-arm64.dmg': dmgHash,
        'AGI-Stack-Setup-0.2.0-x64.exe': exeHash,
      },
    },
  });

  assert.equal(catalog.releases.length, 3);
  assert.equal(catalog.latestStable?.version, '0.2.0');
  assert.equal(catalog.latestBeta?.version, '0.3.0-beta.1');

  const stable = catalog.latestStable;
  assert.equal(stable.installerCount, 6);
  assert.equal(stable.platforms.macos.arm64.installer.name, 'AGI-Stack-0.2.0-mac-arm64.dmg');
  assert.equal(stable.platforms.macos.arm64.installer.sha256, dmgHash);
  assert.equal(stable.platforms.macos.arm64.updateArchive.name, 'AGI-Stack-0.2.0-mac-arm64.zip');
  assert.equal(stable.platforms.macos.arm64.blockmap.name, 'AGI-Stack-0.2.0-mac-arm64.zip.blockmap');
  assert.equal(stable.platforms.windows.x64.installer.sha256, exeHash);
  assert.equal(stable.platforms.windows.arm64.installer.name, 'AGI-Stack-Setup-0.2.0-arm64.exe');
  assert.equal(stable.platforms.linux.x64.installer.name, 'AGI-Stack-0.2.0-linux-x64.AppImage');
  assert.equal(stable.platforms.linux.arm64.installer.name, 'AGI-Stack-0.2.0-linux-arm64.AppImage');
  assert.equal(stable.verification.checksums.name, 'SHA256SUMS.txt');
  assert.equal(stable.verification.manifests.length, 5);
});

test('buildCatalog hides older beta once newer stable ships', () => {
  const catalog = buildCatalog({
    rawReleases: [
      makeFullRelease('0.2.0-beta.2', { prerelease: true }),
      makeFullRelease('0.2.0', { prerelease: false }),
    ],
  });
  assert.equal(catalog.latestStable?.version, '0.2.0');
  assert.equal(catalog.latestBeta, null);
});

test('normalizeRelease ignores untrusted asset URLs', () => {
  const rel = makeFullRelease('0.2.0');
  rel.assets[0].browser_download_url = 'https://evil.example/AGI-Stack-0.2.0-mac-arm64.dmg';
  const normalized = normalizeRelease(rel);
  assert.equal(normalized.platforms.macos.arm64, null);
  assert.equal(normalized.installerCount, 5);
});

test('buildSiteDist copies static assets, writes releases.json and .nojekyll, and returns catalog SHA-256 metadata', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'agi-pages-test-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const siteDir = path.join(tmp, 'site');
  const outDir = path.join(tmp, 'dist');
  fs.mkdirSync(siteDir, { recursive: true });
  fs.writeFileSync(path.join(siteDir, 'index.html'), '<h1>AGI Stack</h1>', 'utf8');

  const catalog = buildCatalog({ rawReleases: [], generatedAt: '2026-12-25T04:01:13.626Z' });
  const distMeta = buildSiteDist({ siteDir, outDir, catalog });

  assert.equal(fs.existsSync(path.join(outDir, 'index.html')), true);
  assert.equal(fs.existsSync(path.join(outDir, '.nojekyll')), true);
  const rawJson = fs.readFileSync(path.join(outDir, 'data', 'releases.json'), 'utf8');
  const written = JSON.parse(rawJson);
  assert.equal(written.releaseRepo, REPO);
  assert.equal(distMeta.catalogPath, path.join(outDir, 'data', 'releases.json'));
  assert.equal(distMeta.bytes, Buffer.byteLength(rawJson, 'utf8'));
  assert.match(distMeta.catalogSha256, /^[0-9a-f]{64}$/);
});

