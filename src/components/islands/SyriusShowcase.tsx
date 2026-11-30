import { Fragment } from 'preact';
import { useRef, useState } from 'preact/hooks';
import {
  Home,
  Send,
  ArrowDownLeft,
  ArrowUpRight,
  Zap,
  Layers,
  Rocket,
  Coins,
  ArrowRightLeft,
  Bell,
  Sun,
  Moon,
  Lock,
  Eye,
  EyeOff,
  Check,
  Clock,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Plus,
  Vote,
} from 'lucide-preact';

type TabId = 'overview' | 'plasma' | 'pillars' | 'az';
type PreviewTheme = 'dark' | 'light';

interface SyriusShowcaseProps {
  stableTag?: string;
}

interface PillarRow {
  name: string;
  weight: string;
  shares: string;
  uptime: string;
  aprEst: string;
  producer: string;
  reward: string;
  momentums: string;
  registered: string;
  isYours?: boolean;
}

interface AzProposal {
  id: string;
  title: string;
  owner: string;
  age: string;
  znn: string;
  qsr: string;
  yes: number;
  no: number;
  abstain: number;
  quorumCurrent: number;
  quorumTarget: number;
  status: 'Your vote' | 'Accepted' | 'Voting';
  summary: string;
  phases: string;
}

const TABS: readonly { id: TabId; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'plasma', label: 'Plasma' },
  { id: 'pillars', label: 'Pillars' },
  { id: 'az', label: 'Accelerator-Z' },
] as const;

const PILLARS_DATA: readonly PillarRow[] = [
  {
    name: 'Example Pillar A',
    weight: '9.92K ZNN',
    shares: '0% / 100%',
    uptime: '99.8%',
    aprEst: '12.4%',
    producer: 'z1qdemo…a001',
    reward: 'z1qdemo…r001',
    momentums: '1,760 of 1,762 expected',
    registered: '05 Feb 2022',
    isYours: true,
  },
  {
    name: 'Sample Validator B',
    weight: '8.41K ZNN',
    shares: '0% / 100%',
    uptime: '100%',
    aprEst: '12.6%',
    producer: 'z1qdemo…b002',
    reward: 'z1qdemo…r002',
    momentums: '1,762 of 1,762 expected',
    registered: '18 Apr 2022',
  },
  {
    name: 'Demo Node C',
    weight: '5.55K ZNN',
    shares: '0% / 100%',
    uptime: '99.2%',
    aprEst: '13.0%',
    producer: 'z1qdemo…c003',
    reward: 'z1qdemo…r003',
    momentums: '1,748 of 1,762 expected',
    registered: '11 Jul 2022',
  },
  {
    name: 'Testnet Pillar D',
    weight: '3.12K ZNN',
    shares: '0% / 100%',
    uptime: '97.5%',
    aprEst: '12.0%',
    producer: 'z1qdemo…d004',
    reward: 'z1qdemo…r004',
    momentums: '1,718 of 1,762 expected',
    registered: '03 Oct 2022',
  },
];

const AZ_PROPOSALS: readonly AzProposal[] = [
  {
    id: 'sample-fast-sync',
    title: 'Sample Proposal: Fast Sync Tooling',
    owner: 'z1qdemo…a001',
    age: '2 d ago',
    znn: '5,000 ZNN',
    qsr: '50,000 QSR',
    yes: 21,
    no: 5,
    abstain: 2,
    quorumCurrent: 28,
    quorumTarget: 33,
    status: 'Your vote',
    summary:
      'Illustrative sample grant demonstrating how Pillar votes, quorum progress, and multi-phase funding appear in the redesigned UI.',
    phases: 'Phase 1 paid · Phase 2 voting (9 d left)',
  },
  {
    id: 'sample-ui-kit',
    title: 'Example Grant: Desktop UI Components',
    owner: 'Demo Wallet #2',
    age: '5 d ago',
    znn: '12,000 ZNN',
    qsr: '120,000 QSR',
    yes: 33,
    no: 2,
    abstain: 0,
    quorumCurrent: 35,
    quorumTarget: 33,
    status: 'Accepted',
    summary:
      'Sample accepted proposal showing dual-theme layout controls, keyboard navigation, and hardware signing screens.',
    phases: 'Sample approved state (mock data)',
  },
  {
    id: 'sample-cli-docs',
    title: 'Demo Proposal: Developer CLI & Guides',
    owner: 'z1qdemo…b002',
    age: '6 d ago',
    znn: '8,000 ZNN',
    qsr: '0 QSR',
    yes: 11,
    no: 14,
    abstain: 3,
    quorumCurrent: 28,
    quorumTarget: 33,
    status: 'Your vote',
    summary:
      'Sample proposal illustrating split-vote tallies and remaining quorum indicators inside the Accelerator-Z view.',
    phases: 'Sample debate · 5 votes to quorum',
  },
  {
    id: 'sample-sdk-phase2',
    title: 'Sample Phase 2: Light Client Toolkit',
    owner: 'z1qdemo…c003',
    age: '12 d ago',
    znn: '20,000 ZNN',
    qsr: '200,000 QSR',
    yes: 18,
    no: 4,
    abstain: 0,
    quorumCurrent: 22,
    quorumTarget: 33,
    status: 'Voting',
    summary:
      'Example multi-phase Accelerator-Z entry showing open voting progress with fictional vote counts.',
    phases: 'Sample Phase 2 · 11 votes to quorum',
  },
];

interface FuseEntry {
  id: string;
  amount: number;
  beneficiary: string;
  tag?: string;
  status: 'locked' | 'cancelable';
  expires: string;
}

const INITIAL_FUSES: FuseEntry[] = [
  {
    id: 'f1',
    amount: 120,
    beneficiary: 'Demo Wallet #2',
    tag: 'this',
    status: 'locked',
    expires: '8 h 16 m',
  },
  {
    id: 'f2',
    amount: 500,
    beneficiary: 'Demo Wallet #2',
    status: 'cancelable',
    expires: 'Cancelable',
  },
  {
    id: 'f3',
    amount: 10,
    beneficiary: 'Sample Contact (z1qdemo…e005)',
    status: 'cancelable',
    expires: 'Cancelable',
  },
];

/**
 * Semantic preview theme token references.
 * Scoped values for `[data-preview-theme="dark"]` and `[data-preview-theme="light"]`
 * are defined in SyriusSection.astro, mirroring the canonical design system tokens.
 */
const SP = {
  bg: 'var(--sp-bg)',
  card: 'var(--sp-card)',
  card2: 'var(--sp-card-2)',
  card3: 'var(--sp-card-3)',
  line: 'var(--sp-line)',
  fg: 'var(--sp-fg)',
  dim: 'var(--sp-dim)',
  faint: 'var(--sp-faint)',
  znnInk: 'var(--sp-znn-ink)',
  qsrInk: 'var(--sp-qsr-ink)',
  warnInk: 'var(--sp-warn-ink)',
  errInk: 'var(--sp-err-ink)',
  znnTint: 'var(--sp-znn-tint)',
  qsrTint: 'var(--sp-qsr-tint)',
  warnTint: 'var(--sp-warn-tint)',
  pillBg: 'var(--sp-preview-pill-bg)',
  pillBorder: 'var(--sp-preview-pill-border)',
  pillFg: 'var(--sp-preview-pill-fg)',
  toastBg: 'var(--sp-toast-bg)',
  toastShadow: 'var(--sp-toast-shadow)',
  heroBg: 'var(--sp-hero-bg)',
  orbBg: 'var(--sp-orb-bg)',
  shadow: 'var(--sp-shadow)',
  green: 'var(--zenon-green)',
  blue: 'var(--zenon-blue)',
  pink: 'var(--zenon-pink)',
} as const;

export default function SyriusShowcase({
  stableTag = 'v0.2.4-alphanet',
}: SyriusShowcaseProps) {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [winTheme, setWinTheme] = useState<PreviewTheme>('dark');
  const [hideBalances, setHideBalances] = useState(false);
  const [collected, setCollected] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [expandedPillar, setExpandedPillar] = useState<string>('Example Pillar A');
  const [delegatedPillar, setDelegatedPillar] = useState<string>('Example Pillar A');
  const [expandedProposal, setExpandedProposal] = useState<string>('sample-fast-sync');
  const [fuseFormOpen, setFuseFormOpen] = useState(false);
  const [fuses, setFuses] = useState<FuseEntry[]>(INITIAL_FUSES);

  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const isDark = winTheme === 'dark';

  const triggerToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const handleTabKeyDown = (e: KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIdx = (idx + 1) % TABS.length;
    } else if (e.key === 'ArrowLeft') {
      nextIdx = (idx - 1 + TABS.length) % TABS.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = TABS.length - 1;
    }

    if (nextIdx !== null) {
      e.preventDefault();
      setActiveTab(TABS[nextIdx].id);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  const totalFusedQsr = fuses.reduce((acc, f) => acc + f.amount, 0);
  const totalPlasma = totalFusedQsr * 2100;

  const handleSimulateFuse = () => {
    const nextId = `f-${Date.now()}`;
    setFuses((prev) => [
      {
        id: nextId,
        amount: 100,
        beneficiary: 'Demo Wallet #2',
        tag: 'new',
        status: 'locked',
        expires: '10 h 00 m',
      },
      ...prev,
    ]);
    setFuseFormOpen(false);
    triggerToast('Fused +100 QSR · +210,000 Plasma (0 ZNN fee)');
  };

  const mask = (val: string) => (hideBalances ? '•••••' : val);

  return (
    <div class="w-full">
      {/* Showcase Control Header */}
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
        {/* Segmented Screen Switcher */}
        <div
          class="seg overflow-x-auto max-w-full"
          role="tablist"
          aria-label="Syrius wallet screen preview"
        >
          {TABS.map((tab, idx) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={`syrius-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`syrius-panel-${tab.id}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                class="seg-btn !min-h-[36px] sm:!min-h-[30px]"
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Independent Window Theme Toggle */}
        <div class="flex items-center gap-2.5">
          <span class="text-ledger hidden sm:inline">Preview Theme</span>
          <div class="seg" role="group" aria-label="Syrius window theme">
            <button
              type="button"
              aria-pressed={winTheme === 'dark'}
              onClick={() => setWinTheme('dark')}
              class="seg-btn !min-h-[36px] sm:!min-h-[30px]"
            >
              <Moon size={13} strokeWidth={1.9} />
              Dark
            </button>
            <button
              type="button"
              aria-pressed={winTheme === 'light'}
              onClick={() => setWinTheme('light')}
              class="seg-btn !min-h-[36px] sm:!min-h-[30px]"
            >
              <Sun size={13} strokeWidth={1.9} />
              Light
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Window Chrome */}
      <div
        class="syrius-preview-frame relative overflow-hidden rounded-[var(--radius-lg)] transition-colors duration-200"
        data-preview-theme={winTheme}
        style={{
          backgroundColor: SP.bg,
          color: SP.fg,
          border: `1px solid ${SP.line}`,
          boxShadow: SP.shadow,
        }}
      >
        {/* Subtle Floating Toast inside Window */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            class="absolute right-4 top-14 sm:top-12 z-20 flex items-center gap-2 rounded-[var(--radius-md)] px-3.5 py-2 text-xs font-medium backdrop-blur-md"
            style={{
              backgroundColor: SP.toastBg,
              border: `1px solid ${SP.line}`,
              color: SP.fg,
              boxShadow: SP.toastShadow,
            }}
          >
            <Check size={14} strokeWidth={2.2} style={{ color: SP.znnInk }} />
            <span>{toast}</span>
          </div>
        )}

        {/* Window Top Titlebar with Explicit Redesign Preview Pill */}
        <div
          class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 px-3.5 sm:px-4 py-2 select-none"
          style={{ borderBottom: `1px solid ${SP.line}` }}
        >
          <div class="flex flex-wrap items-center gap-2.5 min-w-0">
            <span
              class="font-sans text-[11px] font-medium tracking-[0.34em]"
              style={{ color: SP.faint }}
            >
              SYRIUS
            </span>

            <span
              class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-[0.02em]"
              style={{
                backgroundColor: SP.pillBg,
                border: `1px solid ${SP.pillBorder}`,
                color: SP.pillFg,
              }}
            >
              <span
                class="h-1.5 w-1.5 rounded-full shrink-0"
                style={{ backgroundColor: SP.pillFg }}
                aria-hidden="true"
              />
              Redesign Preview — Not Yet Released
            </span>
          </div>

          <div class="flex items-center gap-3.5 text-[11px]">
            <a
              href="#syrius-downloads"
              class="font-mono underline decoration-dotted underline-offset-4 hover:opacity-85 transition-opacity"
              style={{ color: SP.dim }}
            >
              Downloads below install current stable {stableTag} ↓
            </a>

            <div
              class="hidden sm:flex items-center gap-3 text-xs font-mono"
              style={{ color: SP.faint }}
              aria-hidden="true"
            >
              <span>—</span>
              <span>□</span>
              <span>×</span>
            </div>
          </div>
        </div>

        {/* App Body: 56px Left Icon Rail + Main Viewport */}
        <div class="flex min-h-[470px]">
          {/* 56px Left Icon Rail (Syrius Signature Navigation) */}
          <aside
            aria-label="Syrius navigation rail"
            class="hidden sm:flex w-14 shrink-0 flex-col items-center gap-1 py-3 px-2"
            style={{ borderRight: `1px solid ${SP.line}` }}
          >
            {[
              { id: 'overview' as TabId, icon: Home, label: 'Overview' },
              { id: 'pillars' as TabId, icon: Layers, label: 'Pillars & Nodes' },
              { id: 'plasma' as TabId, icon: Zap, label: 'Plasma' },
              { id: 'az' as TabId, icon: Rocket, label: 'Accelerator-Z' },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={item.label}
                  aria-label={item.label}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setActiveTab(item.id)}
                  class="flex h-10 w-10 items-center justify-center rounded-[8px] transition-colors cursor-pointer"
                  style={{
                    backgroundColor: isActive ? SP.card : 'transparent',
                    color: isActive ? SP.znnInk : SP.dim,
                  }}
                >
                  <Icon size={17} strokeWidth={1.8} />
                </button>
              );
            })}

            {/* Secondary contextual rail icons */}
            <div
              class="my-1 h-px w-6"
              style={{ backgroundColor: SP.line }}
              aria-hidden="true"
            />
            {[
              { icon: Coins, label: 'ZTS Tokens (preview)', target: 'overview' as TabId },
              { icon: ArrowRightLeft, label: 'P2P Swap (preview)', target: 'overview' as TabId },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  title={item.label}
                  aria-label={item.label}
                  onClick={() => {
                    setActiveTab(item.target);
                    triggerToast(`${item.label.replace(' (preview)', '')} integrated inside Syrius`);
                  }}
                  class="flex h-9 w-10 items-center justify-center rounded-[8px] opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
                  style={{ color: SP.dim }}
                >
                  <Icon size={16} strokeWidth={1.75} />
                </button>
              );
            })}

            <div class="flex-1" />

            {/* Bottom Utility Rail Icons */}
            <button
              type="button"
              title="Notifications"
              aria-label="Preview notification state"
              onClick={() => triggerToast('Block confirmed in momentum #14,281,904')}
              class="relative flex h-9 w-10 items-center justify-center rounded-[8px] cursor-pointer"
              style={{ color: SP.dim }}
            >
              <Bell size={16} strokeWidth={1.75} />
              <span
                class="absolute right-2.5 top-2 h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: SP.pink }}
              />
            </button>
            <button
              type="button"
              title="Toggle Syrius window dark/light theme"
              aria-label="Toggle Syrius preview theme"
              onClick={() => setWinTheme(isDark ? 'light' : 'dark')}
              class="flex h-9 w-10 items-center justify-center rounded-[8px] cursor-pointer"
              style={{ color: SP.dim }}
            >
              {isDark ? <Sun size={16} strokeWidth={1.75} /> : <Moon size={16} strokeWidth={1.75} />}
            </button>
            <span
              class="flex h-9 w-10 items-center justify-center opacity-50"
              style={{ color: SP.dim }}
              aria-hidden="true"
            >
              <Lock size={15} strokeWidth={1.75} />
            </span>
          </aside>

          {/* Main Active Screen Canvas */}
          <div class="flex flex-1 min-w-0 flex-col justify-between p-3 sm:p-4 gap-3">
            {/* ==================== TAB 1: OVERVIEW ==================== */}
            <div
              id="syrius-panel-overview"
              role="tabpanel"
              aria-labelledby="syrius-tab-overview"
              tabIndex={0}
              hidden={activeTab !== 'overview'}
              class={activeTab === 'overview' ? 'flex flex-1 flex-col gap-3' : 'hidden'}
            >
              {/* Syrius Hero Balance Card */}
              <div
                class="rounded-[10px] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center gap-5"
                style={{
                  background: SP.heroBg,
                  border: `1px solid ${SP.line}`,
                }}
              >
                {/* Balances */}
                <div class="min-w-0">
                  <div class="flex items-center gap-2 font-mono text-[11px]" style={{ color: SP.dim }}>
                    <span class="uppercase tracking-[0.08em]" style={{ color: SP.faint }}>
                      Demo Wallet #2
                    </span>
                    <span>z1qdemo…r001</span>
                    <button
                      type="button"
                      onClick={() => setHideBalances((prev) => !prev)}
                      class="inline-flex h-7 w-7 items-center justify-center rounded-full hover:opacity-80 cursor-pointer"
                      style={{ color: SP.dim }}
                      aria-label={hideBalances ? 'Show sample balances' : 'Hide sample balances'}
                      title={hideBalances ? 'Show balances' : 'Hide balances'}
                    >
                      {hideBalances ? <EyeOff size={13} /> : <Eye size={13} />}
                    </button>
                  </div>

                  <div class="mt-1 flex items-baseline gap-2">
                    <span class="font-metric text-2xl sm:text-3xl font-medium tracking-[-0.02em]">
                      {mask('1,204.5')}
                    </span>
                    <span class="font-mono text-sm font-semibold" style={{ color: SP.znnInk }}>
                      ZNN
                    </span>
                    <span class="font-metric text-xs" style={{ color: SP.faint }}>
                      {mask('$746.79')}
                    </span>
                  </div>

                  <div class="mt-1 flex items-baseline gap-2 text-sm">
                    <span class="font-metric font-medium" style={{ color: SP.dim }}>
                      {mask('12,880')}
                    </span>
                    <span class="font-mono text-xs font-semibold" style={{ color: SP.qsrInk }}>
                      QSR
                    </span>
                    <span class="font-metric text-xs" style={{ color: SP.faint }}>
                      {mask('$399.28')}
                    </span>
                  </div>

                  <div class="mt-1 font-metric text-xs" style={{ color: SP.dim }}>
                    ≈ {mask('$1,146.07')}
                  </div>
                </div>

                {/* Inline Plasma Meter */}
                <button
                  type="button"
                  onClick={() => setActiveTab('plasma')}
                  class="lg:mx-auto w-full lg:w-52 text-left rounded-[8px] p-2 -m-2 transition-colors cursor-pointer"
                  title="Inspect Plasma tab"
                >
                  <div
                    class="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.08em]"
                    style={{ color: SP.faint }}
                  >
                    <span>Plasma</span>
                    <span>High</span>
                  </div>
                  <div
                    class="mt-1.5 h-1.5 w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: SP.line }}
                  >
                    <div class="h-full w-[68%] rounded-full plasma-bar-flow" />
                  </div>
                  <div class="mt-1.5 text-xs" style={{ color: SP.dim }}>
                    Enough for about 4 instant sends
                  </div>
                </button>

                {/* Action Pills */}
                <div class="flex flex-wrap items-center gap-2 lg:ml-auto">
                  <button
                    type="button"
                    onClick={() =>
                      triggerToast('Feeless send ready · 0 ZNN gas fee via Plasma')
                    }
                    class="btn-primary btn-primary-sm"
                  >
                    <ArrowUpRight size={14} strokeWidth={2.2} />
                    Send
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerToast('Sample address z1qdemo…r001 copied')
                    }
                    class="inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors cursor-pointer"
                    style={{
                      backgroundColor: SP.card2,
                      border: `1px solid ${SP.line}`,
                      color: SP.fg,
                    }}
                  >
                    <ArrowDownLeft size={14} strokeWidth={2} />
                    Receive
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerToast('Zap sends instant ZNN + encrypted memo feelessly')
                    }
                    class="inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors cursor-pointer"
                    style={{
                      backgroundColor: SP.card2,
                      border: `1px solid ${SP.line}`,
                      color: SP.fg,
                    }}
                  >
                    <Zap size={13} strokeWidth={2} />
                    Zap
                  </button>
                </div>
              </div>

              {/* Lower Split: Activity + Side Cards */}
              <div class="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1">
                {/* Recent Activity */}
                <div
                  class="lg:col-span-8 rounded-[10px] overflow-hidden flex flex-col"
                  style={{
                    backgroundColor: SP.card,
                    border: `1px solid ${SP.line}`,
                  }}
                >
                  <div
                    class="flex items-center justify-between px-4 py-2.5 text-xs font-semibold"
                    style={{ borderBottom: `1px solid ${SP.line}` }}
                  >
                    <span>Activity</span>
                    <span
                      class="rounded-full px-2.5 py-0.5 font-normal text-[11px]"
                      style={{
                        border: `1px solid ${SP.line}`,
                        color: SP.dim,
                      }}
                    >
                      All addresses
                    </span>
                  </div>

                  <div class="divide-y text-xs overflow-x-auto" style={{ borderColor: SP.line }}>
                    {[
                      {
                        type: 'Zap',
                        who: 'z1qdemo…f006',
                        amount: '+ 1 ZNN',
                        time: '2 min',
                        incoming: true,
                      },
                      {
                        type: 'Received',
                        who: 'z1qdemo…f006',
                        amount: '+ 250 ZNN',
                        time: '4 min',
                        incoming: true,
                      },
                      {
                        type: 'Sent',
                        who: 'Sample Contact (z1qdemo…e005)',
                        amount: '- 12.5 ZNN',
                        time: '55 min',
                        incoming: false,
                      },
                      {
                        type: 'Fused',
                        who: 'Plasma, Demo Wallet #2',
                        amount: '- 120 QSR',
                        time: '1 d',
                        incoming: false,
                      },
                      {
                        type: 'Reward',
                        who: 'Delegation, Example Pillar A',
                        amount: '+ 1.072 ZNN',
                        time: '1 d',
                        incoming: true,
                      },
                    ].map((tx) => (
                      <div
                        key={`${tx.type}-${tx.time}`}
                        class="grid grid-cols-[82px_1fr_auto_52px] items-center gap-3 px-4 py-2.5"
                        style={{ borderColor: SP.line }}
                      >
                        <span
                          class="font-medium inline-flex items-center gap-1.5"
                          style={{ color: tx.incoming ? SP.znnInk : SP.dim }}
                        >
                          {tx.type === 'Zap' ? (
                            <Zap size={12} />
                          ) : tx.incoming ? (
                            <ArrowDownLeft size={12} />
                          ) : (
                            <ArrowUpRight size={12} />
                          )}
                          {tx.type}
                        </span>
                        <span class="font-mono truncate" style={{ color: SP.dim }}>
                          {tx.who}
                        </span>
                        <span class="font-metric font-medium text-right whitespace-nowrap">
                          {mask(tx.amount)}
                        </span>
                        <span class="font-metric text-right" style={{ color: SP.faint }}>
                          {tx.time}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right Rail Cards: To Collect + Pending + Tokens */}
                <div class="lg:col-span-4 flex flex-col gap-3">
                  <div
                    class="rounded-[10px] p-3.5 flex items-center justify-between gap-2"
                    style={{
                      backgroundColor: SP.card,
                      border: `1px solid ${SP.line}`,
                    }}
                  >
                    <div class="min-w-0">
                      <div class="text-xs font-semibold">To collect</div>
                      <div class="mt-0.5 font-metric text-[11px] truncate" style={{ color: SP.dim }}>
                        {collected ? '0 ZNN · 0 QSR' : mask('3.214 ZNN · 18.4 QSR')}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={collected}
                      onClick={() => {
                        setCollected(true);
                        triggerToast('Collected 3.214 ZNN + 18.4 QSR feelessly');
                      }}
                      class="shrink-0 rounded-full min-h-[32px] px-3 py-1.5 text-[11px] font-semibold transition-opacity cursor-pointer disabled:opacity-50"
                      style={{
                        backgroundColor: SP.card2,
                        border: `1px solid ${SP.line}`,
                        color: collected ? SP.znnInk : SP.fg,
                      }}
                    >
                      {collected ? 'Collected' : 'Collect all'}
                    </button>
                  </div>

                  <div
                    class="rounded-[10px] p-3.5"
                    style={{
                      backgroundColor: SP.card,
                      border: `1px solid ${SP.line}`,
                    }}
                  >
                    <div class="flex items-center justify-between text-xs font-semibold mb-2">
                      <span>
                        Pending <span class="font-mono text-[11px] font-normal ml-1" style={{ color: SP.faint }}>1</span>
                      </span>
                    </div>
                    <div class="flex items-center justify-between gap-2 text-xs">
                      <span class="inline-flex items-center gap-1.5 truncate" style={{ color: SP.dim }}>
                        <Send size={12} />
                        Sending {mask('12.5 ZNN')}
                      </span>
                      <span
                        class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium shrink-0"
                        style={{
                          backgroundColor: SP.qsrTint,
                          color: SP.qsrInk,
                        }}
                      >
                        <Clock size={11} />
                        momentum
                      </span>
                    </div>
                  </div>

                  <div
                    class="rounded-[10px] p-3.5 flex-1"
                    style={{
                      backgroundColor: SP.card,
                      border: `1px solid ${SP.line}`,
                    }}
                  >
                    <div class="flex items-center justify-between text-xs font-semibold mb-2">
                      <span>
                        ZTS Tokens{' '}
                        <span class="font-mono text-[11px] font-normal ml-1" style={{ color: SP.faint }}>
                          3
                        </span>
                      </span>
                    </div>
                    <div class="space-y-1.5 text-xs">
                      {[
                        { sym: 'PP', color: SP.pink, bal: '40' },
                        { sym: 'WBTC', color: SP.faint, bal: '0.0021' },
                        { sym: 'ZNN-ETH LP', color: SP.blue, bal: '12.4' },
                      ].map((tok) => (
                        <div key={tok.sym} class="flex items-center justify-between">
                          <span class="inline-flex items-center gap-2">
                            <span
                              class="inline-flex h-5 w-5 items-center justify-center rounded-full font-mono text-[9px] font-bold text-white"
                              style={{ backgroundColor: tok.color }}
                            >
                              {tok.sym[0]}
                            </span>
                            <span style={{ color: SP.dim }}>{tok.sym}</span>
                          </span>
                          <span class="font-metric">{mask(tok.bal)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ==================== TAB 2: PLASMA ==================== */}
            <div
              id="syrius-panel-plasma"
              role="tabpanel"
              aria-labelledby="syrius-tab-plasma"
              tabIndex={0}
              hidden={activeTab !== 'plasma'}
              class={activeTab === 'plasma' ? 'grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1' : 'hidden'}
            >
              {/* Left Plasma Orb Card */}
              <div
                class="lg:col-span-4 rounded-[10px] p-5 flex flex-col items-center justify-between text-center"
                style={{
                  backgroundColor: SP.card,
                  border: `1px solid ${SP.line}`,
                }}
              >
                <div class="w-full flex flex-col items-center pt-2">
                  <div class="relative flex h-24 w-24 items-center justify-center">
                    <span
                      class="pointer-events-none absolute inset-1 rounded-full blur-lg motion-safe:animate-pulse"
                      style={{
                        background: SP.orbBg,
                        opacity: 0.95,
                      }}
                    />
                    <Zap
                      size={32}
                      strokeWidth={1.9}
                      class="relative text-white drop-shadow-[0_1px_10px_rgba(0,0,0,0.35)]"
                    />
                  </div>
                  <div class="mt-2 font-metric text-2xl font-medium">
                    {totalPlasma.toLocaleString('en-US')}
                  </div>
                  <div
                    class="mt-1 font-mono text-[10px] uppercase tracking-[0.08em]"
                    style={{ color: SP.faint }}
                  >
                    Plasma · High
                  </div>
                  <div
                    class="mt-4 h-1.5 w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: SP.line }}
                  >
                    <div class="h-full w-[72%] rounded-full plasma-bar-flow" />
                  </div>
                  <div
                    class="mt-2 flex w-full items-center justify-between text-[11px]"
                    style={{ color: SP.dim }}
                  >
                    <span>
                      Fused <strong class="font-metric">{totalFusedQsr}</strong> QSR
                    </span>
                    <span class="font-metric">
                      ~{Math.floor(totalPlasma / 21000)} sends
                    </span>
                  </div>
                </div>

                <div
                  class="mt-5 w-full pt-3 space-y-2 text-left text-[11px]"
                  style={{ borderTop: `1px solid ${SP.line}` }}
                >
                  <div class="font-semibold text-xs mb-1.5">Other addresses</div>
                  {[
                    { label: 'Address 1', pct: '74%', level: 'HIGH', col: SP.dim },
                    { label: 'Address 3', pct: '0%', level: 'NONE', col: SP.faint },
                    { label: 'Address 4', pct: '18%', level: 'LOW', col: SP.warnInk },
                  ].map((a) => (
                    <div key={a.label} class="grid grid-cols-[72px_1fr_36px] items-center gap-2">
                      <span style={{ color: SP.dim }}>{a.label}</span>
                      <div class="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: SP.line }}>
                        <div
                          class="h-full rounded-full"
                          style={{ width: a.pct, backgroundColor: SP.blue }}
                        />
                      </div>
                      <span class="font-mono text-[10px] text-right" style={{ color: a.col }}>
                        {a.level}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Fuse Panel + Fused Entries Table */}
              <div class="lg:col-span-8 flex flex-col gap-3">
                {/* Top Summary Strip */}
                <div
                  class="rounded-[10px] px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                  style={{
                    backgroundColor: SP.card,
                    border: `1px solid ${SP.line}`,
                  }}
                >
                  <div class="flex flex-wrap items-center gap-6">
                    <div>
                      <div class="font-mono text-[10px] uppercase tracking-[0.08em]" style={{ color: SP.faint }}>
                        Available
                      </div>
                      <div class="font-metric text-base font-medium">
                        12,880{' '}
                        <span class="font-mono text-xs font-semibold" style={{ color: SP.qsrInk }}>
                          QSR
                        </span>
                      </div>
                    </div>
                    <div>
                      <div class="font-mono text-[10px] uppercase tracking-[0.08em]" style={{ color: SP.faint }}>
                        Fused by you
                      </div>
                      <div class="font-metric text-base font-medium">
                        {totalFusedQsr}{' '}
                        <span class="font-mono text-xs font-semibold" style={{ color: SP.qsrInk }}>
                          QSR
                        </span>{' '}
                        <span class="font-sans text-xs font-normal" style={{ color: SP.dim }}>
                          in {fuses.length} entries
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setFuseFormOpen((prev) => !prev)}
                    class="btn-primary btn-primary-sm"
                  >
                    <Zap size={13} strokeWidth={2.2} />
                    {fuseFormOpen ? 'Close' : 'Fuse'}
                  </button>
                </div>

                {/* Collapsible Fuse Form (Syrius 22-plasma-fuse pattern) */}
                {fuseFormOpen && (
                  <div
                    class="rounded-[10px] p-4 flex flex-wrap items-center justify-between gap-3"
                    style={{
                      backgroundColor: SP.card2,
                      border: `1px solid ${SP.line}`,
                    }}
                  >
                    <div class="space-y-0.5">
                      <div class="font-mono text-[10px] uppercase tracking-[0.08em]" style={{ color: SP.faint }}>
                        Simulate Fusion · Demo Wallet #2
                      </div>
                      <div class="text-xs" style={{ color: SP.dim }}>
                        Fuse <strong class="font-metric" style={{ color: SP.fg }}>100 QSR</strong> for +210,000 regenerating Plasma. Cancelable after 10h.
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleSimulateFuse}
                      class="btn-primary btn-primary-sm"
                    >
                      Fuse 100 QSR
                    </button>
                  </div>
                )}

                {/* Fused Entries Table */}
                <div
                  class="rounded-[10px] overflow-hidden flex-1"
                  style={{
                    backgroundColor: SP.card,
                    border: `1px solid ${SP.line}`,
                  }}
                >
                  <div
                    class="flex items-center justify-between px-4 py-2.5 text-xs font-semibold"
                    style={{ borderBottom: `1px solid ${SP.line}` }}
                  >
                    <span>
                      Fused{' '}
                      <span class="font-mono text-[11px] font-normal ml-1" style={{ color: SP.faint }}>
                        {fuses.length}
                      </span>
                    </span>
                    <span class="text-[11px] font-normal" style={{ color: SP.dim }}>
                      Refundable after 10h lock
                    </span>
                  </div>

                  <div class="overflow-x-auto">
                    <table class="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr
                          class="font-mono text-[10px] uppercase tracking-[0.08em]"
                          style={{
                            color: SP.faint,
                            borderBottom: `1px solid ${SP.line}`,
                          }}
                        >
                          <th class="px-4 py-2 font-normal">Amount</th>
                          <th class="px-4 py-2 font-normal">Beneficiary</th>
                          <th class="px-4 py-2 font-normal">Expires</th>
                          <th class="px-4 py-2 font-normal text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {fuses.map((entry) => (
                          <tr
                            key={entry.id}
                            style={{ borderBottom: `1px solid ${SP.line}` }}
                          >
                            <td class="px-4 py-2.5 font-metric font-medium whitespace-nowrap">
                              {entry.amount} QSR
                            </td>
                            <td class="px-4 py-2.5 whitespace-nowrap" style={{ color: SP.dim }}>
                              <span>{entry.beneficiary}</span>
                              {entry.tag && (
                                <span
                                  class="ml-2 rounded-full px-2 py-0.5 font-mono text-[10px]"
                                  style={{
                                    border: `1px solid ${SP.line}`,
                                    color: SP.faint,
                                  }}
                                >
                                  {entry.tag}
                                </span>
                              )}
                            </td>
                            <td class="px-4 py-2.5 whitespace-nowrap">
                              {entry.status === 'cancelable' ? (
                                <span
                                  class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                                  style={{
                                    backgroundColor: SP.znnTint,
                                    color: SP.znnInk,
                                  }}
                                >
                                  <Check size={11} />
                                  {entry.expires}
                                </span>
                              ) : (
                                <span
                                  class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium font-metric"
                                  style={{
                                    backgroundColor: SP.qsrTint,
                                    color: SP.qsrInk,
                                  }}
                                >
                                  <Lock size={10} />
                                  {entry.expires}
                                </span>
                              )}
                            </td>
                            <td class="px-4 py-2.5 text-right whitespace-nowrap">
                              <button
                                type="button"
                                disabled={entry.status === 'locked'}
                                onClick={() => {
                                  setFuses((prev) => prev.filter((f) => f.id !== entry.id));
                                  triggerToast(`Reclaimed ${entry.amount} QSR back to available balance`);
                                }}
                                class="rounded-full min-h-[30px] px-3 py-1 text-[11px] font-medium cursor-pointer disabled:opacity-40 disabled:cursor-default"
                                style={{
                                  backgroundColor: SP.card2,
                                  border: `1px solid ${SP.line}`,
                                  color: SP.fg,
                                }}
                              >
                                Cancel
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            {/* ==================== TAB 3: PILLARS ==================== */}
            <div
              id="syrius-panel-pillars"
              role="tabpanel"
              aria-labelledby="syrius-tab-pillars"
              tabIndex={0}
              hidden={activeTab !== 'pillars'}
              class={activeTab === 'pillars' ? 'flex flex-1 flex-col gap-3' : 'hidden'}
            >
              {/* Delegation Strip */}
              <div
                class="rounded-[10px] px-4 py-3 flex flex-wrap items-center justify-between gap-4"
                style={{
                  backgroundColor: SP.card,
                  border: `1px solid ${SP.line}`,
                }}
              >
                <div class="flex flex-wrap items-center gap-6">
                  <div>
                    <div class="font-mono text-[10px] uppercase tracking-[0.08em]" style={{ color: SP.faint }}>
                      Delegated to
                    </div>
                    <div class="mt-0.5 text-sm font-semibold">
                      {delegatedPillar}{' '}
                      <span class="font-metric text-xs font-normal" style={{ color: SP.dim }}>
                        · 1,204.5 ZNN weight
                      </span>
                    </div>
                  </div>
                  <div>
                    <div class="font-mono text-[10px] uppercase tracking-[0.08em]" style={{ color: SP.faint }}>
                      To collect
                    </div>
                    <div class="mt-0.5 font-metric text-sm font-medium">
                      {collected ? '0' : '3.214'}{' '}
                      <span class="font-mono text-xs font-semibold" style={{ color: SP.znnInk }}>
                        ZNN
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setCollected(true);
                    triggerToast('Delegation rewards collected · 0 ZNN fee');
                  }}
                  class="rounded-full min-h-[34px] px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor: SP.card2,
                    border: `1px solid ${SP.line}`,
                    color: SP.fg,
                  }}
                >
                  {collected ? 'Collected' : 'Collect'}
                </button>
              </div>

              {/* Expandable Pillars Table */}
              <div
                class="rounded-[10px] overflow-hidden flex-1"
                style={{
                  backgroundColor: SP.card,
                  border: `1px solid ${SP.line}`,
                }}
              >
                <div
                  class="flex items-center justify-between px-4"
                  style={{ borderBottom: `1px solid ${SP.line}` }}
                >
                  <div class="flex items-center gap-4 text-xs font-medium">
                    <span
                      class="py-2.5 border-b-2"
                      style={{ borderColor: SP.green, color: SP.fg }}
                    >
                      Pillars{' '}
                      <span class="font-mono text-[10px] ml-1" style={{ color: SP.faint }}>
                        97
                      </span>
                    </span>
                    <span class="py-2.5" style={{ color: SP.dim }}>
                      Sentinels{' '}
                      <span class="font-mono text-[10px] ml-1" style={{ color: SP.faint }}>
                        12
                      </span>
                    </span>
                  </div>
                  <span class="text-[11px] hidden sm:inline" style={{ color: SP.faint }}>
                    Select any row to inspect producer details
                  </span>
                </div>

                <div class="overflow-x-auto">
                  <table class="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr
                        class="font-mono text-[10px] uppercase tracking-[0.08em]"
                        style={{
                          color: SP.faint,
                          borderBottom: `1px solid ${SP.line}`,
                        }}
                      >
                        <th class="px-4 py-2 font-normal">Name</th>
                        <th class="px-4 py-2 font-normal text-right">Weight</th>
                        <th class="px-4 py-2 font-normal text-right hidden md:table-cell">Shares</th>
                        <th class="px-4 py-2 font-normal text-right">Uptime</th>
                        <th class="px-4 py-2 font-normal text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {PILLARS_DATA.map((p) => {
                        const isOpen = expandedPillar === p.name;
                        const isDelegated = delegatedPillar === p.name;
                        return (
                          <Fragment key={p.name}>
                            <tr
                              onClick={() => setExpandedPillar(isOpen ? '' : p.name)}
                              class="cursor-pointer transition-colors"
                              style={{
                                backgroundColor: isOpen ? SP.card2 : 'transparent',
                                borderTop: `1px solid ${SP.line}`,
                              }}
                            >
                              <td class="px-4 py-2.5 font-medium whitespace-nowrap">
                                <button
                                  type="button"
                                  aria-expanded={isOpen}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setExpandedPillar(isOpen ? '' : p.name);
                                  }}
                                  class="inline-flex items-center gap-2 text-left cursor-pointer"
                                >
                                  {isOpen ? (
                                    <ChevronDown size={13} style={{ color: SP.faint }} />
                                  ) : (
                                    <ChevronRight size={13} style={{ color: SP.faint }} />
                                  )}
                                  <span>{p.name}</span>
                                  {p.isYours && (
                                    <span
                                      class="rounded-full px-2 py-0.5 text-[10px] font-medium"
                                      style={{
                                        backgroundColor: SP.znnTint,
                                        color: SP.znnInk,
                                      }}
                                    >
                                      Yours
                                    </span>
                                  )}
                                </button>
                              </td>
                              <td class="px-4 py-2.5 font-metric text-right whitespace-nowrap">
                                {p.weight}
                              </td>
                              <td class="px-4 py-2.5 font-metric text-right whitespace-nowrap hidden md:table-cell" style={{ color: SP.dim }}>
                                {p.shares}
                              </td>
                              <td class="px-4 py-2.5 font-metric text-right whitespace-nowrap">
                                {p.uptime}
                              </td>
                              <td
                                class="px-4 py-2.5 text-right whitespace-nowrap"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDelegatedPillar(p.name);
                                    triggerToast(`Delegated liquid weight to ${p.name}`);
                                  }}
                                  class="rounded-full min-h-[30px] px-3 py-1 text-[11px] font-medium cursor-pointer"
                                  style={{
                                    backgroundColor: isDelegated ? SP.znnTint : SP.card2,
                                    border: `1px solid ${isDelegated ? 'transparent' : SP.line}`,
                                    color: isDelegated ? SP.znnInk : SP.fg,
                                  }}
                                >
                                  {isDelegated ? 'Delegated' : 'Delegate'}
                                </button>
                              </td>
                            </tr>
                            {isOpen && (
                              <tr style={{ backgroundColor: SP.card2 }}>
                                <td colSpan={5} class="px-9 pb-3 pt-0.5">
                                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-[11px]">
                                    <div class="flex items-center gap-3">
                                      <span class="font-mono uppercase tracking-[0.06em] w-20" style={{ color: SP.faint }}>
                                        Producer
                                      </span>
                                      <span class="font-mono" style={{ color: SP.dim }}>
                                        {p.producer}
                                      </span>
                                    </div>
                                    <div class="flex items-center gap-3">
                                      <span class="font-mono uppercase tracking-[0.06em] w-20" style={{ color: SP.faint }}>
                                        Momentums
                                      </span>
                                      <span class="font-metric">{p.momentums}</span>
                                    </div>
                                    <div class="flex items-center gap-3">
                                      <span class="font-mono uppercase tracking-[0.06em] w-20" style={{ color: SP.faint }}>
                                        Reward
                                      </span>
                                      <span class="font-mono" style={{ color: SP.dim }}>
                                        {p.reward}
                                      </span>
                                    </div>
                                    <div class="flex items-center gap-3">
                                      <span class="font-mono uppercase tracking-[0.06em] w-20" style={{ color: SP.faint }}>
                                        Registered
                                      </span>
                                      <span style={{ color: SP.dim }}>{p.registered}</span>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* ==================== TAB 4: ACCELERATOR-Z ==================== */}
            <div
              id="syrius-panel-az"
              role="tabpanel"
              aria-labelledby="syrius-tab-az"
              tabIndex={0}
              hidden={activeTab !== 'az'}
              class={activeTab === 'az' ? 'flex flex-1 flex-col gap-3' : 'hidden'}
            >
              {/* Fund Strip */}
              <div
                class="rounded-[10px] px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                style={{
                  backgroundColor: SP.card,
                  border: `1px solid ${SP.line}`,
                }}
              >
                <div class="flex flex-wrap items-center gap-6">
                  <div>
                    <div class="font-mono text-[10px] uppercase tracking-[0.08em]" style={{ color: SP.faint }}>
                      On-chain Fund
                    </div>
                    <div class="mt-0.5 font-metric text-sm font-medium">
                      1,000,000{' '}
                      <span class="font-mono text-xs font-semibold" style={{ color: SP.znnInk }}>
                        ZNN
                      </span>{' '}
                      <span style={{ color: SP.faint }}>·</span> 10,000,000{' '}
                      <span class="font-mono text-xs font-semibold" style={{ color: SP.qsrInk }}>
                        QSR
                      </span>
                    </div>
                  </div>
                  <div>
                    <div class="font-mono text-[10px] uppercase tracking-[0.08em]" style={{ color: SP.faint }}>
                      Governance
                    </div>
                    <div class="mt-0.5 text-xs" style={{ color: SP.dim }}>
                      <strong class="font-metric" style={{ color: SP.fg }}>4</strong>{' '}
                      proposals tracked
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    triggerToast('Submit Accelerator-Z proposals directly in Syrius')
                  }
                  class="btn-primary btn-primary-sm"
                >
                  <Plus size={14} strokeWidth={2.2} />
                  Create project
                </button>
              </div>

              {/* AZ Proposals Table with 3-Segment Quorum Bars */}
              <div
                class="rounded-[10px] overflow-hidden flex-1"
                style={{
                  backgroundColor: SP.card,
                  border: `1px solid ${SP.line}`,
                }}
              >
                <div class="overflow-x-auto">
                  <table class="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr
                        class="font-mono text-[10px] uppercase tracking-[0.08em]"
                        style={{
                          color: SP.faint,
                          borderBottom: `1px solid ${SP.line}`,
                        }}
                      >
                        <th class="px-4 py-2.5 font-normal">Project</th>
                        <th class="px-4 py-2.5 font-normal text-right">Budget</th>
                        <th class="px-4 py-2.5 font-normal">Votes (Y · N · A)</th>
                        <th class="px-4 py-2.5 font-normal hidden sm:table-cell">Quorum</th>
                        <th class="px-4 py-2.5 font-normal text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {AZ_PROPOSALS.map((prop) => {
                        const total = Math.max(1, prop.yes + prop.no + prop.abstain);
                        const yesPct = (prop.yes / total) * 100;
                        const noPct = (prop.no / total) * 100;
                        const absPct = (prop.abstain / total) * 100;
                        const isOpen = expandedProposal === prop.id;

                        const statusStyle =
                          prop.status === 'Accepted'
                            ? { bg: SP.znnTint, fg: SP.znnInk }
                            : prop.status === 'Voting'
                              ? { bg: SP.qsrTint, fg: SP.qsrInk }
                              : { bg: SP.warnTint, fg: SP.warnInk };

                        return (
                          <Fragment key={prop.id}>
                            <tr
                              onClick={() => setExpandedProposal(isOpen ? '' : prop.id)}
                              class="cursor-pointer transition-colors"
                              style={{
                                backgroundColor: isOpen ? SP.card2 : 'transparent',
                                borderTop: `1px solid ${SP.line}`,
                              }}
                            >
                              <td class="px-4 py-2.5">
                                <button
                                  type="button"
                                  aria-expanded={isOpen}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setExpandedProposal(isOpen ? '' : prop.id);
                                  }}
                                  class="text-left cursor-pointer"
                                >
                                  <div class="font-medium">{prop.title}</div>
                                  <div class="font-mono text-[10px] mt-0.5" style={{ color: SP.faint }}>
                                    by {prop.owner} · {prop.age}
                                  </div>
                                </button>
                              </td>
                              <td class="px-4 py-2.5 text-right font-metric whitespace-nowrap">
                                <div>{prop.znn}</div>
                                <div class="text-[10px]" style={{ color: SP.faint }}>
                                  {prop.qsr}
                                </div>
                              </td>
                              <td class="px-4 py-2.5 whitespace-nowrap">
                                <div class="flex items-center gap-2.5">
                                  {/* Syrius 3-Segment Slim Vote Bar */}
                                  <div
                                    class="flex h-1.5 w-24 sm:w-28 overflow-hidden rounded-full"
                                    style={{ backgroundColor: SP.line }}
                                    aria-label={`${prop.yes} yes, ${prop.no} no, ${prop.abstain} abstain`}
                                  >
                                    <span
                                      class="h-full"
                                      style={{ width: `${yesPct}%`, backgroundColor: SP.green }}
                                    />
                                    <span
                                      class="h-full"
                                      style={{ width: `${noPct}%`, backgroundColor: SP.errInk }}
                                    />
                                    <span
                                      class="h-full"
                                      style={{ width: `${absPct}%`, backgroundColor: SP.faint }}
                                    />
                                  </div>
                                  <span class="font-metric text-[11px]" style={{ color: SP.dim }}>
                                    {prop.yes} · {prop.no} · {prop.abstain}
                                  </span>
                                </div>
                              </td>
                              <td class="px-4 py-2.5 font-metric whitespace-nowrap hidden sm:table-cell">
                                {prop.quorumCurrent} of {prop.quorumTarget}
                              </td>
                              <td class="px-4 py-2.5 text-right whitespace-nowrap">
                                <span
                                  class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                                  style={{
                                    backgroundColor: statusStyle.bg,
                                    color: statusStyle.fg,
                                  }}
                                >
                                  {prop.status === 'Accepted' ? (
                                    <Check size={11} />
                                  ) : prop.status === 'Voting' ? (
                                    <Clock size={11} />
                                  ) : (
                                    <Vote size={11} />
                                  )}
                                  {prop.status}
                                </span>
                              </td>
                            </tr>
                            {isOpen && (
                              <tr style={{ backgroundColor: SP.card2 }}>
                                <td colSpan={5} class="px-4 pb-3 pt-0.5">
                                  <p class="text-[11px] leading-relaxed" style={{ color: SP.dim }}>
                                    {prop.summary}{' '}
                                    <span class="font-mono ml-1" style={{ color: SP.faint }}>
                                      ({prop.phases})
                                    </span>
                                  </p>
                                </td>
                              </tr>
                            )}
                          </Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Syrius Bottom Telemetry Status Strip */}
            <div
              class="rounded-[8px] px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]"
              style={{
                backgroundColor: SP.card,
                border: `1px solid ${SP.line}`,
                color: SP.dim,
              }}
            >
              <div class="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span class="inline-flex items-center gap-2 font-metric" style={{ color: SP.fg }}>
                  <span class="pulse-dot" />
                  #14,281,904
                </span>
                <span class="hidden md:inline">Node ws://127.0.0.1:35998</span>
                <span>Sample preview</span>
                <span class="hidden sm:inline">Peers 23</span>
              </div>
              <div class="flex items-center gap-2">
                <span
                  class="inline-block h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: SP.blue }}
                />
                <span>0 ZNN fee · Plasma ready</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Transparent Preview Caption */}
      <div class="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--fg-muted)] px-1">
        <p>
          Interactive mockup previewing the unreleased Syrius redesign direction with sample wallet data. Official desktop downloads below install current stable{' '}
          <span class="font-mono text-[var(--fg-secondary)]">{stableTag}</span>.
        </p>
        <a
          href="https://syrius.zenon.foo/"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex min-h-[32px] items-center gap-1 font-mono text-[var(--qsr-ink)] hover:underline underline-offset-4 shrink-0"
        >
          47-screen redesign preview
          <ExternalLink size={12} strokeWidth={1.8} />
        </a>
      </div>
    </div>
  );
}
