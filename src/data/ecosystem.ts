import { LINKS, withBase } from './links';

export type EcosystemCategory =
  | 'Wallets'
  | 'Explorers'
  | 'Exchanges & Bridges'
  | 'L2 & Protocol'
  | 'Tools & Community';

export const ECOSYSTEM_CATEGORIES: readonly EcosystemCategory[] = [
  'Wallets',
  'Explorers',
  'Exchanges & Bridges',
  'L2 & Protocol',
  'Tools & Community',
] as const;

export type EcosystemBadgeTone = 'znn' | 'qsr' | 'pink' | 'neutral';

export type EcosystemStatus = 'Live' | 'Devnet' | 'Active' | 'R&D';

export type EcosystemIconKey =
  | 'wallet'
  | 'globe'
  | 'puzzle'
  | 'terminal'
  | 'compass'
  | 'activity'
  | 'arrow-left-right'
  | 'coins'
  | 'calculator'
  | 'server'
  | 'layers'
  | 'cpu'
  | 'book-open'
  | 'message-square'
  | 'users'
  | 'shield'
  | 'blocks'
  | 'palette'
  | 'vote'
  | 'key-round'
  | 'wrench'
  | 'sparkles';

export interface EcosystemQuickLink {
  label: string;
  href: string;
}

export interface EcosystemItem {
  id: string;
  name: string;
  category: EcosystemCategory;
  status: EcosystemStatus;
  tagline: string;
  description: string;
  url: string;
  repoUrl?: string;
  badge: string;
  badgeTone: EcosystemBadgeTone;
  tags: readonly string[];
  quickLinks?: readonly EcosystemQuickLink[];
  logoSrc?: string;
  iconKey: EcosystemIconKey;
  featured?: boolean;
  communityUnaudited?: boolean;
}

export const ECOSYSTEM_ITEMS: readonly EcosystemItem[] = [
  // =========================================================================
  // Wallets (5)
  // =========================================================================
  {
    id: 'syrius-desktop',
    name: 'Syrius Desktop',
    category: 'Wallets',
    status: 'Live',
    tagline: 'Official cross-platform desktop wallet',
    description:
      'Reference non-custodial desktop wallet for macOS, Windows, and Linux with embedded node mode, Plasma fusion, Pillar delegation, ZTS tokens, and Accelerator-Z governance.',
    url: LINKS.syriusReleases,
    repoUrl: LINKS.syriusRepo,
    badge: 'Live',
    badgeTone: 'znn',
    tags: ['wallet', 'desktop', 'official', 'plasma', 'pillars', 'staking'],
    iconKey: 'wallet',
    featured: true,
  },
  {
    id: 'syrius-redesign-preview',
    name: 'Syrius Redesign Preview',
    category: 'Wallets',
    status: 'Active',
    tagline: 'Next-gen architectural Syrius UI prototype',
    description:
      'Interactive showcase of the modernized Syrius desktop design direction featuring dark/light parity, streamlined Plasma controls, and Pillar/AZ workflows.',
    url: 'https://syrius.zenon.foo/',
    repoUrl: 'https://github.com/sol-znn/syrius',
    badge: 'Active',
    badgeTone: 'qsr',
    tags: ['wallet', 'syrius', 'redesign', 'ui', 'preview'],
    iconKey: 'sparkles',
  },
  {
    id: 'syrius-extension',
    name: 'Syrius Browser Extension',
    category: 'Wallets',
    status: 'Live',
    tagline: 'Community Manifest V3 browser & mobile wallet',
    description:
      'Community-built non-custodial Chrome, Firefox, Android, and iOS wallet injecting the window.zenon dApp provider with Plasma fusion, staking, ZTS management, and operator modes.',
    url: 'https://github.com/sol-znn/syrius-extension',
    repoUrl: 'https://github.com/sol-znn/syrius-extension',
    badge: 'Live',
    badgeTone: 'znn',
    tags: ['wallet', 'extension', 'mv3', 'browser', 'mobile', 'dapp'],
    iconKey: 'puzzle',
    communityUnaudited: true,
  },
  {
    id: 'nom-webwallet',
    name: 'NoM Web Wallet',
    category: 'Wallets',
    status: 'Live',
    tagline: 'Community browser wallet & WalletConnect signer',
    description:
      'Community-built open-source browser wallet supporting WalletConnect sessions, in-browser PoW generation, and direct signing with web zApps and Zeno Console.',
    url: LINKS.webWalletRepo,
    repoUrl: LINKS.webWalletRepo,
    badge: 'Live',
    badgeTone: 'znn',
    tags: ['wallet', 'web', 'walletconnect', 'browser', 'pow'],
    iconKey: 'globe',
    communityUnaudited: true,
  },
  {
    id: 'go-syrius',
    name: 'Go Syrius',
    category: 'Wallets',
    status: 'Active',
    tagline: 'Community Go wallet & lightweight client',
    description:
      'Community-built Go implementation of a Syrius-compatible wallet and lightweight client toolkit for headless operations and power-user automation.',
    url: LINKS.goSyriusRepo,
    repoUrl: LINKS.goSyriusRepo,
    badge: 'Active',
    badgeTone: 'qsr',
    tags: ['wallet', 'go', 'cli', 'headless', 'client'],
    iconKey: 'terminal',
    communityUnaudited: true,
  },

  // =========================================================================
  // Explorers (6)
  // =========================================================================
  {
    id: 'zenonhub',
    name: 'Zenon Hub',
    category: 'Explorers',
    status: 'Live',
    tagline: 'Mainnet explorer, Pillars & AZ tracker',
    description:
      'Full-featured Network of Momentum explorer tracking live Momentums, Account Blocks, Pillar rankings, ZTS assets, and Accelerator-Z proposals.',
    url: LINKS.zenonHub,
    repoUrl: 'https://github.com/zenonhub-io/zenonhub',
    badge: 'Live',
    badgeTone: 'znn',
    tags: ['explorer', 'pillars', 'accelerator-z', 'zts', 'mainnet'],
    iconKey: 'compass',
    featured: true,
  },
  {
    id: 'explorer-official',
    name: 'Zenon Explorer',
    category: 'Explorers',
    status: 'Live',
    tagline: 'Official zenon.network explorer',
    description:
      'Inspect live Momentums, parallel account-chain blocks, embedded contract calls, and token balances directly on explorer.zenon.network.',
    url: LINKS.explorerOfficial,
    badge: 'Live',
    badgeTone: 'znn',
    tags: ['explorer', 'official', 'momentums', 'mainnet'],
    iconKey: 'activity',
  },
  {
    id: 'explorer-info',
    name: 'Zenon.info Explorer',
    category: 'Explorers',
    status: 'Live',
    tagline: 'Independent explorer & technical blog',
    description:
      'Community-operated mainnet explorer and ecosystem research blog covering network telemetry, protocol upgrades, and validator health.',
    url: LINKS.explorerInfo,
    badge: 'Live',
    badgeTone: 'znn',
    tags: ['explorer', 'community', 'telemetry', 'blog'],
    iconKey: 'compass',
  },
  {
    id: 'loupe',
    name: 'Loupe Dual-Ledger Pitch',
    category: 'Explorers',
    status: 'Live',
    tagline: 'Dual-ledger & SPV verification explainer',
    description:
      'Interactive architecture showcase demonstrating how Zenon separates asynchronous account chains from Momentum ordering for lightweight verification.',
    url: LINKS.loupe,
    repoUrl: LINKS.loupeRepo,
    badge: 'Live',
    badgeTone: 'znn',
    tags: ['visualizer', 'dual-ledger', 'spv', 'architecture'],
    iconKey: 'layers',
  },
  {
    id: 'metronom',
    name: 'MetroNoM Live Visualizer',
    category: 'Explorers',
    status: 'Live',
    tagline: 'Real-time Momentum & block-lattice visualizer',
    description:
      'Open-source live network visualizer rendering Zenon Momentums and account-chain traffic in real time for operators and researchers.',
    url: LINKS.metroNomRepo,
    repoUrl: LINKS.metroNomRepo,
    badge: 'Live',
    badgeTone: 'znn',
    tags: ['visualizer', 'live', 'momentums', 'telemetry', 'analytics'],
    iconKey: 'activity',
  },
  {
    id: 'zenon-tools',
    name: 'Zenon Tools Calculator',
    category: 'Explorers',
    status: 'Live',
    tagline: 'Live Pillar, Sentinel & staking yield calculator',
    description:
      'Dynamic analytics calculator estimating live Pillar, Sentinel, delegation, and QSR staking yields directly from mainnet emission parameters.',
    url: LINKS.zenonToolsCalculator,
    badge: 'Live',
    badgeTone: 'znn',
    tags: ['calculator', 'analytics', 'yield', 'pillars', 'sentinel', 'staking'],
    iconKey: 'calculator',
  },

  // =========================================================================
  // Exchanges & Bridges (6)
  // =========================================================================
  {
    id: 'ferry',
    name: 'Ferry Atomic Swaps',
    category: 'Exchanges & Bridges',
    status: 'Live',
    tagline: 'Trustless BTC ↔ ZNN & SOL WASM atomic swaps',
    description:
      'Community-built zero-backend browser-WASM client executing mainnet HTLC atomic swaps between Bitcoin, Zenon, and Solana without running a full node.',
    url: 'https://ferry.zenon.foo/',
    repoUrl: 'https://github.com/sol-znn/ferry-web',
    badge: 'Live',
    badgeTone: 'znn',
    tags: ['bitcoin', 'btc', 'atomic-swap', 'htlc', 'wasm', 'solana'],
    iconKey: 'arrow-left-right',
    featured: true,
    communityUnaudited: true,
  },
  {
    id: 'zenon-bridge',
    name: 'Zenon Multichain Bridge',
    category: 'Exchanges & Bridges',
    status: 'Live',
    tagline: 'Official NoM ↔ Ethereum threshold bridge',
    description:
      'Wrap and unwrap native ZNN and QSR to ERC-20 wZNN and wQSR via Pillar-orchestrated cross-chain threshold signing on bridge.zenon.network.',
    url: LINKS.bridge,
    repoUrl: LINKS.bridgeHealthRepo,
    badge: 'Live',
    badgeTone: 'znn',
    tags: ['bridge', 'ethereum', 'wznn', 'wqsr', 'multichain'],
    iconKey: 'arrow-left-right',
    featured: true,
  },
  {
    id: 'bridge-v2-static',
    name: 'Bridge v2 Static Frontend',
    category: 'Exchanges & Bridges',
    status: 'Live',
    tagline: 'Rebuilt static bridge UI (ETH & BNB Chain)',
    description:
      'Community-maintained static frontend for the Zenon Multichain Bridge supporting ZNN, QSR, and LP transfers across Ethereum and BNB Chain with orchestrator status.',
    url: 'https://bridge.zenon.foo/',
    repoUrl: 'https://github.com/sol-znn/bridge.mainnet.zenon.community',
    badge: 'Live',
    badgeTone: 'znn',
    tags: ['bridge', 'ethereum', 'bnb', 'static', 'orchestrator'],
    iconKey: 'shield',
    communityUnaudited: true,
  },
  {
    id: 'uniswap',
    name: 'Uniswap (wZNN / wQSR)',
    category: 'Exchanges & Bridges',
    status: 'Live',
    tagline: 'Ethereum mainnet DEX liquidity',
    description:
      'Swap ETH, wZNN, and wQSR directly on Ethereum mainnet via non-custodial automated market making pools.',
    url: LINKS.uniswapWznn,
    badge: 'Live',
    badgeTone: 'znn',
    tags: ['dex', 'uniswap', 'ethereum', 'wznn', 'wqsr', 'liquidity'],
    quickLinks: [
      { label: 'wZNN', href: LINKS.uniswapWznn },
      { label: 'wQSR', href: LINKS.uniswapWqsr },
    ],
    logoSrc: withBase('/img/uniswap-card.svg'),
    iconKey: 'coins',
  },
  {
    id: 'oneinch',
    name: '1inch Aggregator',
    category: 'Exchanges & Bridges',
    status: 'Live',
    tagline: 'Multi-venue Ethereum DEX routing',
    description:
      'Aggregate wZNN and wQSR swap routes across Ethereum liquidity pools for optimized execution and reduced slippage.',
    url: LINKS.oneInchWznn,
    badge: 'Live',
    badgeTone: 'znn',
    tags: ['dex', 'aggregator', 'ethereum', 'wznn', 'wqsr', 'swap'],
    quickLinks: [
      { label: 'wZNN', href: LINKS.oneInchWznn },
      { label: 'wQSR', href: LINKS.oneInchWqsr },
    ],
    logoSrc: withBase('/img/1inch-card.svg'),
    iconKey: 'coins',
  },
  {
    id: 'thorswap',
    name: 'THORSwap',
    category: 'Exchanges & Bridges',
    status: 'Live',
    tagline: 'Cross-chain native BTC & ETH routing',
    description:
      'Cross-chain decentralized exchange routing native Bitcoin and Ethereum assets directly into Ethereum wZNN liquidity.',
    url: LINKS.thorSwapWznn,
    badge: 'Live',
    badgeTone: 'znn',
    tags: ['cross-chain', 'dex', 'btc', 'eth', 'wznn', 'swap'],
    quickLinks: [{ label: 'wZNN', href: LINKS.thorSwapWznn }],
    logoSrc: withBase('/img/thorswap.svg'),
    iconKey: 'arrow-left-right',
  },

  // =========================================================================
  // L2 & Protocol (9)
  // =========================================================================
  {
    id: 'zeno-l2',
    name: 'Zeno L2 Sidechain',
    category: 'L2 & Protocol',
    status: 'Devnet',
    tagline: 'Proof-first WASM execution layer anchored on NoM',
    description:
      '6-repo off-chain execution stack (zeno-executor, zeno-devnet, zeno-console, Rust #[contract] SDK) with 10 passing E2E devnet flows, browser-verified SMT reads, and direct-to-ZK Phase 2 spec.',
    url: LINKS.zenoL2Org,
    repoUrl: 'https://github.com/Zeno-L2/zeno-docs',
    badge: 'Devnet',
    badgeTone: 'qsr',
    tags: ['l2', 'wasm', 'zk', 'rollup', 'sidechain', 'rust', 'smt'],
    quickLinks: [
      { label: 'Devnet', href: 'https://github.com/Zeno-L2/zeno-devnet' },
      { label: 'Specs', href: 'https://github.com/Zeno-L2/zeno-docs' },
      { label: 'Rust SDK', href: 'https://github.com/Zeno-L2/zeno-contract-sdk-rs' },
    ],
    iconKey: 'cpu',
    featured: true,
  },
  {
    id: 'developer-commons',
    name: 'Zenon Developer Commons',
    category: 'L2 & Protocol',
    status: 'Active',
    tagline: 'Proof-First architecture specs & protocol research',
    description:
      'Open technical commons covering The Empty Quadrant, Momentum v3 StateRoot (~1.4 KB SMT proofs), GALV Bitcoin-anchored lineage, Dynamic Plasma, and additive libp2p specs.',
    url: LINKS.developerCommons,
    repoUrl: LINKS.developerCommons,
    badge: 'Active',
    badgeTone: 'qsr',
    tags: ['research', 'specs', 'proof-first', 'stateroot', 'galv', 'libp2p'],
    iconKey: 'book-open',
    featured: true,
  },
  {
    id: 'bigidea-zbtc-spec',
    name: 'bigidea & zBTC Spec',
    category: 'L2 & Protocol',
    status: 'R&D',
    tagline: 'Feeless Bitcoin payments vision & zBTC v1 RFC',
    description:
      'Open Bitcoin interoperability RFC specifying direct-on-L1 Bitcoin SPV verification (K=14), capped Tier F Tapscript HSM vault pilot, and trust-minimized v2 covenant research.',
    url: 'https://btc-moonshot.github.io/bigidea/',
    repoUrl: 'https://github.com/btc-moonshot/spec',
    badge: 'R&D',
    badgeTone: 'neutral',
    tags: ['bitcoin', 'zbtc', 'spv', 'taproot', 'rfc', 'payments'],
    quickLinks: [
      { label: 'v1 RFC Spec', href: 'https://btc-moonshot.github.io/spec/' },
    ],
    iconKey: 'blocks',
  },
  {
    id: 'ptlc-console',
    name: 'PTLC Test Console',
    category: 'L2 & Protocol',
    status: 'Active',
    tagline: 'Interactive console for merged PTLC contracts',
    description:
      'Community-built console to test and inspect Point Time Locked Contracts (ED25519/BIP340/secp256k1) merged in go-zenon#138 for private, adaptor-signature BTC ↔ ZNN swaps.',
    url: 'https://ptlc.zenon.foo/',
    repoUrl: 'https://github.com/sol-znn/ptlc-console',
    badge: 'Active',
    badgeTone: 'qsr',
    tags: ['ptlc', 'bitcoin', 'atomic-swap', 'go-zenon', 'spork'],
    iconKey: 'key-round',
    communityUnaudited: true,
  },
  {
    id: 'zvm-devnet',
    name: 'ZVM EVM Devnet',
    category: 'L2 & Protocol',
    status: 'Devnet',
    tagline: 'Sovereign EVM rollup reading batches from NoM',
    description:
      'Live EVM rollup devnet anchored to Zenon featuring ZVM Explorer, Glyphswap AMM, Karum NFTs, Spark launchpad, and .znn ZNS naming.',
    url: 'https://devnet.zenon.foo/',
    repoUrl: 'https://github.com/Zenoglyphs-VM',
    badge: 'Devnet',
    badgeTone: 'qsr',
    tags: ['evm', 'rollup', 'devnet', 'zvm', 'glyphswap', 'zns'],
    quickLinks: [
      { label: 'Explorer', href: 'https://devnet.zenon.foo/explorer/' },
      { label: 'Glyphswap', href: 'https://devnet.zenon.foo/glyphswap/' },
      { label: 'Status', href: 'https://devnet.zenon.foo/status/' },
    ],
    iconKey: 'layers',
  },
  {
    id: 'sentinel-poc',
    name: 'Sentinel Archival PoC',
    category: 'L2 & Protocol',
    status: 'R&D',
    tagline: 'Incentivized archival snapshots & BTC PoW relay',
    description:
      'Live proof-of-concept for Sentinels publishing cryptographic service identities to serve verified snapshots, archive data, and Bitcoin PoW headers with zero custody keys.',
    url: 'https://sentinel.zenon.foo/poc/',
    badge: 'R&D',
    badgeTone: 'neutral',
    tags: ['sentinel', 'archival', 'snapshots', 'relay', 'bitcoin'],
    iconKey: 'server',
  },
  {
    id: 'pillar-transfer',
    name: 'Pillar Atomic Transfer',
    category: 'L2 & Protocol',
    status: 'R&D',
    tagline: 'Secret-swapped atomic Pillar ownership console',
    description:
      'Protocol prototype and live console demonstrating non-custodial atomic Pillar ownership transfer to a named buyer against a cryptographic secret.',
    url: 'https://pillar.zenon.foo/',
    repoUrl: 'https://github.com/sol-znn/pillar-transfer-console',
    badge: 'R&D',
    badgeTone: 'neutral',
    tags: ['pillar', 'atomic', 'transfer', 'governance', 'prototype'],
    iconKey: 'shield',
  },
  {
    id: 'foundry-bounties',
    name: 'Foundry Bounties',
    category: 'L2 & Protocol',
    status: 'R&D',
    tagline: 'GitHub-linked quorum treasury bounty board',
    description:
      'Prototype contributor bounty board linking open-source GitHub deliverables directly to on-chain quorum treasury payouts.',
    url: 'https://foundry-demo.zenon.foo/',
    repoUrl: 'https://github.com/sol-znn/zenon-foundry-demo',
    badge: 'R&D',
    badgeTone: 'neutral',
    tags: ['bounties', 'github', 'quorum', 'treasury', 'grants'],
    iconKey: 'wrench',
  },
  {
    id: 'nft-standard',
    name: 'Native NFT Standard Spec',
    category: 'L2 & Protocol',
    status: 'R&D',
    tagline: 'Spec & WASM threshold-release browser demo',
    description:
      'Specification and interactive WebAssembly browser demo exploring threshold-release mechanics for Zenon’s native NFT standard.',
    url: 'https://nft.zenon.foo/',
    repoUrl: 'https://github.com/sol-znn/zenon-nft',
    badge: 'R&D',
    badgeTone: 'neutral',
    tags: ['nft', 'spec', 'wasm', 'zts', 'standard'],
    iconKey: 'blocks',
  },

  // =========================================================================
  // Tools & Community (9)
  // =========================================================================
  {
    id: 'roadmap-zenon-foo',
    name: 'Phase 1 Community Roadmap',
    category: 'Tools & Community',
    status: 'Live',
    tagline: 'Living Phase 1 engineering plan & decision gates',
    description:
      'Thoroughly cited community roadmap (23 primary sources) with live mainnet momentum telemetry, 4 ordered stages, and explicit go/no-go decision gates.',
    url: 'https://roadmap.zenon.foo/',
    repoUrl: 'https://github.com/sol-znn/zenon-roadmap',
    badge: 'Live',
    badgeTone: 'znn',
    tags: ['roadmap', 'phase-1', 'planning', 'governance', 'community'],
    iconKey: 'compass',
  },
  {
    id: 'zenon-foo-projects',
    name: 'Zenon.foo 40-Project Index',
    category: 'Tools & Community',
    status: 'Live',
    tagline: 'Community builder catalog & status tracker',
    description:
      'Open community index showcasing 40+ active Zenon builder projects across protocol prototypes, atomic swaps, ZVM devnet dApps, and CLI utilities.',
    url: 'https://www.zenon.foo/projects/',
    repoUrl: 'https://github.com/sol-znn/landing_page',
    badge: 'Live',
    badgeTone: 'znn',
    tags: ['directory', 'projects', 'builders', 'zenon.foo', 'index'],
    iconKey: 'layers',
  },
  {
    id: 'az-dashboard',
    name: 'Accelerator-Z Dashboard',
    category: 'Tools & Community',
    status: 'Live',
    tagline: 'Mainnet AZ grant tracker & Pillar voting',
    description:
      'Live mainnet dashboard tracking Accelerator-Z proposals by phase completion, treasury disbursements, and direct Syrius Pillar voting.',
    url: 'https://az.zenon.foo/',
    repoUrl: 'https://github.com/sol-znn/az-dashboard',
    badge: 'Live',
    badgeTone: 'znn',
    tags: ['accelerator-z', 'grants', 'governance', 'voting', 'pillars'],
    iconKey: 'vote',
  },
  {
    id: 'nomctl',
    name: 'nomctl CLI',
    category: 'Tools & Community',
    status: 'Active',
    tagline: 'Go developer CLI & node automation toolkit',
    description:
      'Actively maintained Go command-line toolkit for querying NoM full nodes, constructing transactions, and automating validator workflows.',
    url: LINKS.nomctlRepo,
    repoUrl: LINKS.nomctlRepo,
    badge: 'Active',
    badgeTone: 'qsr',
    tags: ['cli', 'go', 'developer', 'node', 'tooling'],
    iconKey: 'terminal',
  },
  {
    id: 'hypercore-deployment',
    name: 'HyperCore Node Deployer',
    category: 'Tools & Community',
    status: 'Active',
    tagline: 'Interactive TUI installer for znnd nodes',
    description:
      'Streamlined terminal installer for deploying, hardening, and managing production go-zenon full nodes, Pillars, and Sentinels.',
    url: LINKS.nodeDeployerRepo,
    repoUrl: LINKS.nodeDeployerRepo,
    badge: 'Active',
    badgeTone: 'qsr',
    tags: ['devops', 'znnd', 'node', 'pillar', 'sentinel', 'tui'],
    iconKey: 'server',
  },
  {
    id: 'zenon-design-system',
    name: 'Zenon Design System',
    category: 'Tools & Community',
    status: 'Active',
    tagline: 'MIT design tokens, typography & brand SVGs',
    description:
      'Open-source MIT design system establishing semantic CSS tokens, Space Grotesk + JetBrains Mono hierarchy, and canonical ZNN/QSR/network glyphs.',
    url: LINKS.designSystemRepo,
    repoUrl: LINKS.designSystemRepo,
    badge: 'Active',
    badgeTone: 'qsr',
    tags: ['design', 'tokens', 'ui', 'svg', 'mit', 'brand'],
    iconKey: 'palette',
  },
  {
    id: 'zenon-org-docs',
    name: 'Zenon.org Docs',
    category: 'Tools & Community',
    status: 'Live',
    tagline: 'Onboarding guides, roles & AZ handbooks',
    description:
      'Community-curated onboarding portal documenting Pillar operations, Sentinel setup, QSR staking, and Accelerator-Z grant submissions.',
    url: LINKS.rolesGuide,
    badge: 'Live',
    badgeTone: 'znn',
    tags: ['docs', 'guides', 'onboarding', 'roles', 'staking'],
    iconKey: 'book-open',
  },
  {
    id: 'forum-zenon',
    name: 'Community Forum',
    category: 'Tools & Community',
    status: 'Live',
    tagline: 'Governance & Accelerator-Z discussions',
    description:
      'Primary long-form community forum for Accelerator-Z grant reviews, Pillar governance debates, and ecosystem coordination.',
    url: LINKS.forumCommunity,
    badge: 'Live',
    badgeTone: 'znn',
    tags: ['forum', 'community', 'governance', 'accelerator-z'],
    iconKey: 'message-square',
  },
  {
    id: 'forum-hypercore',
    name: 'Dev Forum',
    category: 'Tools & Community',
    status: 'Live',
    tagline: 'Core engineering & ZIP discussions',
    description:
      'Technical engineering forum focused on go-zenon upgrades, Zenon Improvement Proposals (ZIPs), bridge security, and SDK design.',
    url: LINKS.forumDev,
    badge: 'Live',
    badgeTone: 'znn',
    tags: ['forum', 'developers', 'zip', 'protocol', 'engineering'],
    iconKey: 'users',
  },
] as const;
