#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const DEFAULT_SITE_URL = 'https://s1366560.github.io/agi-stack-releases/';
export const DEFAULT_RELEASE_REPO = 's1366560/agi-stack-releases';

const DIAGNOSTIC_HEADERS = [
  'date',
  'last-modified',
  'etag',
  'age',
  'cache-control',
  'x-cache',
  'x-cache-hits',
  'x-origin-cache',
  'x-proxy-cache',
  'x-github-request-id',
  'content-length',
];

function normalizeSiteUrl(raw) {
  const value = typeof raw === 'string' && raw.trim() ? raw.trim() : DEFAULT_SITE_URL;
  const parsed = new URL(value);
  if (!parsed.pathname.endsWith('/')) {
    parsed.pathname = `${parsed.pathname}/`;
  }
  return parsed.toString();
}

function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function extractHeaders(headersLike) {
  const picked = {};
  if (!headersLike) return picked;
  if (typeof headersLike.get === 'function') {
    for (const key of DIAGNOSTIC_HEADERS) {
      const val = headersLike.get(key);
      if (val !== null && val !== undefined && val !== '') picked[key] = val;
    }
    return picked;
  }
  for (const [k, v] of Object.entries(headersLike)) {
    const lower = k.toLowerCase();
    if (DIAGNOSTIC_HEADERS.includes(lower) && v !== null && v !== undefined && v !== '') {
      picked[lower] = String(v);
    }
  }
  return picked;
}

function isRootHtmlValid(rootRes) {
  if (!rootRes || !rootRes.ok || typeof rootRes.text !== 'string') return false;
  return rootRes.text.includes('./app.js') && rootRes.text.includes('AGI Stack Desktop');
}

export function evaluateLiveProbe({ expected = {}, catalogRes, rootRes }) {
  const diagnostics = extractHeaders(catalogRes?.headers);
  const rootDiagnostics = {
    status: rootRes?.status ?? 0,
    ok: isRootHtmlValid(rootRes),
    headers: extractHeaders(rootRes?.headers),
    ...(rootRes?.error ? { error: rootRes.error } : {}),
  };

  const base = {
    passed: false,
    status: 'unknown',
    reason: '',
    live: null,
    diagnostics,
    root: rootDiagnostics,
  };

  if (!catalogRes || !catalogRes.ok) {
    return {
      ...base,
      status: 'catalog_http_error',
      reason: catalogRes?.error
        ? `Catalog request failed: ${catalogRes.error}`
        : `Catalog request returned HTTP ${catalogRes?.status ?? 0}`,
    };
  }

  let parsed;
  try {
    parsed = JSON.parse(catalogRes.text);
  } catch (err) {
    return {
      ...base,
      status: 'catalog_invalid_json',
      reason: `Catalog JSON parse failed: ${err instanceof Error ? err.message : String(err)}`,
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      ...base,
      status: 'catalog_schema_error',
      reason: 'Catalog response is not a JSON object',
    };
  }

  const liveGeneratedMs = typeof parsed.generatedAt === 'string' ? Date.parse(parsed.generatedAt) : Number.NaN;
  const live = {
    schemaVersion: parsed.schemaVersion ?? null,
    releaseRepo: parsed.releaseRepo ?? null,
    generatedAt: parsed.generatedAt ?? null,
    latestStable: parsed.latestStable?.version ?? null,
    latestBeta: parsed.latestBeta?.version ?? null,
    releaseCount: Array.isArray(parsed.releases) ? parsed.releases.length : null,
    installerCount: parsed.latestStable?.installerCount ?? null,
    catalogSha256: catalogRes.sha256 ?? sha256Hex(catalogRes.text),
  };

  if (
    parsed.schemaVersion !== 1 ||
    !Array.isArray(parsed.releases) ||
    !Number.isFinite(liveGeneratedMs) ||
    (expected.releaseRepo && parsed.releaseRepo !== expected.releaseRepo)
  ) {
    return {
      ...base,
      live,
      status: 'catalog_schema_error',
      reason: `Live catalog schema/repo check failed (schemaVersion=${parsed.schemaVersion}, releaseRepo=${parsed.releaseRepo}, generatedAt=${parsed.generatedAt})`,
    };
  }

  const expectedGeneratedMs =
    typeof expected.generatedAt === 'string' && expected.generatedAt
      ? Date.parse(expected.generatedAt)
      : Number.NaN;

  if (Number.isFinite(expectedGeneratedMs) && liveGeneratedMs < expectedGeneratedMs) {
    return {
      ...base,
      live,
      status: 'stale_catalog',
      reason: `Live catalog generatedAt (${live.generatedAt}) is older than expected (${expected.generatedAt}); live latestStable=${live.latestStable ?? 'none'} vs expected=${expected.latestStable ?? 'none'}`,
    };
  }

  if (!rootDiagnostics.ok) {
    return {
      ...base,
      live,
      status: 'root_page_invalid',
      reason: rootRes?.error
        ? `Root page request failed: ${rootRes.error}`
        : `Root page check failed (HTTP ${rootRes?.status ?? 0})`,
    };
  }

  if (Number.isFinite(expectedGeneratedMs) && liveGeneratedMs > expectedGeneratedMs) {
    if (parsed.latestStable && !(parsed.latestStable.installerCount > 0)) {
      return {
        ...base,
        live,
        status: 'missing_installers',
        reason: `Newer live catalog (${live.generatedAt}) has latestStable=${live.latestStable} with 0 installers`,
      };
    }
    return {
      ...base,
      live,
      passed: true,
      status: 'superseded',
      reason: `Live catalog (${live.generatedAt}, latestStable=${live.latestStable ?? 'none'}) is newer than this build (${expected.generatedAt})`,
    };
  }

  if (expected.catalogSha256 && live.catalogSha256 !== expected.catalogSha256) {
    return {
      ...base,
      live,
      status: 'digest_mismatch',
      reason: `Live catalog SHA-256 (${live.catalogSha256}) does not match expected (${expected.catalogSha256})`,
    };
  }

  if (expected.latestStable !== undefined && live.latestStable !== expected.latestStable) {
    return {
      ...base,
      live,
      status: 'version_mismatch',
      reason: `Live latestStable (${live.latestStable ?? 'none'}) does not match expected (${expected.latestStable ?? 'none'})`,
    };
  }

  if (expected.latestBeta !== undefined && live.latestBeta !== expected.latestBeta) {
    return {
      ...base,
      live,
      status: 'beta_mismatch',
      reason: `Live latestBeta (${live.latestBeta ?? 'none'}) does not match expected (${expected.latestBeta ?? 'none'})`,
    };
  }

  if (expected.releaseCount !== undefined && expected.releaseCount !== null && live.releaseCount !== expected.releaseCount) {
    return {
      ...base,
      live,
      status: 'release_count_mismatch',
      reason: `Live releaseCount (${live.releaseCount}) does not match expected (${expected.releaseCount})`,
    };
  }

  if (parsed.latestStable && !(parsed.latestStable.installerCount > 0)) {
    return {
      ...base,
      live,
      status: 'missing_installers',
      reason: `Live latestStable (${live.latestStable}) reports 0 installers`,
    };
  }

  return {
    ...base,
    live,
    passed: true,
    status: 'matched',
    reason: `Live catalog verified (generatedAt=${live.generatedAt}, latestStable=${live.latestStable ?? 'none'}, releases=${live.releaseCount})`,
  };
}

async function fetchPublicText(url, { fetchImpl, requestTimeoutMs }) {
  try {
    const res = await fetchImpl(url, {
      method: 'GET',
      redirect: 'follow',
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache',
        Pragma: 'no-cache',
        'User-Agent': 'agi-stack-releases-pages-verifier',
      },
      signal: typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(requestTimeoutMs) : undefined,
    });
    const text = await res.text();
    return {
      ok: res.ok,
      status: res.status,
      text,
      sha256: sha256Hex(text),
      headers: extractHeaders(res.headers),
    };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      text: '',
      sha256: '',
      headers: {},
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function verifyLivePages({
  siteUrl = DEFAULT_SITE_URL,
  expected = {},
  initialDelayMs = 5_000,
  intervalMs = 15_000,
  timeoutMs = 180_000,
  requestTimeoutMs = 15_000,
  fetchImpl = globalThis.fetch,
  sleepImpl = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  nowImpl = () => Date.now(),
  onAttempt = null,
} = {}) {
  const normalizedSiteUrl = normalizeSiteUrl(siteUrl);
  const catalogUrl = new URL('data/releases.json', normalizedSiteUrl).toString();
  const startedAt = nowImpl();
  const deadline = startedAt + Math.max(0, timeoutMs);

  const initialWait = Math.min(Math.max(0, initialDelayMs), Math.max(0, deadline - nowImpl()));
  if (initialWait > 0) {
    await sleepImpl(initialWait);
  }

  let attempts = 0;
  let lastEvaluation = null;

  while (true) {
    attempts += 1;
    const [catalogRes, rootRes] = await Promise.all([
      fetchPublicText(catalogUrl, { fetchImpl, requestTimeoutMs }),
      fetchPublicText(normalizedSiteUrl, { fetchImpl, requestTimeoutMs }),
    ]);

    lastEvaluation = evaluateLiveProbe({ expected, catalogRes, rootRes });
    if (typeof onAttempt === 'function') {
      onAttempt({ attempt: attempts, elapsedMs: nowImpl() - startedAt, evaluation: lastEvaluation });
    }

    if (lastEvaluation.passed) {
      return {
        ok: true,
        attempts,
        elapsedMs: nowImpl() - startedAt,
        verifiedAt: new Date(nowImpl()).toISOString(),
        siteUrl: normalizedSiteUrl,
        catalogUrl,
        expected,
        evaluation: lastEvaluation,
      };
    }

    const remainingMs = deadline - nowImpl();
    if (remainingMs <= 0) {
      break;
    }
    const waitMs = Math.min(Math.max(1, intervalMs), remainingMs);
    await sleepImpl(waitMs);
  }

  return {
    ok: false,
    attempts,
    elapsedMs: nowImpl() - startedAt,
    verifiedAt: new Date(nowImpl()).toISOString(),
    siteUrl: normalizedSiteUrl,
    catalogUrl,
    expected,
    evaluation: lastEvaluation,
  };
}

export function formatVerificationReport(result) {
  const ev = result?.evaluation ?? {};
  const live = ev.live ?? {};
  const exp = result?.expected ?? {};
  const diag = ev.diagnostics ?? {};
  const repo = exp.releaseRepo || DEFAULT_RELEASE_REPO;
  const heading = result.ok
    ? `### GitHub Pages Live Readback: PASS (\`${ev.status}\`)`
    : `### GitHub Pages Live Readback: FAIL (\`${ev.status}\`)`;

  const lines = [
    heading,
    '',
    `- **Site URL**: ${result.siteUrl}`,
    `- **Catalog URL**: ${result.catalogUrl}`,
    `- **Verified At (UTC)**: \`${result.verifiedAt}\``,
    `- **Attempts / Elapsed**: ${result.attempts} attempt(s) in ${(result.elapsedMs / 1000).toFixed(1)}s`,
    `- **Detail**: ${ev.reason || 'n/a'}`,
    '',
    '| Field | Expected | Live |',
    '| --- | --- | --- |',
    `| \`generatedAt\` | \`${exp.generatedAt ?? 'any'}\` | \`${live.generatedAt ?? 'n/a'}\` |`,
    `| \`latestStable\` | \`${exp.latestStable ?? 'none'}\` | \`${live.latestStable ?? 'none'}\` |`,
    `| \`latestBeta\` | \`${exp.latestBeta ?? 'none'}\` | \`${live.latestBeta ?? 'none'}\` |`,
    `| \`releaseCount\` | \`${exp.releaseCount ?? 'any'}\` | \`${live.releaseCount ?? 'n/a'}\` |`,
    `| \`catalogSha256\` | \`${exp.catalogSha256 ? exp.catalogSha256.slice(0, 16) + '...' : 'any'}\` | \`${live.catalogSha256 ? live.catalogSha256.slice(0, 16) + '...' : 'n/a'}\` |`,
    '',
    '**HTTP / CDN Diagnostics (`data/releases.json`)**:',
    ...DIAGNOSTIC_HEADERS.filter((k) => diag[k] !== undefined).map((k) => `- \`${k}\`: \`${diag[k]}\``),
    `- root page (\`/\`): HTTP \`${ev.root?.status ?? 0}\`, ok=\`${Boolean(ev.root?.ok)}\`, \`last-modified\`=\`${ev.root?.headers?.['last-modified'] ?? 'n/a'}\``,
  ];

  if (!result.ok) {
    lines.push(
      '',
      '**Recovery Action**:',
      `- Trigger a fresh branch-ref Pages deployment: \`gh workflow run pages.yml -R ${repo} --ref main\``,
      '- Note: if `last-modified` remained pinned to an older run despite `actions/deploy-pages` reporting success, check GitHub Pages silent deployment deduplication (`actions/deploy-pages#383`) or CDN purge delay.',
    );
  }

  return `${lines.join('\n')}\n`;
}

export function parseCliArgs(argv) {
  const getFlag = (name) => {
    const idx = argv.indexOf(name);
    if (idx < 0) return undefined;
    if (idx + 1 >= argv.length || argv[idx + 1].startsWith('--')) {
      throw new Error(`Missing value for ${name}`);
    }
    return argv[idx + 1];
  };

  const parseNumberFlag = (name, fallback) => {
    const raw = getFlag(name);
    if (raw === undefined || raw === '') return fallback;
    const n = Number(raw);
    if (!Number.isFinite(n) || n < 0) {
      throw new Error(`Invalid numeric value for ${name}: ${raw}`);
    }
    return n;
  };

  const expected = {
    releaseRepo: getFlag('--repo') || DEFAULT_RELEASE_REPO,
  };

  const generatedAt = getFlag('--expected-generated-at');
  if (generatedAt !== undefined && generatedAt !== '') expected.generatedAt = generatedAt;

  const latestStable = getFlag('--expected-latest-stable');
  if (latestStable !== undefined) expected.latestStable = latestStable === '' ? null : latestStable;

  const latestBeta = getFlag('--expected-latest-beta');
  if (latestBeta !== undefined) expected.latestBeta = latestBeta === '' ? null : latestBeta;

  const releaseCountRaw = getFlag('--expected-release-count');
  if (releaseCountRaw !== undefined && releaseCountRaw !== '') {
    expected.releaseCount = parseNumberFlag('--expected-release-count', 0);
  }

  const expectedSha = getFlag('--expected-sha256');
  if (expectedSha !== undefined && expectedSha !== '') expected.catalogSha256 = expectedSha.toLowerCase();

  return {
    siteUrl: normalizeSiteUrl(getFlag('--site-url') || DEFAULT_SITE_URL),
    expected,
    initialDelayMs: parseNumberFlag('--initial-delay-seconds', 5) * 1000,
    intervalMs: parseNumberFlag('--interval-seconds', 15) * 1000,
    timeoutMs: parseNumberFlag('--timeout-seconds', 180) * 1000,
    requestTimeoutMs: parseNumberFlag('--request-timeout-seconds', 15) * 1000,
    summaryFile: getFlag('--summary-file') || '',
  };
}

async function runCli() {
  const opts = parseCliArgs(process.argv.slice(2));
  const result = await verifyLivePages({
    ...opts,
    onAttempt: ({ attempt, elapsedMs, evaluation }) => {
      const line = JSON.stringify({
        attempt,
        elapsedSeconds: Number((elapsedMs / 1000).toFixed(1)),
        status: evaluation.status,
        passed: evaluation.passed,
        liveGeneratedAt: evaluation.live?.generatedAt ?? null,
        liveLatestStable: evaluation.live?.latestStable ?? null,
        lastModified: evaluation.diagnostics?.['last-modified'] ?? null,
        xCache: evaluation.diagnostics?.['x-cache'] ?? null,
        xOriginCache: evaluation.diagnostics?.['x-origin-cache'] ?? null,
      });
      process.stdout.write(`${line}\n`);
    },
  });

  const report = formatVerificationReport(result);
  process.stdout.write(`\n${report}`);
  if (opts.summaryFile) {
    fs.appendFileSync(opts.summaryFile, `\n${report}\n`, 'utf8');
  }

  if (!result.ok) {
    process.exitCode = 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCli().catch((err) => {
    process.stderr.write(`ERROR: ${err instanceof Error ? err.message : String(err)}\n`);
    process.exitCode = 1;
  });
}
