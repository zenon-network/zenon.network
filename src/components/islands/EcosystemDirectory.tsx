import { useMemo, useState } from 'preact/hooks';
import {
  Activity,
  ArrowLeftRight,
  ArrowUpRight,
  Blocks,
  BookOpen,
  Calculator,
  Code2,
  Coins,
  Compass,
  Cpu,
  Globe,
  KeyRound,
  Layers,
  MessageSquare,
  Palette,
  Puzzle,
  Search,
  Server,
  Shield,
  Sparkles,
  Terminal,
  Users,
  Vote,
  Wallet,
  Wrench,
  X,
} from 'lucide-preact';
import {
  ECOSYSTEM_CATEGORIES,
  ECOSYSTEM_ITEMS,
  type EcosystemCategory,
  type EcosystemIconKey,
  type EcosystemItem,
  type EcosystemStatus,
} from '../../data/ecosystem';

type FilterTab = 'All' | EcosystemCategory;

const FILTER_TABS: readonly FilterTab[] = ['All', ...ECOSYSTEM_CATEGORIES];

function renderIcon(iconKey: EcosystemIconKey) {
  const props = { size: 18, strokeWidth: 1.75, 'aria-hidden': true as const };
  switch (iconKey) {
    case 'wallet':
      return <Wallet {...props} />;
    case 'globe':
      return <Globe {...props} />;
    case 'puzzle':
      return <Puzzle {...props} />;
    case 'terminal':
      return <Terminal {...props} />;
    case 'compass':
      return <Compass {...props} />;
    case 'activity':
      return <Activity {...props} />;
    case 'arrow-left-right':
      return <ArrowLeftRight {...props} />;
    case 'coins':
      return <Coins {...props} />;
    case 'calculator':
      return <Calculator {...props} />;
    case 'server':
      return <Server {...props} />;
    case 'layers':
      return <Layers {...props} />;
    case 'cpu':
      return <Cpu {...props} />;
    case 'book-open':
      return <BookOpen {...props} />;
    case 'message-square':
      return <MessageSquare {...props} />;
    case 'users':
      return <Users {...props} />;
    case 'shield':
      return <Shield {...props} />;
    case 'blocks':
      return <Blocks {...props} />;
    case 'palette':
      return <Palette {...props} />;
    case 'vote':
      return <Vote {...props} />;
    case 'key-round':
      return <KeyRound {...props} />;
    case 'wrench':
      return <Wrench {...props} />;
    case 'sparkles':
      return <Sparkles {...props} />;
  }
}

function StatusChip({ status }: { status: EcosystemStatus }) {
  if (status === 'Live') {
    return (
      <span class="chip chip-znn shrink-0">
        <span class="inline-block h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
        <span>Live</span>
      </span>
    );
  }
  if (status === 'Devnet') {
    return (
      <span class="chip chip-qsr shrink-0">
        <span
          class="inline-block h-1.5 w-1.5 rounded-full bg-current ring-2 ring-current/30"
          aria-hidden="true"
        />
        <span>Devnet</span>
      </span>
    );
  }
  if (status === 'Active') {
    return (
      <span
        class="chip shrink-0"
        style={{
          background: 'color-mix(in srgb, var(--zenon-teal) 15%, transparent)',
          color: 'color-mix(in srgb, var(--znn-ink) 55%, var(--qsr-ink) 45%)',
        }}
      >
        <span
          class="inline-block h-1.5 w-1.5 rounded-full border-[1.5px] border-current"
          aria-hidden="true"
        />
        <span>Active</span>
      </span>
    );
  }
  return (
    <span class="chip shrink-0">
      <span class="inline-block h-[2px] w-2 rounded-full bg-current" aria-hidden="true" />
      <span>R&amp;D</span>
    </span>
  );
}

function formatHostLabel(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'github.com') {
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (parts.length >= 2) return `${parts[0]}/${parts[1]}`;
      if (parts.length === 1) return `github.com/${parts[0]}`;
    }
    if (parsed.pathname && parsed.pathname !== '/' && parsed.pathname.length <= 18) {
      return `${host}${parsed.pathname.replace(/\/$/, '')}`;
    }
    return host;
  } catch {
    return 'Open';
  }
}

function matchesQuery(item: EcosystemItem, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  if (item.name.toLowerCase().includes(normalizedQuery)) return true;
  if (item.tagline.toLowerCase().includes(normalizedQuery)) return true;
  if (item.description.toLowerCase().includes(normalizedQuery)) return true;
  if (item.category.toLowerCase().includes(normalizedQuery)) return true;
  if (item.status.toLowerCase().includes(normalizedQuery)) return true;
  return item.tags.some((tag) => tag.toLowerCase().includes(normalizedQuery));
}

export default function EcosystemDirectory() {
  const [activeCategory, setActiveCategory] = useState<FilterTab>('All');
  const [query, setQuery] = useState('');

  const normalizedQuery = query.trim().toLowerCase();

  const tabCounts = useMemo(() => {
    const counts: Record<FilterTab, number> = {
      All: 0,
      Wallets: 0,
      Explorers: 0,
      'Exchanges & Bridges': 0,
      'L2 & Protocol': 0,
      'Tools & Community': 0,
    };

    for (const item of ECOSYSTEM_ITEMS) {
      if (!matchesQuery(item, normalizedQuery)) continue;
      counts.All += 1;
      counts[item.category] += 1;
    }

    return counts;
  }, [normalizedQuery]);

  const filteredItems = useMemo(() => {
    return ECOSYSTEM_ITEMS.filter((item) => {
      if (activeCategory !== 'All' && item.category !== activeCategory) return false;
      return matchesQuery(item, normalizedQuery);
    });
  }, [activeCategory, normalizedQuery]);

  const hasFilters = activeCategory !== 'All' || normalizedQuery.length > 0;

  return (
    <div class="mt-10">
      {/* Controls Bar: Category Segmented Pills + Inline Search */}
      <div class="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div
          class="seg flex-wrap rounded-[var(--radius-lg)] sm:rounded-full max-w-full"
          role="tablist"
          aria-label="Filter ecosystem projects by category"
        >
          {FILTER_TABS.map((tab) => {
            const isSelected = activeCategory === tab;
            const count = tabCounts[tab];
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls="ecosystem-tabpanel"
                onClick={() => setActiveCategory(tab)}
                class="seg-btn"
              >
                <span>{tab}</span>
                <span
                  class={`font-metric text-[0.6875rem] ${
                    isSelected ? 'text-[var(--znn-ink)]' : 'text-[var(--fg-muted)]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Inline Instant Search */}
        <div class="relative w-full xl:w-80 shrink-0">
          <label for="ecosystem-search" class="sr-only">
            Filter ecosystem projects by name, description, or tag
          </label>
          <span
            class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--fg-muted)]"
            aria-hidden="true"
          >
            <Search size={15} strokeWidth={1.75} />
          </span>
          <input
            id="ecosystem-search"
            type="search"
            value={query}
            onInput={(e) => setQuery((e.currentTarget as HTMLInputElement).value)}
            placeholder="Search wallets, Zeno L2, BTC, CLI..."
            autocomplete="off"
            spellcheck={false}
            class="h-10 w-full rounded-full border border-[var(--border-default)] bg-[var(--bg-elevated)] pl-9 pr-9 text-sm text-[var(--fg-primary)] placeholder:text-[var(--fg-muted)] hover:border-[var(--border-strong)] focus:border-[var(--border-accent)] focus:outline-none transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              class="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-6 w-6 items-center justify-center rounded-full text-[var(--fg-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--fg-primary)] cursor-pointer transition-colors"
              aria-label="Clear search filter"
            >
              <X size={14} strokeWidth={2} />
            </button>
          )}
        </div>
      </div>

      {/* Live Result Counter */}
      <div class="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--fg-muted)]">
        <p class="font-mono" aria-live="polite">
          Showing{' '}
          <span class="font-metric text-[var(--fg-primary)]">{filteredItems.length}</span> of{' '}
          <span class="font-metric text-[var(--fg-secondary)]">{ECOSYSTEM_ITEMS.length}</span>{' '}
          verified projects
          {activeCategory !== 'All' ? ` in ${activeCategory}` : ''}
          {normalizedQuery ? ` matching "${query.trim()}"` : ''}
        </p>

        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setActiveCategory('All');
              setQuery('');
            }}
            class="font-mono text-xs text-[var(--qsr-ink)] hover:text-[var(--fg-primary)] cursor-pointer transition-colors"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Cards Grid or Empty State */}
      <div
        id="ecosystem-tabpanel"
        role="tabpanel"
        aria-label={`${activeCategory} ecosystem projects`}
      >
        {filteredItems.length === 0 ? (
          <div class="surface-card mt-6 p-10 text-center">
            <p class="text-ledger mb-2">No Matches</p>
            <p class="text-base font-medium text-[var(--fg-primary)]">
              No ecosystem projects matched "{query.trim()}"
              {activeCategory !== 'All' ? ` in ${activeCategory}` : ''}.
            </p>
            <p class="mt-1.5 text-sm text-[var(--fg-secondary)]">
              Try searching by protocol term (e.g. Syrius, Zeno, BTC, PTLC, Explorer, Bridge) or
              switch back to All categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('All');
                setQuery('');
              }}
              class="btn-secondary btn-secondary-sm mt-5"
            >
              Show all {ECOSYSTEM_ITEMS.length} projects
            </button>
          </div>
        ) : (
          <div class="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredItems.map((item) => {
              const hasDistinctRepo = Boolean(item.repoUrl && item.repoUrl !== item.url);
              const hostLabel = formatHostLabel(item.url);

              return (
                <article
                  key={item.id}
                  class="surface-card surface-card-interactive p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    {/* Card Top Row */}
                    <div class="flex items-start justify-between gap-3">
                      <div class="flex items-center gap-3 min-w-0">
                        <div class="icon-well text-[var(--fg-primary)]">
                          {item.logoSrc ? (
                            <img
                              src={item.logoSrc}
                              alt=""
                              width={22}
                              height={22}
                              loading="lazy"
                              decoding="async"
                              class="h-5 w-5 object-contain"
                            />
                          ) : (
                            renderIcon(item.iconKey)
                          )}
                        </div>
                        <div class="min-w-0">
                          <h3 class="text-[0.9375rem] font-semibold tracking-[-0.015em] text-[var(--fg-primary)] leading-snug truncate">
                            {item.name}
                          </h3>
                          <p class="font-mono text-[0.6875rem] uppercase tracking-[0.06em] text-[var(--fg-muted)] mt-0.5 truncate">
                            {item.category}
                          </p>
                        </div>
                      </div>

                      <StatusChip status={item.status} />
                    </div>

                    {/* Tagline & Description */}
                    <p class="mt-3.5 text-xs font-medium text-[var(--fg-primary)]/90">
                      {item.tagline}
                    </p>
                    <p class="mt-1.5 text-sm leading-relaxed text-[var(--fg-secondary)]">
                      {item.description}
                    </p>

                    {/* Optional Quick-Launch Sub-Links (e.g. Zeno-L2, ZVM Devnet, zBTC Spec) */}
                    {item.quickLinks && item.quickLinks.length > 0 && (
                      <div class="mt-3 flex flex-wrap gap-1.5">
                        {item.quickLinks.map((ql) => (
                          <a
                            key={ql.href}
                            href={ql.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            class="inline-flex items-center gap-1 rounded-[var(--radius-xs)] border border-[var(--border-default)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[0.6875rem] text-[var(--fg-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--fg-primary)] transition-colors"
                          >
                            <span>{ql.label}</span>
                            <ArrowUpRight size={11} strokeWidth={2} aria-hidden="true" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Card Footer: Primary Link + Optional Source Repo */}
                  <div class="border-t border-[var(--border-subtle)] pt-3.5 flex items-center justify-between gap-3">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      class="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[var(--znn-ink)] hover:text-[var(--fg-primary)] transition-colors min-w-0 truncate"
                      aria-label={`Open ${item.name} (${hostLabel})`}
                    >
                      <span class="truncate">{hostLabel}</span>
                      <ArrowUpRight size={13} strokeWidth={2} class="shrink-0" aria-hidden="true" />
                    </a>

                    {hasDistinctRepo && item.repoUrl && (
                      <a
                        href={item.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        class="inline-flex items-center gap-1 rounded-full border border-[var(--border-default)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-[0.6875rem] text-[var(--fg-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--fg-primary)] transition-colors shrink-0"
                        aria-label={`Inspect source repository for ${item.name}`}
                      >
                        <Code2 size={12} strokeWidth={1.9} aria-hidden="true" />
                        <span>Source</span>
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Featured Community Project Index Callout Banner */}
      <div class="surface-card mt-8 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 border-[var(--border-default)] bg-[var(--bg-surface)]">
        <div class="max-w-2xl">
          <p class="text-ledger mb-1.5">Community Project Index · zenon.foo</p>
          <p class="text-base sm:text-lg font-semibold tracking-[-0.015em] text-[var(--fg-primary)]">
            Built by the community — explore all 40+ builder projects on zenon.foo/projects/
          </p>
          <p class="mt-1.5 text-sm text-[var(--fg-secondary)] leading-relaxed">
            Discover additional ZVM devnet dApps, protocol consoles, ZTS/vanity CLI tools, and live
            research repositories indexed directly from open-source contributor builds.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href="https://www.zenon.foo/projects/"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-primary btn-primary-sm"
          >
            <span>Explore zenon.foo/projects/</span>
            <ArrowUpRight size={15} strokeWidth={2.25} aria-hidden="true" />
          </a>
          <a
            href="https://roadmap.zenon.foo/"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-secondary btn-secondary-sm"
          >
            <span>Phase 1 Roadmap</span>
            <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
