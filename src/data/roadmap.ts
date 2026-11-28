/**
 * Network of Momentum Roadmap & Proof-First Evolution data.
 *
 * Synthesized from live Nov 2026 mainnet/devnet milestones and primary sources:
 * - roadmap.zenon.foo (living community Phase 1 draft — not yet ratified by Pillar vote)
 * - github.com/Zeno-L2/zeno-docs (authoritative 2-phase ZK L2 spec, v1.17.10)
 * - github.com/TminusZ/zenon-developer-commons (Proof-First architecture & SMT/GALV/libp2p specs)
 * - github.com/btc-moonshot/spec (zBTC v1 Protocol RFC & SPV bounds)
 */

export type RoadmapStatus =
  | 'Shipped'
  | 'Devnet Live'
  | 'In Progress'
  | 'Spork Pending'
  | 'Active R&D'
  | 'Horizon';

export type RoadmapTrackAccent = 'znn' | 'qsr' | 'teal' | 'pink';

export interface RoadmapLink {
  label: string;
  href: string;
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  status: RoadmapStatus;
  secondaryStatus?: RoadmapStatus;
  summary: string;
  highlights?: readonly string[];
  links: readonly RoadmapLink[];
}

export interface RoadmapTrack {
  number: string;
  id: string;
  title: string;
  subtitle: string;
  accent: RoadmapTrackAccent;
  milestones: readonly RoadmapMilestone[];
}

export interface RoadmapReadinessMetric {
  label: string;
  value: string;
  detail: string;
  live?: boolean;
  tone: 'znn' | 'qsr' | 'warning' | 'neutral';
}

export interface ArchitecturalShift {
  id: string;
  from: string;
  to: string;
  rationale: string;
  sourceLabel: string;
  sourceHref: string;
}

export const ROADMAP_HONESTY_NOTICE = {
  badge: 'Living Community Draft · Not Yet Ratified by Pillar Vote',
  summary:
    'The Phase 1 engineering timeline at roadmap.zenon.foo is an open community draft—non-binding until Pillars vote upgrades on-chain. Every milestone below is reconciled against verifiable Nov 2026 mainnet releases, devnet test suites, and public RFCs.',
} as const;

export const ROADMAP_STATUS_LEGEND: readonly {
  status: RoadmapStatus;
  description: string;
}[] = [
  { status: 'Shipped', description: 'Live on mainnet or released in production' },
  { status: 'Devnet Live', description: 'Running end-to-end on local/public devnet' },
  { status: 'In Progress', description: 'Implemented, release candidate, or active build' },
  { status: 'Spork Pending', description: 'Merged in core; awaiting Pillar activation' },
  { status: 'Active R&D', description: 'Published RFC, working PoC, or spec in review' },
  { status: 'Horizon', description: 'Demand- and security-gated long-horizon milestone' },
] as const;

export const ROADMAP_READINESS_METRICS: readonly RoadmapReadinessMetric[] = [
  {
    label: 'Mainnet Core',
    value: 'go-zenon v0.0.10',
    detail: 'Hardened Nov 2026 · v0.0.11-rc1 in test',
    live: true,
    tone: 'znn',
  },
  {
    label: 'Spork Window',
    value: 'Open · 14.56M+',
    detail: 'Community upgrade renewal active on mainnet',
    live: true,
    tone: 'znn',
  },
  {
    label: 'Zeno L2 Devnet',
    value: '6 Repos · 10/10 E2E',
    detail: 'Phase 1 WASM complete · Public testnet prep',
    tone: 'qsr',
  },
  {
    label: 'Pending Sporks',
    value: 'PTLC · Gov · v0.0.10',
    detail: 'Registered on-chain awaiting Pillar vote',
    tone: 'warning',
  },
] as const;

export const ROADMAP_TRACKS: readonly RoadmapTrack[] = [
  {
    number: '01',
    id: 'core-protocol',
    title: 'Core Protocol & Proof Ordering',
    subtitle: 'Minimal L1 consensus that orders feeless inputs and anchors compact state roots',
    accent: 'znn',
    milestones: [
      {
        id: 'go-zenon-v0-0-10',
        title: 'go-zenon v0.0.10 Hardening & Spork Window Open',
        status: 'Shipped',
        summary:
          'Nov 2026 security hardening release with verifier admission fixes, tombstone guards, and producer readiness. Community spork renewal window is live at momentum height 14.56M+, with v0.0.11-rc1 in active testing.',
        highlights: ['Height 14.56M+ Window Open', 'v0.0.11-rc1 Testing', 'Verifier Hardening'],
        links: [
          { label: 'go-zenon Releases', href: 'https://github.com/zenon-network/go-zenon/releases' },
          { label: 'Governance Draft ZIP', href: 'https://forum.hypercore.one/t/draft-governance-zip-working-draft-for-comment/935' },
        ],
      },
      {
        id: 'stateroot-dynamic-plasma',
        title: 'Momentum v3 StateRoot & Dynamic Plasma',
        status: 'In Progress',
        summary:
          'Full-depth-256 SHA3-256 Sparse Merkle Tree state roots (~1–1.4 KB inclusion/absence proofs) paired with adaptive Dynamic Plasma scaling (0.5x–5.0x utilization band) to lift fixed throughput caps without introducing fees. Implemented and spork-gated.',
        highlights: ['~1–1.4 KB SMT Proofs', 'Spork-Gated', '0 Gas Preserved'],
        links: [
          {
            label: 'Merkle State Guide',
            href: 'https://github.com/TminusZ/zenon-developer-commons/blob/main/Project%20Zeno/merkle-state/MERKLE_STATE_GUIDE.md',
          },
          { label: 'go-zenon PR #73', href: 'https://github.com/zenon-network/go-zenon/pull/73' },
        ],
      },
      {
        id: 'libp2p-mysticeti',
        title: 'Native libp2p P2P Transport & Mysticeti / Mahi-Mahi Consensus',
        status: 'Active R&D',
        summary:
          'Additive libp2p networking specification (discovery, gossip, and WebRTC browser transport coexisting alongside current P2P) plus demand-gated evolution toward parallel DAG consensus (Mysticeti / Mahi-Mahi) for sub-second finality.',
        highlights: ['Additive libp2p Specs', 'WebRTC Browser Peers', 'Sub-Second DAG Path'],
        links: [
          { label: 'Developer Commons', href: 'https://github.com/TminusZ/zenon-developer-commons' },
          { label: 'Phase 1 Plan', href: 'https://roadmap.zenon.foo/' },
        ],
      },
    ],
  },
  {
    number: '02',
    id: 'syrius-edge',
    title: 'Syrius & Mobile Edge Verification',
    subtitle: 'Non-custodial wallets evolving toward zero-RPC-trust proof verification on phones and browsers',
    accent: 'qsr',
    milestones: [
      {
        id: 'syrius-wallets-shipped',
        title: 'Syrius Desktop (v0.2.4 / v0.2.5-rc → v0.3.0) & Community Wallets',
        status: 'Shipped',
        summary:
          'Reference desktop wallet for macOS, Windows, and Linux alongside actively maintained community wallets: Syrius Browser & Mobile Extension (v0.3.9, Manifest V3) and NoM Web Wallet with WalletConnect and in-browser PoW.',
        highlights: ['Desktop v0.2.4 / v0.2.5-rc', 'Extension v0.3.9', 'WalletConnect'],
        links: [
          { label: 'Syrius Releases', href: 'https://github.com/zenon-network/syrius/releases' },
          { label: 'syrius-extension', href: 'https://github.com/sol-znn/syrius-extension' },
          { label: 'nom-webwallet', href: 'https://github.com/digitalSloth/nom-webwallet' },
        ],
      },
      {
        id: 'syrius-redesign',
        title: 'Syrius Next-Gen Redesign & Hardware / Mobile Signing',
        status: 'In Progress',
        summary:
          'Architectural UI overhaul uniting dark/light visual clarity, streamlined Plasma and Pillar workflows, mobile parity, and hardware-backed signing flows previewed live at syrius.zenon.foo.',
        highlights: ['Next-Gen UI Direction', 'Mobile Parity', 'Hardware Signing'],
        links: [
          { label: 'Redesign Preview', href: 'https://syrius.zenon.foo/' },
          { label: 'Source Repo', href: 'https://github.com/sol-znn/syrius' },
        ],
      },
      {
        id: 'sentry-edge-verifiers',
        title: 'Sentry Phone & Browser Proof Verifiers',
        status: 'Horizon',
        summary:
          'Zero-RPC-trust client verification on phones and browsers: local SHA3-256 SMT proof checking against Momentum StateRoots, GALV Bitcoin-anchored genesis lineage (BTC #710,968), bounded refusal semantics, and eventual single-proof ZK chain sync.',
        highlights: ['Zero RPC Trust', 'GALV Genesis Lineage', 'ZK Chain Sync'],
        links: [
          {
            label: 'Browser Light Client',
            href: 'https://github.com/TminusZ/zenon-developer-commons/blob/main/docs/notes/browser-light-client-architecture.md',
          },
          {
            label: 'GALV Spec Draft',
            href: 'https://github.com/TminusZ/zenon-developer-commons/blob/main/docs/specs/GALV_spec_draft.md',
          },
        ],
      },
    ],
  },
  {
    number: '03',
    id: 'btc-zeno-l2',
    title: 'Bitcoin Interoperability & Zeno L2 Execution',
    subtitle: 'Feeless Bitcoin settlement research and proof-first off-chain execution without base-layer VM bloat',
    accent: 'teal',
    milestones: [
      {
        id: 'btc-atomic-swaps',
        title: 'Trustless BTC ↔ ZNN Atomic Swaps — HTLC Live & Native PTLC Merged',
        status: 'Shipped',
        secondaryStatus: 'Spork Pending',
        summary:
          'Zero-backend browser-WASM HTLC atomic swaps are live on mainnet via Ferry. Native Point Time Locked Contracts (types.PtlcContract, ED25519/BIP340/secp256k1) merged in go-zenon#138 (Oct 2026) and await Pillar spork activation.',
        highlights: ['Ferry HTLC Live', 'go-zenon#138 Merged', 'PTLC Spork Queued'],
        links: [
          { label: 'Ferry Swaps', href: 'https://ferry.zenon.foo/' },
          { label: 'PR #138', href: 'https://github.com/zenon-network/go-zenon/pull/138' },
          { label: 'PTLC Console', href: 'https://ptlc.zenon.foo/' },
        ],
      },
      {
        id: 'zeno-l2-phase-1',
        title: 'Zeno L2 Phase 1 — WASM Sidechain & Client-Verified Reads',
        status: 'Devnet Live',
        summary:
          'Complete 6-repo WASM execution stack on github.com/Zeno-L2 with 10 passing E2E devnet flows, feeless user calls (30% ZNN burn / 70% Pillar deploy fees), and browser-verified SMT reads in Zeno Console. Public testnet in prep; attested Pillar executor is testnet-only (never mainnet).',
        highlights: ['6 Repos · 10 E2E Flows', 'Verified Browser Reads', 'Testnet-Only Attestation'],
        links: [
          { label: 'Zeno-L2 Org', href: 'https://github.com/Zeno-L2' },
          { label: 'zeno-devnet', href: 'https://github.com/Zeno-L2/zeno-devnet' },
          { label: 'zeno-docs', href: 'https://github.com/Zeno-L2/zeno-docs' },
        ],
      },
      {
        id: 'zbtc-spv-zvm',
        title: 'zBTC v1 Protocol RFC, Direct-on-L1 Bitcoin SPV & ZVM EVM Devnet',
        status: 'Active R&D',
        summary:
          'Honest capped v1 zBTC RFC (Tier F 7-of-10 Tapscript HSM pilot + embedded Bitcoin SPV K=14 verification + 6h Proof-of-Reserves) alongside sovereign EVM rollup experimentation live on devnet.zenon.foo.',
        highlights: ['Capped Tier F Pilot RFC', 'L1 Bitcoin SPV K=14', 'ZVM EVM Devnet'],
        links: [
          { label: 'zBTC Spec', href: 'https://btc-moonshot.github.io/spec/' },
          { label: 'bigidea Vision', href: 'https://btc-moonshot.github.io/bigidea/' },
          { label: 'ZVM Devnet', href: 'https://devnet.zenon.foo/' },
        ],
      },
      {
        id: 'zeno-phase-2-zk',
        title: 'Zeno L2 Phase 2 (Direct-to-ZK Validity Proofs) & Trust-Minimized BTC Covenants',
        status: 'Horizon',
        summary:
          'Mainnet release target skips an optimistic fraud-proof phase entirely: Rust zeno-stf compiles as a zkVM guest with on-chain SNARK verification at SubmitBatch (acceptance = finality), enabling multi-VM domains (WASM, EVM/revm, BTC SPV) alongside BitVM2 and Bitcoin covenant research.',
        highlights: ['Zero Optimistic Phase', 'On-Chain SNARK Finality', 'BitVM2 & Covenants R&D'],
        links: [
          {
            label: 'Phase 2 ZK Spec',
            href: 'https://github.com/Zeno-L2/zeno-docs/blob/main/phase-2/SPEC.md',
          },
          {
            label: 'Proving Research R1–R9',
            href: 'https://github.com/Zeno-L2/zeno-docs/tree/main/research/proving',
          },
        ],
      },
    ],
  },
  {
    number: '04',
    id: 'sentinels-ecosystem',
    title: 'Sentinels, Bridges & Ecosystem Tooling',
    subtitle: 'Decentralized infrastructure services, multichain liquidity, and open builder primitives',
    accent: 'pink',
    milestones: [
      {
        id: 'bridge-v2-az',
        title: 'Multichain Bridge v2 & Accelerator-Z Governance Tooling',
        status: 'Shipped',
        summary:
          'Production Zenon ↔ Ethereum/BNB multichain bridge with rebuilt static community frontend (bridge.zenon.foo), live Accelerator-Z proposal voting dashboard (az.zenon.foo), and continuous go-zenon fuzzing.',
        highlights: ['Bridge v2 Live', 'AZ Dashboard', 'go-zenon Fuzzing'],
        links: [
          { label: 'bridge.zenon.network', href: 'https://bridge.zenon.network/' },
          { label: 'bridge.zenon.foo', href: 'https://bridge.zenon.foo/' },
          { label: 'AZ Dashboard', href: 'https://az.zenon.foo/' },
          { label: 'Fuzz Suite', href: 'https://github.com/sol-znn/go-zenon-fuzz' },
        ],
      },
      {
        id: 'sentinel-archival-relay',
        title: 'Incentivized Sentinel Archival & Relay Network',
        status: 'Active R&D',
        summary:
          'Sentinels publish cryptographic identities to serve verifiable fast-sync snapshots, content-addressed DA capsules, and Bitcoin PoW header relay while holding zero custody keys.',
        highlights: ['Zero Custody Keys', 'Snapshot & DA Serving', 'BTC Header Relay'],
        links: [
          { label: 'Sentinel PoC', href: 'https://sentinel.zenon.foo/poc/' },
        ],
      },
      {
        id: 'pillar-foundry-nft',
        title: 'Atomic Pillar Transfers, Foundry Bounties & Native NFT Standard',
        status: 'Active R&D',
        summary:
          'Community protocol tooling in prototype: secret-swapped atomic Pillar ownership transfers, GitHub-linked quorum bounty payouts via Foundry, and Zenon’s threshold-release native NFT specification.',
        highlights: ['Atomic Pillar Sales', 'Quorum Bounties', 'WASM NFT Spec'],
        links: [
          { label: 'pillar.zenon.foo', href: 'https://pillar.zenon.foo/' },
          { label: 'foundry-demo.zenon.foo', href: 'https://foundry-demo.zenon.foo/' },
          { label: 'nft.zenon.foo', href: 'https://nft.zenon.foo/' },
        ],
      },
    ],
  },
] as const;

export const ARCHITECTURAL_SHIFTS: readonly ArchitecturalShift[] = [
  {
    id: 'verification-first',
    from: 'Execution-First',
    to: 'Verification-First (Base Orders Proofs)',
    rationale:
      'Instead of forcing every validator to re-execute arbitrary global VM contracts, Zenon keeps L1 minimal: consensus orders feeless inputs and anchors compact commitments (<= 15 KiB), off-chain domains compute, and phones verify ~1–1.4 KB SMT proofs locally.',
    sourceLabel: 'The Empty Quadrant',
    sourceHref:
      'https://github.com/TminusZ/zenon-developer-commons/blob/main/essays/THE_EMPTY_QUADRANT.md',
  },
  {
    id: 'dag-consensus',
    from: 'Narwhal / Tusk',
    to: 'Mysticeti / Mahi-Mahi',
    rationale:
      'Modern DAG consensus research replaces 2021–2022 certified-DAG designs with uncertified low-latency protocols (Mysticeti and Mahi-Mahi), eliminating unnecessary broadcast rounds when mainnet demand triggers next-gen consensus.',
    sourceLabel: 'roadmap.zenon.foo',
    sourceHref: 'https://roadmap.zenon.foo/',
  },
  {
    id: 'pow-equix',
    from: 'RandomX',
    to: 'Equi-X',
    rationale:
      'Lightweight client PoW research transitions from RandomX (~15 ms, 256 MB RAM) to Equi-X (~50 us verification, 2 MB RAM, hardened in Tor since 2023) so constrained mobile devices can clear spam hurdles alongside Plasma.',
    sourceLabel: 'roadmap.zenon.foo',
    sourceHref: 'https://roadmap.zenon.foo/',
  },
  {
    id: 'btc-zk-rollups',
    from: 'Merge-Mining',
    to: 'Bitcoin Checkpointing & Direct-to-ZK Rollups',
    rationale:
      'Replaces miner-paid merge-mining and Pillar-run extension chains with OpenTimestamps-style Bitcoin checkpointing (defeating long-range forks cheaply) and direct-to-ZK validity-proof rollups (Zeno L2 Phase 2 — zero optimistic challenge window).',
    sourceLabel: 'Zeno L2 Phase 2 Spec',
    sourceHref: 'https://github.com/Zeno-L2/zeno-docs/blob/main/phase-2/SPEC.md',
  },
] as const;

export const ROADMAP_FOOTER_LINKS: readonly RoadmapLink[] = [
  { label: 'Phase 1 Community Plan', href: 'https://roadmap.zenon.foo/' },
  { label: 'Roadmap Source & Citations', href: 'https://github.com/sol-znn/zenon-roadmap' },
  { label: 'Zeno L2 Specifications', href: 'https://github.com/Zeno-L2/zeno-docs' },
  { label: 'All 40+ Projects on zenon.foo', href: 'https://www.zenon.foo/projects/' },
] as const;
