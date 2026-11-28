export type VisualizerMode = 'lab' | 'live';
export type BlockKind = 'send' | 'receive' | 'contract';
export type BlockStatus = 'pending' | 'anchored' | 'confirmed';
export type ThemeMode = 'dark' | 'light';
export type GuidedStep = 0 | 1 | 2 | 3;

export interface AccountBlockNode {
  id: string;
  hash: string;
  shortHash: string;
  kind: BlockKind;
  blockType: number; // 1=GenesisReceive, 2=UserSend, 3=UserReceive, 4=ContractSend, 5=ContractReceive
  laneId: string;
  address: string;
  addressLabel: string;
  toAddress: string;
  toLabel: string;
  height: number;
  amountLabel: string;
  tokenSymbol: string;
  plasmaUsed: number;
  isPow: boolean;
  powDifficulty: number;
  fromBlockHash?: string;
  pairedBlockId?: string;
  momentumHeight?: number;
  momentumHash?: string;
  momentumId?: string;
  confirmations: number;
  status: BlockStatus;
  worldX: number;
  bornAt: number;
  confirmedAt?: number;
  timestamp: number;
  isRealMainnet: boolean;
  note?: string;
}

export interface MomentumNode {
  id: string;
  height: number;
  hash: string;
  shortHash: string;
  previousHash: string;
  changesHash: string;
  producerAddress: string;
  producerName: string;
  timestamp: number;
  latencySec: number;
  anchoredBlockIds: string[];
  anchoredCount: number;
  worldX: number;
  bornAt: number;
  spvHeaderBytes: number;
  isRealMainnet: boolean;
}

export interface LaneState {
  id: string;
  label: string;
  shortLabel: string;
  address: string;
  role: 'user' | 'contract';
  slotIndex: number;
  y: number;
  scrollPos: number;
  velocity: number;
  targetVelocity: number;
  velTimer: number;
  fusedQsr: number;
  plasmaMax: number;
  plasmaCurrent: number;
  powActive: boolean;
  powProgress: number; // 0..1
  blocks: AccountBlockNode[];
}

export interface AsyncArc {
  id: string;
  sendBlockId: string;
  receiveBlockId?: string;
  fromLaneId: string;
  toLaneId: string;
  sendWorldX: number;
  bornAt: number;
  duration: number;
  delivered: boolean;
  kind: 'transfer' | 'contract';
  amountLabel: string;
}

export interface AnchorSpark {
  id: string;
  blockId: string;
  laneId: string;
  sourceWorldX: number;
  bornAt: number;
  duration: number;
  targetSlot: number;
  kind: BlockKind;
  arrived: boolean;
}

export interface HitBox {
  kind: 'account' | 'momentum';
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface NetworkHeartbeat {
  height: number;
  pillarCount: number;
  sentinelCount: number;
  endpointName: string;
  latencyMs: number | null;
  source: 'live' | 'baseline';
  updatedAt: number;
}

export interface LiveConnectionState {
  status: 'idle' | 'connecting' | 'wss' | 'http-poll' | 'fallback';
  endpointName: string;
  latencyMs: number | null;
  message: string | null;
}

export type SelectionTarget =
  | { kind: 'account'; id: string }
  | { kind: 'momentum'; id: string }
  | null;

export interface ActivityLogEntry {
  id: string;
  timestamp: number;
  kind: BlockKind | 'momentum' | 'plasma';
  title: string;
  detail: string;
  targetKind: 'account' | 'momentum';
  targetId: string;
}

export interface PillarMeta {
  name: string;
  rank: number;
  ownerAddress: string;
  producerAddress: string;
}

export interface RpcMomentumRaw {
  hash: string;
  previousHash: string;
  height: number;
  timestamp: number;
  changesHash?: string;
  producer: string;
  content?: Array<{ address: string; hash: string; height: number }>;
}

export interface RpcAccountBlockRaw {
  blockType: number;
  hash: string;
  previousHash?: string;
  height: number;
  address: string;
  toAddress: string;
  amount?: string;
  tokenStandard?: string;
  fromBlockHash?: string;
  fusedPlasma?: number;
  usedPlasma?: number;
  difficulty?: number;
  token?: { symbol?: string; decimals?: number } | null;
  confirmationDetail?: {
    numConfirmations?: number;
    momentumHeight?: number;
    momentumHash?: string;
    momentumTimestamp?: number;
  } | null;
  pairedAccountBlock?: RpcAccountBlockRaw | null;
}

export interface RpcDetailedMomentumRaw {
  momentum: RpcMomentumRaw;
  blocks: RpcAccountBlockRaw[];
}

export interface HydratedMainnetData {
  frontierHeight: number;
  momentums: RpcDetailedMomentumRaw[];
  recentBlocks: Array<{
    block: RpcAccountBlockRaw;
    momentumHeight: number;
    momentumHash: string;
    momentumTimestamp: number;
  }>;
  endpointName: string;
  latencyMs: number;
}

export interface EngineSnapshot {
  mode: VisualizerMode;
  paused: boolean;
  speed: 0.5 | 1 | 2;
  aliceFusedQsr: number;
  alicePlasmaCurrent: number;
  alicePlasmaMax: number;
  alicePowActive: boolean;
  frontierHeight: number;
  countdownSec: number;
  momentumIntervalSec: number;
  pendingCount: number;
  totalBlocksVisualized: number;
  activityLog: ActivityLogEntry[];
}
