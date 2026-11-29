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
import { LINKS, RPC_ENDPOINTS, withBase } from '../../data/links';

type CommandGroup =
  | 'Explorer Lookup'
  | 'Pages & Sections'
  | 'Quick Actions'
  | 'External Links';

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
  badge?: string;
}

interface QuickJumpProps {
  syriusVersion?: string;
}

function buildPaletteItems(syriusVersion: string): readonly PaletteItem[] {
  return [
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
    subtitle: `/syrius/ · Desktop preview, ${syriusVersion} & community wallets`,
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
    subtitle: `Official releases (${syriusVersion} · macOS, Windows, Linux)`,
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
}

const GROUP_ORDER: readonly CommandGroup[] = [
  'Explorer Lookup',
  'Pages & Sections',
  'Quick Actions',
  'External Links',
];

const ZENON_ADDRESS_RE = /^z1[a-z0-9]{30,}$/i;
const HEX_HASH_RE = /^[0-9a-f]{64}$/i;
const MOMENTUM_HEIGHT_RE = /^#?(\d{4,10})$/;

function truncateMiddle(value: string, head = 12, tail = 8): string {
  if (value.length <= head + tail + 1) return value;
  return `${value.slice(0, head)}…${value.slice(-tail)}`;
}

/**
 * Smart Explorer Paste-to-Open: detect Zenon Bech32 addresses, 64-char hex hashes,
 * or Momentum heights and surface a top-ranked 1-click ZenonHub Explorer action.
 */
function buildExplorerLookupItem(rawQuery: string): PaletteItem | null {
  const trimmed = rawQuery.trim();
  if (!trimmed) return null;

  if (ZENON_ADDRESS_RE.test(trimmed)) {
    const addr = trimmed.toLowerCase();
    return {
      id: 'explorer-account',
      group: 'Explorer Lookup',
      label: 'Open in ZenonHub Explorer',
      subtitle: `zenonhub.io/explorer/account/${truncateMiddle(addr, 12, 8)}`,
      keywords: addr,
      icon: 'globe',
      kind: 'external',
      href: `https://zenonhub.io/explorer/account/${addr}`,
      badge: 'Account',
    };
  }

  if (HEX_HASH_RE.test(trimmed)) {
    const hash = trimmed.toLowerCase();
    return {
      id: 'explorer-tx',
      group: 'Explorer Lookup',
      label: 'Open in ZenonHub Explorer',
      subtitle: `zenonhub.io/explorer/transaction/${truncateMiddle(hash, 12, 10)}`,
      keywords: hash,
      icon: 'hash',
      kind: 'external',
      href: `https://zenonhub.io/explorer/transaction/${hash}`,
      badge: 'Tx Hash',
    };
  }

  const heightMatch = MOMENTUM_HEIGHT_RE.exec(trimmed);
  if (heightMatch) {
    const height = heightMatch[1];
    const formatted = Number(height).toLocaleString('en-US');
    return {
      id: 'explorer-momentum',
      group: 'Explorer Lookup',
      label: 'Open in ZenonHub Explorer',
      subtitle: `Momentum #${formatted} · zenonhub.io/explorer/momentum/${height}`,
      keywords: height,
      icon: 'activity',
      kind: 'external',
      href: `https://zenonhub.io/explorer/momentum/${height}`,
      badge: 'Momentum',
    };
  }

  return null;
}

function tokenizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[\s\-/·.,:#&()]+/)
    .filter(Boolean);
}

function buildAcronym(words: string[]): string {
  return words.map((w) => w[0]).join('');
}

function scoreToken(
  tok: string,
  label: string,
  labelWords: string[],
  labelAcronym: string,
  keywords: string,
  keywordWords: string[],
  subtitle: string,
  subtitleWords: string[]
): number {
  if (label === tok) return 1000;
  if (label.startsWith(tok)) return 900 - Math.min(80, label.length - tok.length);

  // Word-prefix match on label
  for (let i = 0; i < labelWords.length; i++) {
    if (labelWords[i].startsWith(tok)) {
      return 820 - i * 12 - Math.min(40, labelWords[i].length - tok.length);
    }
  }

  // Acronym prefix match on label words (require >= 2 chars)
  if (tok.length >= 2 && labelAcronym.length >= 2 && labelAcronym.startsWith(tok)) {
    return 740 - (labelAcronym.length - tok.length) * 10;
  }

  // Contiguous substring match in label
  const labelIdx = label.indexOf(tok);
  if (labelIdx >= 0 && (tok.length >= 2 || labelIdx === 0)) {
    return 660 - Math.min(100, labelIdx * 2);
  }

  // Word-prefix match in keywords
  for (let i = 0; i < keywordWords.length; i++) {
    if (keywordWords[i].startsWith(tok)) {
      return 560 - Math.min(40, keywordWords[i].length - tok.length);
    }
  }

  // Word-prefix match in subtitle
  for (let i = 0; i < subtitleWords.length; i++) {
    if (subtitleWords[i].startsWith(tok)) {
      return 500 - Math.min(40, subtitleWords[i].length - tok.length);
    }
  }

  // Contiguous substring match in keywords or subtitle (require >= 2 chars)
  if (tok.length >= 2) {
    const kwIdx = keywords.indexOf(tok);
    if (kwIdx >= 0) return 420 - Math.min(100, kwIdx);

    const subIdx = subtitle.indexOf(tok);
    if (subIdx >= 0) return 360 - Math.min(100, subIdx);
  }

  return 0;
}

/**
 * Crisp word-prefix + contiguous substring + acronym scorer.
 * Avoids loose scattered-character subsequence false positives.
 */
function matchScore(query: string, item: PaletteItem): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;

  const label = item.label.toLowerCase();
  const subtitle = item.subtitle.toLowerCase();
  const keywords = item.keywords.toLowerCase();
  const labelWords = tokenizeWords(label);
  const labelAcronym = buildAcronym(labelWords);
  const keywordWords = tokenizeWords(keywords);
  const subtitleWords = tokenizeWords(subtitle);

  if (label === q) return 1000;
  if (label.startsWith(q)) return 900 - Math.min(80, label.length - q.length);

  const tokens = q.split(/\s+/).filter(Boolean);
  if (tokens.length === 1) {
    return scoreToken(
      tokens[0],
      label,
      labelWords,
      labelAcronym,
      keywords,
      keywordWords,
      subtitle,
      subtitleWords
    );
  }

  let total = 0;
  for (const tok of tokens) {
    const s = scoreToken(
      tok,
      label,
      labelWords,
      labelAcronym,
      keywords,
      keywordWords,
      subtitle,
      subtitleWords
    );
    if (s === 0) return 0;
    total += s;
  }

  const fullPhraseBonus = label.includes(q) ? 200 : 0;
  return Math.round(total / tokens.length) + fullPhraseBonus;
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

export default function QuickJump({ syriusVersion = 'v0.2.4-alphanet' }: QuickJumpProps) {
  const paletteItems = useMemo(() => buildPaletteItems(syriusVersion), [syriusVersion]);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [feedback, setFeedback] = useState<{ id: string; text: string } | null>(null);
  const [currentTheme, setCurrentTheme] = useState<'dark' | 'light'>('dark');

  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  const restoreFocus = useCallback(() => {
    window.requestAnimationFrame(() => {
      const target = previousFocusRef.current;
      if (target && target.isConnected && typeof target.focus === 'function') {
        target.focus();
      }
    });
  }, []);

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
    restoreFocus();
  }, [restoreFocus]);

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
            if (feedbackTimerRef.current !== null) {
              window.clearTimeout(feedbackTimerRef.current);
              feedbackTimerRef.current = null;
            }
            restoreFocus();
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
          e.preventDefault();
          setFeedback(null);
          if (feedbackTimerRef.current !== null) {
            window.clearTimeout(feedbackTimerRef.current);
            feedbackTimerRef.current = null;
          }
          restoreFocus();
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
  }, [openPalette, restoreFocus]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    const getFocusableElements = (): HTMLElement[] => {
      const container = dialogRef.current;
      if (!container) return [];
      const selector =
        'input:not([disabled]), button:not([disabled]):not([tabindex="-1"]), a[href]:not([tabindex="-1"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
      return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter(
        (el) => el.offsetParent !== null
      );
    };

    const onTrapKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const focusables = getFocusableElements();
      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (e.shiftKey) {
        if (!active || active === first || !dialogRef.current?.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (!active || active === last || !dialogRef.current?.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onTrapKeyDown);
    return () => {
      window.removeEventListener('keydown', onTrapKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const filteredItems = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return [...paletteItems];

    const explorerItem = buildExplorerLookupItem(trimmed);
    const matched = paletteItems.map((item) => ({
      item,
      score: matchScore(trimmed, item),
    }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.item);

    return explorerItem ? [explorerItem, ...matched] : matched;
  }, [paletteItems, query]);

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
        ref={dialogRef}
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
            placeholder="Jump to page, action, or paste z1… address, tx hash, or Momentum #…"
            aria-label="Search pages, actions, links, or paste a Zenon address, hash, or Momentum height"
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
                No matching routes or actions
              </p>
              <p class="mt-1 text-xs text-[var(--fg-muted)]">
                No results for “{query.trim()}”. Try “plasma”, “pillar”, “rpc”, “zbtc”, or paste a
                z1… address, 64-char hash, or Momentum height.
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
                        tabIndex={-1}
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
                            <div class="flex items-center gap-2 min-w-0">
                              <span class="text-sm font-medium truncate text-[var(--fg-primary)]">
                                {item.label}
                              </span>
                              {item.badge && (
                                <span class="chip chip-znn !h-4.5 !px-1.5 !text-[0.625rem] font-mono shrink-0">
                                  {item.badge}
                                </span>
                              )}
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
            {flatOrderedItems.length} {flatOrderedItems.length === 1 ? 'command' : 'commands'} · Zenon QuickJump
          </span>
        </div>
      </div>
    </div>
  );
}
