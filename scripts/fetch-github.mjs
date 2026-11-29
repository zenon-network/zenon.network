#!/usr/bin/env node
/**
 * Build-time GitHub ecosystem snapshot generator for zenon.network.
 *
 * Queries curated active Zenon repositories across core protocol, wallets, SDKs,
 * L2/BTC R&D, and ecosystem tooling — explicitly tracking active development
 * branches (`dev` on go-zenon, `develop` on syrius & znn_sdk_dart) in addition
 * to default branches, plus PRs and releases (including Syrius binaries & SHA256).
 *
 * Authentication priority:
 *   1. process.env.GITHUB_TOKEN / process.env.GH_TOKEN (GitHub Actions / CI)
 *   2. `gh auth token` CLI fallback (local dev)
 *   3. Unauthenticated REST (best-effort graceful fallback)
 *
 * Safety: Never fails the build if the GitHub API is unreachable or rate-limited;
 * preserves any existing src/data/github-snapshot.json on failure.
 */

import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT_PATH = resolve(__dirname, '../src/data/github-snapshot.json');
const API_BASE = 'https://api.github.com';
const DAYS_30_MS = 30 * 24 * 60 * 60 * 1000;
const RELEASE_WINDOW_MS = 60 * 24 * 60 * 60 * 1000;
const MAX_COMMIT_PAGES = 5;
const MAX_PR_PAGES = 3;
const MAX_FAILED_REPO_RATIO = 0.3;

/** @typedef {'Core & Wallets' | 'SDKs & Tools' | 'L2 & BTC R&D' | 'Ecosystem'} GitHubCategory */

/** @type {Array<{ fullName: string; category: GitHubCategory; extraBranches?: string[]; includeReleases?: boolean; summaryNote?: string }>} */
const CURATED_REPOS = [
  // Core & Wallets
  {
    fullName: 'zenon-network/go-zenon',
    category: 'Core & Wallets',
    extraBranches: ['dev'],
    includeReleases: true,
    summaryNote: 'Canonical Go Layer-1 NoM node (znnd)',
  },
  {
    fullName: 'zenon-network/syrius',
    category: 'Core & Wallets',
    extraBranches: ['develop'],
    includeReleases: true,
    summaryNote: 'Official cross-platform desktop wallet',
  },
  {
    fullName: 'digitalSloth/nom-webwallet',
    category: 'Core & Wallets',
    summaryNote: 'Web wallet with WalletConnect & dApp provider',
  },
  {
    fullName: '0x3639/go-syrius',
    category: 'Core & Wallets',
    summaryNote: 'Go Syrius wallet & headless client',
  },
  {
    fullName: 'MichZNN/Syrius-Extension',
    category: 'Core & Wallets',
    summaryNote: 'Manifest V3 browser extension wallet',
  },
  {
    fullName: 'sol-znn/syrius-extension',
    category: 'Core & Wallets',
    summaryNote: 'Community Syrius browser extension wallet',
  },

  // SDKs & Tools
  {
    fullName: 'zenon-network/znn_sdk_dart',
    category: 'SDKs & Tools',
    extraBranches: ['develop'],
    includeReleases: true,
    summaryNote: 'Official Dart & Flutter SDK',
  },
  {
    fullName: 'digitalSloth/znn-typescript-sdk',
    category: 'SDKs & Tools',
    includeReleases: true,
    summaryNote: 'Modern ESM TypeScript SDK (Browser & Node)',
  },
  {
    fullName: 'digitalSloth/nom-ts-indexer',
    category: 'SDKs & Tools',
    summaryNote: 'TypeScript NoM chain indexer',
  },
  {
    fullName: '0x3639/nomctl',
    category: 'SDKs & Tools',
    includeReleases: true,
    summaryNote: 'Go CLI & node management toolkit',
  },
  {
    fullName: '0x3639/znn-sdk-go',
    category: 'SDKs & Tools',
    includeReleases: true,
    summaryNote: 'Go SDK with full embedded contract coverage',
  },
  {
    fullName: 'coinselor/znn-sdk-rust',
    category: 'SDKs & Tools',
    includeReleases: true,
    summaryNote: 'Async Rust SDK for wallets & tooling',
  },
  {
    fullName: 'hypercore-one/znn_sdk_csharp',
    category: 'SDKs & Tools',
    includeReleases: true,
    summaryNote: 'Reference .NET / C# SDK',
  },

  // L2 & BTC R&D
  {
    fullName: 'Zeno-L2/zeno-executor',
    category: 'L2 & BTC R&D',
    includeReleases: true,
    summaryNote: 'Project Zeno WASM L2 executor anchored on NoM',
  },
  {
    fullName: 'Zeno-L2/zeno-devnet',
    category: 'L2 & BTC R&D',
    summaryNote: 'Local & public devnet harness for Project Zeno L2',
  },
  {
    fullName: 'Zeno-L2/zeno-client-ts',
    category: 'L2 & BTC R&D',
    summaryNote: 'TypeScript client SDK for Project Zeno L2',
  },
  {
    fullName: 'Zeno-L2/zeno-console',
    category: 'L2 & BTC R&D',
    summaryNote: 'Developer explorer & console for Zeno L2',
  },
  {
    fullName: 'Zeno-L2/zeno-docs',
    category: 'L2 & BTC R&D',
    summaryNote: 'Project Zeno L2 architecture & contract documentation',
  },
  {
    fullName: 'Zeno-L2/zeno-contract-sdk-rs',
    category: 'L2 & BTC R&D',
    summaryNote: 'Rust WASM smart-contract SDK for Zeno L2',
  },
  {
    fullName: 'TminusZ/zenon-developer-commons',
    category: 'L2 & BTC R&D',
    summaryNote: 'Proof-first architecture specs & research essays',
  },
  {
    fullName: 'btc-moonshot/bigidea',
    category: 'L2 & BTC R&D',
    summaryNote: 'Feeless settlement lattice vision essay for Bitcoin',
  },
  {
    fullName: 'btc-moonshot/spec',
    category: 'L2 & BTC R&D',
    summaryNote: 'zBTC Bitcoin–Zenon interoperability protocol RFC',
  },
  {
    fullName: 'edgepillar/zenon-btc-vault',
    category: 'L2 & BTC R&D',
    summaryNote: 'Bitcoin vault & SPV/PTLC interoperability R&D',
  },
  {
    fullName: 'edgepillar/zenon-x402-poc',
    category: 'L2 & BTC R&D',
    summaryNote: 'Feeless HTTP 402 settlement PoC on NoM',
  },

  // Ecosystem
  {
    fullName: 'zenon-network/loupe',
    category: 'Ecosystem',
    summaryNote: 'Dual-Ledger visualizer & SPV verification showcase',
  },
  {
    fullName: 'sol-znn/zenon-roadmap',
    category: 'Ecosystem',
    summaryNote: 'Community-maintained Zenon engineering roadmap',
  },
  {
    fullName: 'edgepillar/metroNoM',
    category: 'Ecosystem',
    summaryNote: 'Live NoM + Bitcoin transaction visualizer',
  },
  {
    fullName: 'zenonhub-io/zenonhub',
    category: 'Ecosystem',
    summaryNote: 'Open-source Zenon Hub block explorer',
  },
  {
    fullName: '0x3639/bridge-health',
    category: 'Ecosystem',
    summaryNote: 'Bridge orchestrator health monitor',
  },
  {
    fullName: 'digitalSloth/zenon-design-system',
    category: 'Ecosystem',
    summaryNote: 'MIT brand design tokens, typography & glyphs',
  },
  {
    fullName: 'hypercore-one/deployment',
    category: 'Ecosystem',
    summaryNote: 'Interactive TUI deployer for znnd nodes',
  },
];

function resolveGitHubToken() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN.trim();
  if (process.env.GH_TOKEN) return process.env.GH_TOKEN.trim();
  try {
    const token = execSync('gh auth token', {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 3000,
    }).trim();
    if (token) return token;
  } catch {
    // gh CLI not installed or unauthenticated
  }
  return null;
}

const TOKEN = resolveGitHubToken();

/**
 * Fetch JSON from GitHub REST API with graceful error handling.
 * @param {string} path
 */
async function ghGet(path) {
  const url = path.startsWith('http') ? path : `${API_BASE}${path}`;
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'zenon-network-site-builder/2.0',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (TOKEN) {
    headers.Authorization = `Bearer ${TOKEN}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12_000);
  try {
    const res = await fetch(url, { headers, signal: controller.signal });
    if (!res.ok) {
      return { ok: false, status: res.status, data: null };
    }
    const data = await res.json();
    return { ok: true, status: res.status, data };
  } catch (err) {
    return { ok: false, status: 0, data: null, error: String(err) };
  } finally {
    clearTimeout(timer);
  }
}

function isBotLogin(login) {
  if (!login) return true;
  const lower = login.toLowerCase();
  return (
    lower.endsWith('[bot]') ||
    lower === 'dependabot' ||
    lower === 'github-actions' ||
    lower === 'renovate'
  );
}

function firstLine(text, maxLen = 110) {
  if (!text) return '';
  const line = String(text).split(/\r?\n/)[0].trim();
  return line.length > maxLen ? `${line.slice(0, maxLen - 1)}…` : line;
}

function cleanReleaseName(name, tag) {
  const raw = String(name || tag || '').trim();
  const stripped = raw.replace(/^refs\/tags\//, '');
  return stripped || String(tag || '');
}

function extractSyriusReleaseInfo(rel) {
  if (!rel) return null;
  const assets = Array.isArray(rel.assets) ? rel.assets : [];

  const findAsset = (matcher) => {
    const found = assets.find((a) => matcher(String(a.name || '').toLowerCase()));
    return found
      ? {
          name: found.name,
          url: found.browser_download_url,
          size: found.size,
        }
      : null;
  };

  const macos = findAsset(
    (n) =>
      (n.includes('macos') || n.includes('darwin') || n.includes('osx')) &&
      !n.endsWith('.sha256') &&
      !n.endsWith('.sig')
  );
  const windows = findAsset(
    (n) =>
      (n.includes('windows') || n.includes('win64') || n.endsWith('.exe')) &&
      !n.endsWith('.sha256') &&
      !n.endsWith('.sig')
  );
  const linux = findAsset(
    (n) =>
      (n.includes('linux') || n.endsWith('.appimage')) &&
      !n.endsWith('.sha256') &&
      !n.endsWith('.sig')
  );
  const checksums = findAsset(
    (n) => n.includes('sha256') || n.includes('checksum')
  );

  return {
    tagName: rel.tag_name,
    name: cleanReleaseName(rel.name, rel.tag_name),
    publishedAt: rel.published_at || rel.created_at,
    prerelease: Boolean(rel.prerelease),
    htmlUrl: rel.html_url,
    assets: {
      macos,
      windows,
      linux,
      checksums,
    },
  };
}

async function fetchBranchCommits(fullName, branch, sinceIso) {
  const results = [];
  for (let page = 1; page <= MAX_COMMIT_PAGES; page++) {
    const res = await ghGet(
      `/repos/${fullName}/commits?sha=${encodeURIComponent(branch)}&since=${encodeURIComponent(sinceIso)}&per_page=100&page=${page}`
    );
    if (!res.ok || !Array.isArray(res.data)) {
      if (page === 1) return { ok: false, items: [] };
      break;
    }
    for (const commit of res.data) {
      results.push({ branch, commit });
    }
    if (res.data.length < 100) break;
  }
  return { ok: true, items: results };
}

async function fetchRecentPulls(fullName, cutoffMs) {
  const results = [];
  for (let page = 1; page <= MAX_PR_PAGES; page++) {
    const res = await ghGet(
      `/repos/${fullName}/pulls?state=closed&sort=updated&direction=desc&per_page=50&page=${page}`
    );
    if (!res.ok || !Array.isArray(res.data)) {
      if (page === 1) return { ok: false, items: [] };
      break;
    }
    results.push(...res.data);
    if (res.data.length < 50) break;
    const oldest = res.data[res.data.length - 1];
    const oldestUpdatedMs = oldest?.updated_at ? Date.parse(oldest.updated_at) : 0;
    if (oldestUpdatedMs && oldestUpdatedMs < cutoffMs) break;
  }
  return { ok: true, items: results };
}

async function fetchRepoBundle(spec, sinceIso, cutoffMs, releaseCutoffMs) {
  const metaRes = await ghGet(`/repos/${spec.fullName}`);
  if (!metaRes.ok || !metaRes.data) {
    console.warn(`[fetch-github] Failed to fetch metadata for ${spec.fullName}`);
    return null;
  }
  const meta = metaRes.data;
  const defaultBranch = meta.default_branch || 'main';
  const branchesToScan = Array.from(
    new Set([defaultBranch, ...(spec.extraBranches || [])])
  );

  // Fetch paginated commits across default + extra branches, closed/merged PRs, and releases in parallel
  const commitPromises = branchesToScan.map((branch) =>
    fetchBranchCommits(spec.fullName, branch, sinceIso)
  );
  const prsPromise = fetchRecentPulls(spec.fullName, cutoffMs);
  const releasesPromise = ghGet(
    `/repos/${spec.fullName}/releases?per_page=5`
  );

  const [branchCommitResults, prsResult, releasesRes] = await Promise.all([
    Promise.all(commitPromises),
    prsPromise,
    releasesPromise,
  ]);

  if (branchCommitResults.every((r) => !r.ok) && !prsResult.ok) {
    console.warn(`[fetch-github] Failed to fetch commits and PRs for ${spec.fullName}`);
    return null;
  }

  // Deduplicate commits across branches, preferring extraBranches (dev/develop) label if identical SHA
  const commitBySha = new Map();
  for (const res of branchCommitResults) {
    for (const item of res.items) {
      const sha = item.commit?.sha;
      if (!sha) continue;
      if (!commitBySha.has(sha)) {
        commitBySha.set(sha, item);
      } else if (
        spec.extraBranches &&
        spec.extraBranches.includes(item.branch)
      ) {
        commitBySha.set(sha, item);
      }
    }
  }

  // Filter out noisy auto-generated merge commits from the display stream
  const commits30dList = Array.from(commitBySha.values()).filter((item) => {
    const msg = item.commit?.commit?.message || '';
    return (
      !msg.startsWith('Merge branch') &&
      !msg.startsWith('Merge remote-tracking') &&
      !msg.startsWith('Merge pull request #')
    );
  });

  const events = [];
  const contributors = new Set();

  for (const { branch, commit } of commits30dList) {
    const ts =
      commit.commit?.committer?.date ||
      commit.commit?.author?.date ||
      meta.pushed_at;
    const login =
      commit.author?.login || commit.commit?.author?.name || 'contributor';
    if (!isBotLogin(login)) contributors.add(login.toLowerCase());

    events.push({
      id: `commit:${spec.fullName}:${commit.sha.slice(0, 10)}`,
      type: 'commit',
      repo: spec.fullName,
      category: spec.category,
      title: firstLine(commit.commit?.message || 'Commit'),
      url: commit.html_url,
      author: login,
      authorAvatar: commit.author?.avatar_url || null,
      branch,
      timestamp: ts,
      shaOrNumber: commit.sha.slice(0, 7),
    });
  }

  // Process merged PRs only (exclude unmoderated open PR titles from external authors)
  let mergedPRs30d = 0;
  const prs = prsResult.ok ? prsResult.items : [];
  for (const pr of prs) {
    const mergedAt = pr.merged_at ? Date.parse(pr.merged_at) : 0;
    const login = pr.user?.login || 'contributor';

    if (mergedAt && mergedAt >= cutoffMs) {
      mergedPRs30d += 1;
      if (!isBotLogin(login)) contributors.add(login.toLowerCase());
      events.push({
        id: `pr_merged:${spec.fullName}:${pr.number}`,
        type: 'pr_merged',
        repo: spec.fullName,
        category: spec.category,
        title: firstLine(pr.title),
        url: pr.html_url,
        author: login,
        authorAvatar: pr.user?.avatar_url || null,
        branch: pr.base?.ref || defaultBranch,
        timestamp: pr.merged_at,
        shaOrNumber: `#${pr.number}`,
      });
    }
  }

  // Process Releases within the 60-day lookback window
  const releases =
    releasesRes.ok && Array.isArray(releasesRes.data)
      ? releasesRes.data.filter((r) => !r.draft)
      : [];
  const latestReleaseObj = releases[0] || null;
  for (const rel of releases.slice(0, 2)) {
    const pubMs = Date.parse(rel.published_at || rel.created_at || '');
    if (pubMs && pubMs >= releaseCutoffMs) {
      const login = rel.author?.login || 'zenon-network';
      const displayName = cleanReleaseName(rel.name, rel.tag_name);
      events.push({
        id: `release:${spec.fullName}:${rel.tag_name}`,
        type: 'release',
        repo: spec.fullName,
        category: spec.category,
        title: `${displayName}${rel.prerelease ? ' (Pre-release)' : ''}`,
        url: rel.html_url,
        author: login,
        authorAvatar: rel.author?.avatar_url || null,
        branch: rel.target_commitish || defaultBranch,
        timestamp: rel.published_at || rel.created_at,
        shaOrNumber: rel.tag_name,
      });
    }
  }

  // Determine most active branch
  let activeBranch = defaultBranch;
  if (spec.extraBranches?.length) {
    const extraHits = commits30dList.filter((c) =>
      spec.extraBranches.includes(c.branch)
    );
    if (extraHits.length > 0) activeBranch = spec.extraBranches[0];
  }

  const latestEventTs = events.reduce((max, e) => {
    const t = Date.parse(e.timestamp || '');
    return t > max ? t : max;
  }, Date.parse(meta.pushed_at || '') || 0);

  return {
    repoSummary: {
      fullName: spec.fullName,
      name: meta.name,
      owner: meta.owner?.login || spec.fullName.split('/')[0],
      category: spec.category,
      description: meta.description || spec.summaryNote || '',
      htmlUrl: meta.html_url,
      language: meta.language || null,
      stars: meta.stargazers_count || 0,
      forks: meta.forks_count || 0,
      pushedAt: latestEventTs
        ? new Date(latestEventTs).toISOString()
        : meta.pushed_at,
      defaultBranch,
      activeBranch,
      commits30d: commitBySha.size,
      mergedPRs30d,
      latestRelease: latestReleaseObj
        ? {
            tagName: latestReleaseObj.tag_name,
            publishedAt:
              latestReleaseObj.published_at || latestReleaseObj.created_at,
            prerelease: Boolean(latestReleaseObj.prerelease),
            htmlUrl: latestReleaseObj.html_url,
          }
        : null,
    },
    events,
    contributors,
    rawReleases: spec.fullName === 'zenon-network/syrius' ? releases : null,
  };
}

async function runPool(items, concurrency, fn) {
  const results = new Array(items.length);
  let idx = 0;
  async function worker() {
    while (idx < items.length) {
      const current = idx++;
      results[current] = await fn(items[current]);
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(concurrency, items.length) }, worker)
  );
  return results;
}

async function main() {
  const now = new Date();
  const cutoffMs = now.getTime() - DAYS_30_MS;
  const releaseCutoffMs = now.getTime() - RELEASE_WINDOW_MS;
  const sinceIso = new Date(cutoffMs).toISOString();

  let previousSnapshot = null;
  if (existsSync(OUTPUT_PATH)) {
    try {
      previousSnapshot = JSON.parse(readFileSync(OUTPUT_PATH, 'utf8'));
    } catch {
      previousSnapshot = null;
    }
  }

  const prevRepoByName = new Map();
  if (Array.isArray(previousSnapshot?.repos)) {
    for (const r of previousSnapshot.repos) {
      if (r?.fullName) prevRepoByName.set(r.fullName.toLowerCase(), r);
    }
  }
  const prevEventsByRepo = new Map();
  if (Array.isArray(previousSnapshot?.activityFeed)) {
    for (const ev of previousSnapshot.activityFeed) {
      if (!ev?.repo || ev.type === 'pr_open') continue;
      const key = ev.repo.toLowerCase();
      if (!prevEventsByRepo.has(key)) prevEventsByRepo.set(key, []);
      prevEventsByRepo.get(key).push(ev);
    }
  }

  console.log(
    `[fetch-github] Fetching ${CURATED_REPOS.length} Zenon ecosystem repos (${TOKEN ? 'authenticated' : 'unauthenticated'})...`
  );

  const bundles = await runPool(CURATED_REPOS, 6, (spec) =>
    fetchRepoBundle(spec, sinceIso, cutoffMs, releaseCutoffMs)
  );

  const failedRepos = [];
  const resolvedBundles = [];

  for (let i = 0; i < CURATED_REPOS.length; i++) {
    const spec = CURATED_REPOS[i];
    const bundle = bundles[i];
    if (bundle) {
      resolvedBundles.push(bundle);
      continue;
    }
    failedRepos.push(spec.fullName);
    const prevRepo = prevRepoByName.get(spec.fullName.toLowerCase());
    if (prevRepo) {
      const carriedEvents = (prevEventsByRepo.get(spec.fullName.toLowerCase()) || []).filter(
        (ev) => {
          const ts = Date.parse(ev.timestamp || '');
          const limit = ev.type === 'release' ? releaseCutoffMs : cutoffMs;
          return !Number.isNaN(ts) && ts >= limit;
        }
      );
      resolvedBundles.push({
        repoSummary: prevRepo,
        events: carriedEvents,
        contributors: new Set(
          carriedEvents
            .map((ev) => ev.author)
            .filter((login) => login && !isBotLogin(login))
            .map((login) => login.toLowerCase())
        ),
        rawReleases: null,
      });
    }
  }

  const failedRatio = failedRepos.length / CURATED_REPOS.length;
  if (failedRepos.length > 0) {
    console.warn(
      `[fetch-github] Warning: ${failedRepos.length}/${CURATED_REPOS.length} repos failed to fetch (${failedRepos.join(', ')}).`
    );
  }

  if (resolvedBundles.length === 0 || (previousSnapshot && failedRatio > MAX_FAILED_REPO_RATIO)) {
    if (previousSnapshot) {
      console.warn(
        `[fetch-github] Too many repos failed (${failedRepos.length}/${CURATED_REPOS.length}); preserving existing src/data/github-snapshot.json to prevent undercounted totals.`
      );
      process.exit(0);
    }
    console.error(
      '[fetch-github] GitHub API unavailable and no existing snapshot found.'
    );
    process.exit(1);
  }

  const allContributors = new Set();
  let totalCommits30d = 0;
  let totalMergedPRs30d = 0;
  let latestReleasesCount = 0;
  let syriusRawReleases = [];

  const repos = [];
  const allEvents = [];

  for (const b of resolvedBundles) {
    repos.push(b.repoSummary);
    totalCommits30d += b.repoSummary.commits30d;
    totalMergedPRs30d += b.repoSummary.mergedPRs30d;
    if (b.repoSummary.latestRelease) latestReleasesCount += 1;
    for (const c of b.contributors) allContributors.add(c);
    allEvents.push(...b.events);
    if (b.rawReleases) syriusRawReleases = b.rawReleases;
  }

  // Sort repos by most recent activity descending
  repos.sort((a, b) => Date.parse(b.pushedAt || '') - Date.parse(a.pushedAt || ''));

  // Sort all events newest first, keeping diversity across repos so high-commit repos don't hide others
  allEvents.sort(
    (a, b) => Date.parse(b.timestamp || '') - Date.parse(a.timestamp || '')
  );

  const perRepoCommitCap = new Map();
  const perRepoPrCap = new Map();
  const activityFeed = [];
  const seenIds = new Set();

  // Always include recent releases (last 60d) first so major tags are never crowded out
  for (const ev of allEvents) {
    if (ev.type !== 'release') continue;
    if (seenIds.has(ev.id)) continue;
    seenIds.add(ev.id);
    activityFeed.push(ev);
  }

  for (const ev of allEvents) {
    if (seenIds.has(ev.id)) continue;
    if (ev.type === 'commit') {
      const count = perRepoCommitCap.get(ev.repo) || 0;
      if (count >= 3) continue;
      perRepoCommitCap.set(ev.repo, count + 1);
    } else if (ev.type === 'pr_merged') {
      const count = perRepoPrCap.get(ev.repo) || 0;
      if (count >= 4) continue;
      perRepoPrCap.set(ev.repo, count + 1);
    }
    seenIds.add(ev.id);
    activityFeed.push(ev);
    if (activityFeed.length >= 48) break;
  }

  // Re-sort final curated feed chronologically newest first
  activityFeed.sort(
    (a, b) => Date.parse(b.timestamp || '') - Date.parse(a.timestamp || '')
  );

  // Build Syrius stable + prerelease download bundle
  const stableRel = syriusRawReleases.find((r) => !r.prerelease) || null;
  const prereleaseRel = syriusRawReleases.find((r) => r.prerelease) || null;

  const syriusRelease = {
    releasesPageUrl: 'https://github.com/zenon-network/syrius/releases',
    stable: extractSyriusReleaseInfo(stableRel),
    prerelease:
      prereleaseRel &&
      (!stableRel ||
        Date.parse(prereleaseRel.published_at || '') >=
          Date.parse(stableRel.published_at || ''))
        ? extractSyriusReleaseInfo(prereleaseRel)
        : null,
  };

  // Preserve previous syriusRelease if syrius repo failed to fetch on this run
  if (!syriusRelease.stable && existsSync(OUTPUT_PATH)) {
    try {
      const prev = JSON.parse(readFileSync(OUTPUT_PATH, 'utf8'));
      if (prev.syriusRelease?.stable) {
        syriusRelease.stable = prev.syriusRelease.stable;
        if (!syriusRelease.prerelease) {
          syriusRelease.prerelease = prev.syriusRelease.prerelease || null;
        }
      }
    } catch {
      // ignore
    }
  }

  const snapshot = {
    generatedAt: now.toISOString(),
    source: TOKEN ? 'github-rest-authenticated' : 'github-rest-public',
    summary: {
      activeReposCount: repos.length,
      commits30d: totalCommits30d,
      mergedPRs30d: totalMergedPRs30d,
      activeContributors30d: allContributors.size,
      latestReleasesCount,
    },
    syriusRelease,
    activityFeed,
    repos,
  };

  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');

  console.log(
    `[fetch-github] Wrote ${OUTPUT_PATH} — ${repos.length} repos, ${totalCommits30d} commits (30d), ${totalMergedPRs30d} merged PRs (30d), ${allContributors.size} contributors, ${activityFeed.length} feed events.`
  );
  if (syriusRelease.stable) {
    console.log(
      `[fetch-github] Syrius stable: ${syriusRelease.stable.tagName}` +
        (syriusRelease.prerelease
          ? ` | prerelease: ${syriusRelease.prerelease.tagName}`
          : '')
    );
  }
}

main().catch((err) => {
  console.error('[fetch-github] Unexpected error:', err);
  if (existsSync(OUTPUT_PATH)) {
    console.warn('[fetch-github] Keeping existing snapshot.');
    process.exit(0);
  }
  process.exit(1);
});
