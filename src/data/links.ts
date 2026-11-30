/**
 * Canonical, audited URLs, RPC endpoints, and protocol constants for zenon.network.
 * All external links verified live during the site-refresh audit.
 */
import { withBase } from '../utils/url';

export { withBase };

export const SITE = {
  name: 'Zenon — Network of Momentum',
  shortName: 'Zenon',
  url: 'https://zenon.network',
  description:
    'Proof-first, feeless Dual-Ledger Layer-1 (Block-Lattice + Meta-DAG) built for phone-verified proofs, Zeno L2 execution, and Bitcoin interoperability.',
  contactEmail: 'portal@zenon.network',
  contactMailto: 'mailto:portal@zenon.network',
} as const;

export const RPC_ENDPOINTS = {
  wss: [
    {
      name: 'hc1node',
      url: 'wss://my.hc1node.com:35998',
      region: 'Global Primary',
      priority: 1,
    },
    {
      name: 'zenonhub',
      url: 'wss://node.zenonhub.io:35998',
      region: 'Global Backup',
      priority: 2,
    },
  ],
  http: [
    {
      name: 'hc1node',
      url: 'https://my.hc1node.com:35997',
      priority: 1,
    },
    {
      name: 'zenonhub',
      url: 'https://node.zenonhub.io:35997',
      priority: 2,
    },
    {
      name: 'atsocy',
      url: 'https://node.atsocy.com:35997',
      priority: 3,
    },
  ],
  primaryWss: 'wss://my.hc1node.com:35998',
  primaryHttp: 'https://my.hc1node.com:35997',
} as const;

export const PROTOCOL_CONSTANTS = {
  momentumCadenceSeconds: 10,
  baseTxPlasma: 21_000,
  plasmaPerQsr: 2_100,
  minFuseQsr: 10,
  maxFuseQsr: 5_000,
  fuseLockHours: 10,
  powBaseDifficulty: 31_500_000,
  dailyEmissionZnn: 4_320,
  dailyEmissionQsr: 5_000,
  pillarCollateralZnn: 15_000,
  sentinelCollateralZnn: 5_000,
  sentinelCollateralQsr: 50_000,
  embeddedContracts: {
    pillar: 'z1qxemdeddedxpyllarxxxxxxxxxxxxxxxsy3fmg',
    stake: 'z1qxemdeddedxstakexxxxxxxxxxxxxxxxjv8v62',
    plasma: 'z1qxemdeddedxplasmaxxxxxxxxxxxxxxxxsctrp',
    sentinel: 'z1qxemdeddedxsentynelxxxxxxxxxxxxxwy0r2r',
    token: 'z1qxemdeddedxt0kenxxxxxxxxxxxxxxxxh9amk0',
    accelerator: 'z1qxemdeddedxaccelerat0rxxxxxxxxxxp4tk22',
    spork: 'z1qxemdeddedxsp0rkxxxxxxxxxxxxxxxx956u48',
    swap: 'z1qxemdeddedxswapxxxxxxxxxxxxxxxxxxl4yww',
    liquidity: 'z1qxemdeddedxlyquydytyxxxxxxxxxxxxflaaae',
    htlc: 'z1qxemdeddedxhtlcxxxxxxxxxxxxxxxxxygecvw',
    bridge: 'z1qxemdeddedxdrydgexxxxxxxxxxxxxxxmqgr0d',
  },
} as const;

export const TOKEN_CONTRACTS = {
  wznn: {
    symbol: 'wZNN',
    network: 'Ethereum Mainnet (ERC-20)',
    address: '0xb2e96a63479c2edd2fd62b382c89d5ca79f572d3',
    etherscanUrl:
      'https://etherscan.io/token/0xb2e96a63479c2edd2fd62b382c89d5ca79f572d3',
  },
  wqsr: {
    symbol: 'wQSR',
    network: 'Ethereum Mainnet (ERC-20)',
    address: '0x96546AFE4a21515A3a30CD3fd64A70eB478DC174',
    etherscanUrl:
      'https://etherscan.io/token/0x96546AFE4a21515A3a30CD3fd64A70eB478DC174',
  },
} as const;

export const LINKS = {
  // Core Software & Repositories
  githubOrg: 'https://github.com/zenon-network',
  goZenon: 'https://github.com/zenon-network/go-zenon',
  goZenonBuild: 'https://github.com/zenon-network/go-zenon#building-from-source',
  syriusRepo: 'https://github.com/zenon-network/syrius',
  syriusReleases: 'https://github.com/zenon-network/syrius/releases',
  siteRepo: 'https://github.com/zenon-network/zenon.network',
  securityPolicy: 'https://github.com/zenon-network/go-zenon/security/policy',
  loupe: 'https://loupe.zenon.network/',
  loupeRepo: 'https://github.com/zenon-network/loupe',
  designSystemRepo: 'https://github.com/digitalSloth/zenon-design-system',

  // Community Wallets
  webWalletRepo: 'https://github.com/digitalSloth/nom-webwallet',
  syriusExtensionRepo: 'https://github.com/MichZNN/Syrius-Extension',
  solSyriusExtensionRepo: 'https://github.com/sol-znn/syrius-extension',
  goSyriusRepo: 'https://github.com/0x3639/go-syrius',

  // Active SDKs & Developer Tools
  sdks: {
    dart: 'https://github.com/zenon-network/znn_sdk_dart',
    typescript: 'https://github.com/digitalSloth/znn-typescript-sdk',
    go: 'https://github.com/0x3639/znn-sdk-go',
    rust: 'https://github.com/coinselor/znn-sdk-rust',
    csharp: 'https://github.com/hypercore-one/znn_sdk_csharp',
    java: 'https://github.com/KingGorrin/znn_sdk_java',
    python: 'https://github.com/millerships/pyznn',
    kotlin: 'https://github.com/ItsChaceD/zenon-android',
  },
  nomctlRepo: 'https://github.com/0x3639/nomctl',
  nomIndexerRepo: 'https://github.com/digitalSloth/nom-ts-indexer',
  nodeDeployerRepo: 'https://github.com/hypercore-one/deployment',
  bridgeHealthRepo: 'https://github.com/0x3639/bridge-health',

  // L2, Research & Documentation
  whitepaperLocal: withBase('/download/whitepaper.pdf'),
  whitepaperRelease:
    'https://github.com/zenon-network/zenon.network/releases/download/whitepaper/whitepaper.pdf',
  developerCommons: 'https://github.com/TminusZ/zenon-developer-commons',
  zenoL2Org: 'https://github.com/Zeno-L2',
  zenoExecutorRepo: 'https://github.com/Zeno-L2/zeno-executor',
  btcBigIdea: 'https://btc-moonshot.github.io/bigidea/',
  btcSpec: 'https://btc-moonshot.github.io/spec/',
  btcVaultRepo: 'https://github.com/edgepillar/zenon-btc-vault',
  x402PocRepo: 'https://github.com/edgepillar/zenon-x402-poc',
  metroNomRepo: 'https://github.com/edgepillar/metroNoM',
  roadmapSite: 'https://roadmap.zenon.foo/',
  roadmapRepo: 'https://github.com/sol-znn/zenon-roadmap',
  zenonFooProjects: 'https://www.zenon.foo/projects/',

  // Docs, Guides & Governance
  zenonOrg: 'https://www.zenon.org/',
  rpcDocs: 'https://www.zenon.org/en/developers/rpc',
  goZenonRpcApi: 'https://github.com/zenon-network/go-zenon/tree/master/rpc/api',
  rolesGuide: 'https://www.zenon.org/en/roles/getting-started',
  fundingProcess: 'https://www.zenon.org/en/funding/process',

  // Explorers & Tools
  zenonHub: 'https://zenonhub.io/explorer',
  zenonHubAz: 'https://zenonhub.io/accelerator-z',
  zenonHubPillars: 'https://zenonhub.io/pillars',
  explorerOfficial: 'https://explorer.zenon.network/',
  explorerInfo: 'https://explorer.zenon.info/',
  blogInfo: 'https://blog.zenon.info/',
  zenonToolsCalculator: 'https://zenon.tools/calculator',

  // Bridge & Exchanges
  bridge: 'https://bridge.zenon.network/',
  uniswapWznn:
    'https://app.uniswap.org/#/swap?inputCurrency=ETH&outputCurrency=0xb2e96a63479c2edd2fd62b382c89d5ca79f572d3',
  uniswapWqsr:
    'https://app.uniswap.org/swap?inputCurrency=0x96546AFE4a21515A3a30CD3fd64A70eB478DC174&outputCurrency=0xb2e96a63479c2edd2fd62b382c89d5ca79f572d3',
  oneInch: 'https://1inch.com/',
  oneInchWznn:
    'https://app.1inch.io/#/1/simple/swap/ETH/0xb2e96a63479c2edd2fd62b382c89d5ca79f572d3',
  oneInchWqsr:
    'https://app.1inch.io/#/1/simple/swap/0xb2e96a63479c2edd2fd62b382c89d5ca79f572d3/0x96546AFE4a21515A3a30CD3fd64A70eB478DC174',
  thorSwap: 'https://thorswap.finance/',
  thorSwapWznn:
    'https://app.thorswap.finance/swap/ETH.ETH_ETH.ZNN-0xb2e96a63479c2edd2fd62b382c89d5ca79f572d3',

  // Market Trackers
  coinMarketCap: 'https://coinmarketcap.com/currencies/zenon/',
  coinGecko: 'https://www.coingecko.com/en/coins/zenon',
  cryptoCompare: 'https://www.cryptocompare.com/coins/znn/overview',

  // Community & Socials
  forumCommunity: 'https://forum.zenon.org/',
  forumDev: 'https://forum.hypercore.one/',
  twitter: 'https://x.com/Zenon_Network',
  telegram: 'https://t.me/zenonnetwork',
  discord: 'https://discord.gg/8TvWx4HdXS',
  bitcointalk:
    'https://bitcointalk.org/index.php?topic=5279643.msg55303681#msg55303681',
  youtube: 'https://www.youtube.com/channel/UCDb8ZtqBt6l5l4HugCnJwhQ',
  medium: 'https://medium.com/@zenon.network',
} as const;

export type DomainOwnership = 'Official' | 'Community-run' | 'Third-party';

export interface CanonicalDomainEntry {
  domain: string;
  subdomains?: string;
  ownership: DomainOwnership;
  purpose: string;
}

export const CANONICAL_DOMAINS: readonly CanonicalDomainEntry[] = [
  {
    domain: 'zenon.network',
    subdomains: 'explorer.zenon.network · bridge.zenon.network · loupe.zenon.network',
    ownership: 'Official',
    purpose: 'Primary website, official block explorer, multichain bridge, and Dual-Ledger visualizer.',
  },
  {
    domain: 'github.com/zenon-network',
    ownership: 'Official',
    purpose: 'Canonical go-zenon node, Syrius desktop wallet, official Dart SDK, and security policy.',
  },
  {
    domain: 'x.com · t.me · discord.gg · youtube.com · medium.com · bitcointalk.org',
    ownership: 'Official',
    purpose: 'Official Zenon Network social channels (@Zenon_Network, t.me/zenonnetwork, heritage announcement).',
  },
  {
    domain: 'zenon.org',
    subdomains: 'www.zenon.org · forum.zenon.org',
    ownership: 'Community-run',
    purpose: 'Community governance forum, onboarding/role handbooks, Accelerator-Z guides, and RPC reference.',
  },
  {
    domain: 'zenon.foo',
    subdomains: 'www · roadmap · az · ferry · bridge · syrius · ptlc · devnet · sentinel · pillar · foundry-demo · nft',
    ownership: 'Community-run',
    purpose: 'Community builder catalog, Phase 1 roadmap, Ferry atomic swaps, bridge frontend, and R&D consoles.',
  },
  {
    domain: 'zenonhub.io',
    subdomains: 'zenonhub.io · node.zenonhub.io',
    ownership: 'Community-run',
    purpose: 'Community mainnet explorer, Pillar/AZ tracker, and public WSS/HTTPS failover RPC node.',
  },
  {
    domain: 'my.hc1node.com · forum.hypercore.one',
    ownership: 'Community-run',
    purpose: 'HyperCore One public primary WSS/HTTPS RPC node and technical developer forum.',
  },
  {
    domain: 'node.atsocy.com',
    ownership: 'Community-run',
    purpose: 'Community-operated public HTTPS failover RPC node.',
  },
  {
    domain: 'zenon.info · zenon.tools',
    subdomains: 'explorer.zenon.info · blog.zenon.info · zenon.tools',
    ownership: 'Community-run',
    purpose: 'Independent mainnet explorer, technical blog, and staking/Pillar yield calculator.',
  },
  {
    domain: 'btc-moonshot.github.io · github.com (community orgs)',
    subdomains: 'Zeno-L2 · TminusZ · digitalSloth · 0x3639 · sol-znn · hypercore-one · coinselor · edgepillar',
    ownership: 'Community-run',
    purpose: 'Open-source Bitcoin interop RFCs, Zeno L2 sidechain, community SDKs, wallets, and developer tooling.',
  },
  {
    domain: 'app.uniswap.org · app.1inch.io · app.thorswap.finance',
    subdomains: '1inch.com · thorswap.finance',
    ownership: 'Third-party',
    purpose: 'Independent Ethereum and cross-chain DEX interfaces for wZNN and wQSR swaps.',
  },
  {
    domain: 'etherscan.io · coingecko.com · coinmarketcap.com · cryptocompare.com',
    ownership: 'Third-party',
    purpose: 'External Ethereum contract verification and independent market price trackers.',
  },
] as const;
