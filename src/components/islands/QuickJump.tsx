import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Check,
  Coins,
  Compass,
  Copy,
  CornerDownLeft,
  Download,
  FileText,
  GitBranch,
  Globe,
  Hash,
  Layers,
  MessageSquare,
  Moon,
  Search,
  Shield,
  Sun,
  Terminal,
  Wallet,
  X,
} from 'lucide-preact';
import { githubSnapshot } from '../../data/github';
import { LINKS, RPC_ENDPOINTS, withBase } from '../../data/links';

type CommandGroup = 'Pages & Sections' | 'Quick Actions' | 'External Links';

type IconKind =
  | 'hash'
  | 'layers'
  | 'coins'
  | 'wallet'
  | 'shield'
  | 'btc'
  | 'roadmap'
  | 'terminal'
  | 'activity'
  | 'compass'
  | 'copy'
  | 'theme'
  | 'download'
  | 'pdf'
  | 'globe'
  | 'book'
  | 'forum'
  | 'branch';

interface PaletteItem {
  id: string;
  group: CommandGroup;
  label: string;
  subtitle: string;
  keywords: string;
  icon: IconKind;
  kind: 'section' | 'external' | 'copy' | 'theme';
  href?: string;
  fallbackHref?: string;
  copyValue?: string;
}

const SYRIUS_VERSION = githubSnapshot.syriusRelease.stable?.tagName || 'v0.2.4-alphanet';

const PALETTE_ITEMS: readonly PaletteItem[] = [
  // Site Pages & Key Anchors
  {
    id: 'page-home',
    group: 'Pages & Sections',
    label: 'Home',
    subtitle: '/ · Overview, live telemetry & Dual-Ledger sandbox',
    keywords: 'home top hero overview telemetry momentum layer-1 feeless',
    icon: 'hash',
    kind: 'section',
    href: withBase('/'),
  },
  {
    id: 'page-architecture',
    group: 'Pages & Sections',
    label: 'Architecture & Dual Ledger',
    subtitle: '/architecture/ · Block-Lattice, Meta-DAG & Proof-First overview',
    keywords: 'dual ledger block lattice meta-dag visualizer canvas loupe proof-first empty quadrant galv smt',
    icon: 'layers',
    kind: 'section',
    href: withBase('/architecture/'),
  },
  {
    id: 'page-btc-zeno',
    group: 'Pages & Sections',
    label: 'BTC & Zeno L2',
    subtitle: '/btc-zeno/ · Bitcoin SPV, zBTC RFC, vaults & Zeno-L2 sidechain',
    keywords: 'bitcoin btc interoperability proof-first spv ptlc vault zbtc extension chains zeno sidechain zk',
    icon: 'btc',
    kind: 'section',
    href: withBase('/btc-zeno/'),
  },
  {
    id: 'page-economy',
    group: 'Pages & Sections',
    label: 'Economy & Plasma',
    subtitle: '/economy/ · ZNN, QSR & interactive feeless Plasma calculator',
    keywords: 'economy znn qsr plasma fuse calculator zero gas fee pow tokenomics',
    icon: 'coins',
    kind: 'section',
    href: withBase('/economy/'),
  },
  {
    id: 'sec-participation',
    group: 'Pages & Sections',
    label: 'Network Participation',
    subtitle: '/economy/#participation · Pillar, Sentinel, Delegate & Stake',
    keywords: 'pillar sentinel delegate stake consensus rewards emission utc 12:00 participation',
    icon: 'shield',
    kind: 'section',
    href: withBase('/economy/#participation'),
  },
  {
    id: 'page-syrius',
    group: 'Pages & Sections',
    label: 'Syrius Wallet',
    subtitle: `/syrius/ · Desktop preview, ${SYRIUS_VERSION} & community wallets`,
    keywords: 'syrius desktop wallet macos windows linux ledger download extension web',
    icon: 'wallet',
    kind: 'section',
    href: withBase('/syrius/'),
  },
  {
    id: 'page-roadmap',
    group: 'Pages & Sections',
    label: 'Community Roadmap',
    subtitle: '/roadmap/ · Phase 1 milestones, sporks & Proof-First evolution',
    keywords: 'roadmap milestones phase 1 horizon shipped progress zenon.foo spork',
    icon: 'roadmap',
    kind: 'section',
    href: withBase('/roadmap/'),
  },
  {
    id: 'page-build',
    group: 'Pages & Sections',
    label: 'Build, SDKs & Accelerator-Z',
    subtitle: '/build/ · Multi-language SDKs, Zeno Rust contracts & grants',
    keywords: 'build developers sdks dart go typescript rust c# rpc accelerator-z grants dao',
    icon: 'terminal',
    kind: 'section',
    href: withBase('/build/'),
  },
  {
    id: 'sec-github',
    group: 'Pages & Sections',
    label: 'Live GitHub Pulse',
    subtitle: '/build/#github · Engineering commits, PRs & releases across active repos',
    keywords: 'github engineering pulse commits prs releases repos dev develop velocity',
    icon: 'activity',
    kind: 'section',
    href: withBase('/build/#github'),
  },
  {
    id: 'page-ecosystem',
    group: 'Pages & Sections',
    label: 'Ecosystem Directory',
    subtitle: '/ecosystem/ · Verified wallets, explorers, swaps, bridges & tools',
    keywords: 'ecosystem directory projects apps explorers exchanges bridges tools zenon.foo',
    icon: 'compass',
    kind: 'section',
    href: withBase('/ecosystem/'),
  },

  // Quick Actions
  {
    id: 'act-copy-wss',
    group: 'Quick Actions',
    label: 'Copy Mainnet WSS RPC',
    subtitle: RPC_ENDPOINTS.primaryWss,
    keywords: 'copy rpc wss websocket endpoint mainnet hc1node',
    icon: 'copy',
    kind: 'copy',
    copyValue: RPC_ENDPOINTS.primaryWss,
  },
  {
    id: 'act-copy-http',
    group: 'Quick Actions',
    label: 'Copy Mainnet HTTPS RPC',
    subtitle: RPC_ENDPOINTS.primaryHttp,
    keywords: 'copy rpc https http json-rpc endpoint mainnet hc1node',
    icon: 'copy',
    kind: 'copy',
    copyValue: RPC_ENDPOINTS.primaryHttp,
  },
  {
    id: 'act-toggle-theme',
    group: 'Quick Actions',
    label: 'Toggle Dark / Light Theme',
    subtitle: 'Switch site color scheme immediately',
    keywords: 'theme dark light mode color appearance switch',
    icon: 'theme',
    kind: 'theme',
  },
  {
    id: 'act-download-syrius',
    group: 'Quick Actions',
    label: 'Download Syrius Desktop',
    subtitle: `Official releases (${SYRIUS_VERSION} · macOS, Windows, Linux)`,
    keywords: 'download syrius desktop installer dmg zip checksums release',
    icon: 'download',
    kind: 'external',
    href: LINKS.syriusReleases,
  },
  {
    id: 'act-whitepaper',
    group: 'Quick Actions',
    label: 'Open Whitepaper PDF',
    subtitle: '/download/whitepaper.pdf · Network of Momentum',
    keywords: 'whitepaper pdf paper protocol architecture spec download read',
    icon: 'pdf',
    kind: 'external',
    href: LINKS.whitepaperLocal,
  },

  // Key External Links
  {
    id: 'ext-zenonhub',
    group: 'External Links',
    label: 'Zenon Hub Explorer',
    subtitle: 'zenonhub.io/explorer · Blocks, Pillars & AZ tracker',
    keywords: 'explorer zenonhub transactions momentums pillars accelerator-z',
    icon: 'globe',
    kind: 'external',
    href: LINKS.zenonHub,
  },
  {
    id: 'ext-dev-commons',
    group: 'External Links',
    label: 'Zenon Developer Commons',
    subtitle: 'github.com/TminusZ/zenon-developer-commons',
    keywords: 'developer commons docs essays architecture zeno research tminusz',
    icon: 'book',
    kind: 'external',
    href: LINKS.developerCommons,
  },
  {
    id: 'ext-btc-bigidea',
    group: 'External Links',
    label: 'btc-moonshot bigidea & zBTC Spec',
    subtitle: 'btc-moonshot.github.io/bigidea/ · Bitcoin settlement vision',
    keywords: 'btc-moonshot bigidea zbtc spec bitcoin settlement lattice spv ptlc',
    icon: 'btc',
    kind: 'external',
    href: 'https://btc-moonshot.github.io/bigidea/',
  },
  {
    id: 'ext-btc-spec',
    group: 'External Links',
    label: 'zBTC Protocol Specification',
    subtitle: 'btc-moonshot.github.io/spec/ · Technical RFC & proofs',
    keywords: 'zbtc spec rfc bitcoin vault spv verification btc-moonshot',
    icon: 'book',
    kind: 'external',
    href: 'https://btc-moonshot.github.io/spec/',
  },
  {
    id: 'ext-zenon-foo',
    group: 'External Links',
    label: 'zenon.foo Projects & Roadmap',
    subtitle: 'www.zenon.foo/projects/ · Community index & Phase 1 roadmap',
    keywords: 'zenon.foo projects roadmap community directory zvm devnet',
    icon: 'compass',
    kind: 'external',
    href: 'https://www.zenon.foo/projects/',
  },
  {
    id: 'ext-zeno-l2',
    group: 'External Links',
    label: 'Project Zeno (Zeno-L2)',
    subtitle: 'github.com/Zeno-L2 · Off-chain WASM execution sidechain',
    keywords: 'zeno l2 sidechain wasm executor smart contracts rollup',
    icon: 'layers',
    kind: 'external',
    href: LINKS.zenoL2Org,
  },
  {
    id: 'ext-github-org',
    group: 'External Links',
    label: 'GitHub zenon-network',
    subtitle: 'github.com/zenon-network · go-zenon, syrius & SDKs',
    keywords: 'github organization source code repositories go-zenon syrius',
    icon: 'branch',
    kind: 'external',
    href: LINKS.githubOrg,
  },
  {
    id: 'ext-forum',
    group: 'External Links',
    label: 'Forum',
    subtitle: 'forum.zenon.org · Community discussions & proposals',
    keywords: 'forum community governance discussions proposals',
    icon: 'forum',
    kind: 'external',
    href: LINKS.forumCommunity,
  },
  {
    id: 'ext-bridge',
    group: 'External Links',
    label: 'Bridge',
    subtitle: 'bridge.zenon.network · Native ZNN / QSR ↔ ERC-20 bridge',
    keywords: 'bridge wznn wqsr ethereum cross-chain wrap unwrap',
    icon: 'globe',
    kind: 'external',
    href: LINKS.bridge,
  },
  {
    id: 'ext-loupe',
    group: 'External Links',
    label: 'Loupe',
    subtitle: 'loupe.zenon.network · Live dual-ledger network visualizer',
    keywords: 'loupe visualizer momentum block-lattice explorer live',
    icon: 'activity',
    kind: 'external',
    href: LINKS.loupe,
  },
];

const GROUP_ORDER: readonly CommandGroup[] = [
  'Pages & Sections',
  'Quick Actions',
  'External Links',
];

/**
 * Lightweight fuzzy scorer supporting multi-token queries, prefix matches,
 * word-boundary hits, and ordered character subsequences.
 */
function fuzzyScore(query: string, item: PaletteItem): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;

  const label = item.label.toLowerCase();
  const subtitle = item.subtitle.toLowerCase();
  const haystack = `${label} ${subtitle} ${item.keywords.toLowerCase()} ${item.group.toLowerCase()}`;

  // Exact or prefix match on label
  if (label === q) return 1000;
  if (label.startsWith(q)) return 850 - (label.length - q.length);

  // Substring match on label or haystack
  const labelIdx = label.indexOf(q);
  if (labelIdx >= 0) {
    const boundaryBonus = labelIdx === 0 || /[\s\-/&]/.test(label[labelIdx - 1]) ? 80 : 0;
    return 650 + boundaryBonus - labelIdx * 2;
  }

  // Multi-word token matching (all words must match somewhere)
  const tokens = q.split(/\s+/).filter(Boolean);
  if (tokens.length > 1) {
    let tokenScore = 0;
    for (const tok of tokens) {
      if (label.includes(tok)) {
        tokenScore += 180;
      } else if (haystack.includes(tok)) {
        tokenScore += 100;
      } else {
        return 0;
      }
    }
    return 400 + tokenScore;
  }

  const hayIdx = haystack.indexOf(q);
  if (hayIdx >= 0) {
    return 420 - Math.min(200, hayIdx);
  }

  // Ordered subsequence fuzzy match across label first, then full haystack
  const subseqScore = (target: string, base: number): number => {
    let qi = 0;
    let consecutive = 0;
    let bonus = 0;
    for (let ti = 0; ti < target.length && qi < q.length; ti++) {
      if (target[ti] === q[qi]) {
        qi++;
        consecutive++;
        bonus += consecutive * 6;
        if (ti === 0 || /[\s\-/.#]/.test(target[ti - 1])) bonus += 14;
      } else {
        consecutive = 0;
      }
    }
    return qi === q.length ? base + bonus : 0;
  };

  return subseqScore(label, 220) || subseqScore(haystack, 90);
}

async function copyToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy textarea selection copy
    }
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const legacyDoc = document as unknown as {
      execCommand?: (cmd: string) => boolean;
    };
    const ok = typeof legacyDoc.execCommand === 'function' ? legacyDoc.execCommand('copy') : false;
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

function toggleSiteTheme(): 'dark' | 'light' {
  const root = document.documentElement;
  const next: 'dark' | 'light' = root.dataset.theme === 'light' ? 'dark' : 'light';
  root.dataset.theme = next;
  try {
    localStorage.setItem('zenon-theme', next);
  } catch {
    // Ignore storage errors
  }

  const toggle = document.getElementById('theme-toggle');
  if (toggle) {
    const isLight = next === 'light';
    toggle.querySelector('.theme-icon-sun')?.classList.toggle('hidden', isLight);
    toggle.querySelector('.theme-icon-moon')?.classList.toggle('hidden', !isLight);
  }

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', next === 'light' ? '#f4f5f4' : '#0c0e0d');
  }

  window.dispatchEvent(new CustomEvent('zenon:theme-change', { detail: { theme: next } }));
  return next;
}

function ItemIcon({
  kind,
  currentTheme,
}: {
  kind: IconKind;
  currentTheme: 'dark' | 'light';
}) {
  const props = { size: 15, strokeWidth: 1.75, 'aria-hidden': true as const };
  switch (kind) {
    case 'hash':
      return <Hash {...props} />;
    case 'layers':
      return <Layers {...props} />;
    case 'coins':
      return <Coins {...props} />;
    case 'wallet':
      return <Wallet {...props} />;
    case 'shield':
      return <Shield {...props} />;
    case 'btc':
      return <Globe {...props} />;
    case 'roadmap':
      return <GitBranch {...props} />;
    case 'terminal':
      return <Terminal {...props} />;
    case 'activity':
      return <Activity {...props} />;
    case 'compass':
      return <Compass {...props} />;
    case 'copy':
      return <Copy {...props} />;
    case 'theme':
      return currentTheme === 'light' ? <Moon {...props} /> : <Sun {...props} />;
    case 'download':
      return <Download {...props} />;
    case 'pdf':
      return <FileText {...props} />;
    case 'book':
      return <BookOpen {...props} />;
    case 'forum':
      return <MessageSquare {...props} />;
    case 'branch':
      return <GitBranch {...props} />;
    default:
      return <Globe {...props} />;
  }
}

export default function QuickJump() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [feedback, setFeedback] = useState<{ id: string; text: string } | null>(null);
  const [currentTheme, setCurrentTheme] = useState<'dark' | 'light'>('dark');

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  const openPalette = useCallback(() => {
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    setCurrentTheme(
      document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
    );
    setQuery('');
    setActiveIndex(0);
    setFeedback(null);
    setOpen(true);
  }, []);

  const closePalette = useCallback(() => {
    setOpen(false);
    setFeedback(null);
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = null;
    }
    window.requestAnimationFrame(() => {
      previousFocusRef.current?.focus();
    });
  }, []);

  useEffect(() => {
    const onOpenEvent = () => openPalette();
    const onThemeChange = (e: Event) => {
      const custom = e as CustomEvent<{ theme?: string }>;
      setCurrentTheme(custom.detail?.theme === 'light' ? 'light' : 'dark');
    };
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => {
          if (prev) {
            setFeedback(null);
            window.requestAnimationFrame(() => previousFocusRef.current?.focus());
            return false;
          }
          previousFocusRef.current = document.activeElement as HTMLElement | null;
          setCurrentTheme(
            document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
          );
          setQuery('');
          setActiveIndex(0);
          setFeedback(null);
          return true;
        });
      } else if (e.key === 'Escape') {
        setOpen((prev) => {
          if (!prev) return false;
          setFeedback(null);
          window.requestAnimationFrame(() => previousFocusRef.current?.focus());
          return false;
        });
      }
    };

    window.addEventListener('zenon:open-quickjump', onOpenEvent);
    window.addEventListener('zenon:theme-change', onThemeChange);
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => {
      window.removeEventListener('zenon:open-quickjump', onOpenEvent);
      window.removeEventListener('zenon:theme-change', onThemeChange);
      window.removeEventListener('keydown', onGlobalKeyDown);
    };
  }, [openPalette]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const filteredItems = useMemo(() => {
    if (!query.trim()) return [...PALETTE_ITEMS];
    return PALETTE_ITEMS.map((item) => ({
      item,
      score: fuzzyScore(query, item),
    }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.item);
  }, [query]);

  // Group filtered items while preserving global flat index for keyboard nav
  const groupedSections = useMemo(() => {
    const groups: Array<{
      group: CommandGroup;
      items: Array<{ item: PaletteItem; flatIndex: number }>;
    }> = [];
    let flatIndex = 0;

    if (query.trim()) {
      // When searching, preserve group buckets ordered by GROUP_ORDER while keeping score order inside each group
      for (const group of GROUP_ORDER) {
        const matches = filteredItems.filter((item) => item.group === group);
        if (matches.length === 0) continue;
        groups.push({
          group,
          items: matches.map((item) => ({ item, flatIndex: flatIndex++ })),
        });
      }
      return groups;
    }

    for (const group of GROUP_ORDER) {
      const matches = filteredItems.filter((item) => item.group === group);
      if (matches.length === 0) continue;
      groups.push({
        group,
        items: matches.map((item) => ({ item, flatIndex: flatIndex++ })),
      });
    }
    return groups;
  }, [filteredItems, query]);

  const flatOrderedItems = useMemo(
    () => groupedSections.flatMap((g) => g.items.map((x) => x.item)),
    [groupedSections]
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(
      `[data-palette-index="${activeIndex}"]`
    );
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  const executeItem = useCallback(
    async (item: PaletteItem) => {
      if (item.kind === 'section' && item.href) {
        const targetUrl = new URL(item.href, window.location.origin);
        const normalizePath = (p: string) => p.replace(/\/+$/, '') || '/';
        const isSamePage =
          normalizePath(targetUrl.pathname) === normalizePath(window.location.pathname);

        closePalette();

        if (isSamePage) {
          if (targetUrl.hash) {
            const target = document.querySelector(targetUrl.hash);
            if (target) {
              target.scrollIntoView({ behavior: 'smooth', block: 'start' });
              window.history.replaceState(null, '', `${targetUrl.pathname}${targetUrl.hash}`);
              return;
            }
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            if (window.location.hash) {
              window.history.replaceState(null, '', targetUrl.pathname);
            }
            return;
          }
        }

        window.location.href = item.href;
        return;
      }

      if (item.kind === 'external' && item.href) {
        window.open(item.href, '_blank', 'noopener,noreferrer');
        closePalette();
        return;
      }

      if (item.kind === 'copy' && item.copyValue) {
        const ok = await copyToClipboard(item.copyValue);
        setFeedback({ id: item.id, text: ok ? 'Copied' : 'Copy failed' });
        if (feedbackTimerRef.current !== null) {
          window.clearTimeout(feedbackTimerRef.current);
        }
        feedbackTimerRef.current = window.setTimeout(() => {
          closePalette();
        }, 700);
        return;
      }

      if (item.kind === 'theme') {
        const next = toggleSiteTheme();
        setCurrentTheme(next);
        setFeedback({
          id: item.id,
          text: next === 'light' ? 'Light theme' : 'Dark theme',
        });
        if (feedbackTimerRef.current !== null) {
          window.clearTimeout(feedbackTimerRef.current);
        }
        feedbackTimerRef.current = window.setTimeout(() => {
          closePalette();
        }, 550);
      }
    },
    [closePalette]
  );

  const handleInputKeyDown = (e: KeyboardEvent) => {
    const count = flatOrderedItems.length;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (count > 0) setActiveIndex((prev) => (prev + 1) % count);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (count > 0) setActiveIndex((prev) => (prev - 1 + count) % count);
    } else if (e.key === 'Home') {
      e.preventDefault();
      if (count > 0) setActiveIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      if (count > 0) setActiveIndex(count - 1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const chosen = flatOrderedItems[activeIndex];
      if (chosen) void executeItem(chosen);
    }
  };

  if (!open) return null;

  const activeItem = flatOrderedItems[activeIndex];

  return (
    <div
      class="fixed inset-0 z-[90] flex items-start justify-center bg-black/65 backdrop-blur-sm p-3 sm:p-6 pt-[10vh] sm:pt-[12vh]"
      role="dialog"
      aria-modal="true"
      aria-label="QuickJump command palette"
      onClick={closePalette}
    >
      <div
        class="glass-panel w-full max-w-xl overflow-hidden rounded-[var(--radius-xl)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div class="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-3.5">
          <Search
            size={16}
            strokeWidth={1.75}
            class="shrink-0 text-[var(--fg-muted)]"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onInput={(e) => setQuery((e.target as HTMLInputElement).value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Jump to page, section, copy RPC, toggle theme, or open docs…"
            aria-label="Search pages, sections, actions, and links"
            role="combobox"
            aria-expanded="true"
            aria-controls="quickjump-listbox"
            aria-activedescendant={activeItem ? `qj-opt-${activeItem.id}` : undefined}
            autocomplete="off"
            spellcheck={false}
            class="w-full bg-transparent text-sm sm:text-[0.9375rem] text-[var(--fg-primary)] placeholder:text-[var(--fg-muted)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              class="inline-flex h-6 w-6 items-center justify-center rounded-full text-[var(--fg-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--fg-primary)] transition-colors cursor-pointer"
              aria-label="Clear search query"
            >
              <X size={13} strokeWidth={2} aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={closePalette}
            class="kbd-hint cursor-pointer shrink-0"
            aria-label="Close quick jump"
          >
            ESC
          </button>
        </div>

        {/* Scrollable Command Results */}
        <div
          ref={listRef}
          id="quickjump-listbox"
          role="listbox"
          aria-label="QuickJump results"
          class="max-h-[min(58vh,430px)] overflow-y-auto px-2 py-2"
        >
          {groupedSections.length === 0 ? (
            <div class="px-4 py-10 text-center">
              <p class="text-sm font-medium text-[var(--fg-primary)]">
                No matches for “{query}”
              </p>
              <p class="mt-1 text-xs text-[var(--fg-muted)]">
                Try searching for “plasma”, “pillar”, “rpc”, “zbtc”, “roadmap”, or “github”.
              </p>
            </div>
          ) : (
            groupedSections.map((section) => (
              <div key={section.group} class="mb-2 last:mb-0">
                <div class="px-3 pt-2 pb-1.5">
                  <span class="text-ledger">{section.group}</span>
                </div>
                <div class="space-y-0.5">
                  {section.items.map(({ item, flatIndex }) => {
                    const isActive = flatIndex === activeIndex;
                    const itemFeedback = feedback?.id === item.id ? feedback.text : null;

                    return (
                      <button
                        key={item.id}
                        id={`qj-opt-${item.id}`}
                        type="button"
                        role="option"
                        aria-selected={isActive ? 'true' : 'false'}
                        data-palette-index={flatIndex}
                        onMouseEnter={() => setActiveIndex(flatIndex)}
                        onClick={() => void executeItem(item)}
                        class={`w-full flex items-center justify-between gap-3 rounded-[var(--radius-sm)] px-3 py-2.5 text-left transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[var(--bg-hover)] text-[var(--fg-primary)] shadow-[inset_0_0_0_1px_var(--border-default)]'
                            : 'text-[var(--fg-secondary)] hover:bg-[var(--bg-elevated)]'
                        }`}
                      >
                        <div class="flex items-center gap-3 min-w-0">
                          <span
                            class={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border ${
                              isActive
                                ? 'border-[var(--border-accent)] bg-[var(--bg-elevated)] text-[var(--znn-ink)]'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--fg-muted)]'
                            }`}
                          >
                            {itemFeedback ? (
                              <Check size={14} strokeWidth={2.25} aria-hidden="true" />
                            ) : (
                              <ItemIcon kind={item.icon} currentTheme={currentTheme} />
                            )}
                          </span>

                          <div class="min-w-0">
                            <div
                              class={`text-sm font-medium truncate ${
                                isActive ? 'text-[var(--fg-primary)]' : 'text-[var(--fg-primary)]'
                              }`}
                            >
                              {item.label}
                            </div>
                            <div class="font-mono text-[0.72rem] text-[var(--fg-muted)] truncate">
                              {item.kind === 'theme'
                                ? currentTheme === 'light'
                                  ? 'Currently Light · Switch to Dark theme'
                                  : 'Currently Dark · Switch to Light theme'
                                : item.subtitle}
                            </div>
                          </div>
                        </div>

                        <div class="flex items-center gap-2 shrink-0">
                          {itemFeedback ? (
                            <span class="chip chip-znn !h-5 !px-2 !text-[0.6875rem] font-mono">
                              {itemFeedback}
                            </span>
                          ) : item.kind === 'external' ? (
                            <ArrowUpRight
                              size={14}
                              strokeWidth={1.75}
                              class="text-[var(--fg-muted)]"
                              aria-hidden="true"
                            />
                          ) : isActive ? (
                            <span class="kbd-hint">
                              <CornerDownLeft size={10} strokeWidth={2} aria-hidden="true" />
                            </span>
                          ) : null}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Keyboard Hints */}
        <div class="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2.5 text-[0.72rem] text-[var(--fg-muted)]">
          <div class="flex items-center gap-3">
            <span class="inline-flex items-center gap-1">
              <kbd class="kbd-hint">↑</kbd>
              <kbd class="kbd-hint">↓</kbd>
              <span>Navigate</span>
            </span>
            <span class="inline-flex items-center gap-1">
              <kbd class="kbd-hint">↵</kbd>
              <span>Select</span>
            </span>
            <span class="inline-flex items-center gap-1">
              <kbd class="kbd-hint">ESC</kbd>
              <span>Close</span>
            </span>
          </div>
          <span class="font-mono text-[0.6875rem] text-[var(--fg-muted)]">
            {flatOrderedItems.length} commands · Syrius QuickJump
          </span>
        </div>
      </div>
    </div>
  );
}
