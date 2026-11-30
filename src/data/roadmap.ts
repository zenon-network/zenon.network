/**
 * Network of Momentum Roadmap & Proof-First Evolution data.
 * Release versions are pulled dynamically from the build-time GitHub snapshot.
 */
import { githubSnapshot } from './github';

const goZenonReleaseTag =
  githubSnapshot.repos.find((r) => r.fullName === 'zenon-network/go-zenon')?.latestRelease
    ?.tagName ?? 'v0.0.10';
const syriusStableTag = githubSnapshot.syriusRelease.stable?.tagName ?? 'v0.2.4-alphanet';
const syriusPrereleaseTag = githubSnapshot.syriusRelease.prerelease?.tagName ?? null;
const syriusVersionText = syriusPrereleaseTag
  ? `${syriusStableTag} (${syriusPrereleaseTag} pre-release)`
  : syriusStableTag;
const syriusExtTag =
  githubSnapshot.repos.find((r) => r.fullName === 'sol-znn/syrius-extension')?.latestRelease
    ?.tagName ?? null;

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
  badge: 'Community Draft · Non-Binding',
  summary:
    'Upgrades at roadmap.zenon.foo are an open community plan—nothing activates on mainnet until Pillars vote it in on-chain.',
} as const;

export const ROADMAP_READINESS_METRICS: readonly RoadmapReadinessMetric[] = [
  { label: 'Mainnet Core', value: `go-zenon ${goZenonReleaseTag}`, live: true, tone: 'znn' },
  { label: 'Spork Window', value: 'Open · Pillar Vote', live: true, tone: 'znn' },
  { label: 'Zeno L2 Devnet', value: 'Phase 1 Complete', tone: 'qsr' },
  { label: 'Queued Sporks', value: `PTLC · Gov · ${goZenonReleaseTag}`, tone: 'warning' },
] as const;

export const ROADMAP_TRACKS: readonly RoadmapTrack[] = [
  {
    number: '01',
    id: 'core-protocol',
    title: 'Core Protocol & Proof Ordering',
    subtitle: 'Keep Layer 1 lean, feeless, and verifiable',
    accent: 'znn',
    milestones: [
      {
        id: 'go-zenon-v0-0-10',
        title: `go-zenon ${goZenonReleaseTag} Hardening & Spork Window`,
        status: 'Shipped',
        summary:
          'Security hardening live on mainnet with the community spork window open; next release candidates are tested openly on GitHub.',
        links: [
          { label: 'Releases', href: 'https://github.com/zenon-network/go-zenon/releases' },
        ],
      },
      {
        id: 'stateroot-dynamic-plasma',
        title: 'Momentum v3 StateRoot & Dynamic Plasma',
        status: 'In Progress',
        summary:
          'Compact ~1–1.4 KB state proofs and adaptive Plasma scaling—implemented and awaiting spork activation.',
        links: [
          {
            label: 'Merkle Guide',
            href: 'https://github.com/TminusZ/zenon-developer-commons/blob/main/Project%20Zeno/merkle-state/MERKLE_STATE_GUIDE.md',
          },
        ],
      },
      {
        id: 'libp2p-mysticeti',
        title: 'Native libp2p & Next-Gen DAG Consensus',
        status: 'Active R&D',
        summary:
          'Browser-friendly libp2p networking plus demand-gated Mysticeti / Mahi-Mahi sub-second finality.',
        links: [
          { label: 'Developer Commons', href: 'https://github.com/TminusZ/zenon-developer-commons' },
        ],
      },
    ],
  },
  {
    number: '02',
    id: 'syrius-edge',
    title: 'Wallets & Phone Verification',
    subtitle: 'Self-custody moving toward zero-RPC-trust light clients',
    accent: 'qsr',
    milestones: [
      {
        id: 'syrius-wallets-shipped',
        title: 'Syrius Desktop & Community Browser/Web Wallets',
        status: 'Shipped',
        summary: `Official Desktop ${syriusVersionText}, community Syrius Extension${syriusExtTag ? ` (${syriusExtTag})` : ''}, and NoM Web Wallet with WalletConnect.`,
        links: [
          { label: 'Syrius', href: 'https://github.com/zenon-network/syrius/releases' },
          { label: 'Extension', href: 'https://github.com/sol-znn/syrius-extension' },
        ],
      },
      {
        id: 'syrius-redesign',
        title: 'Syrius UI Redesign & Hardware Signing',
        status: 'In Progress',
        summary:
          'Full desktop UI overhaul with streamlined Plasma/Pillar workflows and hardware signing.',
        links: [{ label: 'Preview', href: 'https://syrius.zenon.foo/' }],
      },
      {
        id: 'sentry-edge-verifiers',
        title: 'Phone & Browser Proof Verifiers (Sentry)',
        status: 'Horizon',
        summary:
          'Standalone light clients verifying ~1.4 KB state proofs locally without trusting remote RPCs.',
        links: [
          {
            label: 'Light Client Spec',
            href: 'https://github.com/TminusZ/zenon-developer-commons/blob/main/docs/notes/browser-light-client-architecture.md',
          },
        ],
      },
    ],
  },
  {
    number: '03',
    id: 'btc-zeno-l2',
    title: 'Bitcoin Interop & Zeno L2',
    subtitle: 'Feeless Bitcoin rails and off-chain smart contracts',
    accent: 'teal',
    milestones: [
      {
        id: 'btc-atomic-swaps',
        title: 'BTC ↔ ZNN Atomic Swaps (HTLC Live · PTLC Merged)',
        status: 'Shipped',
        secondaryStatus: 'Spork Pending',
        summary:
          'Ferry HTLC swaps run live today; native Taproot PTLC merged in go-zenon#138 awaiting activation.',
        links: [
          { label: 'Ferry', href: 'https://ferry.zenon.foo/' },
          { label: 'PR #138', href: 'https://github.com/zenon-network/go-zenon/pull/138' },
        ],
      },
      {
        id: 'zeno-l2-phase-1',
        title: 'Zeno L2 Phase 1 — WASM Devnet & Verified Reads',
        status: 'Devnet Live',
        summary:
          'Complete 6-repo WASM stack on local devnet with browser-verified reads (testnet-only executor).',
        links: [
          { label: 'Zeno-L2', href: 'https://github.com/Zeno-L2' },
          { label: 'Devnet', href: 'https://github.com/Zeno-L2/zeno-devnet' },
        ],
      },
      {
        id: 'zbtc-spv-zvm',
        title: 'zBTC v1 RFC (L1 SPV) & ZVM EVM Devnet',
        status: 'Active R&D',
        summary:
          'Public zBTC v1 RFC (L1 Bitcoin SPV + capped 7-of-10 HSM pilot) alongside ZVM EVM devnet.',
        links: [
          { label: 'zBTC Spec', href: 'https://btc-moonshot.github.io/spec/' },
          { label: 'ZVM Devnet', href: 'https://devnet.zenon.foo/' },
        ],
      },
      {
        id: 'zeno-phase-2-zk',
        title: 'Zeno L2 Phase 2 (Direct-to-ZK) & BTC Covenants',
        status: 'Horizon',
        summary:
          'On-chain SNARK validity proofs for Zeno mainnet (zero optimistic phase) plus BitVM & covenant R&D.',
        links: [
          {
            label: 'Phase 2 Spec',
            href: 'https://github.com/Zeno-L2/zeno-docs/blob/main/phase-2/SPEC.md',
          },
        ],
      },
    ],
  },
  {
    number: '04',
    id: 'sentinels-ecosystem',
    title: 'Sentinels, Bridges & Tooling',
    subtitle: 'Decentralized infrastructure and community primitives',
    accent: 'pink',
    milestones: [
      {
        id: 'bridge-v2-az',
        title: 'Multichain Bridge v2 & Accelerator-Z Tools',
        status: 'Shipped',
        summary:
          'Live Ethereum/BNB bridge, static community bridge UI, AZ governance dashboard, and core fuzzing.',
        links: [
          { label: 'Bridge', href: 'https://bridge.zenon.network/' },
          { label: 'AZ Dashboard', href: 'https://az.zenon.foo/' },
        ],
      },
      {
        id: 'sentinel-archival-relay',
        title: 'Incentivized Sentinel Archival & Relay',
        status: 'Active R&D',
        summary:
          'Sentinels serving verifiable fast-sync snapshots, DA capsules, and Bitcoin headers with zero custody.',
        links: [{ label: 'Sentinel PoC', href: 'https://sentinel.zenon.foo/poc/' }],
      },
      {
        id: 'pillar-foundry-nft',
        title: 'Atomic Pillar Sales, Foundry & Native NFTs',
        status: 'Active R&D',
        summary:
          'Trustless Pillar ownership swaps, GitHub-linked quorum bounties, and native NFT specifications.',
        links: [
          { label: 'Pillar', href: 'https://pillar.zenon.foo/' },
          { label: 'Foundry', href: 'https://foundry-demo.zenon.foo/' },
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
      'Keep L1 minimal—consensus orders inputs and anchors compact roots while off-chain domains compute and clients verify proofs locally.',
    sourceLabel: 'The Empty Quadrant',
    sourceHref:
      'https://github.com/TminusZ/zenon-developer-commons/blob/main/essays/THE_EMPTY_QUADRANT.md',
  },
  {
    id: 'dag-consensus',
    from: 'Narwhal / Tusk',
    to: 'Mysticeti / Mahi-Mahi',
    rationale:
      'Uncertified low-latency DAG consensus removes redundant broadcast rounds when mainnet demand warrants next-gen finality.',
    sourceLabel: 'roadmap.zenon.foo',
    sourceHref: 'https://roadmap.zenon.foo/',
  },
  {
    id: 'pow-equix',
    from: 'SHA3-256 PoW (2020 plan: RandomX)',
    to: 'Equi-X',
    rationale:
      'Replace mainnet SHA3-256 PoW (and the earlier 2020 RandomX plan) with ultra-light ~2 MB Equi-X so phones clear anti-spam hurdles effortlessly alongside Plasma.',
    sourceLabel: 'roadmap.zenon.foo',
    sourceHref: 'https://roadmap.zenon.foo/',
  },
  {
    id: 'btc-zk-rollups',
    from: 'Merge-Mining',
    to: 'Bitcoin Checkpointing & Direct-to-ZK Rollups',
    rationale:
      'OpenTimestamps-style Bitcoin checkpointing plus SNARK-verified Zeno L2 rollups with no optimistic challenge window.',
    sourceLabel: 'Zeno Phase 2 Spec',
    sourceHref: 'https://github.com/Zeno-L2/zeno-docs/blob/main/phase-2/SPEC.md',
  },
] as const;

export const ROADMAP_FOOTER_LINKS: readonly RoadmapLink[] = [
  { label: 'Full Phase 1 Plan (roadmap.zenon.foo)', href: 'https://roadmap.zenon.foo/' },
  { label: 'Roadmap Source & Citations', href: 'https://github.com/sol-znn/zenon-roadmap' },
  { label: 'Zeno L2 Specs', href: 'https://github.com/Zeno-L2/zeno-docs' },
  { label: '40+ Projects on zenon.foo', href: 'https://www.zenon.foo/projects/' },
] as const;
