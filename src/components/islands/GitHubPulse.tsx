import { useCallback, useEffect, useMemo, useState } from 'preact/hooks';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  GitBranch,
  GitCommitHorizontal,
  GitMerge,
  GitPullRequest,
  RefreshCw,
  Star,
  Tag,
} from 'lucide-preact';
import {
  GITHUB_CATEGORIES,
  githubSnapshot,
  type GitHubActivityEvent,
  type GitHubCategory,
  type GitHubEventType,
  type GitHubRepoSummary,
  type GitHubSnapshot,
} from '../../data/github';
import { LINKS } from '../../data/links';

interface Props {
  initialSnapshot?: GitHubSnapshot;
}

type CategoryFilter = 'All' | GitHubCategory;

interface LiveCachePayload {
  fetchedAt: number;
  etag: string | null;
  events: GitHubActivityEvent[];
}

interface RawGitHubEvent {
  id: string;
  type: string;
  created_at: string;
  actor?: {
    login?: string;
    avatar_url?: string;
  };
  repo?: {
    name?: string;
  };
  payload?: {
    ref?: string;
    head?: string;
    action?: string;
    number?: number;
    commits?: Array<{
      sha?: string;
      message?: string;
    }>;
    pull_request?: {
      number?: number;
      title?: string;
      html_url?: string;
      merged?: boolean;
      base?: { ref?: string };
    };
    release?: {
      tag_name?: string;
      name?: string;
      html_url?: string;
      target_commitish?: string;
    };
  };
}

const LIVE_CACHE_KEY = 'zenon_gh_live_v1';
const LIVE_CACHE_TTL_MS = 15 * 60 * 1000;
const ORG_EVENTS_URL = 'https://api.github.com/orgs/zenon-network/events?per_page=20';
const INITIAL_FEED_COUNT = 6;
const INITIAL_REPO_COUNT = 4;

const CATEGORY_FILTERS: readonly CategoryFilter[] = ['All', ...GITHUB_CATEGORIES];

const LANGUAGE_COLORS: Record<string, string> = {
  Go: '#00ADD8',
  Dart: '#00B4AB',
  TypeScript: '#3178C6',
  JavaScript: '#F1E05A',
  Rust: '#DEA584',
  Python: '#3572A5',
  'C#': '#178600',
  Vue: '#41B883',
  PHP: '#4F5D95',
  HTML: '#E34C26',
  Shell: '#89E051',
};

function formatRelativeTime(iso: string, referenceMs: number): string {
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return '';
  const diffSec = Math.max(0, Math.floor((referenceMs - ts) / 1000));
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  const diffMo = Math.floor(diffDay / 30);
  return `${diffMo}mo ago`;
}

function formatUtcStamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Snapshot ready';
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  return `${months[d.getUTCMonth()]} ${d.getUTCDate()}, ${hh}:${mm} UTC`;
}

function inferOrgRepoCategory(
  repoFullName: string,
  repoCategoryMap: Map<string, GitHubCategory>
): GitHubCategory {
  const known = repoCategoryMap.get(repoFullName.toLowerCase());
  if (known) return known;
  const lower = repoFullName.toLowerCase();
  if (lower.includes('go-zenon') || lower.includes('syrius')) return 'Core & Wallets';
  if (lower.includes('sdk') || lower.includes('cli') || lower.includes('indexer')) {
    return 'SDKs & Tools';
  }
  if (lower.includes('btc') || lower.includes('zeno') || lower.includes('ptlc')) {
    return 'L2 & BTC R&D';
  }
  return 'Ecosystem';
}

function normalizeOrgEvents(
  rawEvents: RawGitHubEvent[],
  snapshotGeneratedMs: number,
  repoCategoryMap: Map<string, GitHubCategory>
): GitHubActivityEvent[] {
  const normalized: GitHubActivityEvent[] = [];

  for (const ev of rawEvents) {
    const repo = ev.repo?.name;
    const timestamp = ev.created_at;
    if (!repo || !timestamp) continue;

    const eventMs = Date.parse(timestamp);
    if (Number.isNaN(eventMs) || eventMs <= snapshotGeneratedMs) continue;

    const category = inferOrgRepoCategory(repo, repoCategoryMap);
    const author = ev.actor?.login || 'contributor';
    const authorAvatar = ev.actor?.avatar_url || null;

    if (ev.type === 'ReleaseEvent' && ev.payload?.release) {
      const rel = ev.payload.release;
      const tag = rel.tag_name || 'release';
      normalized.push({
        id: `live:release:${repo}:${tag}`,
        type: 'release',
        repo,
        category,
        title: rel.name && rel.name !== tag ? `${tag} — ${rel.name}` : `Release ${tag}`,
        url: rel.html_url || `https://github.com/${repo}/releases/tag/${tag}`,
        author,
        authorAvatar,
        branch: rel.target_commitish || 'master',
        timestamp,
        shaOrNumber: tag,
      });
      continue;
    }

    if (ev.type === 'PullRequestEvent' && ev.payload?.pull_request) {
      const pr = ev.payload.pull_request;
      const action = ev.payload.action;
      let eventType: GitHubEventType | null = null;
      if (action === 'closed' && pr.merged) {
        eventType = 'pr_merged';
      } else if (action === 'opened' || action === 'reopened') {
        eventType = 'pr_open';
      }
      if (!eventType) continue;

      const num = pr.number ?? ev.payload.number ?? 0;
      if (!num) continue;

      normalized.push({
        id: `live:${eventType}:${repo}:${num}`,
        type: eventType,
        repo,
        category,
        title: pr.title || `Pull request #${num}`,
        url: pr.html_url || `https://github.com/${repo}/pull/${num}`,
        author,
        authorAvatar,
        branch: pr.base?.ref || 'dev',
        timestamp,
        shaOrNumber: `#${num}`,
      });
      continue;
    }

    if (ev.type === 'PushEvent') {
      const branch = (ev.payload?.ref || '').replace(/^refs\/heads\//, '') || 'master';
      const commits = Array.isArray(ev.payload?.commits) ? ev.payload.commits : [];

      if (commits.length > 0) {
        const recentCommits = commits.slice(-2).reverse();
        for (const c of recentCommits) {
          const sha = c.sha || '';
          const shortSha = sha ? sha.slice(0, 7) : ev.id.slice(0, 7);
          const firstLine = (c.message || `Push to ${branch}`).split('\n')[0].trim();
          normalized.push({
            id: `live:commit:${repo}:${sha || ev.id}`,
            type: 'commit',
            repo,
            category,
            title: firstLine || `Commit on ${branch}`,
            url: sha
              ? `https://github.com/${repo}/commit/${sha}`
              : `https://github.com/${repo}/commits/${branch}`,
            author,
            authorAvatar,
            branch,
            timestamp,
            shaOrNumber: shortSha,
          });
        }
      } else if (ev.payload?.head) {
        const sha = ev.payload.head;
        const shortSha = sha.slice(0, 7);
        normalized.push({
          id: `live:commit:${repo}:${sha}`,
          type: 'commit',
          repo,
          category,
          title: `New commit pushed to ${branch}`,
          url: `https://github.com/${repo}/commit/${sha}`,
          author,
          authorAvatar,
          branch,
          timestamp,
          shaOrNumber: shortSha,
        });
      }
    }
  }

  return normalized;
}

function readLiveCache(): LiveCachePayload | null {
  try {
    const raw = localStorage.getItem(LIVE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LiveCachePayload>;
    if (typeof parsed.fetchedAt !== 'number' || !Array.isArray(parsed.events)) {
      return null;
    }
    return {
      fetchedAt: parsed.fetchedAt,
      etag: typeof parsed.etag === 'string' ? parsed.etag : null,
      events: parsed.events as GitHubActivityEvent[],
    };
  } catch {
    return null;
  }
}

function writeLiveCache(payload: LiveCachePayload): void {
  try {
    localStorage.setItem(LIVE_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota / private browsing errors silently
  }
}

function EventTypeChip({ type }: { type: GitHubEventType }) {
  if (type === 'release') {
    return (
      <span class="chip chip-znn">
        <Tag size={11} strokeWidth={2} aria-hidden="true" />
        Release
      </span>
    );
  }
  if (type === 'pr_merged') {
    return (
      <span class="chip chip-qsr">
        <GitMerge size={11} strokeWidth={2} aria-hidden="true" />
        PR Merged
      </span>
    );
  }
  if (type === 'pr_open') {
    return (
      <span class="chip chip-pink">
        <GitPullRequest size={11} strokeWidth={2} aria-hidden="true" />
        PR Open
      </span>
    );
  }
  return (
    <span class="chip">
      <GitCommitHorizontal size={12} strokeWidth={2} aria-hidden="true" />
      Commit
    </span>
  );
}

function isActiveDevBranch(branch: string): boolean {
  const b = branch.toLowerCase();
  return b === 'dev' || b === 'develop';
}

export default function GitHubPulse({ initialSnapshot = githubSnapshot }: Props) {
  const snapshotGeneratedMs = useMemo(
    () => Date.parse(initialSnapshot.generatedAt) || 0,
    [initialSnapshot.generatedAt]
  );

  const [category, setCategory] = useState<CategoryFilter>('All');
  const [liveEvents, setLiveEvents] = useState<GitHubActivityEvent[]>([]);
  const [liveFetchedAt, setLiveFetchedAt] = useState<number | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [nowMs, setNowMs] = useState<number>(snapshotGeneratedMs);
  const [showAllFeed, setShowAllFeed] = useState(false);
  const [showAllRepos, setShowAllRepos] = useState(false);

  const repoCategoryMap = useMemo(() => {
    const map = new Map<string, GitHubCategory>();
    for (const r of initialSnapshot.repos) {
      map.set(r.fullName.toLowerCase(), r.category);
    }
    return map;
  }, [initialSnapshot.repos]);

  const fetchLiveEvents = useCallback(
    async (force: boolean) => {
      const cached = readLiveCache();
      const now = Date.now();

      if (!force && cached && now - cached.fetchedAt < LIVE_CACHE_TTL_MS) {
        const freshCached = cached.events.filter(
          (e) => (Date.parse(e.timestamp) || 0) > snapshotGeneratedMs
        );
        setLiveEvents(freshCached);
        setLiveFetchedAt(cached.fetchedAt);
        return;
      }

      setIsRefreshing(true);
      try {
        const headers: Record<string, string> = {
          Accept: 'application/vnd.github+json',
        };
        if (cached?.etag) {
          headers['If-None-Match'] = cached.etag;
        }

        const res = await fetch(ORG_EVENTS_URL, { headers });

        if (res.status === 304 && cached) {
          const updatedAt = Date.now();
          const refreshedCache: LiveCachePayload = {
            fetchedAt: updatedAt,
            etag: cached.etag,
            events: cached.events,
          };
          writeLiveCache(refreshedCache);
          setLiveEvents(
            cached.events.filter((e) => (Date.parse(e.timestamp) || 0) > snapshotGeneratedMs)
          );
          setLiveFetchedAt(updatedAt);
          setNowMs(updatedAt);
          return;
        }

        if (!res.ok) {
          // 403 / 429 / 5xx — silently retain build-time snapshot without error UI
          return;
        }

        const raw = (await res.json()) as RawGitHubEvent[];
        if (!Array.isArray(raw)) return;

        const normalized = normalizeOrgEvents(raw, snapshotGeneratedMs, repoCategoryMap);
        const etag = res.headers.get('etag');
        const updatedAt = Date.now();

        writeLiveCache({
          fetchedAt: updatedAt,
          etag,
          events: normalized,
        });

        setLiveEvents(normalized);
        setLiveFetchedAt(updatedAt);
        setNowMs(updatedAt);
      } catch {
        // Offline or network blocked — silently retain build-time snapshot
      } finally {
        setIsRefreshing(false);
      }
    },
    [repoCategoryMap, snapshotGeneratedMs]
  );

  useEffect(() => {
    setHydrated(true);
    setNowMs(Date.now());
    void fetchLiveEvents(false);

    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [fetchLiveEvents]);

  const liveEventIdSet = useMemo(
    () => new Set(liveEvents.map((e) => e.id)),
    [liveEvents]
  );

  // Merge live events ahead of snapshot events with deduplication
  const mergedFeed = useMemo(() => {
    const seenKeys = new Set<string>();
    const combined: GitHubActivityEvent[] = [];

    for (const ev of [...liveEvents, ...initialSnapshot.activityFeed]) {
      const dedupeKey = `${ev.type}:${ev.repo.toLowerCase()}:${ev.shaOrNumber}`;
      if (seenKeys.has(dedupeKey)) continue;
      seenKeys.add(dedupeKey);
      combined.push(ev);
    }

    return combined.sort(
      (a, b) => (Date.parse(b.timestamp) || 0) - (Date.parse(a.timestamp) || 0)
    );
  }, [liveEvents, initialSnapshot.activityFeed]);

  const filteredFeed = useMemo(() => {
    if (category === 'All') return mergedFeed;
    return mergedFeed.filter((ev) => ev.category === category);
  }, [mergedFeed, category]);

  const visibleFeed = showAllFeed
    ? filteredFeed
    : filteredFeed.slice(0, INITIAL_FEED_COUNT);

  const filteredRepos = useMemo(() => {
    if (category === 'All') return initialSnapshot.repos;
    return initialSnapshot.repos.filter((repo) => repo.category === category);
  }, [initialSnapshot.repos, category]);

  const visibleRepos = showAllRepos
    ? filteredRepos
    : filteredRepos.slice(0, INITIAL_REPO_COUNT);

  const liveCommitDelta = useMemo(
    () => liveEvents.filter((e) => e.type === 'commit').length,
    [liveEvents]
  );
  const livePrMergedDelta = useMemo(
    () => liveEvents.filter((e) => e.type === 'pr_merged').length,
    [liveEvents]
  );

  const freshnessLabel = useMemo(() => {
    if (isRefreshing) return 'Syncing live…';
    if (liveFetchedAt !== null) {
      const rel = formatRelativeTime(new Date(liveFetchedAt).toISOString(), nowMs);
      return rel === 'just now' ? 'Live · Updated just now' : `Live · Updated ${rel}`;
    }
    if (!hydrated) {
      return `Snapshot · ${formatUtcStamp(initialSnapshot.generatedAt)}`;
    }
    const rel = formatRelativeTime(initialSnapshot.generatedAt, nowMs);
    return `Snapshot synced ${rel}`;
  }, [isRefreshing, liveFetchedAt, hydrated, initialSnapshot.generatedAt, nowMs]);

  const isLiveFresh = liveFetchedAt !== null;

  const topReleaseSummary = useMemo(() => {
    const picks = initialSnapshot.repos
      .filter((r) => r.latestRelease)
      .slice(0, 2)
      .map((r) => `${r.name} ${r.latestRelease!.tagName}`);
    return picks.join(' · ');
  }, [initialSnapshot.repos]);

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      All: initialSnapshot.repos.length,
      'Core & Wallets': 0,
      'SDKs & Tools': 0,
      'L2 & BTC R&D': 0,
      Ecosystem: 0,
    };
    for (const r of initialSnapshot.repos) {
      counts[r.category] = (counts[r.category] || 0) + 1;
    }
    return counts;
  }, [initialSnapshot.repos]);

  const handleCategoryChange = (next: CategoryFilter) => {
    setCategory(next);
    setShowAllFeed(false);
    setShowAllRepos(false);
  };

  return (
    <div class="space-y-5 sm:space-y-6">
      {/* Top KPI Strip — 2x2 compact grid on mobile, 4-column bar on desktop */}
      <div class="surface-card overflow-hidden grid grid-cols-2 md:grid-cols-4">
        <div class="flex flex-col justify-between gap-1 p-3.5 sm:p-4 border-r border-b md:border-b-0 border-[var(--border-subtle)]">
          <span class="text-ledger">Active Repos</span>
          <div class="flex items-baseline gap-2">
            <span class="font-metric text-xl sm:text-2xl font-semibold text-[var(--fg-primary)]">
              {initialSnapshot.summary.activeReposCount}
            </span>
            <span class="font-mono text-xs text-[var(--znn-ink)]">tracked</span>
          </div>
          <span class="text-xs text-[var(--fg-muted)]">
            Core org + community builders
          </span>
        </div>

        <div class="flex flex-col justify-between gap-1 p-3.5 sm:p-4 border-b md:border-b-0 md:border-r border-[var(--border-subtle)]">
          <span class="text-ledger">30d Commits</span>
          <div class="flex items-baseline gap-2">
            <span class="font-metric text-xl sm:text-2xl font-semibold text-[var(--fg-primary)]">
              {initialSnapshot.summary.commits30d + liveCommitDelta}+
            </span>
            <span class="font-mono text-xs text-[var(--fg-secondary)]">dev / main</span>
          </div>
          <span class="text-xs text-[var(--fg-muted)]">
            Includes active dev &amp; develop branches
          </span>
        </div>

        <div class="flex flex-col justify-between gap-1 p-3.5 sm:p-4 border-r border-[var(--border-subtle)]">
          <span class="text-ledger">30d Merged PRs</span>
          <div class="flex items-baseline gap-2">
            <span class="font-metric text-xl sm:text-2xl font-semibold text-[var(--fg-primary)]">
              {initialSnapshot.summary.mergedPRs30d + livePrMergedDelta}+
            </span>
            <span class="font-mono text-xs text-[var(--qsr-ink)]">merged</span>
          </div>
          <span class="text-xs text-[var(--fg-muted)]">
            Across {initialSnapshot.summary.activeContributors30d}+ active contributors
          </span>
        </div>

        <div class="flex flex-col justify-between gap-1 p-3.5 sm:p-4">
          <span class="text-ledger">Releases Tracked</span>
          <div class="flex items-baseline gap-2">
            <span class="font-metric text-xl sm:text-2xl font-semibold text-[var(--fg-primary)]">
              {initialSnapshot.summary.latestReleasesCount}
            </span>
            <span class="font-mono text-xs text-[var(--znn-ink)]">tagged</span>
          </div>
          <span class="text-xs text-[var(--fg-muted)] truncate" title={topReleaseSummary}>
            {topReleaseSummary || 'go-zenon · syrius · SDKs'}
          </span>
        </div>
      </div>

      {/* Category Filter Pills (.seg) + Live Freshness Status & Refresh Control */}
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div class="overflow-x-auto pb-1 md:pb-0 -mx-1 px-1">
          <div class="seg" role="group" aria-label="Filter GitHub activity by category">
            {CATEGORY_FILTERS.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active ? 'true' : 'false'}
                  onClick={() => handleCategoryChange(cat)}
                  class="seg-btn !min-h-[36px] sm:!min-h-[32px] !px-3"
                >
                  <span>{cat}</span>
                  <span class="font-mono text-[0.6875rem] text-[var(--fg-muted)]">
                    {categoryCounts[cat]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <span
            class={`chip ${isLiveFresh ? 'chip-znn' : ''}`}
            title={`Build snapshot generated ${formatUtcStamp(initialSnapshot.generatedAt)}`}
          >
            {isLiveFresh ? (
              <span class="pulse-dot !h-1.5 !w-1.5" aria-hidden="true" />
            ) : (
              <span
                class="h-1.5 w-1.5 rounded-full bg-[var(--fg-muted)] shrink-0"
                aria-hidden="true"
              />
            )}
            <span class="font-mono text-[0.6875rem]">{freshnessLabel}</span>
          </span>

          <button
            type="button"
            onClick={() => void fetchLiveEvents(true)}
            disabled={isRefreshing}
            class="inline-flex min-h-[36px] sm:min-h-[32px] items-center gap-1.5 px-3.5 py-2 sm:py-1.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-default)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] text-xs font-medium text-[var(--fg-secondary)] hover:text-[var(--fg-primary)] transition-colors cursor-pointer disabled:opacity-60"
            aria-label="Refresh live GitHub activity"
          >
            <RefreshCw
              size={12}
              strokeWidth={2}
              class={isRefreshing ? 'animate-spin' : ''}
              aria-hidden="true"
            />
            <span>Refresh live</span>
          </button>
        </div>
      </div>

      {/* Split Layout: Desktop 60/40 (7/5 on 12-col grid), stacks cleanly on mobile */}
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* Left — Engineering Stream */}
        <div class="lg:col-span-7 surface-card overflow-hidden">
          <div class="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 sm:py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <div class="flex items-center gap-2.5">
              <span class="text-ledger">Engineering Stream</span>
              {liveEvents.length > 0 && (
                <span class="chip chip-znn !h-5 !px-2 !text-[0.6875rem] font-mono">
                  +{liveEvents.length} live
                </span>
              )}
            </div>
            <span class="font-mono text-[0.6875rem] text-[var(--fg-muted)]">
              Showing {visibleFeed.length} of {filteredFeed.length}
            </span>
          </div>

          {visibleFeed.length === 0 ? (
            <div class="p-8 text-center text-sm text-[var(--fg-secondary)]">
              No recent activity recorded in this category yet.
            </div>
          ) : (
            <ul class="divide-y divide-[var(--border-subtle)]">
              {visibleFeed.map((ev) => {
                const isLiveItem = liveEventIdSet.has(ev.id);
                const devBranch = isActiveDevBranch(ev.branch);
                const relTime = formatRelativeTime(ev.timestamp, nowMs);
                return (
                  <li key={ev.id} class={isLiveItem ? 'value-flash' : ''}>
                    <a
                      href={ev.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      class="group block px-4 py-3 sm:px-5 sm:py-3.5 hover:bg-[var(--bg-elevated)] transition-colors no-underline"
                    >
                      <div class="flex flex-wrap items-center justify-between gap-2">
                        <div class="flex flex-wrap items-center gap-2 min-w-0">
                          <EventTypeChip type={ev.type} />
                          <span class="font-mono text-xs font-medium text-[var(--fg-primary)] truncate">
                            {ev.repo}
                          </span>
                          <span
                            class={`inline-flex items-center gap-1 rounded-[var(--radius-xs)] border px-1.5 py-0.5 font-mono text-[0.6875rem] leading-none ${
                              devBranch
                                ? 'border-[var(--border-accent)] bg-[color-mix(in_srgb,var(--zenon-green)_10%,transparent)] text-[var(--znn-ink)]'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--fg-muted)]'
                            }`}
                            title={`Branch: ${ev.branch}`}
                          >
                            <GitBranch size={10} strokeWidth={2} aria-hidden="true" />
                            {ev.branch}
                          </span>
                        </div>

                        <div class="flex items-center gap-2 shrink-0 font-mono text-[0.6875rem] text-[var(--fg-muted)]">
                          <span>{relTime}</span>
                          <ArrowUpRight
                            size={13}
                            strokeWidth={1.75}
                            class="text-[var(--fg-muted)] group-hover:text-[var(--info)] transition-colors"
                            aria-hidden="true"
                          />
                        </div>
                      </div>

                      <p class="mt-1.5 sm:mt-2 text-sm font-medium leading-snug text-[var(--fg-primary)] group-hover:text-[var(--info)] transition-colors line-clamp-2">
                        {ev.title}
                      </p>

                      <div class="mt-1.5 sm:mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--fg-muted)]">
                        <span class="inline-flex items-center gap-1.5 font-mono text-[0.75rem] text-[var(--fg-secondary)]">
                          {ev.authorAvatar ? (
                            <img
                              src={`${ev.authorAvatar}${ev.authorAvatar.includes('?') ? '&' : '?'}s=32`}
                              alt=""
                              width="16"
                              height="16"
                              loading="lazy"
                              decoding="async"
                              class="h-4 w-4 rounded-full border border-[var(--border-default)]"
                            />
                          ) : (
                            <span
                              class="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[var(--bg-hover)] text-[0.625rem] font-semibold uppercase text-[var(--fg-secondary)]"
                              aria-hidden="true"
                            >
                              {ev.author.slice(0, 1)}
                            </span>
                          )}
                          <span>@{ev.author}</span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span class="font-mono text-[0.75rem] text-[var(--fg-secondary)]">
                          {ev.shaOrNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span class="text-[0.75rem]">{ev.category}</span>
                      </div>
                    </a>
                  </li>
                );
              })}
            </ul>
          )}

          {filteredFeed.length > INITIAL_FEED_COUNT && (
            <div class="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2">
              <span class="font-mono text-[0.6875rem] text-[var(--fg-muted)]">
                {showAllFeed
                  ? `All ${filteredFeed.length} events shown`
                  : `${filteredFeed.length - visibleFeed.length} more events in stream`}
              </span>
              <button
                type="button"
                onClick={() => setShowAllFeed((prev) => !prev)}
                class="inline-flex min-h-[36px] sm:min-h-[32px] items-center gap-1.5 rounded-full px-3.5 py-2 sm:py-1.5 text-xs font-medium text-[var(--fg-primary)] bg-[var(--bg-elevated)] border border-[var(--border-default)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
              >
                {showAllFeed ? (
                  <>
                    <span>Show less</span>
                    <ChevronUp size={13} strokeWidth={2} aria-hidden="true" />
                  </>
                ) : (
                  <>
                    <span>Show more</span>
                    <ChevronDown size={13} strokeWidth={2} aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Right — Active Repositories Grid */}
        <div class="lg:col-span-5 flex flex-col gap-3">
          <div class="flex items-center justify-between px-1">
            <span class="text-ledger">Active Repositories</span>
            <span class="font-mono text-[0.6875rem] text-[var(--fg-muted)]">
              {visibleRepos.length} of {filteredRepos.length}
            </span>
          </div>

          <div class="grid grid-cols-1 gap-2.5 sm:gap-3">
            {visibleRepos.map((repo: GitHubRepoSummary) => {
              const langColor = repo.language
                ? LANGUAGE_COLORS[repo.language] || 'var(--fg-muted)'
                : null;
              const devBranch = isActiveDevBranch(repo.activeBranch);
              const pushedRel = formatRelativeTime(repo.pushedAt, nowMs);

              return (
                <a
                  key={repo.fullName}
                  href={repo.htmlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="surface-card surface-card-interactive group block p-3.5 sm:p-4 no-underline"
                >
                  <div class="flex items-start justify-between gap-2">
                    <div class="min-w-0">
                      <div class="flex flex-wrap items-center gap-x-1 font-mono text-xs leading-tight">
                        <span class="text-[var(--fg-muted)]">{repo.owner}/</span>
                        <span class="font-semibold text-[0.875rem] text-[var(--fg-primary)] group-hover:text-[var(--info)] transition-colors">
                          {repo.name}
                        </span>
                      </div>
                    </div>
                    <ArrowUpRight
                      size={14}
                      strokeWidth={1.75}
                      class="shrink-0 text-[var(--fg-muted)] group-hover:text-[var(--info)] transition-colors"
                      aria-hidden="true"
                    />
                  </div>

                  <p class="mt-1.5 text-xs leading-relaxed text-[var(--fg-secondary)] line-clamp-2">
                    {repo.description}
                  </p>

                  {/* Tags & Branch Row */}
                  <div class="mt-2.5 sm:mt-3 flex flex-wrap items-center gap-1.5">
                    {repo.latestRelease && (
                      <span
                        class={`chip !h-5 !px-2 !text-[0.6875rem] font-mono ${
                          repo.latestRelease.prerelease ? 'chip-qsr' : 'chip-znn'
                        }`}
                        title={
                          repo.latestRelease.prerelease
                            ? `Pre-release ${repo.latestRelease.tagName}`
                            : `Latest release ${repo.latestRelease.tagName}`
                        }
                      >
                        <Tag size={10} strokeWidth={2} aria-hidden="true" />
                        {repo.latestRelease.tagName}
                      </span>
                    )}

                    <span
                      class={`inline-flex items-center gap-1 h-5 rounded-full px-2 font-mono text-[0.6875rem] border ${
                        devBranch
                          ? 'border-[var(--border-accent)] bg-[color-mix(in_srgb,var(--zenon-green)_10%,transparent)] text-[var(--znn-ink)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--fg-muted)]'
                      }`}
                    >
                      <GitBranch size={10} strokeWidth={2} aria-hidden="true" />
                      {repo.activeBranch}
                    </span>

                    {repo.commits30d > 0 && (
                      <span class="inline-flex items-center gap-1 h-5 rounded-full px-2 font-mono text-[0.6875rem] bg-[var(--bg-elevated)] text-[var(--fg-secondary)]">
                        {repo.commits30d} commits / 30d
                      </span>
                    )}
                  </div>

                  {/* Bottom Meta Row: Language, Stars, Last Push */}
                  <div class="mt-2.5 sm:mt-3 pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 text-[0.75rem] text-[var(--fg-muted)]">
                    <div class="flex items-center gap-3">
                      {repo.language && (
                        <span class="inline-flex items-center gap-1.5">
                          <span
                            class="h-2 w-2 rounded-full shrink-0"
                            style={{ backgroundColor: langColor ?? undefined }}
                            aria-hidden="true"
                          />
                          <span>{repo.language}</span>
                        </span>
                      )}
                      <span class="inline-flex items-center gap-1 font-metric">
                        <Star size={12} strokeWidth={1.75} aria-hidden="true" />
                        {repo.stars}
                      </span>
                    </div>
                    <span class="font-mono text-[0.6875rem]">pushed {pushedRel}</span>
                  </div>
                </a>
              );
            })}
          </div>

          {filteredRepos.length > INITIAL_REPO_COUNT && (
            <button
              type="button"
              onClick={() => setShowAllRepos((prev) => !prev)}
              class="surface-card surface-card-interactive flex min-h-[40px] sm:min-h-[36px] items-center justify-center gap-2 py-2.5 px-4 text-xs font-medium text-[var(--fg-secondary)] hover:text-[var(--fg-primary)] cursor-pointer"
            >
              {showAllRepos ? (
                <>
                  <span>Show fewer repositories</span>
                  <ChevronUp size={13} strokeWidth={2} aria-hidden="true" />
                </>
              ) : (
                <>
                  <span>
                    Show all {filteredRepos.length} {category === 'All' ? 'tracked ' : ''}repositories
                  </span>
                  <ChevronDown size={13} strokeWidth={2} aria-hidden="true" />
                </>
              )}
            </button>
          )}

          {/* Crisp Bottom CTA */}
          <a
            href={LINKS.githubOrg}
            target="_blank"
            rel="noopener noreferrer"
            class="btn-secondary w-full justify-between px-5"
          >
            <span>Explore zenon-network on GitHub</span>
            <span class="font-mono text-xs text-[var(--fg-secondary)]">→</span>
          </a>
        </div>
      </div>
    </div>
  );
}
