import { LINKS } from './links';

export type EcosystemCategory =
  | 'Wallets'
  | 'Explorers'
  | 'Exchanges & Bridges'
  | 'Tools & Infrastructure'
  | 'Community & Governance';

export const ECOSYSTEM_CATEGORIES: readonly EcosystemCategory[] = [
  'Wallets',
  'Explorers',
  'Exchanges & Bridges',
  'Tools & Infrastructure',
  'Community & Governance',
] as const;

export type EcosystemBadgeTone = 'znn' | 'qsr' | 'pink' | 'neutral';

export interface EcosystemItem {
  id: string;
  name: string;
  category: EcosystemCategory;
  tagline: string;
  description: string;
  url: string;
  repoUrl?: string;
  badge: string;
  badgeTone: EcosystemBadgeTone;
  logoSrc?: string;
  iconKey:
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
    | 'blocks';
  featured?: boolean;
}

export const ECOSYSTEM_ITEMS: readonly EcosystemItem[] = [
  // Wallets
  {
    id: 'syrius-desktop',
    name: 'Syrius Desktop',
    category: 'Wallets',
    tagline: 'Official cross-platform wallet',
    description:
      'Reference desktop wallet for macOS, Windows, and Linux with embedded node mode, Plasma fusion, Pillar delegation, ZTS tokens, and Accelerator-Z governance.',
    url: LINKS.syriusReleases,
    repoUrl: LINKS.syriusRepo,
    badge: 'Official',
    badgeTone: 'znn',
    iconKey: 'wallet',
    featured: true,
  },
  {
    id: 'nom-webwallet',
    name: 'NoM Web Wallet',
    category: 'Wallets',
    tagline: 'Browser wallet & dApp provider',
    description:
      'Open-source web wallet featuring WalletConnect support, in-browser PoW generation, and dApp provider integration.',
    url: LINKS.webWalletRepo,
    repoUrl: LINKS.webWalletRepo,
    badge: 'Community',
    badgeTone: 'qsr',
    iconKey: 'globe',
  },
  {
    id: 'syrius-extension',
    name: 'Syrius Extension (MV3)',
    category: 'Wallets',
    tagline: 'Browser extension wallet',
    description:
      'Manifest V3 browser extension enabling direct signing and ZTS interactions with web zApps.',
    url: LINKS.syriusExtensionRepo,
    repoUrl: LINKS.syriusExtensionRepo,
    badge: 'Community',
    badgeTone: 'qsr',
    iconKey: 'puzzle',
  },
  {
    id: 'go-syrius',
    name: 'go-syrius',
    category: 'Wallets',
    tagline: 'Go wallet & lightweight client',
    description:
      'Native Go implementation of a Syrius-compatible client and wallet toolkit for headless and power-user workflows.',
    url: LINKS.goSyriusRepo,
    repoUrl: LINKS.goSyriusRepo,
    badge: 'Open Source',
    badgeTone: 'neutral',
    iconKey: 'terminal',
  },

  // Explorers
  {
    id: 'zenonhub',
    name: 'Zenon Hub',
    category: 'Explorers',
    tagline: 'Block explorer, Pillars & AZ tracker',
    description:
      'Full-featured NoM explorer tracking live Momentums, Account Blocks, Pillar rankings, ZTS assets, and Accelerator-Z proposals.',
    url: LINKS.zenonHub,
    repoUrl: 'https://github.com/zenonhub-io/zenonhub',
    badge: 'Live Mainnet',
    badgeTone: 'znn',
    iconKey: 'compass',
    featured: true,
  },
  {
    id: 'explorer-official',
    name: 'Zenon Explorer',
    category: 'Explorers',
    tagline: 'Official network explorer',
    description:
      'Inspect real-time Momentums, account chains, embedded contract transactions, and token balances directly on zenon.network.',
    url: LINKS.explorerOfficial,
    badge: 'Official',
    badgeTone: 'znn',
    iconKey: 'activity',
  },
  {
    id: 'explorer-info',
    name: 'Zenon.info Explorer',
    category: 'Explorers',
    tagline: 'Independent explorer & ecosystem blog',
    description:
      'Community-operated explorer and technical blog covering network telemetry, protocol upgrades, and ecosystem deep dives.',
    url: LINKS.explorerInfo,
    badge: 'Community',
    badgeTone: 'neutral',
    iconKey: 'compass',
  },
  {
    id: 'loupe',
    name: 'Loupe Dual-Ledger',
    category: 'Explorers',
    tagline: 'SPV verification & architecture demo',
    description:
      'Interactive explainer showcasing Zenon dual-ledger mechanics and lightweight client SPV header verification.',
    url: LINKS.loupe,
    repoUrl: LINKS.loupeRepo,
    badge: 'Visualizer',
    badgeTone: 'qsr',
    iconKey: 'layers',
  },

  // Exchanges & Bridges
  {
    id: 'zenon-bridge',
    name: 'Zenon Bridge',
    category: 'Exchanges & Bridges',
    tagline: 'Native NoM ↔ Ethereum bridge',
    description:
      'Wrap and unwrap native ZNN and QSR to ERC-20 wZNN and wQSR via Pillar-orchestrated cross-chain threshold signing.',
    url: LINKS.bridge,
    repoUrl: LINKS.bridgeHealthRepo,
    badge: 'Live Bridge',
    badgeTone: 'znn',
    iconKey: 'arrow-left-right',
    featured: true,
  },
  {
    id: 'uniswap',
    name: 'Uniswap (wZNN / wQSR)',
    category: 'Exchanges & Bridges',
    tagline: 'Ethereum DEX liquidity',
    description:
      'Swap ETH, wZNN, and wQSR directly on Ethereum mainnet with non-custodial automated market making.',
    url: LINKS.uniswapWznn,
    badge: 'DEX · ETH',
    badgeTone: 'pink',
    logoSrc: '/img/uniswap-card.svg',
    iconKey: 'coins',
  },
  {
    id: 'oneinch',
    name: '1inch Aggregator',
    category: 'Exchanges & Bridges',
    tagline: 'Multi-venue DEX routing',
    description:
      'Route wZNN and wQSR swaps across Ethereum liquidity pools for optimized execution.',
    url: LINKS.oneInch,
    badge: 'Aggregator',
    badgeTone: 'qsr',
    logoSrc: '/img/1inch-card.svg',
    iconKey: 'coins',
  },
  {
    id: 'thorswap',
    name: 'THORSwap',
    category: 'Exchanges & Bridges',
    tagline: 'Cross-chain DEX routing',
    description:
      'Cross-chain liquidity interface supporting native BTC and ETH routes into Ethereum wZNN markets.',
    url: LINKS.thorSwap,
    badge: 'Cross-Chain',
    badgeTone: 'znn',
    logoSrc: '/img/thorswap.svg',
    iconKey: 'arrow-left-right',
  },

  // Tools & Infrastructure
  {
    id: 'go-zenon',
    name: 'go-zenon (znnd)',
    category: 'Tools & Infrastructure',
    tagline: 'Reference Layer-1 full node',
    description:
      'Canonical Go implementation of the Network of Momentum protocol powering Pillars, Sentinels, and public RPC nodes.',
    url: LINKS.goZenon,
    repoUrl: LINKS.goZenon,
    badge: 'Core L1',
    badgeTone: 'znn',
    iconKey: 'server',
    featured: true,
  },
  {
    id: 'zenon-tools',
    name: 'Zenon Tools Calculator',
    category: 'Tools & Infrastructure',
    tagline: 'Live Pillar, Sentinel & staking yields',
    description:
      'Dynamic network calculator computing live delegation, staking, Sentinel, and Pillar reward estimates directly from mainnet data.',
    url: LINKS.zenonToolsCalculator,
    badge: 'Analytics',
    badgeTone: 'qsr',
    iconKey: 'calculator',
  },
  {
    id: 'nomctl',
    name: 'nomctl CLI',
    category: 'Tools & Infrastructure',
    tagline: 'Developer CLI & node toolkit',
    description:
      'Actively maintained Go command-line toolkit for querying NoM nodes, managing transactions, and automating operations.',
    url: LINKS.nomctlRepo,
    repoUrl: LINKS.nomctlRepo,
    badge: 'CLI',
    badgeTone: 'neutral',
    iconKey: 'terminal',
  },
  {
    id: 'hypercore-deployment',
    name: 'HyperCore Node Deployer',
    category: 'Tools & Infrastructure',
    tagline: 'Interactive TUI node installer',
    description:
      'Streamlined terminal installer for deploying and managing production znnd full nodes, Pillars, and Sentinels.',
    url: LINKS.nodeDeployerRepo,
    repoUrl: LINKS.nodeDeployerRepo,
    badge: 'DevOps',
    badgeTone: 'neutral',
    iconKey: 'server',
  },
  {
    id: 'zeno-l2',
    name: 'Project Zeno (WASM L2)',
    category: 'Tools & Infrastructure',
    tagline: 'Off-chain execution anchored on NoM',
    description:
      'Experimental Rust/WASM execution layer combining high-throughput smart contracts with Zenon Layer-1 settlement.',
    url: LINKS.zenoExecutorRepo,
    repoUrl: LINKS.zenoL2Org,
    badge: 'L2 R&D',
    badgeTone: 'pink',
    iconKey: 'cpu',
  },
  {
    id: 'zenon-btc-vault',
    name: 'BTC Vault & x402 R&D',
    category: 'Tools & Infrastructure',
    tagline: 'Bitcoin SPV, PTLCs & agentic settlement',
    description:
      'Open-source research prototypes for Bitcoin-native vaults, Taproot/PTLC interoperability, and feeless x402 settlement.',
    url: LINKS.btcVaultRepo,
    repoUrl: LINKS.btcVaultRepo,
    badge: 'BTC R&D',
    badgeTone: 'pink',
    iconKey: 'blocks',
  },

  // Community & Governance
  {
    id: 'zenon-org',
    name: 'Zenon.org Portal',
    category: 'Community & Governance',
    tagline: 'Roles, docs & Accelerator-Z guides',
    description:
      'Community-curated onboarding portal documenting Pillar operations, Sentinel setup, staking, and Accelerator-Z grant workflows.',
    url: LINKS.rolesGuide,
    badge: 'Docs',
    badgeTone: 'znn',
    iconKey: 'book-open',
    featured: true,
  },
  {
    id: 'developer-commons',
    name: 'Zenon Developer Commons',
    category: 'Community & Governance',
    tagline: 'Architecture specs & technical papers',
    description:
      'Deep protocol essays, NoM architecture specifications, and open research papers maintained by core ecosystem contributors.',
    url: LINKS.developerCommons,
    repoUrl: LINKS.developerCommons,
    badge: 'Research',
    badgeTone: 'qsr',
    iconKey: 'book-open',
  },
  {
    id: 'forum-zenon',
    name: 'Zenon Community Forum',
    category: 'Community & Governance',
    tagline: 'Governance & AZ proposal discussions',
    description:
      'Primary long-form forum for Accelerator-Z grant proposals, Pillar governance debates, and ecosystem coordination.',
    url: LINKS.forumCommunity,
    badge: 'Governance',
    badgeTone: 'znn',
    iconKey: 'message-square',
  },
  {
    id: 'forum-hypercore',
    name: 'HyperCore Developer Forum',
    category: 'Community & Governance',
    tagline: 'Core engineering & protocol R&D',
    description:
      'Technical forum focused on go-zenon protocol upgrades, extension chains, bridge security, and SDK engineering.',
    url: LINKS.forumDev,
    badge: 'Dev Forum',
    badgeTone: 'qsr',
    iconKey: 'shield',
  },
  {
    id: 'community-channels',
    name: 'Telegram & Discord',
    category: 'Community & Governance',
    tagline: 'Real-time community & builder chat',
    description:
      'Join builders, node operators, and community members across Telegram and Discord to collaborate on NoM.',
    url: LINKS.telegram,
    badge: 'Community',
    badgeTone: 'neutral',
    iconKey: 'users',
  },
] as const;
