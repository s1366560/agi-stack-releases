const DICT = {
  en: {
    pageTitle: 'AGI Stack Desktop — Official Downloads',
    brandSub: 'Desktop',
    navDownloads: 'Downloads',
    navVerify: 'Verification',
    navHistory: 'Releases',
    navSource: 'Source',
    heroTitle: 'Download AGI Stack Desktop',
    heroLead:
      'Unified Rust agent runtime and native desktop shell with Ed25519-verified update manifests and .blockmap differential auto-updates across macOS, Windows, and Linux.',
    channelStable: 'Stable',
    channelBeta: 'Beta',
    channelTagStable: 'Stable',
    channelTagBeta: 'Beta',
    loadingLabel: 'Release catalog',
    loadingTitle: 'Loading installers...',
    platformsTitle: 'All Platforms',
    platformsSubtitle: 'Standard native installers served directly from GitHub Releases across 6 platform targets.',
    verifyTitle: 'Cryptographic Verification',
    verifySubtitle:
      'Every release ships SHA256SUMS.txt and fail-closed Ed25519 detached signatures (.sig) verified before applying any update.',
    verifyToggle: 'Show signing key & SHA-256 verification commands',
    trustedKeysTitle: 'Pinned Ed25519 Release Signing Key',
    trustedKeysDesc:
      'Embedded in the desktop shell to verify latest-*.yml update manifests prior to download.',
    defaultSigningKeyLabel: 'Release Signing Key',
    checksumTitle: 'Verify Downloaded Installer (SHA-256)',
    checksumDesc: 'Compare your local installer checksum against SHA256SUMS.txt from the matching release tag.',
    historyTitle: 'Release History',
    historySubtitle: 'Synchronized automatically from published GitHub Releases.',
    viewAllGitHub: 'View on GitHub',
    footerSource: 'Source Code',
    footerReleases: 'GitHub Releases',
    copy: 'Copy',
    copied: 'Copied to clipboard',
    download: 'Download',
    pending: 'Pending release',
    versionLabel: 'Version',
    publishedLabel: 'Published',
    channelLabel: 'Channel',
    detectedLabel: 'Recommended for your system',
    chooseMacLabel: 'Detected macOS — choose your Mac chip',
    choosePlatformLabel: 'Choose your platform',
    choosePlatformSub: 'Desktop installers are available for macOS, Windows, and Linux.',
    choosePlatformCta: 'Browse all platform installers',
    firstReleaseLabel: 'Release channel ready',
    firstReleaseTitle: 'First desktop release pending',
    firstReleaseDesc:
      'This download site syncs automatically as soon as the first desktop-v* release is published to s1366560/agi-stack-releases.',
    openGitHubReleases: 'Open GitHub Releases',
    browseSource: 'View source repository',
    allPlatformsJump: 'All 6 targets below',
    releaseNotesLink: 'Release page',
    checksumsLink: 'Download SHA256SUMS.txt',
    copySha256: 'Copy SHA-256',
    shaUnavailable: 'SHA-256 published in SHA256SUMS.txt',
    macReq: 'macOS 14.0+ (Sonoma or newer)',
    winReq: 'Windows 10 / 11',
    linuxReq: 'Ubuntu 22.04+ (glibc 2.35+)',
    macNote:
      'DMG for initial install. Subsequent in-app updates use signed .zip + .blockmap differential patches.',
    winNote:
      'NSIS installer with pinned upgrade GUID and .blockmap differential updates across x64 and ARM64.',
    linuxNote:
      'Portable static-pie AppImage (no libfuse2 required). Run chmod +x and launch directly for in-app auto-updates.',
    noHistory:
      'No published releases yet. Once a desktop-v* tag finishes building, all 6 installers and signed manifests appear here automatically.',
    syncLabel: 'Catalog synced',
    keyIdLabel: 'Key ID',
    pubKeyLabel: 'Ed25519 Public Key (Base64)',
    themeDark: 'Dark',
    themeLight: 'Light',
    archMacArm: 'Apple Silicon (M1–M4)',
    archMacX64: 'Intel (2020 & earlier)',
    archWinX64: 'Windows x64 (Standard PC)',
    archWinArm: 'Windows ARM64',
    archLinuxX64: 'Linux x86_64',
    archLinuxArm: 'Linux ARM64',
    diffBadge: 'Differential .blockmap',
    loadErrorTitle: 'Could not load releases.json',
    loadErrorDesc: 'Open GitHub Releases directly to download the latest installers.',
  },
  zh: {
    pageTitle: 'AGI Stack 桌面客户端 — 官方下载',
    brandSub: '桌面客户端',
    navDownloads: '下载',
    navVerify: '签名校验',
    navHistory: '历史版本',
    navSource: '源码仓库',
    heroTitle: '下载 AGI Stack 桌面客户端',
    heroLead:
      '统一 Rust Agent 运行时与原生桌面壳，内置 Ed25519 清单验签与 .blockmap 差分增量自动更新，覆盖 macOS、Windows 与 Linux 六大架构。',
    channelStable: '正式版 (Stable)',
    channelBeta: '测试版 (Beta)',
    channelTagStable: '正式版',
    channelTagBeta: '测试版',
    loadingLabel: '版本目录',
    loadingTitle: '正在加载安装包...',
    platformsTitle: '全平台安装包',
    platformsSubtitle: '全部 6 个目标架构的标准原生安装包，直连 GitHub Releases 分发。',
    verifyTitle: '完整性与签名校验',
    verifySubtitle:
      '每次发布均附带 SHA256SUMS.txt 与独立 Ed25519 签名（.sig），客户端在下载更新前执行 Fail-Closed 验签。',
    verifyToggle: '展开签名公钥与 SHA-256 校验命令',
    trustedKeysTitle: '内置 Ed25519 发布签名公钥',
    trustedKeysDesc: '桌面客户端内置该公钥信任根，用于在拉取差分补丁前校验 latest-*.yml 更新清单。',
    defaultSigningKeyLabel: '发布签名公钥',
    checksumTitle: '校验已下载的安装包（SHA-256）',
    checksumDesc: '将本地文件哈希与同一 Release Tag 下的 SHA256SUMS.txt 核对一致。',
    historyTitle: '版本记录',
    historySubtitle: '由 GitHub Releases 发布事件自动触发同步。',
    viewAllGitHub: '在 GitHub 查看',
    footerSource: '源代码',
    footerReleases: 'GitHub Releases',
    copy: '复制',
    copied: '已复制到剪贴板',
    download: '下载',
    pending: '等待首次发布',
    versionLabel: '当前版本',
    publishedLabel: '发布时间',
    channelLabel: '发布通道',
    detectedLabel: '为当前设备推荐',
    chooseMacLabel: '已检测到 macOS — 请按机型芯片选择',
    choosePlatformLabel: '选择你的操作系统',
    choosePlatformSub: '提供 macOS、Windows 与 Linux 原生桌面安装包。',
    choosePlatformCta: '查看全平台安装包',
    firstReleaseLabel: '发布通道已就绪',
    firstReleaseTitle: '首个正式版本即将发布',
    firstReleaseDesc:
      '当首个 desktop-v* 版本发布到 s1366560/agi-stack-releases 后，本下载站将自动同步全部 6 架构安装包与校验信息。',
    openGitHubReleases: '前往 GitHub Releases',
    browseSource: '查看源码仓库',
    allPlatformsJump: '下方查看全部 6 个架构',
    releaseNotesLink: '查看发布说明',
    checksumsLink: '下载 SHA256SUMS.txt',
    copySha256: '复制 SHA-256',
    shaUnavailable: 'SHA-256 见 SHA256SUMS.txt',
    macReq: 'macOS 14.0+（Sonoma 及以上）',
    winReq: 'Windows 10 / 11',
    linuxReq: 'Ubuntu 22.04+（glibc 2.35+）',
    macNote: '首次安装使用 .dmg；应用内增量自动更新通过已签名 .zip 与 .blockmap 执行。',
    winNote: 'NSIS 安装包内置固定升级 GUID，x64 与 ARM64 均支持 .blockmap 差分增量更新。',
    linuxNote: '采用 static-pie AppImage（免装 libfuse2），执行 chmod +x 后即可运行并启用应用内自动更新。',
    noHistory: '暂无已发布版本。当首个 desktop-v* 构建发布后，所有安装包与更新说明会自动同步至此。',
    syncLabel: '目录同步时间',
    keyIdLabel: '密钥 ID (Key ID)',
    pubKeyLabel: 'Ed25519 公钥 (Base64)',
    themeDark: '深色',
    themeLight: '浅色',
    archMacArm: 'Apple Silicon（M1–M4 芯片）',
    archMacX64: 'Intel（2020 年及更早机型）',
    archWinX64: 'Windows x64（常见电脑）',
    archWinArm: 'Windows ARM64',
    archLinuxX64: 'Linux x86_64',
    archLinuxArm: 'Linux ARM64',
    diffBadge: '支持 .blockmap 差分',
    loadErrorTitle: '无法读取 releases.json',
    loadErrorDesc: '请直接访问 GitHub Releases 下载最新安装包。',
  },
};

const state = {
  lang: detectInitialLang(),
  theme: detectInitialTheme(),
  channel: 'stable',
  shell: 'mac',
  detected: { os: 'unknown', arch: 'unknown' },
  catalog: null,
};

function detectInitialLang() {
  try {
    const saved = localStorage.getItem('agi-dl-lang');
    if (saved === 'en' || saved === 'zh') return saved;
  } catch {
    // ignore storage restriction
  }
  return (navigator.language || '').toLowerCase().startsWith('zh') ? 'zh' : 'en';
}

function detectInitialTheme() {
  try {
    const saved = localStorage.getItem('agi-dl-theme');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore storage restriction
  }
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function t(key) {
  return DICT[state.lang]?.[key] ?? DICT.en[key] ?? key;
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
}

function formatDate(iso) {
  if (!iso) return '—';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return new Intl.DateTimeFormat(state.lang === 'zh' ? 'zh-CN' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(dt);
}

function showToast(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('visible');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => el.classList.remove('visible'), 2000);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(t('copied'));
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    document.execCommand('copy');
    area.remove();
    showToast(t('copied'));
  }
}

async function detectPlatform() {
  const ua = navigator.userAgent || '';
  let os = 'unknown';
  let arch = 'unknown';

  if (navigator.userAgentData && typeof navigator.userAgentData.getHighEntropyValues === 'function') {
    try {
      const hints = await navigator.userAgentData.getHighEntropyValues(['architecture', 'platform']);
      const p = String(hints.platform || navigator.userAgentData.platform || '').toLowerCase();
      const a = String(hints.architecture || '').toLowerCase();
      if (p.includes('mac')) os = 'macos';
      else if (p.includes('win')) os = 'windows';
      else if (p.includes('linux')) os = 'linux';
      if (a === 'arm' || a === 'arm64' || a === 'aarch64') arch = 'arm64';
      else if (a === 'x86' || a === 'x64' || a === 'amd64') arch = 'x64';
    } catch {
      // fall back to UA string
    }
  }

  if (os === 'unknown') {
    if (/Mac OS X|Macintosh/i.test(ua)) os = 'macos';
    else if (/Windows/i.test(ua)) os = 'windows';
    else if (/Linux/i.test(ua) && !/Android/i.test(ua)) os = 'linux';
  }
  if (arch === 'unknown') {
    if (/aarch64|arm64/i.test(ua)) arch = 'arm64';
    else if (/x86_64|x64|win64|wow64|amd64/i.test(ua)) arch = 'x64';
  }

  state.detected = { os, arch };
  state.shell = os === 'windows' ? 'win' : os === 'linux' ? 'linux' : 'mac';
}

function getActiveRelease() {
  if (!state.catalog) return null;
  if (state.channel === 'beta' && state.catalog.latestBeta) return state.catalog.latestBeta;
  return state.catalog.latestStable || state.catalog.latestBeta || null;
}

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null) continue;
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, String(v));
  }
  for (const child of children) {
    if (child === null || child === undefined) continue;
    node.append(typeof child === 'string' ? document.createTextNode(child) : child);
  }
  return node;
}

function applyStaticTranslations() {
  document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
  document.documentElement.dataset.theme = state.theme;
  document.title = t('pageTitle');
  for (const node of document.querySelectorAll('[data-i18n]')) {
    const key = node.getAttribute('data-i18n');
    if (key) node.textContent = t(key);
  }
  const langBtn = document.getElementById('lang-toggle');
  if (langBtn) langBtn.textContent = state.lang === 'zh' ? 'EN' : '中文';
  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) themeBtn.textContent = state.theme === 'dark' ? t('themeLight') : t('themeDark');
}

function renderChannelTabs() {
  const bar = document.getElementById('channel-bar');
  const stableBtn = document.getElementById('channel-stable');
  const betaBtn = document.getElementById('channel-beta');
  const hasStable = Boolean(state.catalog?.latestStable);
  const hasBeta = Boolean(state.catalog?.latestBeta);
  if (bar) {
    bar.hidden = !(hasStable && hasBeta);
  }
  if (stableBtn) {
    stableBtn.hidden = !hasStable && hasBeta;
    stableBtn.disabled = !hasStable && hasBeta;
    stableBtn.setAttribute('aria-selected', String(state.channel === 'stable'));
  }
  if (betaBtn) {
    betaBtn.hidden = !hasBeta;
    betaBtn.disabled = !hasBeta;
    betaBtn.setAttribute('aria-selected', String(state.channel === 'beta'));
  }
}

function renderHeroMeta(release) {
  const meta = document.getElementById('hero-meta');
  if (!meta) return;
  meta.replaceChildren();
  if (!release) {
    meta.append(
      el('span', { class: 'hero-meta-item' }, [
        `${t('channelLabel')}: `,
        el('strong', { text: 's1366560/agi-stack-releases' }),
      ]),
    );
    return;
  }
  meta.append(
    el('span', { class: 'hero-meta-item' }, [
      `${t('versionLabel')}: `,
      el('strong', { class: 'mono', text: `v${release.version}` }),
    ]),
    el('span', { class: 'hero-meta-item' }, [
      `${t('publishedLabel')}: `,
      el('strong', { text: formatDate(release.publishedAt) }),
    ]),
    el('span', { class: 'hero-meta-item' }, [
      `${t('channelLabel')}: `,
      el('strong', { text: release.prerelease ? t('channelTagBeta') : t('channelTagStable') }),
    ]),
  );
}

function makeSpotlightButton(label, target, primary) {
  if (!target?.installer) return null;
  const sizeStr = formatBytes(target.installer.size);
  return el(
    'a',
    {
      class: primary ? 'btn-primary' : 'btn-secondary',
      href: target.installer.url,
    },
    [
      el('span', { text: `${t('download')} · ${label}` }),
      sizeStr ? el('span', { class: 'btn-size mono', text: sizeStr }) : null,
    ],
  );
}

function renderSpotlight(release) {
  const panel = document.getElementById('spotlight-panel');
  if (!panel) return;
  panel.replaceChildren();

  if (!state.catalog) {
    panel.append(
      el('div', { class: 'spotlight-label', text: t('loadErrorTitle') }),
      el('h2', { class: 'spotlight-heading', text: t('loadErrorTitle') }),
      el('p', { class: 'spotlight-sub', text: t('loadErrorDesc') }),
      el('a', {
        class: 'btn-primary',
        href: 'https://github.com/s1366560/agi-stack-releases/releases',
        target: '_blank',
        rel: 'noopener noreferrer',
      }, [el('span', { text: t('openGitHubReleases') })]),
    );
    return;
  }

  if (!release) {
    panel.append(
      el('div', { class: 'spotlight-label', text: t('firstReleaseLabel') }),
      el('h2', { class: 'spotlight-heading', text: t('firstReleaseTitle') }),
      el('p', { class: 'spotlight-sub', text: t('firstReleaseDesc') }),
      el('div', { class: 'cta-stack' }, [
        el('a', {
          class: 'btn-primary',
          href: state.catalog.releasesUrl,
          target: '_blank',
          rel: 'noopener noreferrer',
        }, [el('span', { text: t('openGitHubReleases') })]),
        el('a', {
          class: 'btn-secondary',
          href: state.catalog.sourceUrl,
          target: '_blank',
          rel: 'noopener noreferrer',
        }, [el('span', { text: t('browseSource') })]),
      ]),
    );
    return;
  }

  const { os, arch } = state.detected;
  let heading = `AGI Stack v${release.version}`;
  let sub = t('choosePlatformSub');
  let label = t('detectedLabel');
  const buttons = [];

  if (os === 'macos') {
    sub = t('macReq');
    if (arch === 'x64') {
      buttons.push(makeSpotlightButton(t('archMacX64'), release.platforms.macos.x64, true));
      buttons.push(makeSpotlightButton(t('archMacArm'), release.platforms.macos.arm64, false));
    } else {
      if (arch === 'unknown') label = t('chooseMacLabel');
      buttons.push(makeSpotlightButton(t('archMacArm'), release.platforms.macos.arm64, true));
      buttons.push(makeSpotlightButton(t('archMacX64'), release.platforms.macos.x64, false));
    }
  } else if (os === 'windows') {
    sub = t('winReq');
    if (arch === 'arm64') {
      buttons.push(makeSpotlightButton(t('archWinArm'), release.platforms.windows.arm64, true));
      buttons.push(makeSpotlightButton(t('archWinX64'), release.platforms.windows.x64, false));
    } else {
      buttons.push(makeSpotlightButton(t('archWinX64'), release.platforms.windows.x64, true));
      buttons.push(makeSpotlightButton(t('archWinArm'), release.platforms.windows.arm64, false));
    }
  } else if (os === 'linux') {
    sub = t('linuxReq');
    if (arch === 'arm64') {
      buttons.push(makeSpotlightButton(t('archLinuxArm'), release.platforms.linux.arm64, true));
      buttons.push(makeSpotlightButton(t('archLinuxX64'), release.platforms.linux.x64, false));
    } else {
      buttons.push(makeSpotlightButton(t('archLinuxX64'), release.platforms.linux.x64, true));
      buttons.push(makeSpotlightButton(t('archLinuxArm'), release.platforms.linux.arm64, false));
    }
  } else {
    label = t('choosePlatformLabel');
    sub = t('choosePlatformSub');
    buttons.push(
      el('a', { class: 'btn-primary', href: '#platforms' }, [
        el('span', { text: t('choosePlatformCta') }),
      ]),
    );
  }

  const validButtons = buttons.filter(Boolean);
  panel.append(
    el('div', { class: 'spotlight-label', text: label }),
    el('h2', { class: 'spotlight-heading', text: heading }),
    el('p', { class: 'spotlight-sub', text: sub }),
    el('div', { class: 'cta-stack' }, validButtons),
    el('div', { class: 'spotlight-footnote' }, [
      el('a', { class: 'text-link', href: '#platforms', text: t('allPlatformsJump') }),
      el('a', {
        class: 'text-link',
        href: release.url,
        target: '_blank',
        rel: 'noopener noreferrer',
        text: t('releaseNotesLink'),
      }),
    ]),
  );
}

function renderPlatformCard({ title, req, format, note, entries }) {
  const archRows = entries.map(({ label, archTag, target, hasDiff }) => {
    const installer = target?.installer ?? null;
    const sizeText = installer ? formatBytes(installer.size) : t('pending');
    const metaParts = [archTag, sizeText, hasDiff && installer ? t('diffBadge') : null].filter(Boolean);

    const rowChildren = [
      el('div', { class: 'arch-main' }, [
        el('div', {}, [
          el('div', { class: 'arch-title', text: label }),
          el('div', { class: 'arch-meta mono', text: metaParts.join(' · ') }),
        ]),
        el('div', { class: 'arch-actions' }, [
          installer
            ? el('a', { class: 'dl-link', href: installer.url, text: t('download') })
            : el('span', { class: 'dl-link disabled', text: t('pending') }),
        ]),
      ]),
    ];

    if (installer?.sha256) {
      const shortHash = `${installer.sha256.slice(0, 14)}...${installer.sha256.slice(-8)}`;
      rowChildren.push(
        el('button', {
          class: 'hash-btn',
          type: 'button',
          title: installer.sha256,
          text: `SHA-256 ${shortHash} · ${t('copy')}`,
          onclick: () => copyText(installer.sha256),
        }),
      );
    }

    return el('div', { class: 'arch-row' }, rowChildren);
  });

  return el('article', { class: 'platform-card' }, [
    el('div', { class: 'platform-head' }, [
      el('div', {}, [
        el('h3', { class: 'platform-name', text: title }),
        el('p', { class: 'platform-req', text: req }),
      ]),
      el('span', { class: 'platform-format', text: format }),
    ]),
    el('div', { class: 'arch-list' }, archRows),
    el('p', { class: 'platform-note', text: note }),
  ]);
}

function renderPlatforms(release) {
  const grid = document.getElementById('platform-grid');
  if (!grid) return;
  grid.replaceChildren(
    renderPlatformCard({
      title: 'macOS',
      req: t('macReq'),
      format: '.dmg / .zip',
      note: t('macNote'),
      entries: [
        {
          label: t('archMacArm'),
          archTag: 'arm64',
          target: release?.platforms?.macos?.arm64 ?? null,
          hasDiff: true,
        },
        {
          label: t('archMacX64'),
          archTag: 'x64',
          target: release?.platforms?.macos?.x64 ?? null,
          hasDiff: true,
        },
      ],
    }),
    renderPlatformCard({
      title: 'Windows',
      req: t('winReq'),
      format: 'NSIS .exe',
      note: t('winNote'),
      entries: [
        {
          label: t('archWinX64'),
          archTag: 'x64',
          target: release?.platforms?.windows?.x64 ?? null,
          hasDiff: true,
        },
        {
          label: t('archWinArm'),
          archTag: 'arm64',
          target: release?.platforms?.windows?.arm64 ?? null,
          hasDiff: true,
        },
      ],
    }),
    renderPlatformCard({
      title: 'Linux',
      req: t('linuxReq'),
      format: '.AppImage',
      note: t('linuxNote'),
      entries: [
        {
          label: t('archLinuxX64'),
          archTag: 'x86_64',
          target: release?.platforms?.linux?.x64 ?? null,
          hasDiff: false,
        },
        {
          label: t('archLinuxArm'),
          archTag: 'arm64',
          target: release?.platforms?.linux?.arm64 ?? null,
          hasDiff: false,
        },
      ],
    }),
  );
}

function resolveVerifyFilename(release, osKey, preferredArch, fallback) {
  const group = release?.platforms?.[osKey];
  if (!group) return fallback;
  const order = preferredArch === 'arm64' ? ['arm64', 'x64'] : preferredArch === 'x64' ? ['x64', 'arm64'] : osKey === 'macos' ? ['arm64', 'x64'] : ['x64', 'arm64'];
  for (const archKey of order) {
    const name = group[archKey]?.installer?.name;
    if (name) return name;
  }
  return fallback;
}

function renderVerification(release) {
  const keysList = document.getElementById('trusted-keys-list');
  if (keysList) {
    keysList.replaceChildren();
    const keys = state.catalog?.trustedKeys ?? [];
    for (const k of keys) {
      keysList.append(
        el('div', { class: 'key-row' }, [
          el('div', { class: 'key-row-head' }, [
            el('span', { text: `${t('keyIdLabel')} · ${k.label || t('defaultSigningKeyLabel')}` }),
            el('button', {
              class: 'copy-mini',
              type: 'button',
              text: t('copy'),
              onclick: () => copyText(k.publicKeyEd25519),
            }),
          ]),
          el('code', { class: 'key-value', text: `key_id: ${k.keyId}` }),
          el('code', { class: 'key-value', text: `ed25519: ${k.publicKeyEd25519}` }),
        ]),
      );
    }
  }

  for (const btn of document.querySelectorAll('.cmd-tab')) {
    btn.setAttribute('aria-selected', String(btn.dataset.shell === state.shell));
  }

  const ver = release?.version ?? '0.2.0';
  const detectedArch = state.detected.arch;
  const macFile = resolveVerifyFilename(
    release,
    'macos',
    state.detected.os === 'macos' ? detectedArch : 'arm64',
    `AGI-Stack-${ver}-mac-arm64.dmg`,
  );
  const winFile = resolveVerifyFilename(
    release,
    'windows',
    state.detected.os === 'windows' ? detectedArch : 'x64',
    `AGI-Stack-Setup-${ver}-x64.exe`,
  );
  const linuxFile = resolveVerifyFilename(
    release,
    'linux',
    state.detected.os === 'linux' ? detectedArch : 'x64',
    `AGI-Stack-${ver}-linux-x64.AppImage`,
  );
  const commands = {
    mac: `shasum -a 256 -c --ignore-missing SHA256SUMS.txt\n# File: ${macFile}`,
    win: `Get-FileHash .\\${winFile} -Algorithm SHA256\n# Compare Hash with SHA256SUMS.txt`,
    linux: `sha256sum -c --ignore-missing SHA256SUMS.txt\nchmod +x ${linuxFile}\n./${linuxFile}`,
  };
  const cmdEl = document.getElementById('verify-command');
  if (cmdEl) cmdEl.textContent = commands[state.shell] || commands.mac;

  const linksEl = document.getElementById('verify-artifact-links');
  if (linksEl) {
    linksEl.replaceChildren();
    if (release?.verification?.checksums) {
      linksEl.append(
        el('a', {
          class: 'text-link',
          href: release.verification.checksums.url,
          text: t('checksumsLink'),
        }),
      );
    }
    for (const manifest of release?.verification?.manifests ?? []) {
      if (manifest.signature) {
        linksEl.append(
          el('a', {
            class: 'text-link mono',
            href: manifest.signature.url,
            text: manifest.signature.name,
          }),
        );
      }
    }
  }
}

function renderReleaseNotes(notes) {
  const lines = String(notes || '')
    .split(/\r?\n/)
    .map((l) => l.trim().replace(/^[-*]\s+/, ''))
    .filter(Boolean)
    .slice(0, 6);
  if (lines.length === 0) return null;
  return el(
    'ul',
    { class: 'history-notes' },
    lines.map((line) => el('li', { text: line })),
  );
}

function renderHistory() {
  const list = document.getElementById('history-list');
  if (!list) return;
  list.replaceChildren();

  const releases = state.catalog?.releases ?? [];
  if (releases.length === 0) {
    list.append(el('div', { class: 'history-empty', text: t('noHistory') }));
    return;
  }

  for (const rel of releases.slice(0, 12)) {
    const notesEl = renderReleaseNotes(rel.notes);
    list.append(
      el('article', { class: 'history-item' }, [
        el('div', { class: 'history-head' }, [
          el('div', { class: 'history-ver' }, [
            el('span', { class: 'mono', text: `v${rel.version}` }),
            el('span', {
              class: `channel-tag${rel.prerelease ? ' beta' : ''}`,
              text: rel.prerelease ? t('channelTagBeta') : t('channelTagStable'),
            }),
          ]),
          el('div', { class: 'history-date' }, [
            `${formatDate(rel.publishedAt)} · `,
            el('a', {
              class: 'text-link',
              href: rel.url,
              target: '_blank',
              rel: 'noopener noreferrer',
              text: t('releaseNotesLink'),
            }),
          ]),
        ]),
        notesEl,
      ]),
    );
  }
}

function renderFooter() {
  const footerMeta = document.getElementById('footer-sync-meta');
  if (!footerMeta) return;
  if (state.catalog?.generatedAt) {
    footerMeta.textContent = `${t('syncLabel')}: ${state.catalog.generatedAt.replace('T', ' ').replace(/\.\d+Z$/, ' UTC')}`;
  }
}

function renderAll() {
  applyStaticTranslations();
  renderChannelTabs();
  const active = getActiveRelease();
  renderHeroMeta(active);
  renderSpotlight(active);
  renderPlatforms(active);
  renderVerification(active);
  renderHistory();
  renderFooter();
}

function openVerificationIfTargeted() {
  if (window.location.hash === '#verification') {
    const disclosure = document.getElementById('verify-disclosure');
    if (disclosure) disclosure.open = true;
  }
}

function bindEvents() {
  document.getElementById('lang-toggle')?.addEventListener('click', () => {
    state.lang = state.lang === 'zh' ? 'en' : 'zh';
    try {
      localStorage.setItem('agi-dl-lang', state.lang);
    } catch {
      // ignore
    }
    renderAll();
  });

  document.getElementById('theme-toggle')?.addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem('agi-dl-theme', state.theme);
    } catch {
      // ignore
    }
    renderAll();
  });

  for (const btn of document.querySelectorAll('.channel-tab')) {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      state.channel = btn.dataset.channel === 'beta' ? 'beta' : 'stable';
      renderAll();
    });
  }

  for (const btn of document.querySelectorAll('.cmd-tab')) {
    btn.addEventListener('click', () => {
      state.shell = btn.dataset.shell || 'mac';
      renderVerification(getActiveRelease());
    });
  }

  document.getElementById('copy-cmd-btn')?.addEventListener('click', () => {
    const text = document.getElementById('verify-command')?.textContent || '';
    if (text) copyText(text);
  });

  for (const link of document.querySelectorAll('a[href="#verification"]')) {
    link.addEventListener('click', () => {
      const disclosure = document.getElementById('verify-disclosure');
      if (disclosure) disclosure.open = true;
    });
  }
  window.addEventListener('hashchange', openVerificationIfTargeted);
}

async function init() {
  bindEvents();
  openVerificationIfTargeted();
  await detectPlatform();
  applyStaticTranslations();

  try {
    const res = await fetch('./data/releases.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    state.catalog = await res.json();
    if (!state.catalog.latestStable && state.catalog.latestBeta) {
      state.channel = 'beta';
    }
  } catch {
    state.catalog = null;
  }

  renderAll();
}

init();
