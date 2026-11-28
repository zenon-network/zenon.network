import { Fragment } from 'preact';
import { useState } from 'preact/hooks';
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
    name: 'dev1',
    weight: '9.92K ZNN',
    shares: '0% / 100%',
    uptime: '99.8%',
    aprEst: '12.4%',
    producer: 'z1qz9zr…yrn2un',
    reward: 'z1qq9n…g0mq',
    momentums: '1,760 of 1,762 expected',
    registered: '14 Nov 2021',
    isYours: true,
  },
  {
    name: 'SultanOfStaking',
    weight: '8.41K ZNN',
    shares: '0% / 100%',
    uptime: '100%',
    aprEst: '12.6%',
    producer: 'z1q8x2k…4v9m2c',
    reward: 'z1qr7a…3p8e',
    momentums: '1,762 of 1,762 expected',
    registered: '02 Dec 2021',
  },
  {
    name: 'Zenon Hub',
    weight: '5.55K ZNN',
    shares: '0% / 100%',
    uptime: '99.2%',
    aprEst: '13.0%',
    producer: 'z1qhub4…7n1x9q',
    reward: 'z1qhub…7n1x',
    momentums: '1,748 of 1,762 expected',
    registered: '19 Jan 2022',
  },
  {
    name: 'Alien Pillar',
    weight: '3.12K ZNN',
    shares: '0% / 100%',
    uptime: '97.5%',
    aprEst: '12.0%',
    producer: 'z1qaln9…2k6p4w',
    reward: 'z1qaln…2k6p',
    momentums: '1,718 of 1,762 expected',
    registered: '08 Mar 2022',
  },
];

const AZ_PROPOSALS: readonly AzProposal[] = [
  {
    id: 'snapshot-sync',
    title: 'Sentinel snapshot sync',
    owner: 'z1qz9zr…yrn2un',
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
      'State snapshots served by Sentinels so new nodes sync in minutes instead of days, verified against the momentum state root.',
    phases: 'Phase 1 paid · Phase 2 voting (9 d left)',
  },
  {
    id: 'syrius-redesign',
    title: 'Syrius desktop redesign',
    owner: 'Address 2',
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
      'Streamlined 47-screen desktop refresh with dual themes, quick command navigation, and native hardware wallet flows.',
    phases: 'Approved by Pillar supermajority',
  },
  {
    id: 'ptlc-mainnet',
    title: 'PTLC on mainnet',
    owner: 'z1qr4p…9d2a',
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
      'Point Time-Locked Contracts research and prototype for privacy-preserving BTC ↔ ZNN interoperability.',
    phases: 'Active Pillar debate · 5 votes to quorum',
  },
  {
    id: 'rust-client',
    title: 'Rust client, phase 2',
    owner: 'z1qpx3…m7ua',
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
      'Independent Rust implementation of NoM verification primitives and lightweight client sync.',
    phases: 'Phase 2 active · 11 votes to quorum',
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
    beneficiary: 'Address 2',
    tag: 'this',
    status: 'locked',
    expires: '8 h 16 m',
  },
  {
    id: 'f2',
    amount: 500,
    beneficiary: 'Address 2',
    status: 'cancelable',
    expires: 'Cancelable',
  },
  {
    id: 'f3',
    amount: 10,
    beneficiary: 'Alice z1qr4p…9d2a',
    status: 'cancelable',
    expires: 'Cancelable',
  },
];

export default function SyriusShowcase({
  stableTag = 'v0.2.4-alphanet',
}: SyriusShowcaseProps) {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [winTheme, setWinTheme] = useState<PreviewTheme>('dark');
  const [hideBalances, setHideBalances] = useState(false);
  const [collected, setCollected] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [expandedPillar, setExpandedPillar] = useState<string>('dev1');
  const [delegatedPillar, setDelegatedPillar] = useState<string>('dev1');
  const [expandedProposal, setExpandedProposal] = useState<string>('snapshot-sync');
  const [fuseFormOpen, setFuseFormOpen] = useState(false);
  const [fuses, setFuses] = useState<FuseEntry[]>(INITIAL_FUSES);

  const isDark = winTheme === 'dark';

  // Scoped Syrius redesign palette tokens (exact match to edgepillar/syrius 00-head.html + canonical brand colors)
  const palette = isDark
    ? {
        bg: '#1b1c1b',
        card: '#242624',
        card2: '#2c2e2c',
        card3: '#353735',
        line: 'rgba(255, 255, 255, 0.08)',
        fg: '#f1f4f1',
        dim: '#a5aaa5',
        faint: '#717671',
        znnInk: '#2ee672',
        qsrInk: '#5b9dff',
        warnInk: '#dab544',
        errInk: '#f40442',
        heroBg:
          'radial-gradient(closest-side at 22% 35%, rgba(0, 213, 87, 0.24), transparent), radial-gradient(closest-side at 78% 65%, rgba(0, 97, 235, 0.28), transparent), radial-gradient(closest-side at 52% 95%, rgba(249, 22, 144, 0.14), transparent), #242624',
        shadow:
          '0 28px 64px -16px rgba(0, 0, 0, 0.78), inset 0 1px 0 0 rgba(255, 255, 255, 0.07)',
      }
    : {
        bg: '#eaecea',
        card: '#f7f8f7',
        card2: '#ffffff',
        card3: '#eef0ee',
        line: '#d5d8d5',
        fg: '#141614',
        dim: '#535853',
        faint: '#7d837d',
        znnInk: '#15803d',
        qsrInk: '#0058d6',
        warnInk: '#93700a',
        errInk: '#d40037',
        heroBg:
          'radial-gradient(closest-side at 22% 35%, rgba(0, 213, 87, 0.16), transparent), radial-gradient(closest-side at 78% 65%, rgba(0, 97, 235, 0.16), transparent), #f7f8f7',
        shadow: '0 24px 52px -16px rgba(0, 0, 0, 0.20)',
      };

  const triggerToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const totalFusedQsr = fuses.reduce((acc, f) => acc + f.amount, 0);
  const totalPlasma = totalFusedQsr * 2100;

  const handleSimulateFuse = () => {
    const nextId = `f-${Date.now()}`;
    setFuses((prev) => [
      {
        id: nextId,
        amount: 100,
        beneficiary: 'Address 2',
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
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              class="seg-btn"
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Independent Window Theme Toggle */}
        <div class="flex items-center gap-2.5">
          <span class="text-ledger hidden sm:inline">Preview Theme</span>
          <div class="seg" role="group" aria-label="Syrius window theme">
            <button
              type="button"
              aria-pressed={winTheme === 'dark'}
              onClick={() => setWinTheme('dark')}
              class="seg-btn"
            >
              <Moon size={13} strokeWidth={1.9} />
              Dark
            </button>
            <button
              type="button"
              aria-pressed={winTheme === 'light'}
              onClick={() => setWinTheme('light')}
              class="seg-btn"
            >
              <Sun size={13} strokeWidth={1.9} />
              Light
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Window Chrome */}
      <div
        class="relative overflow-hidden rounded-[var(--radius-lg)] transition-colors duration-200"
        style={{
          backgroundColor: palette.bg,
          color: palette.fg,
          border: `1px solid ${palette.line}`,
          boxShadow: palette.shadow,
        }}
      >
        {/* Subtle Floating Toast inside Window */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            class="absolute right-4 top-11 z-20 flex items-center gap-2 rounded-[var(--radius-md)] px-3.5 py-2 text-xs font-medium backdrop-blur-md"
            style={{
              backgroundColor: isDark
                ? 'rgba(36, 38, 36, 0.92)'
                : 'rgba(255, 255, 255, 0.94)',
              border: `1px solid ${palette.line}`,
              color: palette.fg,
              boxShadow: '0 10px 28px rgba(0,0,0,0.35)',
            }}
          >
            <Check size={14} strokeWidth={2.2} style={{ color: palette.znnInk }} />
            <span>{toast}</span>
          </div>
        )}

        {/* Window Top Titlebar */}
        <div
          class="flex h-9 items-center justify-between px-4 select-none"
          style={{ borderBottom: `1px solid ${palette.line}` }}
        >
          <span
            class="font-sans text-[11px] font-medium tracking-[0.34em]"
            style={{ color: palette.faint }}
          >
            SYRIUS
          </span>

          <div class="hidden sm:flex items-center gap-2 font-mono text-[11px]" style={{ color: palette.dim }}>
            <span class="pulse-dot" />
            <span>Mainnet · Embedded Node</span>
          </div>

          <div
            class="flex items-center gap-3 text-xs font-mono"
            style={{ color: palette.faint }}
            aria-hidden="true"
          >
            <span>—</span>
            <span>□</span>
            <span>×</span>
          </div>
        </div>

        {/* App Body: 56px Left Icon Rail + Main Viewport */}
        <div class="flex min-h-[470px]">
          {/* 56px Left Icon Rail (Syrius Signature Navigation) */}
          <aside
            aria-label="Syrius navigation rail"
            class="hidden sm:flex w-14 shrink-0 flex-col items-center gap-1 py-3 px-2"
            style={{ borderRight: `1px solid ${palette.line}` }}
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
                  onClick={() => setActiveTab(item.id)}
                  class="flex h-10 w-10 items-center justify-center rounded-[8px] transition-colors cursor-pointer"
                  style={{
                    backgroundColor: isActive ? palette.card : 'transparent',
                    color: isActive ? palette.znnInk : palette.dim,
                  }}
                >
                  <Icon size={17} strokeWidth={1.8} />
                </button>
              );
            })}

            {/* Secondary contextual rail icons */}
            <div
              class="my-1 h-px w-6"
              style={{ backgroundColor: palette.line }}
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
                  style={{ color: palette.dim }}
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
              style={{ color: palette.dim }}
            >
              <Bell size={16} strokeWidth={1.75} />
              <span
                class="absolute right-2.5 top-2 h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: '#f91690' }}
              />
            </button>
            <button
              type="button"
              title="Toggle Syrius window dark/light theme"
              aria-label="Toggle Syrius preview theme"
              onClick={() => setWinTheme(isDark ? 'light' : 'dark')}
              class="flex h-9 w-10 items-center justify-center rounded-[8px] cursor-pointer"
              style={{ color: palette.dim }}
            >
              {isDark ? <Sun size={16} strokeWidth={1.75} /> : <Moon size={16} strokeWidth={1.75} />}
            </button>
            <span
              class="flex h-9 w-10 items-center justify-center opacity-50"
              style={{ color: palette.dim }}
              aria-hidden="true"
            >
              <Lock size={15} strokeWidth={1.75} />
            </span>
          </aside>

          {/* Main Active Screen Canvas */}
          <div class="flex flex-1 min-w-0 flex-col justify-between p-3 sm:p-4 gap-3">
            {/* ==================== TAB 1: OVERVIEW ==================== */}
            {activeTab === 'overview' && (
              <div class="flex flex-1 flex-col gap-3">
                {/* Syrius Hero Balance Card */}
                <div
                  class="rounded-[10px] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center gap-5"
                  style={{
                    background: palette.heroBg,
                    border: `1px solid ${palette.line}`,
                  }}
                >
                  {/* Balances */}
                  <div class="min-w-0">
                    <div class="flex items-center gap-2 font-mono text-[11px]" style={{ color: palette.dim }}>
                      <span class="uppercase tracking-[0.08em]" style={{ color: palette.faint }}>
                        Address 2
                      </span>
                      <span>z1qq9n…g0mq</span>
                      <button
                        type="button"
                        onClick={() => setHideBalances((prev) => !prev)}
                        class="inline-flex h-6 w-6 items-center justify-center rounded-full hover:opacity-80 cursor-pointer"
                        style={{ color: palette.dim }}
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
                      <span class="font-mono text-sm font-semibold" style={{ color: palette.znnInk }}>
                        ZNN
                      </span>
                      <span class="font-metric text-xs" style={{ color: palette.faint }}>
                        {mask('$746.79')}
                      </span>
                    </div>

                    <div class="mt-1 flex items-baseline gap-2 text-sm">
                      <span class="font-metric font-medium" style={{ color: palette.dim }}>
                        {mask('12,880')}
                      </span>
                      <span class="font-mono text-xs font-semibold" style={{ color: palette.qsrInk }}>
                        QSR
                      </span>
                      <span class="font-metric text-xs" style={{ color: palette.faint }}>
                        {mask('$399.28')}
                      </span>
                    </div>

                    <div class="mt-1 font-metric text-xs" style={{ color: palette.dim }}>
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
                      style={{ color: palette.faint }}
                    >
                      <span>Plasma</span>
                      <span>High</span>
                    </div>
                    <div
                      class="mt-1.5 h-1.5 w-full overflow-hidden rounded-full"
                      style={{ backgroundColor: palette.line }}
                    >
                      <div class="h-full w-[68%] rounded-full plasma-bar-flow" />
                    </div>
                    <div class="mt-1.5 text-xs" style={{ color: palette.dim }}>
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
                        triggerToast('Receiving address z1qq9n…g0mq copied')
                      }
                      class="inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors cursor-pointer"
                      style={{
                        backgroundColor: palette.card2,
                        border: `1px solid ${palette.line}`,
                        color: palette.fg,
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
                        backgroundColor: palette.card2,
                        border: `1px solid ${palette.line}`,
                        color: palette.fg,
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
                      backgroundColor: palette.card,
                      border: `1px solid ${palette.line}`,
                    }}
                  >
                    <div
                      class="flex items-center justify-between px-4 py-2.5 text-xs font-semibold"
                      style={{ borderBottom: `1px solid ${palette.line}` }}
                    >
                      <span>Activity</span>
                      <span
                        class="rounded-full px-2.5 py-0.5 font-normal text-[11px]"
                        style={{
                          border: `1px solid ${palette.line}`,
                          color: palette.dim,
                        }}
                      >
                        All addresses
                      </span>
                    </div>

                    <div class="divide-y text-xs overflow-x-auto" style={{ borderColor: palette.line }}>
                      {[
                        {
                          type: 'Zap',
                          who: 'z1qz8v…k3ey',
                          amount: '+ 1 ZNN',
                          time: '2 min',
                          incoming: true,
                          fee: '0 fee',
                        },
                        {
                          type: 'Received',
                          who: 'z1qz8v…k3ey',
                          amount: '+ 250 ZNN',
                          time: '4 min',
                          incoming: true,
                          fee: '0 fee',
                        },
                        {
                          type: 'Sent',
                          who: 'Alice z1qr4p…9d2a',
                          amount: '- 12.5 ZNN',
                          time: '55 min',
                          incoming: false,
                          fee: '0 fee',
                        },
                        {
                          type: 'Fused',
                          who: 'Plasma, Address 2',
                          amount: '- 120 QSR',
                          time: '1 d',
                          incoming: false,
                          fee: 'Refundable',
                        },
                        {
                          type: 'Reward',
                          who: 'Delegation, dev1',
                          amount: '+ 1.072 ZNN',
                          time: '1 d',
                          incoming: true,
                          fee: 'Claimed',
                        },
                      ].map((tx) => (
                        <div
                          key={`${tx.type}-${tx.time}`}
                          class="grid grid-cols-[82px_1fr_auto_52px] items-center gap-3 px-4 py-2.5"
                          style={{ borderColor: palette.line }}
                        >
                          <span
                            class="font-medium inline-flex items-center gap-1.5"
                            style={{ color: tx.incoming ? palette.znnInk : palette.dim }}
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
                          <span class="font-mono truncate" style={{ color: palette.dim }}>
                            {tx.who}
                          </span>
                          <span class="font-metric font-medium text-right whitespace-nowrap">
                            {mask(tx.amount)}
                          </span>
                          <span class="font-metric text-right" style={{ color: palette.faint }}>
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
                        backgroundColor: palette.card,
                        border: `1px solid ${palette.line}`,
                      }}
                    >
                      <div class="min-w-0">
                        <div class="text-xs font-semibold">To collect</div>
                        <div class="mt-0.5 font-metric text-[11px] truncate" style={{ color: palette.dim }}>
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
                        class="shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-opacity cursor-pointer disabled:opacity-50"
                        style={{
                          backgroundColor: palette.card2,
                          border: `1px solid ${palette.line}`,
                          color: collected ? palette.znnInk : palette.fg,
                        }}
                      >
                        {collected ? 'Collected' : 'Collect all'}
                      </button>
                    </div>

                    <div
                      class="rounded-[10px] p-3.5"
                      style={{
                        backgroundColor: palette.card,
                        border: `1px solid ${palette.line}`,
                      }}
                    >
                      <div class="flex items-center justify-between text-xs font-semibold mb-2">
                        <span>
                          Pending <span class="font-mono text-[11px] font-normal ml-1" style={{ color: palette.faint }}>1</span>
                        </span>
                      </div>
                      <div class="flex items-center justify-between gap-2 text-xs">
                        <span class="inline-flex items-center gap-1.5 truncate" style={{ color: palette.dim }}>
                          <Send size={12} />
                          Sending {mask('12.5 ZNN')}
                        </span>
                        <span
                          class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium shrink-0"
                          style={{
                            backgroundColor: 'rgba(0, 97, 235, 0.16)',
                            color: palette.qsrInk,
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
                        backgroundColor: palette.card,
                        border: `1px solid ${palette.line}`,
                      }}
                    >
                      <div class="flex items-center justify-between text-xs font-semibold mb-2">
                        <span>
                          ZTS Tokens{' '}
                          <span class="font-mono text-[11px] font-normal ml-1" style={{ color: palette.faint }}>
                            3
                          </span>
                        </span>
                      </div>
                      <div class="space-y-1.5 text-xs">
                        {[
                          { sym: 'PP', color: '#f91690', bal: '40' },
                          { sym: 'WBTC', color: '#717671', bal: '0.0021' },
                          { sym: 'ZNN-ETH LP', color: '#0061eb', bal: '12.4' },
                        ].map((tok) => (
                          <div key={tok.sym} class="flex items-center justify-between">
                            <span class="inline-flex items-center gap-2">
                              <span
                                class="inline-flex h-5 w-5 items-center justify-center rounded-full font-mono text-[9px] font-bold text-white"
                                style={{ backgroundColor: tok.color }}
                              >
                                {tok.sym[0]}
                              </span>
                              <span style={{ color: palette.dim }}>{tok.sym}</span>
                            </span>
                            <span class="font-metric">{mask(tok.bal)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== TAB 2: PLASMA ==================== */}
            {activeTab === 'plasma' && (
              <div class="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1">
                {/* Left Plasma Orb Card */}
                <div
                  class="lg:col-span-4 rounded-[10px] p-5 flex flex-col items-center justify-between text-center"
                  style={{
                    backgroundColor: palette.card,
                    border: `1px solid ${palette.line}`,
                  }}
                >
                  <div class="w-full flex flex-col items-center pt-2">
                    <div class="relative flex h-24 w-24 items-center justify-center">
                      <span
                        class="pointer-events-none absolute inset-1 rounded-full blur-lg motion-safe:animate-pulse"
                        style={{
                          background:
                            'radial-gradient(circle, rgba(225, 22, 138, 0.9) 0%, rgba(0, 97, 235, 0.55) 54%, transparent 74%)',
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
                      style={{ color: palette.faint }}
                    >
                      Plasma · High
                    </div>
                    <div
                      class="mt-4 h-1.5 w-full overflow-hidden rounded-full"
                      style={{ backgroundColor: palette.line }}
                    >
                      <div class="h-full w-[72%] rounded-full plasma-bar-flow" />
                    </div>
                    <div
                      class="mt-2 flex w-full items-center justify-between text-[11px]"
                      style={{ color: palette.dim }}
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
                    style={{ borderTop: `1px solid ${palette.line}` }}
                  >
                    <div class="font-semibold text-xs mb-1.5">Other addresses</div>
                    {[
                      { label: 'Address 1', pct: '74%', level: 'HIGH', col: palette.dim },
                      { label: 'Address 3', pct: '0%', level: 'NONE', col: palette.faint },
                      { label: 'Address 4', pct: '18%', level: 'LOW', col: palette.warnInk },
                    ].map((a) => (
                      <div key={a.label} class="grid grid-cols-[72px_1fr_36px] items-center gap-2">
                        <span style={{ color: palette.dim }}>{a.label}</span>
                        <div class="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: palette.line }}>
                          <div
                            class="h-full rounded-full"
                            style={{ width: a.pct, backgroundColor: '#0061eb' }}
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
                      backgroundColor: palette.card,
                      border: `1px solid ${palette.line}`,
                    }}
                  >
                    <div class="flex flex-wrap items-center gap-6">
                      <div>
                        <div class="font-mono text-[10px] uppercase tracking-[0.08em]" style={{ color: palette.faint }}>
                          Available
                        </div>
                        <div class="font-metric text-base font-medium">
                          12,880{' '}
                          <span class="font-mono text-xs font-semibold" style={{ color: palette.qsrInk }}>
                            QSR
                          </span>
                        </div>
                      </div>
                      <div>
                        <div class="font-mono text-[10px] uppercase tracking-[0.08em]" style={{ color: palette.faint }}>
                          Fused by you
                        </div>
                        <div class="font-metric text-base font-medium">
                          {totalFusedQsr}{' '}
                          <span class="font-mono text-xs font-semibold" style={{ color: palette.qsrInk }}>
                            QSR
                          </span>{' '}
                          <span class="font-sans text-xs font-normal" style={{ color: palette.dim }}>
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
                        backgroundColor: palette.card2,
                        border: `1px solid ${palette.line}`,
                      }}
                    >
                      <div class="space-y-0.5">
                        <div class="font-mono text-[10px] uppercase tracking-[0.08em]" style={{ color: palette.faint }}>
                          Simulate Fusion · Address 2
                        </div>
                        <div class="text-xs" style={{ color: palette.dim }}>
                          Fuse <strong class="font-metric" style={{ color: palette.fg }}>100 QSR</strong> for +210,000 regenerating Plasma. Cancelable after 10h.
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
                      backgroundColor: palette.card,
                      border: `1px solid ${palette.line}`,
                    }}
                  >
                    <div
                      class="flex items-center justify-between px-4 py-2.5 text-xs font-semibold"
                      style={{ borderBottom: `1px solid ${palette.line}` }}
                    >
                      <span>
                        Fused{' '}
                        <span class="font-mono text-[11px] font-normal ml-1" style={{ color: palette.faint }}>
                          {fuses.length}
                        </span>
                      </span>
                      <span class="text-[11px] font-normal" style={{ color: palette.dim }}>
                        Refundable after 10h lock
                      </span>
                    </div>

                    <div class="overflow-x-auto">
                      <table class="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr
                            class="font-mono text-[10px] uppercase tracking-[0.08em]"
                            style={{
                              color: palette.faint,
                              borderBottom: `1px solid ${palette.line}`,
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
                              style={{ borderBottom: `1px solid ${palette.line}` }}
                            >
                              <td class="px-4 py-2.5 font-metric font-medium whitespace-nowrap">
                                {entry.amount} QSR
                              </td>
                              <td class="px-4 py-2.5 whitespace-nowrap" style={{ color: palette.dim }}>
                                <span>{entry.beneficiary}</span>
                                {entry.tag && (
                                  <span
                                    class="ml-2 rounded-full px-2 py-0.5 font-mono text-[10px]"
                                    style={{
                                      border: `1px solid ${palette.line}`,
                                      color: palette.faint,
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
                                      backgroundColor: 'rgba(0, 213, 87, 0.14)',
                                      color: palette.znnInk,
                                    }}
                                  >
                                    <Check size={11} />
                                    {entry.expires}
                                  </span>
                                ) : (
                                  <span
                                    class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium font-metric"
                                    style={{
                                      backgroundColor: 'rgba(0, 97, 235, 0.14)',
                                      color: palette.qsrInk,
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
                                  class="rounded-full px-2.5 py-1 text-[11px] font-medium cursor-pointer disabled:opacity-40 disabled:cursor-default"
                                  style={{
                                    backgroundColor: palette.card2,
                                    border: `1px solid ${palette.line}`,
                                    color: palette.fg,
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
            )}

            {/* ==================== TAB 3: PILLARS ==================== */}
            {activeTab === 'pillars' && (
              <div class="flex flex-1 flex-col gap-3">
                {/* Delegation Strip */}
                <div
                  class="rounded-[10px] px-4 py-3 flex flex-wrap items-center justify-between gap-4"
                  style={{
                    backgroundColor: palette.card,
                    border: `1px solid ${palette.line}`,
                  }}
                >
                  <div class="flex flex-wrap items-center gap-6">
                    <div>
                      <div class="font-mono text-[10px] uppercase tracking-[0.08em]" style={{ color: palette.faint }}>
                        Delegated to
                      </div>
                      <div class="mt-0.5 text-sm font-semibold">
                        {delegatedPillar}{' '}
                        <span class="font-metric text-xs font-normal" style={{ color: palette.dim }}>
                          · 1,204.5 ZNN weight
                        </span>
                      </div>
                    </div>
                    <div>
                      <div class="font-mono text-[10px] uppercase tracking-[0.08em]" style={{ color: palette.faint }}>
                        To collect
                      </div>
                      <div class="mt-0.5 font-metric text-sm font-medium">
                        {collected ? '0' : '3.214'}{' '}
                        <span class="font-mono text-xs font-semibold" style={{ color: palette.znnInk }}>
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
                    class="rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                    style={{
                      backgroundColor: palette.card2,
                      border: `1px solid ${palette.line}`,
                      color: palette.fg,
                    }}
                  >
                    {collected ? 'Collected' : 'Collect'}
                  </button>
                </div>

                {/* Expandable Pillars Table */}
                <div
                  class="rounded-[10px] overflow-hidden flex-1"
                  style={{
                    backgroundColor: palette.card,
                    border: `1px solid ${palette.line}`,
                  }}
                >
                  <div
                    class="flex items-center justify-between px-4"
                    style={{ borderBottom: `1px solid ${palette.line}` }}
                  >
                    <div class="flex items-center gap-4 text-xs font-medium">
                      <span
                        class="py-2.5 border-b-2"
                        style={{ borderColor: '#00d557', color: palette.fg }}
                      >
                        Pillars{' '}
                        <span class="font-mono text-[10px] ml-1" style={{ color: palette.faint }}>
                          97
                        </span>
                      </span>
                      <span class="py-2.5" style={{ color: palette.dim }}>
                        Sentinels{' '}
                        <span class="font-mono text-[10px] ml-1" style={{ color: palette.faint }}>
                          12
                        </span>
                      </span>
                    </div>
                    <span class="text-[11px] hidden sm:inline" style={{ color: palette.faint }}>
                      Click any row to inspect producer details
                    </span>
                  </div>

                  <div class="overflow-x-auto">
                    <table class="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr
                          class="font-mono text-[10px] uppercase tracking-[0.08em]"
                          style={{
                            color: palette.faint,
                            borderBottom: `1px solid ${palette.line}`,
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
                                  backgroundColor: isOpen ? palette.card2 : 'transparent',
                                  borderTop: `1px solid ${palette.line}`,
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
                                      <ChevronDown size={13} style={{ color: palette.faint }} />
                                    ) : (
                                      <ChevronRight size={13} style={{ color: palette.faint }} />
                                    )}
                                    <span>{p.name}</span>
                                    {p.isYours && (
                                      <span
                                        class="rounded-full px-2 py-0.5 text-[10px] font-medium"
                                        style={{
                                          backgroundColor: 'rgba(0, 213, 87, 0.14)',
                                          color: palette.znnInk,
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
                                <td class="px-4 py-2.5 font-metric text-right whitespace-nowrap hidden md:table-cell" style={{ color: palette.dim }}>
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
                                    class="rounded-full px-2.5 py-1 text-[11px] font-medium cursor-pointer"
                                    style={{
                                      backgroundColor: isDelegated ? 'rgba(0, 213, 87, 0.14)' : palette.card2,
                                      border: `1px solid ${isDelegated ? 'transparent' : palette.line}`,
                                      color: isDelegated ? palette.znnInk : palette.fg,
                                    }}
                                  >
                                    {isDelegated ? 'Delegated' : 'Delegate'}
                                  </button>
                                </td>
                              </tr>
                              {isOpen && (
                                <tr style={{ backgroundColor: palette.card2 }}>
                                  <td colSpan={5} class="px-9 pb-3 pt-0.5">
                                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-[11px]">
                                      <div class="flex items-center gap-3">
                                        <span class="font-mono uppercase tracking-[0.06em] w-20" style={{ color: palette.faint }}>
                                          Producer
                                        </span>
                                        <span class="font-mono" style={{ color: palette.dim }}>
                                          {p.producer}
                                        </span>
                                      </div>
                                      <div class="flex items-center gap-3">
                                        <span class="font-mono uppercase tracking-[0.06em] w-20" style={{ color: palette.faint }}>
                                          Momentums
                                        </span>
                                        <span class="font-metric">{p.momentums}</span>
                                      </div>
                                      <div class="flex items-center gap-3">
                                        <span class="font-mono uppercase tracking-[0.06em] w-20" style={{ color: palette.faint }}>
                                          Reward
                                        </span>
                                        <span class="font-mono" style={{ color: palette.dim }}>
                                          {p.reward}
                                        </span>
                                      </div>
                                      <div class="flex items-center gap-3">
                                        <span class="font-mono uppercase tracking-[0.06em] w-20" style={{ color: palette.faint }}>
                                          Registered
                                        </span>
                                        <span style={{ color: palette.dim }}>{p.registered}</span>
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
            )}

            {/* ==================== TAB 4: ACCELERATOR-Z ==================== */}
            {activeTab === 'az' && (
              <div class="flex flex-1 flex-col gap-3">
                {/* Fund Strip */}
                <div
                  class="rounded-[10px] px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                  style={{
                    backgroundColor: palette.card,
                    border: `1px solid ${palette.line}`,
                  }}
                >
                  <div class="flex flex-wrap items-center gap-6">
                    <div>
                      <div class="font-mono text-[10px] uppercase tracking-[0.08em]" style={{ color: palette.faint }}>
                        On-chain Fund
                      </div>
                      <div class="mt-0.5 font-metric text-sm font-medium">
                        1,000,000{' '}
                        <span class="font-mono text-xs font-semibold" style={{ color: palette.znnInk }}>
                          ZNN
                        </span>{' '}
                        <span style={{ color: palette.faint }}>·</span> 10,000,000{' '}
                        <span class="font-mono text-xs font-semibold" style={{ color: palette.qsrInk }}>
                          QSR
                        </span>
                      </div>
                    </div>
                    <div>
                      <div class="font-mono text-[10px] uppercase tracking-[0.08em]" style={{ color: palette.faint }}>
                        Governance
                      </div>
                      <div class="mt-0.5 text-xs" style={{ color: palette.dim }}>
                        <strong class="font-metric" style={{ color: palette.fg }}>4</strong>{' '}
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
                    backgroundColor: palette.card,
                    border: `1px solid ${palette.line}`,
                  }}
                >
                  <div class="overflow-x-auto">
                    <table class="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr
                          class="font-mono text-[10px] uppercase tracking-[0.08em]"
                          style={{
                            color: palette.faint,
                            borderBottom: `1px solid ${palette.line}`,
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
                              ? { bg: 'rgba(0, 213, 87, 0.14)', fg: palette.znnInk }
                              : prop.status === 'Voting'
                                ? { bg: 'rgba(0, 97, 235, 0.14)', fg: palette.qsrInk }
                                : { bg: 'rgba(218, 181, 68, 0.16)', fg: palette.warnInk };

                          return (
                            <Fragment key={prop.id}>
                              <tr
                                onClick={() => setExpandedProposal(isOpen ? '' : prop.id)}
                                class="cursor-pointer transition-colors"
                                style={{
                                  backgroundColor: isOpen ? palette.card2 : 'transparent',
                                  borderTop: `1px solid ${palette.line}`,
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
                                    <div class="font-mono text-[10px] mt-0.5" style={{ color: palette.faint }}>
                                      by {prop.owner} · {prop.age}
                                    </div>
                                  </button>
                                </td>
                                <td class="px-4 py-2.5 text-right font-metric whitespace-nowrap">
                                  <div>{prop.znn}</div>
                                  <div class="text-[10px]" style={{ color: palette.faint }}>
                                    {prop.qsr}
                                  </div>
                                </td>
                                <td class="px-4 py-2.5 whitespace-nowrap">
                                  <div class="flex items-center gap-2.5">
                                    {/* Syrius 3-Segment Slim Vote Bar */}
                                    <div
                                      class="flex h-1.5 w-24 sm:w-28 overflow-hidden rounded-full"
                                      style={{ backgroundColor: palette.line }}
                                      aria-label={`${prop.yes} yes, ${prop.no} no, ${prop.abstain} abstain`}
                                    >
                                      <span
                                        class="h-full"
                                        style={{ width: `${yesPct}%`, backgroundColor: '#00d557' }}
                                      />
                                      <span
                                        class="h-full"
                                        style={{ width: `${noPct}%`, backgroundColor: '#f40442' }}
                                      />
                                      <span
                                        class="h-full"
                                        style={{ width: `${absPct}%`, backgroundColor: '#717671' }}
                                      />
                                    </div>
                                    <span class="font-metric text-[11px]" style={{ color: palette.dim }}>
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
                                <tr style={{ backgroundColor: palette.card2 }}>
                                  <td colSpan={5} class="px-4 pb-3 pt-0.5">
                                    <p class="text-[11px] leading-relaxed" style={{ color: palette.dim }}>
                                      {prop.summary}{' '}
                                      <span class="font-mono ml-1" style={{ color: palette.faint }}>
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
            )}

            {/* Syrius Bottom Telemetry Status Strip */}
            <div
              class="rounded-[8px] px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]"
              style={{
                backgroundColor: palette.card,
                border: `1px solid ${palette.line}`,
                color: palette.dim,
              }}
            >
              <div class="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span class="inline-flex items-center gap-2 font-metric" style={{ color: palette.fg }}>
                  <span class="pulse-dot" />
                  #14,281,904
                </span>
                <span class="hidden md:inline">Node ws://127.0.0.1:35998</span>
                <span>Chain 1</span>
                <span class="hidden sm:inline">Peers 23</span>
              </div>
              <div class="flex items-center gap-2">
                <span
                  class="inline-block h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: '#0061eb' }}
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
          Interactive recreation previewing the community Syrius redesign direction with sample wallet data. Official verified desktop binaries (<span class="font-mono text-[var(--fg-secondary)]">{stableTag}</span>) are available below.
        </p>
        <a
          href="https://syrius.zenon.foo/"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1 font-mono text-[var(--qsr-ink)] hover:underline underline-offset-4 shrink-0"
        >
          47-screen redesign preview
          <ExternalLink size={12} strokeWidth={1.8} />
        </a>
      </div>
    </div>
  );
}
