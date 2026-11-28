import { useState } from 'preact/hooks';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Cpu,
  Layers,
  ShieldCheck,
  Smartphone,
  Zap,
} from 'lucide-preact';

type ViewMode = 'stack' | 'flows';
type TierId = 'edge' | 'nom' | 'bitcoin';

interface TierSpecRow {
  label: string;
  value: string;
  note: string;
}

interface TierLink {
  label: string;
  href: string;
}

interface StackTier {
  id: TierId;
  roleCode: string;
  name: string;
  subtitle: string;
  statusLabel: string;
  statusTone: 'qsr' | 'znn' | 'btc';
  summary: string;
  inspectorSummary: string;
  specs: readonly TierSpecRow[];
  honestyNote: string;
  links: readonly TierLink[];
}

const VIEW_TABS: readonly { id: ViewMode; label: string }[] = [
  { id: 'stack', label: 'Architecture Stack' },
  { id: 'flows', label: 'Flows & Maturity' },
] as const;

const STACK_TIERS: readonly StackTier[] = [
  {
    id: 'edge',
    roleCode: 'EXECUTION & EDGE',
    name: 'Execution & Edge · Zeno L2 + Clients',
    subtitle: 'Off-Chain WASM → ZK · Light Clients',
    statusLabel: 'Devnet Live · Phase 2 ZK Planned',
    statusTone: 'qsr',
    summary:
      'Smart contracts execute off Layer 1 in Zeno L2 WASM on devnet while clients verify compact ~1–1.4 KB SHA3-256 SMT proofs locally. Mainnet deployment targets Phase 2 direct-to-ZK validity proofs—with phone and browser light clients on the roadmap horizon.',
    inspectorSummary:
      'Execution happens off consensus in deterministic domains while client SDKs check cryptographic state proofs directly against Settlement roots. Zeno skips an optimistic fraud-proof phase entirely, moving from testnet-only Pillar attestation (Phase 1) to SNARK validity proofs verified on L1 at SubmitBatch (Phase 2).',
    specs: [
      {
        label: 'Client Proof Size',
        value: '~1–1.4 KB SMT',
        note: 'SHA3-256 Sparse Merkle Tree checked locally via verifyProofByPath on Zeno devnet; L1 StateRoot is spork-gated.',
      },
      {
        label: 'Phase 1 Status',
        value: 'Devnet Live',
        note: '6 active Zeno-L2 repos and 10 passing E2E devnet flows; public testnet in preparation (never mainnet).',
      },
      {
        label: 'Phase 2 Target',
        value: 'Direct-to-ZK SNARK',
        note: 'Rust zeno-stf zkVM guest verified on L1 at SubmitBatch — acceptance = finality, zero challenge window.',
      },
      {
        label: 'Multi-VM Path',
        value: 'WASM · EVM · Move',
        note: 'Runtime-agnostic domains (WASM today; future revm EVM & Move) without adding VM bloat to Layer 1.',
      },
    ],
    honestyNote:
      'Honesty boundary: Zeno L2 Phase 1 uses a testnet-only attested Pillar executor and is NOT active on mainnet. Mainnet deployment is gated on Phase 2 ZK validity proofs, and phone light clients remain a horizon milestone.',
    links: [
      { label: 'Zeno-L2 GitHub (6 Repos)', href: 'https://github.com/Zeno-L2' },
      {
        label: 'Phase 2 ZK Spec',
        href: 'https://github.com/Zeno-L2/zeno-docs/blob/main/phase-2/SPEC.md',
      },
      { label: 'Developer Commons', href: 'https://github.com/TminusZ/zenon-developer-commons' },
    ],
  },
  {
    id: 'nom',
    roleCode: 'ORDERING & SETTLEMENT',
    name: 'Ordering & Settlement · Zenon L1 (NoM)',
    subtitle: 'Block-Lattice Account Chains · 10s Momentum Meta-DAG',
    statusLabel: 'Live Mainnet',
    statusTone: 'znn',
    summary:
      'Asynchronous per-account chains and 10-second Momentums order transactions canonically with $0 gas for live ZNN, QSR, and ZTS transfers via refundable Plasma (or SHA3-256 PoW) and offline receive—built to anchor compact commitments without global VM bloat.',
    inspectorSummary:
      'Layer 1 stays deliberately minimal: it never executes arbitrary user smart contracts. Accounts author feeless send/receive blocks asynchronously, while bonded ZNN Pillars order inputs into ~10s Momentums and anchor compact state commitments as proof-first upgrades activate.',
    specs: [
      {
        label: 'Canonical Order',
        value: '~10s Momentums',
        note: 'L1 fixes input order before off-chain executors see it — reducing executor MEV with native force-inclusion.',
      },
      {
        label: 'Live Transfer Fees',
        value: '$0 Gas · Plasma',
        note: 'Live feeless ZNN, QSR, and ZTS transfers via refundable fused QSR (10–5,000 QSR) or SHA3-256 PoW fallback with offline receive. Feeless 0 sat zBTC transfers are scoped to the zBTC v1 RFC.',
      },
      {
        label: 'Dynamic Plasma',
        value: '~4.4–8.8 → ~4,386 tx/s',
        note: 'Observed baseline capacity scaling toward the protocol ceiling under DynamicPlasmaSpork (spork-gated).',
      },
      {
        label: 'Target L1 Footprint',
        value: '≤ 15 KiB Roots Only',
        note: 'Proof-first settlement anchors compact roots and aggregate custody bounds without global VM state bloat.',
      },
    ],
    honestyNote:
      'Live today on Zenon Alphanet mainnet: feeless Dual-Ledger ZNN, QSR, and ZTS transfers, refundable QSR Plasma, Pillars/Sentinels/Accelerator-Z, and ZTS tokens. Momentum v3 StateRoot, DynamicPlasmaSpork, and zBTC transfers are NOT yet active on mainnet.',
    links: [
      {
        label: 'The Empty Quadrant',
        href: 'https://github.com/TminusZ/zenon-developer-commons/blob/main/essays/THE_EMPTY_QUADRANT.md',
      },
      {
        label: 'Momentum v3 StateRoot Guide',
        href: 'https://github.com/TminusZ/zenon-developer-commons/blob/main/Project%20Zeno/merkle-state/MERKLE_STATE_GUIDE.md',
      },
    ],
  },
  {
    id: 'bitcoin',
    roleCode: 'ANCHOR & VALUE',
    name: 'Anchor & Value · Bitcoin',
    subtitle: 'Genesis #710,968 · Swaps · SPV & Vault Specs',
    statusLabel: 'Genesis #710,968 Live · v1 RFC · v2 R&D',
    statusTone: 'btc',
    summary:
      'Zenon’s 2021 mainnet genesis permanently timestamps Bitcoin block #710,968, and peg-free HTLC atomic swaps run live on Ferry (PTLC merged in go-zenon#138). Direct-on-L1 Bitcoin SPV, feeless 0 sat zBTC transfers, and ongoing checkpoint anchoring live on the v1 RFC and v2 R&D tracks.',
    inspectorSummary:
      'Bitcoin serves as the immutable Proof-of-Work timestamp clock and ultimate value layer beneath Zenon. Today, mainnet embeds Bitcoin block #710,968 in genesis and supports peg-free HTLC swaps; zBTC v1 proposes direct-on-L1 trimmed SPV paired transparently with a capped HSM vault, while v2 researches checkpoint anchoring, BitVM, and covenants.',
    specs: [
      {
        label: 'Genesis Timestamp',
        value: 'BTC Block #710,968 (Live)',
        note: 'Embedded permanently in Zenon’s 2021 mainnet Genesis Momentum, timestamping launch in Bitcoin’s PoW chain.',
      },
      {
        label: 'Peg-Free Swaps',
        value: 'HTLC Live · PTLC Merged',
        note: 'Ferry HTLC atomic swaps run live today; Taproot PTLC embedded contract merged in go-zenon#138 (spork pending).',
      },
      {
        label: 'zBTC v1 RFC',
        value: 'K = 14 SPV · 0 sat Target',
        note: 'Pre-implementation RFC for direct-on-L1 SPV, feeless zBTC transfers on Plasma, and a capped 5.0 BTC 7-of-10 Tapscript HSM pilot (6h Proof-of-Reserves; zero ZNN in BTC safety path).',
      },
      {
        label: 'Checkpoints & v2 R&D',
        value: 'Anchoring · BitVM · Covenants',
        note: 'Research track for ongoing OpenTimestamps-style Bitcoin checkpoint anchoring, deleted-key BitVM / garbled circuits, and native covenants.',
      },
    ],
    honestyNote:
      'Honesty boundary (SPEC.md §8): Only Bitcoin block #710,968 in genesis and Ferry HTLC swaps are live on mainnet today. zBTC v1 (0 sat BTC transfers, L1 SPV, capped k-of-n HSM vault) is a public pre-implementation RFC, and ongoing Bitcoin checkpoint anchoring is R&D.',
    links: [
      { label: 'Vision Essay (bigidea)', href: 'https://btc-moonshot.github.io/bigidea/' },
      { label: 'zBTC v1 Protocol Spec', href: 'https://btc-moonshot.github.io/spec/' },
      {
        label: 'Spiral Discussion',
        href: 'https://github.com/spiralxyz/bitcoin-payments/discussions/1',
      },
    ],
  },
] as const;

const FLOW_STEPS = [
  {
    step: '01',
    title: 'Peg-In (BTC → zBTC)',
    tag: 'v1 RFC · Direct L1 SPV',
    tone: 'btc' as const,
    body: 'Proposed in zBTC v1: reserve cap on Zenon, send ≥ 0.001 BTC to a per-recipient Taproot deposit address (with a 288-block ~48h user refund path), and after K = 14 Bitcoin confirmations direct-on-L1 SPV mints 1:1 zBTC.',
  },
  {
    step: '02',
    title: 'Feeless Lattice Transfer',
    tag: 'Live Core · $0 Gas (ZNN/QSR/ZTS)',
    tone: 'znn' as const,
    body: 'Sender publishes an account send block using refundable fused QSR Plasma (or SHA3-256 PoW fallback). Momentum orders it in ~10s and recipients receive whenever online—the live rail that zBTC v1 builds on to target 0 sat BTC transfers.',
  },
  {
    step: '03',
    title: 'Peg-Out (zBTC → BTC)',
    tag: 'v1 RFC · Dual-Impl Firewall',
    tone: 'btc' as const,
    body: 'Proposed in zBTC v1: burn zBTC via RequestPegOut (always open even if minting pauses). After D_znn = 60 Momentums, dual-implementation HSM signers verify conservation and pinned settlementCodeHash before signing Bitcoin payout.',
  },
  {
    step: '04',
    title: 'Zeno L2 Verified Execution',
    tag: 'Devnet Live · Phase 2 ZK Planned',
    tone: 'qsr' as const,
    body: 'Call off-chain WASM contracts via L1 canonical inputs (feeless user calls; 30% ZNN burn / 70% Pillar storage fees). zeno-client-ts checks state reads locally via verifyProofByPath against the L1 Settlement root.',
  },
] as const;

const MATURITY_COLUMNS = [
  {
    heading: 'Live Mainnet',
    tone: 'znn' as const,
    items: [
      'Dual-Ledger Block-Lattice + ~10s Momentum Meta-DAG',
      'Feeless ZNN, QSR & ZTS transfers via refundable Plasma (or SHA3-256 PoW)',
      'Bitcoin block #710,968 timestamp embedded in 2021 Genesis Momentum',
      'HTLC atomic swaps (Ferry), merged PTLC contract (go-zenon#138), & live Ethereum Bridge',
    ],
  },
  {
    heading: 'Devnet Live & Public RFC',
    tone: 'qsr' as const,
    items: [
      'Zeno L2 Phase 1: 6-repo WASM stack, 10 passing E2E devnet flows, local SMT Verified reads',
      'Momentum v3 StateRoot (~1–1.4 KB SMT proofs) & DynamicPlasmaSpork (spork-gated)',
      'zBTC v1 RFC (v3.0.0-rfc): L1 trimmed SPV (K = 14), feeless zBTC target & capped 7-of-10 Tapscript HSM pilot (5.0 BTC, 6h PoR)',
      'Native Taproot PTLC spork activation & Lightning submarine-swap gateways',
    ],
  },
  {
    heading: 'Phase 2 / v2 Research Target',
    tone: 'btc' as const,
    items: [
      'Zeno L2 Phase 2: direct-to-ZK validity proofs at SubmitBatch (zero optimistic challenge window)',
      'Ongoing Bitcoin checkpoint anchoring & GALV lineage verification specs',
      'zBTC v2 research: deleted-key BitVM / garbled circuits & native Bitcoin covenants',
      'Phone & browser light clients verifying compact state proofs without RPC trust',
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
  const [selectedId, setSelectedId] = useState<TierId>('edge');

  const selectedTier =
    STACK_TIERS.find((tier) => tier.id === selectedId) ?? STACK_TIERS[0];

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
      const first = VIEW_TABS[0];
      setView(first.id);
      document.getElementById(`btc-view-tab-${first.id}`)?.focus();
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
    <div
      class="rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] overflow-hidden"
    >
      {/* Top Control Header */}
      <div class="flex flex-col gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p class="text-ledger flex items-center gap-2">
            <Layers size={12} strokeWidth={1.75} class="text-[var(--znn-ink)]" aria-hidden="true" />
            <span>Three-Tier Architecture Stack</span>
          </p>
          <p class="mt-1 text-xs text-[var(--fg-secondary)]">
            Genesis is timestamped at Bitcoin block #710,968 (live); ongoing checkpoint anchoring, direct-on-L1 SPV, and compact client proofs are active RFC and devnet milestones.
          </p>
        </div>

        <div
          class="seg self-start sm:self-auto"
          role="tablist"
          aria-label="Architecture view mode"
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
          {/* Left Column: Interactive 3-Tier Role Stack */}
          <div class="lg:col-span-7 flex flex-col">
            <div
              role="tablist"
              aria-label="Three-tier architecture roles"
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
                      class={`group relative w-full text-left rounded-[var(--radius-md)] border p-4 sm:p-5 transition-all duration-150 cursor-pointer ${borderStyle} ${surfaceStyle}`}
                    >
                      {/* Subtle vertical tier rail */}
                      <span
                        class={`absolute left-0 top-3 bottom-3 w-[3px] rounded-r-full transition-opacity ${accentStripColor} ${
                          isSelected ? 'opacity-100' : 'opacity-45 group-hover:opacity-80'
                        }`}
                        aria-hidden="true"
                      />

                      <div class="pl-2.5">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                          <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span
                              class={`font-mono text-[0.6875rem] font-semibold tracking-[0.08em] ${
                                isBitcoin
                                  ? 'text-[var(--btc-ink)]'
                                  : isNom
                                    ? 'text-[var(--znn-ink)]'
                                    : 'text-[var(--qsr-ink)]'
                              }`}
                            >
                              {tier.roleCode}
                            </span>
                            <span class="text-[var(--fg-muted)]" aria-hidden="true">·</span>
                            <span class="font-mono text-[0.75rem] text-[var(--fg-muted)]">
                              {tier.subtitle}
                            </span>
                          </div>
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
                          <h3
                            class={`text-base sm:text-[1.0625rem] font-semibold tracking-[-0.015em] ${
                              isBitcoin ? 'text-[var(--btc-ink)]' : 'text-[var(--fg-primary)]'
                            }`}
                          >
                            {tier.name}
                          </h3>
                        </div>

                        <p class="mt-2 text-xs sm:text-[0.8125rem] leading-relaxed text-[var(--fg-secondary)]">
                          {tier.summary}
                        </p>
                      </div>
                    </button>

                    {/* Bidirectional Commitment (↓) vs Proof (↑) Connector Gutter */}
                    {index < STACK_TIERS.length - 1 && (
                      <div
                        class="grid grid-cols-1 sm:grid-cols-2 items-center gap-1 sm:gap-2 px-4 py-2 font-mono text-[0.6875rem]"
                        aria-hidden="true"
                      >
                        <div
                          class={`flex items-center gap-1.5 transition-colors ${
                            selectedId === tier.id || selectedId === STACK_TIERS[index + 1].id
                              ? 'text-[var(--fg-secondary)]'
                              : 'text-[var(--fg-muted)]'
                          }`}
                        >
                          <ArrowDown size={12} strokeWidth={1.75} class="shrink-0" />
                          <span class="truncate">
                            {index === 0
                              ? 'feeless inputs · batch roots (devnet)'
                              : 'genesis #710,968 (live) · checkpoints (R&D)'}
                          </span>
                        </div>

                        <div
                          class={`flex items-center sm:justify-end gap-1.5 sm:text-right transition-colors ${
                            index === 0
                              ? selectedId === 'edge' || selectedId === 'nom'
                                ? 'text-[var(--znn-ink)]'
                                : 'text-[var(--fg-muted)]'
                              : selectedId === 'nom' || selectedId === 'bitcoin'
                                ? 'text-[var(--btc-ink)]'
                                : 'text-[var(--fg-muted)]'
                          }`}
                        >
                          <span class="truncate">
                            {index === 0
                              ? '~1–1.4 KB SMT proofs (devnet / spork)'
                              : 'BTC SPV headers & Merkle facts (v1 RFC)'}
                          </span>
                          <ArrowUp size={12} strokeWidth={1.75} class="shrink-0" />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <p class="mt-4 border-t border-dashed border-[var(--border-default)] pt-3 font-mono text-[0.75rem] text-[var(--fg-muted)]">
              fig. 01 — Role-based stack: Execution &amp; Edge → Ordering &amp; Settlement (Zenon L1) → Anchor &amp; Value (Bitcoin). Select any tier or use ↑/↓/←/→ keys to inspect status and specs.
            </p>
          </div>

          {/* Right Column: Live Engineering Inspector */}
          <div
            id={`proof-panel-${selectedTier.id}`}
            role="tabpanel"
            aria-labelledby={`proof-tab-${selectedTier.id}`}
            tabIndex={0}
            class="lg:col-span-5 flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-elevated)] p-5"
          >
            <div>
              <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
                <span class="text-ledger">{selectedTier.roleCode} INSPECTOR</span>
                <span class={chipClass(selectedTier.statusTone)}>
                  {selectedTier.statusLabel}
                </span>
              </div>

              <h3 class="mt-4 text-lg font-semibold tracking-[-0.015em] text-[var(--fg-primary)]">
                {selectedTier.name}
              </h3>
              <p class="mt-2 text-sm leading-relaxed text-[var(--fg-secondary)]">
                {selectedTier.inspectorSummary}
              </p>

              {/* Structured Engineering Spec Table */}
              <dl class="mt-5 space-y-3">
                {selectedTier.specs.map((spec) => (
                  <div
                    key={spec.label}
                    class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5"
                  >
                    <div class="flex flex-wrap items-baseline justify-between gap-2">
                      <dt class="text-ledger">{spec.label}</dt>
                      <dd class="font-metric text-xs font-medium text-[var(--fg-primary)]">
                        {spec.value}
                      </dd>
                    </div>
                    <p class="mt-1 text-xs leading-relaxed text-[var(--fg-secondary)]">
                      {spec.note}
                    </p>
                  </div>
                ))}
              </dl>
            </div>

            <div class="mt-5 space-y-3">
              {/* Honest Boundary Disclosure */}
              <div
                class={`rounded-[var(--radius-sm)] border px-3.5 py-2.5 text-xs leading-relaxed ${
                  selectedTier.id === 'bitcoin'
                    ? 'border-[color:var(--btc-border)] bg-[var(--btc-tint)] text-[var(--fg-secondary)]'
                    : 'border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--fg-secondary)]'
                }`}
              >
                {selectedTier.honestyNote}
              </div>

              {/* Direct Primary Source Links */}
              <div class="flex flex-wrap gap-2 pt-1">
                {selectedTier.links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-1 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--fg-primary)] hover:border-[var(--border-strong)] hover:text-[var(--info)] transition-colors"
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
          id="btc-view-panel-flows"
          role="tabpanel"
          aria-labelledby="btc-view-tab-flows"
          tabIndex={0}
          class="p-5 sm:p-6 space-y-6"
        >
          {/* End-to-End Flows */}
          <div>
            <p class="text-ledger mb-3 flex items-center gap-1.5">
              <Zap size={12} strokeWidth={1.75} class="text-[var(--znn-ink)]" aria-hidden="true" />
              <span>End-to-End Verification &amp; Interop Flows</span>
            </p>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {FLOW_STEPS.map((flow) => (
                <div
                  key={flow.step}
                  class="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-elevated)] p-4"
                >
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-mono text-xs text-[var(--fg-muted)]">{flow.step}</span>
                    <span class={chipClass(flow.tone)}>{flow.tag}</span>
                  </div>
                  <h3 class="mt-2 text-[0.9375rem] font-semibold text-[var(--fg-primary)]">
                    {flow.title}
                  </h3>
                  <p class="mt-1.5 text-xs leading-relaxed text-[var(--fg-secondary)]">
                    {flow.body}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Transparent 3-Column Maturity Matrix */}
          <div class="border-t border-[var(--border-subtle)] pt-5">
            <p class="text-ledger mb-3">Honest Engineering Status (Live vs. Devnet/RFC vs. R&amp;D)</p>
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
              {MATURITY_COLUMNS.map((col) => (
                <div
                  key={col.heading}
                  class="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-4"
                >
                  <div class="mb-3">
                    <span class={chipClass(col.tone)}>{col.heading}</span>
                  </div>
                  <ul class="space-y-2 text-xs leading-relaxed text-[var(--fg-secondary)]">
                    {col.items.map((item) => (
                      <li key={item} class="flex items-start gap-2">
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
        </div>
      )}
    </div>
  );
}
