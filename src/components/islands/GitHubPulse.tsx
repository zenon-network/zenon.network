import { useEffect, useMemo, useState } from 'preact/hooks';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  GitBranch,
  GitCommitHorizontal,
  GitMerge,
  Star,
  Tag,
} from 'lucide-preact';
import {
  GITHUB_CATEGORIES,
  githubSnapshot,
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

const INITIAL_FEED_COUNT = 5;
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
  return `${Math.floor(diffDay / 30)}mo ago`;
}

function formatUtcStamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Daily snapshot';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  return `${months[d.getUTCMonth()]} ${d.getUTCDate()}, ${hh}:${mm} UTC`;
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
        Merged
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
  const [hydrated, setHydrated] = useState(false);
  const [nowMs, setNowMs] = useState<number>(snapshotGeneratedMs);
  const [showAllFeed, setShowAllFeed] = useState(false);
  const [showAllRepos, setShowAllRepos] = useState(false);

  useEffect(() => {
    setHydrated(true);
    setNowMs(Date.now());
    const timer = window.setInterval(() => setNowMs(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const curatedFeed = useMemo(
    () => initialSnapshot.activityFeed.filter((ev) => ev.type !== 'pr_open'),
    [initialSnapshot.activityFeed]
  );

  const filteredFeed = useMemo(
    () => (category === 'All' ? curatedFeed : curatedFeed.filter((ev) => ev.category === category)),
    [curatedFeed, category]
  );

  const visibleFeed = showAllFeed ? filteredFeed : filteredFeed.slice(0, INITIAL_FEED_COUNT);

  const filteredRepos = useMemo(
    () =>
      category === 'All'
        ? initialSnapshot.repos
        : initialSnapshot.repos.filter((repo) => repo.category === category),
    [initialSnapshot.repos, category]
  );

  const visibleRepos = showAllRepos ? filteredRepos : filteredRepos.slice(0, INITIAL_REPO_COUNT);

  const freshnessLabel = useMemo(() => {
    if (!hydrated) return `Daily snapshot · ${formatUtcStamp(initialSnapshot.generatedAt)}`;
    return `Daily snapshot · ${formatRelativeTime(initialSnapshot.generatedAt, nowMs)}`;
  }, [hydrated, initialSnapshot.generatedAt, nowMs]);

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
    <div class="space-y-5">
      {/* Compact 4-Stat KPI Bar */}
      <div class="surface-card overflow-hidden grid grid-cols-2 md:grid-cols-4">
        <div class="p-4 border-r border-b md:border-b-0 border-[var(--border-subtle)]">
          <span class="text-ledger">Active Repos</span>
          <div class="mt-1 font-metric text-xl font-semibold text-[var(--fg-primary)]">
            {initialSnapshot.summary.activeReposCount}
          </div>
        </div>
        <div class="p-4 border-b md:border-b-0 md:border-r border-[var(--border-subtle)]">
          <span class="text-ledger">30d Commits</span>
          <div class="mt-1 font-metric text-xl font-semibold text-[var(--fg-primary)]">
            {initialSnapshot.summary.commits30d}
          </div>
        </div>
        <div class="p-4 border-r border-[var(--border-subtle)]">
          <span class="text-ledger">30d Merged PRs</span>
          <div class="mt-1 font-metric text-xl font-semibold text-[var(--fg-primary)]">
            {initialSnapshot.summary.mergedPRs30d}
          </div>
        </div>
        <div class="p-4">
          <span class="text-ledger">Tagged Releases</span>
          <div class="mt-1 font-metric text-xl font-semibold text-[var(--fg-primary)]">
            {initialSnapshot.summary.latestReleasesCount}
          </div>
        </div>
      </div>

      {/* Filters + Daily Snapshot Stamp */}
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

        <div class="flex flex-wrap items-center gap-2">
          <span class="chip" title={`Generated ${formatUtcStamp(initialSnapshot.generatedAt)}`}>
            <span class="h-1.5 w-1.5 rounded-full bg-[var(--znn-ink)] shrink-0" aria-hidden="true" />
            <span class="font-mono text-[0.6875rem]">{freshnessLabel}</span>
          </span>
        </div>
      </div>

      {/* 60/40 Stream + Active Repos */}
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div class="lg:col-span-7 surface-card overflow-hidden">
          <div class="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-[var(--border-subtle)]">
            <span class="text-ledger">Recent Commits, Merged PRs &amp; Releases</span>
            <span class="font-mono text-[0.6875rem] text-[var(--fg-muted)]">
              {visibleFeed.length} of {filteredFeed.length}
            </span>
          </div>

          {visibleFeed.length === 0 ? (
            <div class="p-8 text-center text-sm text-[var(--fg-secondary)]">
              No recent activity in this category.
            </div>
          ) : (
            <ul class="divide-y divide-[var(--border-subtle)]">
              {visibleFeed.map((ev) => {
                const devBranch = isActiveDevBranch(ev.branch);
                const relTime = formatRelativeTime(ev.timestamp, nowMs);
                return (
                  <li key={ev.id}>
                    <a
                      href={ev.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      class="group block px-4 py-3 sm:px-5 hover:bg-[var(--bg-elevated)] transition-colors no-underline"
                    >
                      <div class="flex flex-wrap items-center justify-between gap-2">
                        <div class="flex flex-wrap items-center gap-2 min-w-0">
                          <EventTypeChip type={ev.type} />
                          <span class="font-mono text-xs font-medium text-[var(--fg-primary)] truncate">
                            {ev.repo}
                          </span>
                          {devBranch && (
                            <span class="inline-flex items-center gap-1 rounded-[var(--radius-xs)] border border-[var(--border-accent)] bg-[color-mix(in_srgb,var(--zenon-green)_10%,transparent)] px-1.5 py-0.5 font-mono text-[0.6875rem] leading-none text-[var(--znn-ink)]">
                              <GitBranch size={10} strokeWidth={2} aria-hidden="true" />
                              {ev.branch}
                            </span>
                          )}
                        </div>

                        <span class="flex items-center gap-1.5 shrink-0 font-mono text-[0.6875rem] text-[var(--fg-muted)]">
                          <span>{relTime}</span>
                          <ArrowUpRight size={13} strokeWidth={1.75} class="group-hover:text-[var(--info)]" aria-hidden="true" />
                        </span>
                      </div>

                      <p class="mt-1.5 text-sm font-medium leading-snug text-[var(--fg-primary)] group-hover:text-[var(--info)] transition-colors line-clamp-1">
                        {ev.title}
                      </p>

                      <div class="mt-1 flex items-center gap-2 text-xs font-mono text-[var(--fg-muted)]">
                        <span>@{ev.author}</span>
                        <span aria-hidden="true">·</span>
                        <span>{ev.shaOrNumber}</span>
                      </div>
                    </a>
                  </li>
                );
              })}
            </ul>
          )}

          {filteredFeed.length > INITIAL_FEED_COUNT && (
            <div class="border-t border-[var(--border-subtle)] px-4 sm:px-5 py-3 flex items-center justify-between gap-2">
              <span class="font-mono text-[0.6875rem] text-[var(--fg-muted)]">
                {showAllFeed
                  ? `Showing all ${filteredFeed.length}`
                  : `${filteredFeed.length - visibleFeed.length} more events`}
              </span>
              <button
                type="button"
                onClick={() => setShowAllFeed((prev) => !prev)}
                class="inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3.5 text-xs font-medium text-[var(--fg-primary)] bg-[var(--bg-elevated)] border border-[var(--border-default)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
              >
                <span>{showAllFeed ? 'Show less' : 'Show more'}</span>
                {showAllFeed ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
              </button>
            </div>
          )}
        </div>

        <div class="lg:col-span-5 flex flex-col gap-3">
          <div class="flex items-center justify-between px-1">
            <span class="text-ledger">Active Repositories</span>
            <span class="font-mono text-[0.6875rem] text-[var(--fg-muted)]">
              {visibleRepos.length} of {filteredRepos.length}
            </span>
          </div>

          <div class="grid grid-cols-1 gap-2.5">
            {visibleRepos.map((repo: GitHubRepoSummary) => {
              const langColor = repo.language
                ? LANGUAGE_COLORS[repo.language] || 'var(--fg-muted)'
                : null;
              const pushedRel = formatRelativeTime(repo.pushedAt, nowMs);

              return (
                <a
                  key={repo.fullName}
                  href={repo.htmlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="surface-card surface-card-interactive group block p-4 no-underline"
                >
                  <div class="flex items-start justify-between gap-2">
                    <div class="font-mono text-xs min-w-0 truncate">
                      <span class="text-[var(--fg-muted)]">{repo.owner}/</span>
                      <span class="font-semibold text-sm text-[var(--fg-primary)] group-hover:text-[var(--info)]">
                        {repo.name}
                      </span>
                    </div>
                    {repo.latestRelease ? (
                      <span
                        class={`chip !h-5 !px-2 !text-[0.6875rem] font-mono shrink-0 ${
                          repo.latestRelease.prerelease ? 'chip-qsr' : 'chip-znn'
                        }`}
                        title={
                          repo.latestRelease.prerelease
                            ? 'Pre-release (not the current stable download)'
                            : 'Latest tagged release'
                        }
                      >
                        {repo.latestRelease.prerelease
                          ? `Pre · ${repo.latestRelease.tagName}`
                          : repo.latestRelease.tagName}
                      </span>
                    ) : (
                      <ArrowUpRight size={14} class="shrink-0 text-[var(--fg-muted)] group-hover:text-[var(--info)]" aria-hidden="true" />
                    )}
                  </div>

                  <p class="mt-1 text-xs leading-relaxed text-[var(--fg-secondary)] line-clamp-1">
                    {repo.description}
                  </p>

                  <div class="mt-2.5 flex items-center justify-between gap-2 text-xs text-[var(--fg-muted)]">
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
              class="surface-card surface-card-interactive flex min-h-[38px] items-center justify-center gap-2 py-2 px-4 text-xs font-medium text-[var(--fg-secondary)] hover:text-[var(--fg-primary)] cursor-pointer"
            >
              <span>
                {showAllRepos ? 'Show fewer repositories' : `Show all ${filteredRepos.length} repositories`}
              </span>
              {showAllRepos ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>
          )}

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
