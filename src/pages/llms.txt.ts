import type { APIRoute } from 'astro';
import {
  LINKS,
  PROTOCOL_CONSTANTS,
  RPC_ENDPOINTS,
  SITE,
  TOKEN_CONTRACTS,
  withBase,
} from '../data/links';
import { ECOSYSTEM_ITEMS } from '../data/ecosystem';
import { githubSnapshot } from '../data/github';

export const prerender = true;

export const GET: APIRoute = ({ site }) => {
  const origin = site ?? new URL(SITE.url);
  const abs = (path: string): string => new URL(withBase(path), origin).toString();

  const stableTag = githubSnapshot.syriusRelease.stable?.tagName ?? 'v0.2.4-alphanet';
  const prereleaseTag = githubSnapshot.syriusRelease.prerelease?.tagName ?? null;

  const wallets = ECOSYSTEM_ITEMS.filter((i) => i.category === 'Wallets');
  const explorers = ECOSYSTEM_ITEMS.filter((i) => i.category === 'Explorers');
  const protocolItems = ECOSYSTEM_ITEMS.filter((i) => i.category === 'L2 & Protocol');

  const lines: string[] = [
    `# ${SITE.name}`,
    '',
    `> Zenon (Network of Momentum / NoM) is a fair-launch, feeless Dual-Ledger Layer-1 combining asynchronous per-account Block-Lattice chains with a 10-second Pillar-produced Momentum Meta-DAG. Everyday transactions cost $0 gas via refundable fused QSR Plasma (or local SHA3-256 PoW fallback). Zenon is actively migrating toward a proof-first architecture ("Consensus orders. Executors compute. Settlement anchors.") with off-chain Zeno L2 execution and Bitcoin interoperability.`,
    '',
    '## Status & Accuracy Boundaries',
    '',
    '- **Live on Mainnet today:** Dual-Ledger NoM (`go-zenon`), feeless ZNN/QSR/ZTS transfers via reversible QSR Plasma or local PoW, Pillars/Sentinels/Delegation/Staking (`4,320 ZNN` & `5,000 QSR` daily baseline emissions), Accelerator-Z on-chain grants, Ethereum bridge (`bridge.zenon.network`), Bitcoin block `#710,968` embedded in Zenon genesis, HTLC BTC↔ZNN atomic swaps (`ferry.zenon.foo`), and Syrius Desktop (`' + stableTag + '`).',
    '- **In Progress / Devnet (NOT mainnet-active yet):** Momentum v3 `StateRoot` (~1–1.4 KB SHA3-256 SMT proofs, implemented & spork-gated), Dynamic Plasma spork, native PTLC contract (`go-zenon#138` merged, spork pending), Zeno L2 Phase 1 WASM sidechain (`github.com/Zeno-L2`, complete on local devnet with browser-verified reads, public testnet in preparation — testnet-only attested Pillar executor), and the unreleased Syrius Desktop UI redesign preview.',
    '- **RFC / Horizon Research (NOT mainnet-active yet):** `zBTC` v1 Protocol RFC (`btc-moonshot.github.io/spec/`, direct-on-L1 trimmed Bitcoin SPV `K=14` + capped `k`-of-`n` Tapscript HSM federation), Zeno L2 Phase 2 direct-to-ZK validity proofs (no optimistic fraud-proof phase), phone/edge standalone proof verifiers, and `v2` deleted-key BitVM / Bitcoin covenant vaults.',
    '',
    '## Pages',
    '',
    `- [Home](${abs('/')}): Overview, live mainnet telemetry, interactive Dual-Ledger Visualizer (Simulation Lab + Live Mainnet WSS/HTTP), and gateway into all sections.`,
    `- [Architecture](${abs('/architecture/')}): Proof-First Architecture deep dive ("Consensus orders. Executors compute. Settlement anchors."), The Empty Quadrant comparison, and live-to-proof-first migration map.`,
    `- [BTC & Zeno L2](${abs('/btc-zeno/')}): Three-tier stack (Zeno L2 & Clients, Zenon L1 NoM, Bitcoin), Zeno L2 2-phase direct-to-ZK roadmap, and honest zBTC v1 RFC / v2 R&D custody boundaries.`,
    `- [Economy & Plasma](${abs('/economy/')}): Dual-coin ZNN/QSR model, interactive logarithmic QSR→Plasma fusion calculator, active exchange venues, ERC-20 contracts, and Pillar/Sentinel/Delegate/Stake participation.`,
    `- [Syrius Wallet](${abs('/syrius/')}): Unreleased Syrius UI redesign preview, official desktop releases (${stableTag}${prereleaseTag ? `, prerelease ${prereleaseTag}` : ''}) with SHA256 checksums, and open-source community browser/web wallets.`,
    `- [Community Roadmap](${abs('/roadmap/')}): Living 4-track Phase 1 & Proof-First evolution reconciled against mainnet/devnet shipments plus 2020→2026 architectural shifts.`,
    `- [Build & GitHub Pulse](${abs('/build/')}): Copyable public mainnet RPC/WSS endpoints, 5-language L1 SDK quickstarts (Dart, TypeScript, Go, Rust, C#), Zeno L2 Rust WASM contract workflow, Accelerator-Z grants, and live GitHub activity across ${githubSnapshot.summary.activeReposCount} tracked repositories.`,
    `- [Ecosystem Directory](${abs('/ecosystem/')}): Filterable, link-checked catalog of ${ECOSYSTEM_ITEMS.length} active wallets, explorers, bridges, atomic swaps, L2/BTC R&D projects, and community hubs.`,
    '',
    '## Protocol Constants & Public Mainnet RPC',
    '',
    `- Primary WebSocket RPC: \`${RPC_ENDPOINTS.primaryWss}\` (backup: \`${RPC_ENDPOINTS.wss[1].url}\`)`,
    `- Primary HTTPS RPC: \`${RPC_ENDPOINTS.primaryHttp}\` (backups: \`${RPC_ENDPOINTS.http[1].url}\`, \`${RPC_ENDPOINTS.http[2].url}\`)`,
    `- Momentum cadence: ~${PROTOCOL_CONSTANTS.momentumCadenceSeconds}s | Base tx cost: ${PROTOCOL_CONSTANTS.baseTxPlasma.toLocaleString('en-US')} Plasma (${PROTOCOL_CONSTANTS.minFuseQsr} QSR fused = 1 tx/momentum window; 1 QSR = ${PROTOCOL_CONSTANTS.plasmaPerQsr.toLocaleString('en-US')} Plasma; cap ${PROTOCOL_CONSTANTS.maxFuseQsr.toLocaleString('en-US')} QSR; refundable after ${PROTOCOL_CONSTANTS.fuseLockHours}h)`,
    `- Daily baseline emissions: ${PROTOCOL_CONSTANTS.dailyEmissionZnn.toLocaleString('en-US')} ZNN & ${PROTOCOL_CONSTANTS.dailyEmissionQsr.toLocaleString('en-US')} QSR (settled at 12:00 UTC)`,
    `- Pillar collateral: ${PROTOCOL_CONSTANTS.pillarCollateralZnn.toLocaleString('en-US')} ZNN + dynamic QSR spawn cost | Sentinel collateral: ${PROTOCOL_CONSTANTS.sentinelCollateralZnn.toLocaleString('en-US')} ZNN + ${PROTOCOL_CONSTANTS.sentinelCollateralQsr.toLocaleString('en-US')} QSR`,
    `- Ethereum ERC-20 wZNN: \`${TOKEN_CONTRACTS.wznn.address}\` | wQSR: \`${TOKEN_CONTRACTS.wqsr.address}\``,
    `- Canonical Embedded Contracts: Pillar \`${PROTOCOL_CONSTANTS.embeddedContracts.pillar}\`, Stake \`${PROTOCOL_CONSTANTS.embeddedContracts.stake}\`, Plasma \`${PROTOCOL_CONSTANTS.embeddedContracts.plasma}\`, Sentinel \`${PROTOCOL_CONSTANTS.embeddedContracts.sentinel}\`, Token \`${PROTOCOL_CONSTANTS.embeddedContracts.token}\`, Accelerator-Z \`${PROTOCOL_CONSTANTS.embeddedContracts.accelerator}\`, Spork \`${PROTOCOL_CONSTANTS.embeddedContracts.spork}\`, HTLC \`${PROTOCOL_CONSTANTS.embeddedContracts.htlc}\`, Bridge \`${PROTOCOL_CONSTANTS.embeddedContracts.bridge}\``,
    '',
    '## Primary Specifications & Papers',
    '',
    `- [Zenon Whitepaper (PDF)](${abs('/download/whitepaper.pdf')}): Original Network of Momentum whitepaper.`,
    `- [Zenon Developer Commons](${LINKS.developerCommons}): Open research & protocol-theory repository (The Empty Quadrant, Momentum v3 StateRoot, SMT proof format, GALV draft, Browser Light Client, libp2p specs).`,
    `- [Zeno L2 Organization & Specs](${LINKS.zenoL2Org}): 6-repo proof-first WASM off-chain execution stack (\`zeno-executor\`, \`zeno-devnet\`, \`zeno-client-ts\`, \`zeno-console\`, \`zeno-contract-sdk-rs\`, \`zeno-docs\`).`,
    `- [A Feeless Settlement Lattice for Bitcoin (bigidea)](${LINKS.btcBigIdea}): Vision essay for Bitcoin payment interoperability on Zenon.`,
    `- [zBTC v1 Protocol Specification (RFC)](${LINKS.btcSpec}): Normative RFC for direct-on-L1 trimmed Bitcoin SPV and honest capped Tier F Tapscript HSM vaults.`,
    `- [Phase 1 Community Roadmap Portal](${LINKS.roadmapSite}): Detailed living community roadmap draft with primary-source citations.`,
    `- [Zenon Design System (MIT)](${LINKS.designSystemRepo}): Open-source brand tokens, typography, and official SVGs/glyphs.`,
    '',
    '## Core Software & Active SDKs',
    '',
    `- [go-zenon](${LINKS.goZenon}): Reference Go full-node implementation (active development on \`dev\` branch).`,
    `- [Syrius Desktop Wallet](${LINKS.syriusRepo}): Official self-custodial desktop wallet (active development on \`develop\` branch; [Releases](${LINKS.syriusReleases})).`,
    `- [Dart SDK (Official)](${LINKS.sdks.dart}): Official Dart/Flutter SDK for NoM RPC & transactions.`,
    `- [TypeScript SDK](${LINKS.sdks.typescript}): Browser & Node TypeScript SDK with PoW worker support.`,
    `- [Go SDK](${LINKS.sdks.go}): Go client SDK for Network of Momentum.`,
    `- [Rust SDK](${LINKS.sdks.rust}): Rust SDK for Zenon RPC & signing.`,
    `- [C# / .NET SDK](${LINKS.sdks.csharp}): .NET SDK maintained by HyperCore One.`,
    `- [nomctl CLI](${LINKS.nomctlRepo}): Go command-line toolkit for nodes and wallets.`,
    '',
    '## Wallets, Explorers & Key Ecosystem Links',
    '',
    ...wallets.map((w) => `- [${w.name}](${w.url}): ${w.tagline} (${w.status}).`),
    ...explorers.map((e) => `- [${e.name}](${e.url}): ${e.tagline} (${e.status}).`),
    `- [Zenon Multichain Bridge](${LINKS.bridge}): Official cross-chain bridge between NoM and Ethereum.`,
    `- [Zenon.foo 40+ Builder Projects Index](${LINKS.zenonFooProjects}): Community index of active protocol, swap, devnet, and tooling projects.`,
    '',
    '## Optional',
    '',
    ...protocolItems
      .slice(0, 8)
      .map((p) => `- [${p.name}](${p.url}): ${p.tagline} (${p.status}).`),
    `- [Community Forum](${LINKS.forumCommunity}): Governance, ecosystem, and general Zenon discussions.`,
    `- [Developer Forum](${LINKS.forumDev}): Protocol engineering and technical discussions.`,
    `- [Zenon GitHub Organization](${LINKS.githubOrg}): Official open-source repositories.`,
    `- [Onboarding & Roles Guide](${LINKS.rolesGuide}): Documentation on Pillars, Sentinels, Delegation, and Staking.`,
    `- [Accelerator-Z Funding Process](${LINKS.fundingProcess}): Guide to on-chain protocol grant proposals.`,
    `- [Security Policy](${LINKS.securityPolicy}): Responsible vulnerability disclosure and bug reporting.`,
    `- [Contact](${SITE.contactMailto}): ${SITE.contactEmail}`,
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
