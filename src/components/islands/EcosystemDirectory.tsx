import { useMemo, useState } from 'preact/hooks';
import {
  Activity,
  ArrowLeftRight,
  ArrowUpRight,
  Blocks,
  BookOpen,
  Calculator,
  ChevronDown,
  ChevronUp,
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
const INITIAL_ALL_COUNT = 12;

function renderIcon(iconKey: EcosystemIconKey) {
  const props = { size: 17, strokeWidth: 1.75, 'aria-hidden': true as const };
  switch (iconKey) {
    case 'wallet': return <Wallet {...props} />;
    case 'globe': return <Globe {...props} />;
    case 'puzzle': return <Puzzle {...props} />;
    case 'terminal': return <Terminal {...props} />;
    case 'compass': return <Compass {...props} />;
    case 'activity': return <Activity {...props} />;
    case 'arrow-left-right': return <ArrowLeftRight {...props} />;
    case 'coins': return <Coins {...props} />;
    case 'calculator': return <Calculator {...props} />;
    case 'server': return <Server {...props} />;
    case 'layers': return <Layers {...props} />;
    case 'cpu': return <Cpu {...props} />;
    case 'book-open': return <BookOpen {...props} />;
    case 'message-square': return <MessageSquare {...props} />;
    case 'users': return <Users {...props} />;
    case 'shield': return <Shield {...props} />;
    case 'blocks': return <Blocks {...props} />;
    case 'palette': return <Palette {...props} />;
    case 'vote': return <Vote {...props} />;
    case 'key-round': return <KeyRound {...props} />;
    case 'wrench': return <Wrench {...props} />;
    case 'sparkles': return <Sparkles {...props} />;
  }
}

function StatusChip({ status }: { status: EcosystemStatus }) {
  if (status === 'Live') return <span class="chip chip-znn shrink-0">Live</span>;
  if (status === 'Devnet') return <span class="chip chip-qsr shrink-0">Devnet</span>;
  if (status === 'Active') {
    return (
      <span
        class="chip shrink-0"
        style={{
          background: 'color-mix(in srgb, var(--zenon-teal) 15%, transparent)',
          color: 'color-mix(in srgb, var(--znn-ink) 55%, var(--qsr-ink) 45%)',
        }}
      >
        Active
      </span>
    );
  }
  return <span class="chip shrink-0">R&amp;D</span>;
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
  const [showAll, setShowAll] = useState(false);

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

  const filteredItems = useMemo(
    () =>
      ECOSYSTEM_ITEMS.filter((item) => {
        if (activeCategory !== 'All' && item.category !== activeCategory) return false;
        return matchesQuery(item, normalizedQuery);
      }),
    [activeCategory, normalizedQuery]
  );

  const hasFilters = activeCategory !== 'All' || normalizedQuery.length > 0;
  const shouldTruncate = !hasFilters && !showAll && filteredItems.length > INITIAL_ALL_COUNT;
  const visibleItems = shouldTruncate
    ? filteredItems.slice(0, INITIAL_ALL_COUNT)
    : filteredItems;

  return (
    <div class="mt-10">
      {/* Controls Bar */}
      <div class="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div
          class="seg flex-wrap rounded-[var(--radius-lg)] sm:rounded-full max-w-full"
          role="tablist"
          aria-label="Filter ecosystem projects by category"
        >
          {FILTER_TABS.map((tab) => {
            const isSelected = activeCategory === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls="ecosystem-tabpanel"
                onClick={() => {
                  setActiveCategory(tab);
                  setShowAll(false);
                }}
                class="seg-btn !min-h-[36px] sm:!min-h-[32px]"
              >
                <span>{tab}</span>
                <span
                  class={`font-metric text-[0.6875rem] ${
                    isSelected ? 'text-[var(--znn-ink)]' : 'text-[var(--fg-muted)]'
                  }`}
                >
                  {tabCounts[tab]}
                </span>
              </button>
            );
          })}
        </div>

        <div class="relative w-full xl:w-72 shrink-0">
          <label for="ecosystem-search" class="sr-only">
            Filter ecosystem projects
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
            placeholder="Search wallets, Zeno, BTC…"
            autocomplete="off"
            spellcheck={false}
            class="h-10 w-full rounded-full border border-[var(--border-default)] bg-[var(--bg-elevated)] pl-9 pr-9 text-sm text-[var(--fg-primary)] placeholder:text-[var(--fg-muted)] hover:border-[var(--border-strong)] focus:border-[var(--border-accent)] focus:outline-none transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              class="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-6 w-6 items-center justify-center rounded-full text-[var(--fg-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--fg-primary)] cursor-pointer"
              aria-label="Clear search"
            >
              <X size={14} strokeWidth={2} />
            </button>
          )}
        </div>
      </div>

      {/* Result Counter + Community Unaudited Notice */}
      <div class="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--fg-muted)]">
        <p class="font-mono" aria-live="polite">
          Showing <span class="font-metric text-[var(--fg-primary)]">{visibleItems.length}</span> of{' '}
          <span class="font-metric text-[var(--fg-secondary)]">{filteredItems.length}</span> projects
          {activeCategory !== 'All' ? ` in ${activeCategory}` : ''}
        </p>

        <div class="flex flex-wrap items-center gap-3">
          <span>
            Community wallets, bridges, and swap apps are independent &amp; unaudited—verify before
            use.
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setActiveCategory('All');
                setQuery('');
              }}
              class="font-mono text-xs text-[var(--qsr-ink)] hover:text-[var(--fg-primary)] cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Cards Grid */}
      <div
        id="ecosystem-tabpanel"
        role="tabpanel"
        aria-label={`${activeCategory} ecosystem projects`}
      >
        {filteredItems.length === 0 ? (
          <div class="surface-card mt-6 p-10 text-center">
            <p class="text-base font-medium text-[var(--fg-primary)]">
              No projects matched "{query.trim()}".
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('All');
                setQuery('');
              }}
              class="btn-secondary btn-secondary-sm mt-4"
            >
              Show all {ECOSYSTEM_ITEMS.length} projects
            </button>
          </div>
        ) : (
          <>
            <div class="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {visibleItems.map((item) => {
                const hasDistinctRepo = Boolean(item.repoUrl && item.repoUrl !== item.url);
                const hostLabel = formatHostLabel(item.url);

                return (
                  <article
                    key={item.id}
                    class="surface-card surface-card-interactive p-5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div class="flex items-start justify-between gap-3">
                        <div class="flex items-center gap-3 min-w-0">
                          <div class="icon-well text-[var(--fg-primary)]">
                            {item.logoSrc ? (
                              <img
                                src={item.logoSrc}
                                alt=""
                                width={20}
                                height={20}
                                loading="lazy"
                                decoding="async"
                                class="h-5 w-5 object-contain"
                              />
                            ) : (
                              renderIcon(item.iconKey)
                            )}
                          </div>
                          <div class="min-w-0">
                            <h2 class="text-[0.9375rem] font-semibold text-[var(--fg-primary)] leading-snug truncate">
                              {item.name}
                            </h2>
                            {activeCategory === 'All' && (
                              <p class="font-mono text-[0.6875rem] uppercase tracking-[0.06em] text-[var(--fg-muted)] truncate">
                                {item.category}
                              </p>
                            )}
                          </div>
                        </div>
                        <StatusChip status={item.status} />
                      </div>

                      <p class="mt-3 text-sm leading-relaxed text-[var(--fg-secondary)] line-clamp-2">
                        {item.description}
                      </p>

                      {(item.communityUnaudited || (item.quickLinks && item.quickLinks.length > 0)) && (
                        <div class="mt-3 flex flex-wrap items-center gap-1.5">
                          {item.communityUnaudited && (
                            <span class="chip chip-warning !h-5 !px-2 !text-[0.6875rem]">
                              Community · Unaudited
                            </span>
                          )}
                          {item.quickLinks?.map((ql) => (
                            <a
                              key={ql.href}
                              href={ql.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              class="inline-flex h-5 items-center gap-0.5 rounded-full border border-[var(--border-default)] bg-[var(--bg-elevated)] px-2 font-mono text-[0.6875rem] text-[var(--fg-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--fg-primary)] transition-colors no-underline"
                            >
                              <span>{ql.label}</span>
                              <ArrowUpRight size={10} strokeWidth={2} aria-hidden="true" />
                            </a>
                          ))}
                        </div>
                      )}
                    </div>

                    <div class="border-t border-[var(--border-subtle)] pt-3 flex items-center justify-between gap-3">
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        class="inline-flex min-h-[32px] items-center gap-1.5 font-mono text-xs font-medium text-[var(--znn-ink)] hover:text-[var(--fg-primary)] transition-colors min-w-0 truncate"
                      >
                        <span class="sr-only">Open {item.name}: </span>
                        <span class="truncate">{hostLabel}</span>
                        <ArrowUpRight size={13} strokeWidth={2} class="shrink-0" aria-hidden="true" />
                      </a>

                      {hasDistinctRepo && item.repoUrl && (
                        <a
                          href={item.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          class="inline-flex min-h-[32px] items-center gap-1 rounded-full border border-[var(--border-default)] bg-[var(--bg-elevated)] px-2.5 font-mono text-[0.6875rem] text-[var(--fg-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--fg-primary)] transition-colors shrink-0"
                        >
                          <Code2 size={12} strokeWidth={1.9} aria-hidden="true" />
                          <span>Source</span>
                          <span class="sr-only"> repository for {item.name}</span>
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            {!hasFilters && filteredItems.length > INITIAL_ALL_COUNT && (
              <div class="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAll((prev) => !prev)}
                  class="btn-secondary"
                >
                  <span>
                    {showAll
                      ? 'Show fewer projects'
                      : `Show all ${filteredItems.length} projects`}
                  </span>
                  {showAll ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Compact zenon.foo Community Index Banner */}
      <div class="surface-card mt-8 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p class="text-sm font-semibold text-[var(--fg-primary)]">
            Looking for more? Browse all 40+ community projects on zenon.foo.
          </p>
          <p class="mt-0.5 text-xs text-[var(--fg-muted)]">
            Includes ZVM devnet dApps, protocol consoles, and CLI experiments.
          </p>
        </div>

        <a
          href="https://www.zenon.foo/projects/"
          target="_blank"
          rel="noopener noreferrer"
          class="btn-primary btn-primary-sm shrink-0"
        >
          <span>zenon.foo/projects</span>
          <ArrowUpRight size={14} strokeWidth={2.25} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
