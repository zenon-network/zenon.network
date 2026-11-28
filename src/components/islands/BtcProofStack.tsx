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
type LayerId = 'edge' | 'nom' | 'bitcoin';

interface LayerSpecRow {
  label: string;
  value: string;
  note: string;
}

interface LayerLink {
  label: string;
  href: string;
}

interface StackLayer {
  id: LayerId;
  tierCode: string;
  name: string;
  subtitle: string;
  statusLabel: string;
  statusTone: 'qsr' | 'znn' | 'btc';
  summary: string;
  inspectorSummary: string;
  specs: readonly LayerSpecRow[];
  honestyNote: string;
  links: readonly LayerLink[];
}

const STACK_LAYERS: readonly StackLayer[] = [
  {
    id: 'edge',
    tierCode: 'LAYER 3',
    name: 'Edge Verifiers & Off-Chain Domains',
    subtitle: 'Zeno L2 (WASM → ZK) · Phones & Browsers',
    statusLabel: 'Devnet Live',
    statusTone: 'qsr',
    summary:
      'Phones and browsers verify compact ~1–1.4 KB SHA3-256 SMT proofs locally (verifyProofByPath / Verified badge — zero RPC or gateway trust). Off-chain WASM execution (Zeno-L2 6-repo stack, 10 passing E2E devnet flows) targets Phase 2 direct-to-ZK validity proofs.',
    inspectorSummary:
      'Execution happens off consensus in deterministic domains while end-user devices verify cryptographic state proofs directly against L1 Settlement roots. Zeno skips an optimistic fraud-proof phase entirely, moving straight from testnet-only Pillar attestation (Phase 1) to SNARK validity proofs verified on L1 at SubmitBatch (Phase 2).',
    specs: [
      {
        label: 'Client Proof Size',
        value: '~1–1.4 KB SMT',
        note: 'SHA3-256 Sparse Merkle Tree checked locally via verifyProofByPath — zero RPC or gateway trust.',
      },
      {
        label: 'Phase 1 Status',
        value: 'Devnet Complete',
        note: '6 active Zeno-L2 repos, 10 passing E2E devnet flows, public testnet in preparation (never mainnet).',
      },
      {
        label: 'Phase 2 Target',
        value: 'Direct-to-ZK SNARK',
        note: 'Rust zeno-stf zkVM guest verified on L1 at SubmitBatch — acceptance = finality, zero challenge window.',
      },
      {
        label: 'Multi-VM Path',
        value: 'WASM · EVM · Move',
        note: 'Runtime-agnostic domains (WASM today; future revm EVM & Move) with zero L1 VM bloat.',
      },
    ],
    honestyNote:
      'Honesty boundary: Zeno L2 Phase 1 uses a testnet-only attested Pillar executor and is NOT active on mainnet. Mainnet deployment is gated on Phase 2 ZK validity proofs.',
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
    tierCode: 'LAYER 2',
    name: 'Zenon Base Chain (Dual-Ledger NoM)',
    subtitle: 'Block-Lattice Account Chains · 10s Momentum Meta-DAG',
    statusLabel: 'Live Mainnet',
    statusTone: 'znn',
    summary:
      'Asynchronous per-account chains and 10-second Momentum checkpoints order inputs canonically (0 executor MEV, native force-inclusion) and anchor compact commitments. Refundable fused QSR Plasma (or SHA3-256 PoW) delivers 0 sat BTC transfer fees and offline receive with no inbound liquidity burden.',
    inspectorSummary:
      'Layer 1 stays deliberately minimal: it never executes arbitrary user smart contracts. Accounts author feeless send/receive blocks asynchronously, while bonded ZNN Pillars order canonical inputs into ~10s Momentums and anchor compact batch roots and state commitments.',
    specs: [
      {
        label: 'Canonical Order',
        value: '~10s Momentums',
        note: 'L1 fixes input order before off-chain executors see it — eliminating executor MEV with native force-inclusion.',
      },
      {
        label: 'Transfer Fees',
        value: '0 sat · Plasma',
        note: 'Funded by refundable fused QSR (10–5,000 QSR) or permissionless SHA3-256 PoW fallback; offline receive built in.',
      },
      {
        label: 'Dynamic Plasma',
        value: '~4.4–8.8 → ~4,386 tx/s',
        note: 'Observed baseline capacity scaling to the hard protocol ceiling under DynamicPlasmaSpork (never overclaimed).',
      },
      {
        label: 'L1 Footprint',
        value: '≤ 15 KiB Roots Only',
        note: 'Settlement anchors commitments and aggregate custody bounds without global VM state bloat.',
      },
    ],
    honestyNote:
      'Live today on Zenon Alphanet mainnet: feeless Dual-Ledger, Plasma, Pillars/Sentinels/Accelerator-Z, and ZTS tokens. Momentum v3 StateRoot and DynamicPlasmaSpork remain spork-gated upgrades.',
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
    tierCode: 'LAYER 1',
    name: 'Bitcoin (Clock, SPV & Vaults)',
    subtitle: 'Genesis Anchor #710,968 · L1 Trimmed SPV · Taproot Vaults',
    statusLabel: 'GALV Live · v1 RFC · v2 R&D',
    statusTone: 'btc',
    summary:
      'Mainnet genesis permanently binds Bitcoin block #710,968. Live HTLC atomic swaps (Ferry) and merged PTLC contract (go-zenon#138); zBTC v1 RFC specifies direct-on-L1 trimmed SPV (K = 14) plus an honest capped 7-of-10 Tapscript HSM federation; v2 research targets BitVM / garbled circuits and native covenants.',
    inspectorSummary:
      'Bitcoin serves as the immutable timestamp clock and settlement vault beneath the stack. Zenon already embeds Bitcoin block #710,968 in its live genesis; zBTC v1 proposes direct-on-L1 trimmed Bitcoin SPV paired transparently with a strictly capped Tier F HSM vault while v2 researches trust-minimized exits.',
    specs: [
      {
        label: 'Genesis Lineage',
        value: 'BTC Block #710,968',
        note: 'Embedded permanently in live mainnet Genesis Momentum (GALV) since 2021 — immutable time-bound origin.',
      },
      {
        label: 'Peg-Free Swaps',
        value: 'HTLC Live · PTLC Merged',
        note: 'Ferry HTLC atomic swaps live today; Taproot PTLC embedded contract merged in go-zenon#138.',
      },
      {
        label: 'zBTC v1 RFC',
        value: 'K = 14 SPV · 7-of-10 HSM',
        note: 'Capped 5.0 BTC pilot, 52,560-block (~365d) recovery leaf, 6h Proof-of-Reserves, dual-impl firewall. Zero ZNN in BTC safety path.',
      },
      {
        label: 'v2 Research',
        value: 'BitVM & Covenants',
        note: 'Non-normative research track for deleted-key BitVM / garbled circuits and future native Bitcoin covenants (R-1..R-8).',
      },
    ],
    honestyNote:
      'Honesty boundary (SPEC.md §8): zBTC v1 is a public pre-implementation RFC (NOT mainnet-active). Custody in v1 is an honest capped k-of-n Tapscript HSM federation — not trustless BitVM.',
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
    body: 'Reserve cap on Zenon, send ≥ 0.001 BTC to a per-recipient Taproot deposit address (with an unconditional 288-block ~48h user refund leaf), and after K = 14 Bitcoin confirmations direct-on-L1 trimmed SPV mints 1:1 zBTC.',
  },
  {
    step: '02',
    title: 'Feeless Lattice Transfer',
    tag: 'Live Core · 0 sat Fee',
    tone: 'znn' as const,
    body: 'Sender publishes an account send block using refundable fused QSR Plasma (or SHA3-256 PoW fallback). Momentum anchors ordering in ~10s; recipient signs the receive block whenever online—zero inbound liquidity required.',
  },
  {
    step: '03',
    title: 'Peg-Out (zBTC → BTC)',
    tag: 'v1 RFC · Dual-Impl Firewall',
    tone: 'btc' as const,
    body: 'Burn zBTC via RequestPegOut (always open, even if minting pauses). After D_znn = 60 Momentums, dual-implementation HSM signers independently verify VM conservation and pinned settlementCodeHash before signing Bitcoin payout.',
  },
  {
    step: '04',
    title: 'Zeno L2 Verified Execution',
    tag: 'Devnet Live · Phase 2 ZK',
    tone: 'qsr' as const,
    body: 'Call off-chain WASM contracts via L1 canonical inputs (feeless user calls; 30% ZNN burn / 70% Pillar storage fees). zeno-client-ts verifies every state read locally via verifyProofByPath against the L1 Settlement root.',
  },
] as const;

const MATURITY_COLUMNS = [
  {
    heading: 'Live Mainnet',
    tone: 'znn' as const,
    items: [
      'Dual-Ledger Block-Lattice + ~10s Momentum Meta-DAG',
      'Feeless Plasma (refundable fused QSR + SHA3-256 PoW)',
      'Bitcoin Genesis Anchor (#710,968 · GALV origin)',
      'HTLC atomic swaps (Ferry), merged PTLC (go-zenon#138), & live Ethereum Bridge',
    ],
  },
  {
    heading: 'Devnet Live & Public RFC',
    tone: 'qsr' as const,
    items: [
      'Zeno L2 Phase 1: 6-repo WASM stack, 10 passing E2E devnet flows, local SMT Verified reads',
      'Momentum v3 StateRoot (~1.4 KB SMT proofs) & DynamicPlasmaSpork (spork-gated)',
      'zBTC v1 RFC (v3.0.0-rfc): L1 trimmed SPV (K = 14) + capped 7-of-10 Tapscript HSM vault (5.0 BTC pilot, 6h PoR)',
      'Peg-free BIP-327 Taproot PTLC & Lightning submarine-swap gateways',
    ],
  },
  {
    heading: 'Phase 2 / v2 Research Target',
    tone: 'btc' as const,
    items: [
      'Zeno L2 Phase 2: direct-to-ZK validity proofs at SubmitBatch (no optimistic challenge phase)',
      'Multi-VM domains (WASM, revm EVM, Move) settling to one L1 core without VM bloat',
      'zBTC v2 research: deleted-key BitVM / garbled circuits & native Bitcoin covenants (R-1..R-8)',
      'Full phone & browser light clients verifying every state transition without RPC trust',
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
  const [selectedId, setSelectedId] = useState<LayerId>('edge');

  const selectedLayer =
    STACK_LAYERS.find((layer) => layer.id === selectedId) ?? STACK_LAYERS[0];

  const handleLayerKeyDown = (e: KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      const next = STACK_LAYERS[(idx + 1) % STACK_LAYERS.length];
      setSelectedId(next.id);
      document.getElementById(`proof-tab-${next.id}`)?.focus();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = STACK_LAYERS[(idx - 1 + STACK_LAYERS.length) % STACK_LAYERS.length];
      setSelectedId(prev.id);
      document.getElementById(`proof-tab-${prev.id}`)?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      setSelectedId(STACK_LAYERS[0].id);
      document.getElementById(`proof-tab-${STACK_LAYERS[0].id}`)?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      const last = STACK_LAYERS[STACK_LAYERS.length - 1];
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
            <span>Three-Layer Proof Architecture</span>
          </p>
          <p class="mt-1 text-xs text-[var(--fg-secondary)]">
            Commitments anchor downward into Bitcoin; compact proofs and finality verify upward to edge devices.
          </p>
        </div>

        <div class="seg self-start sm:self-auto" role="tablist" aria-label="Architecture view mode">
          <button
            type="button"
            role="tab"
            aria-selected={view === 'stack'}
            class="seg-btn"
            onClick={() => setView('stack')}
          >
            Proof Stack
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'flows'}
            class="seg-btn"
            onClick={() => setView('flows')}
          >
            Flows &amp; Maturity
          </button>
        </div>
      </div>

      {view === 'stack' ? (
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 p-5 sm:p-6">
          {/* Left Column: Interactive 3-Layer Stack */}
          <div class="lg:col-span-7 flex flex-col">
            <div
              role="tablist"
              aria-label="Three-layer proof stack"
              aria-orientation="vertical"
              class="flex flex-col"
            >
              {STACK_LAYERS.map((layer, index) => {
                const isSelected = layer.id === selectedId;
                const isBitcoin = layer.id === 'bitcoin';
                const isNom = layer.id === 'nom';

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
                  <div key={layer.id}>
                    <button
                      id={`proof-tab-${layer.id}`}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      aria-controls={`proof-panel-${layer.id}`}
                      tabIndex={isSelected ? 0 : -1}
                      onClick={() => setSelectedId(layer.id)}
                      onKeyDown={(e) => handleLayerKeyDown(e, index)}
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
                          <div class="flex items-center gap-2">
                            <span
                              class={`font-mono text-[0.6875rem] font-semibold tracking-[0.08em] ${
                                isBitcoin
                                  ? 'text-[var(--btc-ink)]'
                                  : isNom
                                    ? 'text-[var(--znn-ink)]'
                                    : 'text-[var(--qsr-ink)]'
                              }`}
                            >
                              {layer.tierCode}
                            </span>
                            <span class="text-[var(--fg-muted)]" aria-hidden="true">·</span>
                            <span class="font-mono text-[0.75rem] text-[var(--fg-muted)]">
                              {layer.subtitle}
                            </span>
                          </div>
                          <span class={chipClass(layer.statusTone)}>{layer.statusLabel}</span>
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
                            {layer.id === 'edge' && <Smartphone size={14} strokeWidth={1.75} />}
                            {layer.id === 'nom' && <Cpu size={14} strokeWidth={1.75} />}
                            {layer.id === 'bitcoin' && <ShieldCheck size={14} strokeWidth={1.75} />}
                          </span>
                          <h3
                            class={`text-base sm:text-[1.0625rem] font-semibold tracking-[-0.015em] ${
                              isBitcoin ? 'text-[var(--btc-ink)]' : 'text-[var(--fg-primary)]'
                            }`}
                          >
                            {layer.name}
                          </h3>
                        </div>

                        <p class="mt-2 text-xs sm:text-[0.8125rem] leading-relaxed text-[var(--fg-secondary)]">
                          {layer.summary}
                        </p>
                      </div>
                    </button>

                    {/* Bidirectional Commitment (↓) vs Proof (↑) Connector Gutter */}
                    {index < STACK_LAYERS.length - 1 && (
                      <div
                        class="grid grid-cols-2 items-center gap-2 px-4 py-2 font-mono text-[0.6875rem]"
                        aria-hidden="true"
                      >
                        <div
                          class={`flex items-center gap-1.5 transition-colors ${
                            selectedId === layer.id || selectedId === STACK_LAYERS[index + 1].id
                              ? 'text-[var(--fg-secondary)]'
                              : 'text-[var(--fg-muted)]'
                          }`}
                        >
                          <ArrowDown size={12} strokeWidth={1.75} class="shrink-0" />
                          <span class="truncate">
                            {index === 0
                              ? 'feeless inputs · batch roots'
                              : 'genesis & epoch anchors'}
                          </span>
                        </div>

                        <div
                          class={`flex items-center justify-end gap-1.5 text-right transition-colors ${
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
                              ? '~1.4 KB SMT proofs · finality'
                              : 'SPV headers · Merkle facts'}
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
              fig. 01 — Consensus orders, executors compute, settlement anchors. Select any tier (or use ↑/↓ keys) to inspect specifications and honest status.
            </p>
          </div>

          {/* Right Column: Live Engineering Inspector */}
          <div
            id={`proof-panel-${selectedLayer.id}`}
            role="tabpanel"
            aria-labelledby={`proof-tab-${selectedLayer.id}`}
            class="lg:col-span-5 flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-elevated)] p-5"
          >
            <div>
              <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
                <span class="text-ledger">{selectedLayer.tierCode} INSPECTOR</span>
                <span class={chipClass(selectedLayer.statusTone)}>
                  {selectedLayer.statusLabel}
                </span>
              </div>

              <h3 class="mt-4 text-lg font-semibold tracking-[-0.015em] text-[var(--fg-primary)]">
                {selectedLayer.name}
              </h3>
              <p class="mt-2 text-sm leading-relaxed text-[var(--fg-secondary)]">
                {selectedLayer.inspectorSummary}
              </p>

              {/* Structured Engineering Spec Table */}
              <dl class="mt-5 space-y-3">
                {selectedLayer.specs.map((spec) => (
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
                  selectedLayer.id === 'bitcoin'
                    ? 'border-[color:var(--btc-border)] bg-[var(--btc-tint)] text-[var(--fg-secondary)]'
                    : 'border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--fg-secondary)]'
                }`}
              >
                {selectedLayer.honestyNote}
              </div>

              {/* Direct Primary Source Links */}
              <div class="flex flex-wrap gap-2 pt-1">
                {selectedLayer.links.map((link) => (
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
        <div class="p-5 sm:p-6 space-y-6">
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
