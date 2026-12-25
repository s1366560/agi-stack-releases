#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const DEFAULT_RELEASE_REPO = 's1366560/agi-stack-releases';
export const DEFAULT_SOURCE_REPO = 's1366560/agi-stack';
const SEMVER_RE = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/;
const SHA256_LINE_RE = /^([0-9a-fA-F]{64})\s+\*?([^\s/\\][^\r\n/\\]*)$/;
const MAX_CHECKSUMS_BYTES = 262_144;

export function parseSemver(raw) {
  const m = typeof raw === 'string' ? SEMVER_RE.exec(raw.trim()) : null;
  if (!m) return null;
  const prerelease = m[4] ? m[4].split('.').filter(Boolean) : [];
  return {
    major: Number(m[1]),
    minor: Number(m[2]),
    patch: Number(m[3]),
    prerelease,
    normalized: `${m[1]}.${m[2]}.${m[3]}${prerelease.length ? `-${prerelease.join('.')}` : ''}`,
  };
}

export function compareSemver(aRaw, bRaw) {
  const a = parseSemver(aRaw);
  const b = parseSemver(bRaw);
  if (!a && !b) return 0;
  if (!a) return -1;
  if (!b) return 1;
  for (const key of ['major', 'minor', 'patch']) {
    if (a[key] !== b[key]) return a[key] > b[key] ? 1 : -1;
  }
  const aPre = a.prerelease;
  const bPre = b.prerelease;
  if (aPre.length === 0 && bPre.length === 0) return 0;
  if (aPre.length === 0) return 1;
  if (bPre.length === 0) return -1;
  const len = Math.max(aPre.length, bPre.length);
  for (let i = 0; i < len; i += 1) {
    if (i >= aPre.length) return -1;
    if (i >= bPre.length) return 1;
    const ai = aPre[i];
    const bi = bPre[i];
    if (ai === bi) continue;
    const aNum = /^\d+$/.test(ai);
    const bNum = /^\d+$/.test(bi);
    if (aNum && bNum) return BigInt(ai) > BigInt(bi) ? 1 : -1;
    if (aNum) return -1;
    if (bNum) return 1;
    return ai > bi ? 1 : -1;
  }
  return 0;
}

export function parseSha256Sums(text) {
  const map = {};
  if (typeof text !== 'string') return map;
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const m = SHA256_LINE_RE.exec(trimmed);
    if (!m) continue;
    map[m[2]] = m[1].toLowerCase();
  }
  return map;
}

export function isTrustedReleaseUrl(rawUrl, repo = DEFAULT_RELEASE_REPO) {
  if (typeof rawUrl !== 'string' || !rawUrl) return false;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' || parsed.hostname !== 'github.com') return false;
    const prefix = `/${repo}/releases/`;
    return parsed.pathname.startsWith(prefix) && !parsed.pathname.includes('..');
  } catch {
    return false;
  }
}

function pickAsset(assetMap, names, checksums, repo) {
  for (const name of names) {
    const asset = assetMap.get(name);
    if (!asset || !isTrustedReleaseUrl(asset.browser_download_url, repo)) continue;
    return {
      name: asset.name,
      url: asset.browser_download_url,
      size: typeof asset.size === 'number' && asset.size >= 0 ? asset.size : 0,
      sha256: checksums[asset.name] ?? null,
    };
  }
  return null;
}

function findMatchingAsset(assets, predicate, checksums, repo) {
  const asset = assets.find((item) => predicate(item.name) && isTrustedReleaseUrl(item.browser_download_url, repo));
  if (!asset) return null;
  return {
    name: asset.name,
    url: asset.browser_download_url,
    size: typeof asset.size === 'number' && asset.size >= 0 ? asset.size : 0,
    sha256: checksums[asset.name] ?? null,
  };
}

export function normalizeRelease(raw, { repo = DEFAULT_RELEASE_REPO, checksums = {} } = {}) {
  if (!raw || raw.draft === true) return null;
  const tag = typeof raw.tag_name === 'string' ? raw.tag_name.trim() : '';
  const parsedVer = parseSemver(tag);
  if (!parsedVer) return null;
  const version = parsedVer.normalized;
  const prerelease = raw.prerelease === true || parsedVer.prerelease.length > 0;
  const htmlUrl = isTrustedReleaseUrl(raw.html_url, repo)
    ? raw.html_url
    : `https://github.com/${repo}/releases/tag/${encodeURIComponent(tag)}`;

  const assets = Array.isArray(raw.assets) ? raw.assets : [];
  const assetMap = new Map(assets.map((a) => [a.name, a]));

  const macArmInstaller =
    pickAsset(assetMap, [`AGI-Stack-${version}-mac-arm64.dmg`], checksums, repo) ||
    findMatchingAsset(assets, (n) => /mac-arm64\.dmg$/i.test(n), checksums, repo);
  const macArmZip =
    pickAsset(assetMap, [`AGI-Stack-${version}-mac-arm64.zip`], checksums, repo) ||
    findMatchingAsset(assets, (n) => /mac-arm64\.zip$/i.test(n), checksums, repo);
  const macArmBlockmap = macArmZip ? pickAsset(assetMap, [`${macArmZip.name}.blockmap`], checksums, repo) : null;

  const macX64Installer =
    pickAsset(assetMap, [`AGI-Stack-${version}-mac-x64.dmg`], checksums, repo) ||
    findMatchingAsset(assets, (n) => /mac-x64\.dmg$/i.test(n), checksums, repo);
  const macX64Zip =
    pickAsset(assetMap, [`AGI-Stack-${version}-mac-x64.zip`], checksums, repo) ||
    findMatchingAsset(assets, (n) => /mac-x64\.zip$/i.test(n), checksums, repo);
  const macX64Blockmap = macX64Zip ? pickAsset(assetMap, [`${macX64Zip.name}.blockmap`], checksums, repo) : null;

  const winX64Installer =
    pickAsset(assetMap, [`AGI-Stack-Setup-${version}-x64.exe`], checksums, repo) ||
    findMatchingAsset(assets, (n) => /-x64\.exe$/i.test(n), checksums, repo);
  const winX64Blockmap = winX64Installer
    ? pickAsset(assetMap, [`${winX64Installer.name}.blockmap`], checksums, repo)
    : null;

  const winArmInstaller =
    pickAsset(assetMap, [`AGI-Stack-Setup-${version}-arm64.exe`], checksums, repo) ||
    findMatchingAsset(assets, (n) => /-arm64\.exe$/i.test(n), checksums, repo);
  const winArmBlockmap = winArmInstaller
    ? pickAsset(assetMap, [`${winArmInstaller.name}.blockmap`], checksums, repo)
    : null;

  const linuxX64Installer =
    pickAsset(assetMap, [`AGI-Stack-${version}-linux-x64.AppImage`], checksums, repo) ||
    findMatchingAsset(assets, (n) => /linux-x64\.AppImage$/i.test(n), checksums, repo);

  const linuxArmInstaller =
    pickAsset(assetMap, [`AGI-Stack-${version}-linux-arm64.AppImage`], checksums, repo) ||
    findMatchingAsset(assets, (n) => /linux-arm64\.AppImage$/i.test(n), checksums, repo);

  const manifestNames = [
    'latest-mac.yml',
    'latest.yml',
    'latest-arm64.yml',
    'latest-linux.yml',
    'latest-linux-arm64.yml',
  ];
  const manifests = manifestNames
    .map((name) => {
      const file = pickAsset(assetMap, [name], checksums, repo);
      if (!file) return null;
      const signature = pickAsset(assetMap, [`${name}.sig`], checksums, repo);
      return { name, file, signature };
    })
    .filter(Boolean);

  const platforms = {
    macos: {
      arm64: macArmInstaller
        ? {
            installer: macArmInstaller,
            updateArchive: macArmZip,
            blockmap: macArmBlockmap,
            manifest: manifests.find((m) => m.name === 'latest-mac.yml') ?? null,
          }
        : null,
      x64: macX64Installer
        ? {
            installer: macX64Installer,
            updateArchive: macX64Zip,
            blockmap: macX64Blockmap,
            manifest: manifests.find((m) => m.name === 'latest-mac.yml') ?? null,
          }
        : null,
    },
    windows: {
      x64: winX64Installer
        ? {
            installer: winX64Installer,
            blockmap: winX64Blockmap,
            manifest: manifests.find((m) => m.name === 'latest.yml') ?? null,
          }
        : null,
      arm64: winArmInstaller
        ? {
            installer: winArmInstaller,
            blockmap: winArmBlockmap,
            manifest: manifests.find((m) => m.name === 'latest-arm64.yml') ?? null,
          }
        : null,
    },
    linux: {
      x64: linuxX64Installer
        ? {
            installer: linuxX64Installer,
            manifest: manifests.find((m) => m.name === 'latest-linux.yml') ?? null,
          }
        : null,
      arm64: linuxArmInstaller
        ? {
            installer: linuxArmInstaller,
            manifest: manifests.find((m) => m.name === 'latest-linux-arm64.yml') ?? null,
          }
        : null,
    },
  };

  const installerCount = [
    platforms.macos.arm64,
    platforms.macos.x64,
    platforms.windows.x64,
    platforms.windows.arm64,
    platforms.linux.x64,
    platforms.linux.arm64,
  ].filter(Boolean).length;

  return {
    tag,
    version,
    channel: prerelease ? 'beta' : 'stable',
    prerelease,
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : `AGI Stack Desktop ${tag}`,
    publishedAt: typeof raw.published_at === 'string' ? raw.published_at : raw.created_at ?? null,
    url: htmlUrl,
    notes: typeof raw.body === 'string' ? raw.body.trim() : '',
    installerCount,
    platforms,
    verification: {
      checksums: pickAsset(assetMap, ['SHA256SUMS.txt'], checksums, repo),
      manifests,
    },
  };
}

export function buildCatalog({
  rawReleases = [],
  checksumsByTag = {},
  trustedKeys = {},
  repo = DEFAULT_RELEASE_REPO,
  sourceRepo = DEFAULT_SOURCE_REPO,
  generatedAt = new Date().toISOString(),
} = {}) {
  const releases = rawReleases
    .map((raw) => normalizeRelease(raw, { repo, checksums: checksumsByTag[raw?.tag_name] ?? {} }))
    .filter(Boolean)
    .sort((a, b) => {
      const cmp = compareSemver(b.version, a.version);
      if (cmp !== 0) return cmp;
      return String(b.publishedAt ?? '').localeCompare(String(a.publishedAt ?? ''));
    });

  const latestStable = releases.find((r) => !r.prerelease && r.installerCount > 0) ?? null;
  const newestBeta = releases.find((r) => r.prerelease && r.installerCount > 0) ?? null;
  const latestBeta =
    newestBeta && (!latestStable || compareSemver(newestBeta.version, latestStable.version) > 0)
      ? newestBeta
      : null;

  const keys = Object.entries(trustedKeys ?? {}).map(([keyId, entry]) => ({
    keyId,
    publicKeyEd25519: entry?.public_key_ed25519 ?? '',
    label: entry?.label ?? '',
  }));

  return {
    schemaVersion: 1,
    generatedAt,
    releaseRepo: repo,
    sourceRepo,
    releasesUrl: `https://github.com/${repo}/releases`,
    sourceUrl: `https://github.com/${sourceRepo}`,
    trustedKeys: keys,
    latestStable,
    latestBeta,
    releases,
  };
}

export function buildSiteDist({ siteDir, outDir, catalog }) {
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(path.join(outDir, 'data'), { recursive: true });
  fs.cpSync(siteDir, outDir, { recursive: true });
  const catalogPath = path.join(outDir, 'data', 'releases.json');
  const catalogJson = `${JSON.stringify(catalog, null, 2)}\n`;
  fs.writeFileSync(catalogPath, catalogJson, 'utf8');
  fs.writeFileSync(path.join(outDir, '.nojekyll'), '', 'utf8');
  return {
    catalogPath,
    catalogSha256: crypto.createHash('sha256').update(catalogJson, 'utf8').digest('hex'),
    bytes: Buffer.byteLength(catalogJson, 'utf8'),
  };
}

async function fetchJson(url, headers) {
  const res = await fetch(url, { headers, redirect: 'follow' });
  if (!res.ok) {
    throw new Error(`GitHub API request failed (${res.status} ${res.statusText}) for ${url}`);
  }
  return res.json();
}

async function fetchAllReleases(repo, token) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'agi-stack-releases-pages-sync',
    'X-GitHub-Api-Version': '2022-11-28',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  const all = [];
  for (let page = 1; page <= 10; page += 1) {
    const url = `https://api.github.com/repos/${repo}/releases?per_page=100&page=${page}`;
    const batch = await fetchJson(url, headers);
    if (!Array.isArray(batch) || batch.length === 0) break;
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all;
}

async function fetchChecksumsForReleases(rawReleases, repo, token) {
  const checksumsByTag = {};
  const headers = {
    'User-Agent': 'agi-stack-releases-pages-sync',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  const candidates = rawReleases
    .filter((r) => r && r.draft !== true && typeof r.tag_name === 'string')
    .slice(0, 12);

  for (const rel of candidates) {
    const asset = Array.isArray(rel.assets) ? rel.assets.find((a) => a.name === 'SHA256SUMS.txt') : null;
    if (!asset || !isTrustedReleaseUrl(asset.browser_download_url, repo)) continue;
    try {
      const res = await fetch(asset.browser_download_url, { headers, redirect: 'follow' });
      if (!res.ok) continue;
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.byteLength > MAX_CHECKSUMS_BYTES) continue;
      checksumsByTag[rel.tag_name] = parseSha256Sums(buf.toString('utf8'));
    } catch {
      // Non-fatal: release page still renders download links even if checksum fetch fails.
    }
  }
  return checksumsByTag;
}

async function runCli() {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const repo = process.env.GITHUB_REPOSITORY || DEFAULT_RELEASE_REPO;
  const sourceRepo = process.env.SOURCE_REPOSITORY || DEFAULT_SOURCE_REPO;
  const token = process.env.GITHUB_TOKEN || '';
  const offline = process.argv.includes('--offline');
  const outArgIdx = process.argv.indexOf('--out');
  const outDir = outArgIdx >= 0 && process.argv[outArgIdx + 1]
    ? path.resolve(process.argv[outArgIdx + 1])
    : path.join(rootDir, 'dist');
  const summaryArgIdx = process.argv.indexOf('--summary-out');
  const summaryOut = summaryArgIdx >= 0 && process.argv[summaryArgIdx + 1]
    ? path.resolve(process.argv[summaryArgIdx + 1])
    : '';

  const trustedKeysPath = path.join(rootDir, 'trusted-keys.json');
  const trustedKeys = fs.existsSync(trustedKeysPath)
    ? JSON.parse(fs.readFileSync(trustedKeysPath, 'utf8'))
    : {};

  let rawReleases = [];
  let checksumsByTag = {};
  if (!offline) {
    rawReleases = await fetchAllReleases(repo, token);
    checksumsByTag = await fetchChecksumsForReleases(rawReleases, repo, token);
  }

  const catalog = buildCatalog({
    rawReleases,
    checksumsByTag,
    trustedKeys,
    repo,
    sourceRepo,
  });

  const distMeta = buildSiteDist({
    siteDir: path.join(rootDir, 'site'),
    outDir,
    catalog,
  });

  const summary = {
    ok: true,
    outDir,
    generatedAt: catalog.generatedAt,
    releaseCount: catalog.releases.length,
    latestStable: catalog.latestStable?.version ?? null,
    latestBeta: catalog.latestBeta?.version ?? null,
    trustedKeyCount: catalog.trustedKeys.length,
    catalogSha256: distMeta.catalogSha256,
  };
  const summaryLine = `${JSON.stringify(summary)}\n`;
  if (summaryOut) {
    fs.mkdirSync(path.dirname(summaryOut), { recursive: true });
    fs.writeFileSync(summaryOut, summaryLine, 'utf8');
  }
  process.stdout.write(summaryLine);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCli().catch((err) => {
    process.stderr.write(`ERROR: ${err instanceof Error ? err.message : String(err)}\n`);
    process.exitCode = 1;
  });
}
