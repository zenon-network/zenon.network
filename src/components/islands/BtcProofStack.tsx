import { useState } from 'preact/hooks';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Cpu,
  Layers,
  ShieldCheck,
  Smartphone,
} from 'lucide-preact';

type ViewMode = 'stack' | 'status';
type TierId = 'edge' | 'nom' | 'bitcoin';

interface TierFact {
  label: string;
  value: string;
}

interface TierLink {
  label: string;
  href: string;
}

interface StackTier {
  id: TierId;
  role: string;
  name: string;
  oneLiner: string;
  statusLabel: string;
  statusTone: 'qsr' | 'znn' | 'btc';
  detail: string;
  facts: readonly TierFact[];
  statusNote: string;
  links: readonly TierLink[];
}

const VIEW_TABS: readonly { id: ViewMode; label: string }[] = [
  { id: 'stack', label: 'How It Fits' },
  { id: 'status', label: "What's Live Today" },
] as const;

const STACK_TIERS: readonly StackTier[] = [
  {
    id: 'edge',
    role: 'APPS & EXECUTION',
    name: 'Zeno L2 & Clients',
    oneLiner: 'Smart contracts run off-chain; wallets verify proofs locally.',
    statusLabel: 'Devnet Live',
    statusTone: 'qsr',
    detail:
      'Zeno L2 executes WASM smart contracts off Layer 1 so apps never clog base nodes. Mainnet release targets direct-to-ZK validity proofs—no optimistic challenge delay.',
    facts: [
      { label: 'Client Proof Size', value: '~1–1.4 KB SMT' },
      { label: 'Phase 1 (Now)', value: 'WASM Devnet Live' },
      { label: 'Phase 2 (Mainnet)', value: 'Direct-to-ZK SNARKs' },
    ],
    statusNote:
      'Phase 1 runs on local devnet (testnet-only executor). Mainnet launch is gated on Phase 2 ZK proofs.',
    links: [
      { label: 'Zeno-L2 GitHub', href: 'https://github.com/Zeno-L2' },
      {
        label: 'Phase 2 ZK Spec',
        href: 'https://github.com/Zeno-L2/zeno-docs/blob/main/phase-2/SPEC.md',
      },
    ],
  },
  {
    id: 'nom',
    role: 'FEELESS ORDERING',
    name: 'Zenon L1 (NoM)',
    oneLiner: 'Feeless 10-second transfers & canonical proof ordering.',
    statusLabel: 'Live Mainnet',
    statusTone: 'znn',
    detail:
      'Every account owns its own feeless chain, while Pillars order transactions into 10-second Momentums. Refundable Plasma removes gas fees and enables offline receive.',
    facts: [
      { label: 'Block Cadence', value: '~10s Momentums' },
      { label: 'Transfer Fee', value: '$0 Gas (Plasma)' },
      { label: 'L1 Footprint', value: 'No global VM bloat' },
    ],
    statusNote:
      'Live on mainnet today for ZNN, QSR, and ZTS tokens. Momentum v3 StateRoot proofs are spork-gated.',
    links: [
      { label: 'Developer Commons', href: 'https://github.com/TminusZ/zenon-developer-commons' },
      {
        label: 'The Empty Quadrant',
        href: 'https://github.com/TminusZ/zenon-developer-commons/blob/main/essays/THE_EMPTY_QUADRANT.md',
      },
    ],
  },
  {
    id: 'bitcoin',
    role: 'VALUE & ANCHOR',
    name: 'Bitcoin',
    oneLiner: 'Immutable PoW anchor, atomic swaps & zBTC RFC.',
    statusLabel: 'Genesis Live · RFC',
    statusTone: 'btc',
    detail:
      'Zenon’s 2021 genesis embeds Bitcoin block #710,968, and peer-to-peer BTC↔ZNN atomic swaps run live on Ferry. The zBTC v1 RFC explores feeless BTC rails backed by direct L1 SPV.',
    facts: [
      { label: 'Genesis Anchor', value: 'BTC #710,968 (Live)' },
      { label: 'Atomic Swaps', value: 'HTLC Live · PTLC Merged' },
      { label: 'zBTC Vaults', value: 'v1 RFC · v2 BitVM R&D' },
    ],
    statusNote:
      'Genesis #710,968 and Ferry HTLC swaps are live today. zBTC v1 and checkpoint anchoring are public RFC / R&D.',
    links: [
      { label: 'Vision Essay (bigidea)', href: 'https://btc-moonshot.github.io/bigidea/' },
      { label: 'zBTC v1 Spec', href: 'https://btc-moonshot.github.io/spec/' },
    ],
  },
] as const;

const MATURITY_COLUMNS = [
  {
    heading: 'Live Mainnet',
    tone: 'znn' as const,
    items: [
      'Feeless ZNN, QSR & ZTS transfers via Plasma',
      '10-second Momentum ordering & offline receive',
      'Bitcoin block #710,968 in Zenon genesis',
      'Ferry BTC↔ZNN atomic swaps & Ethereum Bridge',
    ],
  },
  {
    heading: 'Devnet & Public RFC',
    tone: 'qsr' as const,
    items: [
      'Zeno L2 Phase 1 WASM devnet & local proof checks',
      'Native Taproot PTLC merged (spork pending)',
      'Momentum v3 StateRoot proofs (spork-gated)',
      'zBTC v1 RFC: L1 Bitcoin SPV & capped pilot vault',
    ],
  },
  {
    heading: 'Next Horizon',
    tone: 'btc' as const,
    items: [
      'Zeno L2 Phase 2 direct-to-ZK mainnet validity proofs',
      'Standalone phone & browser proof verification',
      'Ongoing Bitcoin checkpoint anchoring',
      'zBTC v2: BitVM & native Bitcoin covenants',
    ],
  },
] as const;

function chipClass(tone: 'qsr' | 'znn' | 'btc'): string {
  if (tone === 'znn') return 'chip chip-znn';
  if (tone === 'qsr') return 'chip chip-qsr';
  return 'chip btc-chip';
}

export default function BtcProofStack() {
  const [view, setView] = useState<ViewMode>('stack');
  const [selectedId, setSelectedId] = useState<TierId>('nom');

  const selectedTier =
    STACK_TIERS.find((tier) => tier.id === selectedId) ?? STACK_TIERS[1];

  const handleViewKeyDown = (e: KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = VIEW_TABS[(idx + 1) % VIEW_TABS.length];
      setView(next.id);
      document.getElementById(`btc-view-tab-${next.id}`)?.focus();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = VIEW_TABS[(idx - 1 + VIEW_TABS.length) % VIEW_TABS.length];
      setView(prev.id);
      document.getElementById(`btc-view-tab-${prev.id}`)?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      setView(VIEW_TABS[0].id);
      document.getElementById(`btc-view-tab-${VIEW_TABS[0].id}`)?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      const last = VIEW_TABS[VIEW_TABS.length - 1];
      setView(last.id);
      document.getElementById(`btc-view-tab-${last.id}`)?.focus();
    }
  };

  const handleTierKeyDown = (e: KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      const next = STACK_TIERS[(idx + 1) % STACK_TIERS.length];
      setSelectedId(next.id);
      document.getElementById(`proof-tab-${next.id}`)?.focus();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = STACK_TIERS[(idx - 1 + STACK_TIERS.length) % STACK_TIERS.length];
      setSelectedId(prev.id);
      document.getElementById(`proof-tab-${prev.id}`)?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      setSelectedId(STACK_TIERS[0].id);
      document.getElementById(`proof-tab-${STACK_TIERS[0].id}`)?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      const last = STACK_TIERS[STACK_TIERS.length - 1];
      setSelectedId(last.id);
      document.getElementById(`proof-tab-${last.id}`)?.focus();
    }
  };

  return (
    <div class="rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] overflow-hidden">
      {/* Compact Header */}
      <div class="flex flex-col gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p class="text-ledger flex items-center gap-2">
          <Layers size={13} strokeWidth={1.75} class="text-[var(--znn-ink)]" aria-hidden="true" />
          <span>Three Layers, One Clean Split</span>
        </p>

        <div
          class="seg self-start sm:self-auto"
          role="tablist"
          aria-label="Bitcoin and Zeno view"
          aria-orientation="horizontal"
        >
          {VIEW_TABS.map((tab, idx) => {
            const isActive = view === tab.id;
            return (
              <button
                key={tab.id}
                id={`btc-view-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`btc-view-panel-${tab.id}`}
                tabIndex={isActive ? 0 : -1}
                class="seg-btn"
                onClick={() => setView(tab.id)}
                onKeyDown={(e) => handleViewKeyDown(e, idx)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {view === 'stack' ? (
        <div
          id="btc-view-panel-stack"
          role="tabpanel"
          aria-labelledby="btc-view-tab-stack"
          class="grid grid-cols-1 lg:grid-cols-12 gap-6 p-5 sm:p-6"
        >
          {/* Left: Clean Visual Stack (1 line per tier!) */}
          <div class="lg:col-span-6 flex flex-col justify-center">
            <div
              role="tablist"
              aria-label="Architecture layers"
              aria-orientation="vertical"
              class="flex flex-col"
            >
              {STACK_TIERS.map((tier, index) => {
                const isSelected = tier.id === selectedId;
                const isBitcoin = tier.id === 'bitcoin';
                const isNom = tier.id === 'nom';

                const borderStyle = isSelected
                  ? isBitcoin
                    ? 'border-[color:var(--btc-amber)] shadow-[0_0_0_1px_var(--btc-border)]'
                    : isNom
                      ? 'border-[var(--zenon-green)] shadow-[0_0_0_1px_rgba(0,213,87,0.28)]'
                      : 'border-[var(--zenon-blue)] shadow-[0_0_0_1px_rgba(0,97,235,0.32)]'
                  : isBitcoin
                    ? 'border-[color:var(--btc-border)] hover:border-[color:var(--btc-amber)]'
                    : 'border-[var(--border-default)] hover:border-[var(--border-strong)]';

                const surfaceStyle = isBitcoin
                  ? 'bg-[var(--btc-tint)]'
                  : isSelected
                    ? 'bg-[var(--bg-elevated)]'
                    : 'bg-[var(--bg-subtle)]/75 hover:bg-[var(--bg-elevated)]/70';

                const accentStripColor = isBitcoin
                  ? 'bg-[var(--btc-amber)]'
                  : isNom
                    ? 'bg-[var(--zenon-green)]'
                    : 'bg-[var(--zenon-blue)]';

                return (
                  <div key={tier.id}>
                    <button
                      id={`proof-tab-${tier.id}`}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      aria-controls={`proof-panel-${tier.id}`}
                      tabIndex={isSelected ? 0 : -1}
                      onClick={() => setSelectedId(tier.id)}
                      onKeyDown={(e) => handleTierKeyDown(e, index)}
                      class={`group relative w-full text-left rounded-[var(--radius-md)] border px-5 py-4 transition-all duration-150 cursor-pointer ${borderStyle} ${surfaceStyle}`}
                    >
                      <span
                        class={`absolute left-0 top-3 bottom-3 w-[3px] rounded-r-full transition-opacity ${accentStripColor} ${
                          isSelected ? 'opacity-100' : 'opacity-40 group-hover:opacity-80'
                        }`}
                        aria-hidden="true"
                      />

                      <div class="pl-2">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                          <span
                            class={`font-mono text-[0.6875rem] font-semibold tracking-[0.08em] ${
                              isBitcoin
                                ? 'text-[var(--btc-ink)]'
                                : isNom
                                  ? 'text-[var(--znn-ink)]'
                                  : 'text-[var(--qsr-ink)]'
                            }`}
                          >
                            {tier.role}
                          </span>
                          <span class={chipClass(tier.statusTone)}>{tier.statusLabel}</span>
                        </div>

                        <div class="mt-2 flex items-center gap-2.5">
                          <span
                            class={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border ${
                              isBitcoin
                                ? 'border-[color:var(--btc-border)] bg-[var(--btc-tint)] text-[var(--btc-ink)]'
                                : isNom
                                  ? 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--znn-ink)]'
                                  : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--qsr-ink)]'
                            }`}
                            aria-hidden="true"
                          >
                            {tier.id === 'edge' && <Smartphone size={14} strokeWidth={1.75} />}
                            {tier.id === 'nom' && <Cpu size={14} strokeWidth={1.75} />}
                            {tier.id === 'bitcoin' && <ShieldCheck size={14} strokeWidth={1.75} />}
                          </span>
                          <span
                            class={`text-base font-semibold tracking-[-0.015em] ${
                              isBitcoin ? 'text-[var(--btc-ink)]' : 'text-[var(--fg-primary)]'
                            }`}
                          >
                            {tier.name}
                          </span>
                        </div>

                        <p class="mt-1.5 text-xs sm:text-sm text-[var(--fg-secondary)]">
                          {tier.oneLiner}
                        </p>
                      </div>
                    </button>

                    {index < STACK_TIERS.length - 1 && (
                      <div
                        class="flex items-center justify-between px-4 py-2 font-mono text-[0.6875rem] text-[var(--fg-muted)]"
                        aria-hidden="true"
                      >
                        <span class="inline-flex items-center gap-1">
                          <ArrowDown size={11} strokeWidth={1.75} />
                          <span>{index === 0 ? 'inputs & roots' : 'genesis #710,968'}</span>
                        </span>
                        <span class="inline-flex items-center gap-1">
                          <span>{index === 0 ? 'compact proofs' : 'swaps & SPV RFC'}</span>
                          <ArrowUp size={11} strokeWidth={1.75} />
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Clean, Airy Detail Card */}
          <div
            id={`proof-panel-${selectedTier.id}`}
            role="tabpanel"
            aria-labelledby={`proof-tab-${selectedTier.id}`}
            tabIndex={0}
            class="lg:col-span-6 flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-elevated)] p-5 sm:p-6"
          >
            <div>
              <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
                <span class="text-ledger">{selectedTier.role}</span>
                <span class={chipClass(selectedTier.statusTone)}>
                  {selectedTier.statusLabel}
                </span>
              </div>

              <h2 class="mt-4 text-xl font-semibold tracking-[-0.02em] text-[var(--fg-primary)]">
                {selectedTier.name}
              </h2>

              <p class="mt-2.5 text-sm leading-relaxed text-[var(--fg-secondary)]">
                {selectedTier.detail}
              </p>

              {/* 3 Compact Single-Line Facts */}
              <dl class="mt-5 divide-y divide-[var(--border-subtle)] rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                {selectedTier.facts.map((fact) => (
                  <div
                    key={fact.label}
                    class="flex items-center justify-between gap-3 px-4 py-2.5"
                  >
                    <dt class="text-ledger">{fact.label}</dt>
                    <dd class="font-metric text-xs font-medium text-[var(--fg-primary)] text-right">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div class="mt-5 space-y-3.5">
              <p class="text-xs leading-relaxed text-[var(--fg-muted)]">
                {selectedTier.statusNote}
              </p>

              <div class="flex flex-wrap gap-2">
                {selectedTier.links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--fg-primary)] hover:border-[var(--border-strong)] hover:text-[var(--info)] transition-colors"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight size={12} strokeWidth={1.75} aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div
          id="btc-view-panel-status"
          role="tabpanel"
          aria-labelledby="btc-view-tab-status"
          tabIndex={0}
          class="p-5 sm:p-6"
        >
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            {MATURITY_COLUMNS.map((col) => (
              <div
                key={col.heading}
                class="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-5"
              >
                <span class={chipClass(col.tone)}>{col.heading}</span>
                <ul class="mt-4 space-y-2.5 text-sm leading-snug text-[var(--fg-secondary)]">
                  {col.items.map((item) => (
                    <li key={item} class="flex items-start gap-2.5">
                      <span
                        class={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                          col.tone === 'znn'
                            ? 'bg-[var(--zenon-green)]'
                            : col.tone === 'qsr'
                              ? 'bg-[var(--zenon-blue)]'
                              : 'bg-[var(--btc-amber)]'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
