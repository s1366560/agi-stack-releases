import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  evaluateLiveProbe,
  formatVerificationReport,
  parseCliArgs,
  verifyLivePages,
} from './verify-live-pages.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = 's1366560/agi-stack-releases';
const SAMPLE_HTML = '<!doctype html><html><head><title>AGI Stack Desktop — Official Downloads</title></head><body><script type="module" src="./app.js"></script></body></html>';

function makeCatalogText({
  generatedAt = '2026-12-25T04:01:13.626Z',
  latestStableVersion = '0.3.0',
  latestBetaVersion = null,
  releaseCount = 3,
  installerCount = 6,
  releaseRepo = REPO,
} = {}) {
  const releases = [];
  if (latestStableVersion) {
    releases.push({
      tag: `v${latestStableVersion}`,
      version: latestStableVersion,
      channel: 'stable',
      prerelease: false,
      installerCount,
    });
  }
  while (releases.length < releaseCount) {
    releases.push({
      tag: `v0.1.${releases.length}`,
      version: `0.1.${releases.length}`,
      channel: 'stable',
      prerelease: false,
      installerCount: 6,
    });
  }
  const catalog = {
    schemaVersion: 1,
    generatedAt,
    releaseRepo,
    latestStable: latestStableVersion
      ? { tag: `v${latestStableVersion}`, version: latestStableVersion, installerCount }
      : null,
    latestBeta: latestBetaVersion
      ? { tag: `v${latestBetaVersion}`, version: latestBetaVersion, installerCount }
      : null,
    releases,
  };
  const text = `${JSON.stringify(catalog, null, 2)}\n`;
  const sha256 = crypto.createHash('sha256').update(text, 'utf8').digest('hex');
  return { catalog, text, sha256 };
}

function makeResponse({ status = 200, text = '', headers = {} } = {}) {
  return {
    ok: status >= 200 && status < 300,
    status,
    text,
    sha256: crypto.createHash('sha256').update(text, 'utf8').digest('hex'),
    headers,
  };
}

test('evaluateLiveProbe passes when live releases.json and root HTML match expected build', () => {
  const { text, sha256 } = makeCatalogText({
    generatedAt: '2026-12-25T04:01:13.626Z',
    latestStableVersion: '0.3.0',
    releaseCount: 3,
  });

  const result = evaluateLiveProbe({
    expected: {
      releaseRepo: REPO,
      generatedAt: '2026-12-25T04:01:13.626Z',
      latestStable: '0.3.0',
      latestBeta: null,
      releaseCount: 3,
      catalogSha256: sha256,
    },
    catalogRes: makeResponse({
      text,
      headers: {
        'last-modified': 'Fri, 25 Dec 2026 04:01:45 GMT',
        etag: '"6b2dea99-d328"',
        'x-cache': 'MISS',
        age: '0',
      },
    }),
    rootRes: makeResponse({ text: SAMPLE_HTML }),
  });

  assert.equal(result.passed, true);
  assert.equal(result.status, 'matched');
  assert.equal(result.live.latestStable, '0.3.0');
  assert.equal(result.live.releaseCount, 3);
  assert.equal(result.diagnostics['last-modified'], 'Fri, 25 Dec 2026 04:01:45 GMT');
});

test('evaluateLiveProbe detects stale GitHub Pages origin after silently dropped release deploy', () => {
  const expectedCatalog = makeCatalogText({
    generatedAt: '2026-12-25T04:01:13.626Z',
    latestStableVersion: '0.3.0',
    releaseCount: 3,
  });
  const staleLive = makeCatalogText({
    generatedAt: '2026-12-25T00:35:53.670Z',
    latestStableVersion: '0.2.0',
    releaseCount: 2,
  });

  const result = evaluateLiveProbe({
    expected: {
      releaseRepo: REPO,
      generatedAt: '2026-12-25T04:01:13.626Z',
      latestStable: '0.3.0',
      latestBeta: null,
      releaseCount: 3,
      catalogSha256: expectedCatalog.sha256,
    },
    catalogRes: makeResponse({
      text: staleLive.text,
      headers: {
        'last-modified': 'Fri, 25 Dec 2026 00:36:09 GMT',
        etag: '"6b2dba79-9e88"',
        'x-cache': 'MISS',
        'x-origin-cache': 'HIT',
      },
    }),
    rootRes: makeResponse({ text: SAMPLE_HTML }),
  });

  assert.equal(result.passed, false);
  assert.equal(result.status, 'stale_catalog');
  assert.equal(result.live.latestStable, '0.2.0');
  assert.match(result.reason, /older than expected/i);
});

test('evaluateLiveProbe accepts a strictly newer live catalog when superseded by a newer deploy', () => {
  const olderExpected = makeCatalogText({
    generatedAt: '2026-12-25T04:01:13.626Z',
    latestStableVersion: '0.3.0',
    releaseCount: 3,
  });
  const newerLive = makeCatalogText({
    generatedAt: '2026-12-25T04:02:05.000Z',
    latestStableVersion: '0.3.0',
    releaseCount: 3,
  });

  const result = evaluateLiveProbe({
    expected: {
      releaseRepo: REPO,
      generatedAt: '2026-12-25T04:01:13.626Z',
      latestStable: '0.3.0',
      latestBeta: null,
      releaseCount: 3,
      catalogSha256: olderExpected.sha256,
    },
    catalogRes: makeResponse({ text: newerLive.text }),
    rootRes: makeResponse({ text: SAMPLE_HTML }),
  });

  assert.equal(result.passed, true);
  assert.equal(result.status, 'superseded');
});

test('evaluateLiveProbe rejects digest mismatch and invalid root HTML', () => {
  const { text } = makeCatalogText({
    generatedAt: '2026-12-25T04:01:13.626Z',
    latestStableVersion: '0.3.0',
    releaseCount: 3,
  });

  const badDigest = evaluateLiveProbe({
    expected: {
      releaseRepo: REPO,
      generatedAt: '2026-12-25T04:01:13.626Z',
      latestStable: '0.3.0',
      latestBeta: null,
      releaseCount: 3,
      catalogSha256: '0'.repeat(64),
    },
    catalogRes: makeResponse({ text }),
    rootRes: makeResponse({ text: SAMPLE_HTML }),
  });
  assert.equal(badDigest.passed, false);
  assert.equal(badDigest.status, 'digest_mismatch');

  const badRoot = evaluateLiveProbe({
    expected: {
      releaseRepo: REPO,
      generatedAt: '2026-12-25T04:01:13.626Z',
      latestStable: '0.3.0',
      latestBeta: null,
      releaseCount: 3,
    },
    catalogRes: makeResponse({ text }),
    rootRes: makeResponse({ status: 404, text: 'Not Found' }),
  });
  assert.equal(badRoot.passed, false);
  assert.equal(badRoot.status, 'root_page_invalid');
});

test('verifyLivePages polls until propagation completes within timeout budget', async () => {
  const stale = makeCatalogText({
    generatedAt: '2026-12-25T00:35:53.670Z',
    latestStableVersion: '0.2.0',
    releaseCount: 2,
  });
  const fresh = makeCatalogText({
    generatedAt: '2026-12-25T04:01:13.626Z',
    latestStableVersion: '0.3.0',
    releaseCount: 3,
  });

  let now = 0;
  let catalogCalls = 0;
  const fetchImpl = async (url) => {
    if (String(url).includes('/data/releases.json')) {
      catalogCalls += 1;
      const body = catalogCalls < 3 ? stale.text : fresh.text;
      return new Response(body, {
        status: 200,
        headers: {
          'last-modified': catalogCalls < 3 ? 'Fri, 25 Dec 2026 00:36:09 GMT' : 'Fri, 25 Dec 2026 04:01:45 GMT',
          'x-cache': catalogCalls < 3 ? 'HIT' : 'MISS',
        },
      });
    }
    return new Response(SAMPLE_HTML, { status: 200 });
  };
  const sleepImpl = async (ms) => {
    now += ms;
  };

  const result = await verifyLivePages({
    siteUrl: 'https://s1366560.github.io/agi-stack-releases/',
    expected: {
      releaseRepo: REPO,
      generatedAt: '2026-12-25T04:01:13.626Z',
      latestStable: '0.3.0',
      latestBeta: null,
      releaseCount: 3,
      catalogSha256: fresh.sha256,
    },
    initialDelayMs: 1000,
    intervalMs: 5000,
    timeoutMs: 30000,
    fetchImpl,
    sleepImpl,
    nowImpl: () => now,
  });

  assert.equal(result.ok, true);
  assert.equal(result.attempts, 3);
  assert.equal(result.evaluation.status, 'matched');
});

test('verifyLivePages stops at bounded timeout and formats actionable stale report', async () => {
  const stale = makeCatalogText({
    generatedAt: '2026-12-25T00:35:53.670Z',
    latestStableVersion: '0.2.0',
    releaseCount: 2,
  });

  let now = 0;
  const fetchImpl = async (url) => {
    if (String(url).includes('/data/releases.json')) {
      return new Response(stale.text, {
        status: 200,
        headers: {
          'last-modified': 'Fri, 25 Dec 2026 00:36:09 GMT',
          etag: '"6b2dba79-9e88"',
          'x-cache': 'MISS',
          'x-origin-cache': 'HIT',
        },
      });
    }
    return new Response(SAMPLE_HTML, { status: 200 });
  };
  const sleepImpl = async (ms) => {
    now += ms;
  };

  const result = await verifyLivePages({
    siteUrl: 'https://s1366560.github.io/agi-stack-releases/',
    expected: {
      releaseRepo: REPO,
      generatedAt: '2026-12-25T04:01:13.626Z',
      latestStable: '0.3.0',
      latestBeta: null,
      releaseCount: 3,
    },
    initialDelayMs: 0,
    intervalMs: 10000,
    timeoutMs: 25000,
    fetchImpl,
    sleepImpl,
    nowImpl: () => now,
  });

  assert.equal(result.ok, false);
  assert.equal(result.attempts, 4);
  assert.equal(result.elapsedMs, 25000);
  assert.equal(result.evaluation.status, 'stale_catalog');

  const report = formatVerificationReport(result);
  assert.match(report, /stale_catalog/);
  assert.match(report, /0\.3\.0/);
  assert.match(report, /0\.2\.0/);
  assert.match(report, /Fri, 25 Dec 2026 00:36:09 GMT/);
  assert.match(report, /gh workflow run pages\.yml/);
});

test('parseCliArgs parses expected metadata and bounded timeout options cleanly', () => {
  const opts = parseCliArgs([
    '--site-url', 'https://s1366560.github.io/agi-stack-releases/',
    '--repo', REPO,
    '--expected-generated-at', '2026-12-25T04:01:13.626Z',
    '--expected-latest-stable', '0.3.0',
    '--expected-latest-beta', '',
    '--expected-release-count', '3',
    '--expected-sha256', 'a'.repeat(64),
    '--initial-delay-seconds', '5',
    '--interval-seconds', '15',
    '--timeout-seconds', '180',
  ]);

  assert.equal(opts.siteUrl, 'https://s1366560.github.io/agi-stack-releases/');
  assert.equal(opts.expected.releaseRepo, REPO);
  assert.equal(opts.expected.generatedAt, '2026-12-25T04:01:13.626Z');
  assert.equal(opts.expected.latestStable, '0.3.0');
  assert.equal(opts.expected.latestBeta, null);
  assert.equal(opts.expected.releaseCount, 3);
  assert.equal(opts.expected.catalogSha256, 'a'.repeat(64));
  assert.equal(opts.initialDelayMs, 5000);
  assert.equal(opts.intervalMs, 15000);
  assert.equal(opts.timeoutMs, 180000);
});

test('parseCliArgs rejects missing flag values followed by another flag or end of argv', () => {
  assert.throws(
    () => parseCliArgs(['--repo', '--timeout-seconds', '10']),
    /Missing value for --repo/,
  );
  assert.throws(
    () => parseCliArgs(['--site-url']),
    /Missing value for --site-url/,
  );
});

test('release-signal.yml emits a zero-permission release-only signal with no checkout, secrets, or untrusted input', () => {
  const signalPath = path.join(ROOT_DIR, '.github', 'workflows', 'release-signal.yml');
  assert.equal(fs.existsSync(signalPath), true, 'release-signal.yml must exist');
  const signal = fs.readFileSync(signalPath, 'utf8').replace(/^\s*#.*$/gm, '');

  assert.match(signal, /^name:\s*Release Event Signal\s*$/m);
  assert.match(signal, /^permissions:\s*\{\}\s*$/m);
  assert.match(signal, /^\s*release:\s*$/m);
  assert.match(signal, /^\s*-\s*published\s*$/m);
  assert.match(signal, /^\s*-\s*unpublished\s*$/m);
  assert.match(signal, /^\s*-\s*edited\s*$/m);
  assert.match(signal, /^\s*-\s*deleted\s*$/m);
  assert.match(signal, /cancel-in-progress:\s*false/);

  assert.doesNotMatch(signal, /^\s*-\s*released\s*$/m);
  assert.doesNotMatch(signal, /^\s*-\s*prereleased\s*$/m);
  assert.doesNotMatch(signal, /^\s*(pull_request|pull_request_target|push|workflow_dispatch|issues|issue_comment):/m);
  assert.doesNotMatch(signal, /\b(read|write)\b/);
  assert.doesNotMatch(signal, /actions\/checkout|upload-artifact|secrets\.|github\.event\./);
});

test('pages.yml chains workflow_run from release-signal.yml on main with zero new permissions and strict guards', () => {
  const workflow = fs
    .readFileSync(path.join(ROOT_DIR, '.github', 'workflows', 'pages.yml'), 'utf8')
    .replace(/^\s*#.*$/gm, '');

  assert.match(workflow, /^permissions:\s*\{\}\s*$/m);
  assert.match(workflow, /^\s*push:\s*$/m);
  assert.match(workflow, /^\s*pull_request:\s*$/m);
  assert.match(workflow, /^\s*workflow_run:\s*$/m);
  assert.match(workflow, /workflows:\s*\["Release Event Signal"\]|-\s*"?Release Event Signal"?/);
  assert.match(workflow, /cron:\s*"17 \* \* \* \*"/);
  assert.match(workflow, /^\s*workflow_dispatch:\s*$/m);
  assert.match(workflow, /^\s*validate:\s*$/m);
  assert.match(workflow, /^\s*build:\s*$/m);
  assert.match(workflow, /^\s*deploy:\s*$/m);
  assert.match(workflow, /^\s*verify:\s*$/m);
  assert.match(workflow, /scripts\/verify-live-pages\.mjs/);

  // Strict defense-in-depth workflow_run guards preventing fork/PR/non-release spoofing
  assert.match(workflow, /github\.event\.workflow_run\.event == 'release'/);
  assert.match(workflow, /github\.event\.workflow_run\.conclusion == 'success'/);
  assert.match(workflow, /github\.event\.workflow_run\.head_repository\.full_name == github\.repository/);
  assert.match(workflow, /github\.event\.workflow_run\.repository\.full_name == github\.repository/);
  assert.match(workflow, /github\.event\.workflow_run\.path == '\.github\/workflows\/release-signal\.yml'/);

  // Zero new permissions, no direct release deploy, no artifact download, no checkout ref override
  assert.doesNotMatch(workflow, /actions:\s*write/);
  assert.doesNotMatch(workflow, /contents:\s*write/);
  assert.doesNotMatch(workflow, /^\s*release:\s*$/m);
  assert.doesNotMatch(workflow, /^\s*redispatch:\s*$/m);
  assert.doesNotMatch(workflow, /actions\/workflows\/pages\.yml\/dispatches/);
  assert.doesNotMatch(workflow, /download-artifact/);
  assert.doesNotMatch(workflow, /ref:\s*\$\{\{\s*github\.event\.workflow_run/);

  // Ensure workflow_run context is never interpolated into shell/env/with (only boolean if: gates)
  const nonIfLines = workflow
    .split(/\r?\n/)
    .filter((line) => !/^\s*if:/.test(line))
    .join('\n');
  assert.doesNotMatch(nonIfLines, /github\.event\.workflow_run/);
});


