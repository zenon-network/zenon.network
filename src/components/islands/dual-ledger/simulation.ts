import { PROTOCOL_CONSTANTS } from '../../../data/links';
import {
  formatTokenAmount,
  isEmbeddedAddress,
  resolveAddressLabel,
  truncateAddress,
  truncateHash,
} from './rpcClient';
import type {
  AccountBlockNode,
  ActivityLogEntry,
  AnchorSpark,
  AsyncArc,
  BlockKind,
  EngineSnapshot,
  HydratedMainnetData,
  LaneState,
  MomentumNode,
  PillarMeta,
  RpcDetailedMomentumRaw,
  SelectionTarget,
  VisualizerMode,
} from './types';

const LAB_PILLARS = [
  { name: 'Pillar A', address: 'z1qsim0pillara0000000000000000000000pila' },
  { name: 'Pillar B', address: 'z1qsim0pillarb0000000000000000000000pilb' },
  { name: 'Pillar C', address: 'z1qsim0pillarc0000000000000000000000pilc' },
  { name: 'Pillar D', address: 'z1qsim0pillard0000000000000000000000pild' },
] as const;

const HEX_CHARS = '0123456789abcdef';
const LAB_INITIAL_MOMENTUMS = 8;
const LIVE_MOMENTUM_STEP_X = 132;
const MAX_PERSISTENT_ARCS = 14;

function randomHash(seedPrefix = ''): string {
  let out = seedPrefix;
  while (out.length < 64) {
    out += HEX_CHARS[Math.floor(Math.random() * 16)];
  }
  return out.slice(0, 64);
}

function blockKindFromType(blockType: number, address: string): BlockKind {
  if (blockType === 4 || blockType === 5 || isEmbeddedAddress(address)) return 'contract';
  if (blockType === 2) return 'send';
  return 'receive';
}

export class DualLedgerEngine {
  public mode: VisualizerMode = 'lab';
  public paused = false;
  public speed: 0.5 | 1 | 2 = 1;
  public simTime = 0;

  // Scroll & cadence physics
  public readonly momentumSpeed = 34; // px/s -> 3.8s * 34 = 129.2px step between Lab cards
  public labMomentumInterval = 3.8; // accelerated simulation cadence (Mainnet ~10s)
  public liveMomentumInterval = PROTOCOL_CONSTANTS.momentumCadenceSeconds; // real 10s cadence
  public momentumScrollPos = 0;
  public momentumClock = 0;
  public frontierHeight = LAB_INITIAL_MOMENTUMS;
  public recentMainnetBlockCount = 0;

  public lanes: LaneState[] = [];
  public momentums: MomentumNode[] = [];
  public arcs: AsyncArc[] = [];
  public sparks: AnchorSpark[] = [];
  public pendingSlotBlockIds: string[] = [];
  public activityLog: ActivityLogEntry[] = [];

  private pillarCursor = 0;
  private blockSeq = 1;
  private logVersion = 0;
  private ambientTimer = 1.1;
  private powQueueCount = 0;
  private lastUiSignature = '';
  private scheduledReceives: Array<{
    dueAt: number;
    sendBlock: AccountBlockNode;
    toLaneId: string;
    amountLabel: string;
    tokenSymbol: string;
    isContract?: boolean;
  }> = [];

  public onAnnounce?: (text: string) => void;
  public onSnapshot?: (snap: EngineSnapshot) => void;

  constructor() {
    this.initLabState();
  }

  public get momentumInterval(): number {
    return this.mode === 'lab' ? this.labMomentumInterval : this.liveMomentumInterval;
  }

  public initLabState(): void {
    this.mode = 'lab';
    this.simTime = 0;
    this.momentumScrollPos = 0;
    this.momentumClock = 1.2;
    this.frontierHeight = LAB_INITIAL_MOMENTUMS;
    this.recentMainnetBlockCount = 0;
    this.pillarCursor = LAB_INITIAL_MOMENTUMS;
    this.arcs = [];
    this.sparks = [];
    this.pendingSlotBlockIds = [];
    this.scheduledReceives = [];
    this.powQueueCount = 0;
    this.ambientTimer = 1.25;
    this.activityLog = [];
    this.logVersion += 1;

    const initialQsr = 10;
    const initialPlasma = initialQsr * PROTOCOL_CONSTANTS.plasmaPerQsr;

    this.lanes = [
      {
        id: 'alice',
        label: 'Alice · z1q9…k4m',
        shortLabel: 'Alice',
        address: 'z1q9alice8x4f2mk9wsn3l7qpzrxy0f2mk9wk4m',
        role: 'user',
        slotIndex: 0,
        y: 0,
        scrollPos: 0,
        velocity: 38,
        targetVelocity: 44,
        velTimer: 2.5,
        fusedQsr: initialQsr,
        plasmaMax: initialPlasma,
        plasmaCurrent: initialPlasma,
        powActive: false,
        powProgress: 0,
        blocks: [],
      },
      {
        id: 'bob',
        label: 'Bob · z1qp…7nx',
        shortLabel: 'Bob',
        address: 'z1qpbob72mk9wsn3l7qpzrxy0f2mk9wsn3l7nx',
        role: 'user',
        slotIndex: 1,
        y: 0,
        scrollPos: 0,
        velocity: 31,
        targetVelocity: 36,
        velTimer: 3.1,
        fusedQsr: 20,
        plasmaMax: 42_000,
        plasmaCurrent: 42_000,
        powActive: false,
        powProgress: 0,
        blocks: [],
      },
      {
        id: 'embedded',
        label: 'Embedded · Plasma',
        shortLabel: 'Plasma',
        address: PROTOCOL_CONSTANTS.embeddedContracts.plasma,
        role: 'contract',
        slotIndex: 2,
        y: 0,
        scrollPos: 0,
        velocity: 26,
        targetVelocity: 30,
        velTimer: 3.6,
        fusedQsr: 0,
        plasmaMax: 0,
        plasmaCurrent: 0,
        powActive: false,
        powProgress: 0,
        blocks: [],
      },
      {
        id: 'charlie',
        label: 'Charlie · z1qz…2rw',
        shortLabel: 'Charlie',
        address: 'z1qzcharlie9wsn3l7qpzrxy0f2mk9wsn3l2rw',
        role: 'user',
        slotIndex: 3,
        y: 0,
        scrollPos: 0,
        velocity: 46,
        targetVelocity: 34,
        velTimer: 2.2,
        fusedQsr: 50,
        plasmaMax: 105_000,
        plasmaCurrent: 105_000,
        powActive: false,
        powProgress: 0,
        blocks: [],
      },
    ];

    // Seed clean sim-local Momentums (#1..#8) with generic producers (Pillar A..D)
    this.momentums = [];
    const nowSec = Math.floor(Date.now() / 1000);
    const stepX = this.labMomentumInterval * this.momentumSpeed;

    for (let h = 1; h <= LAB_INITIAL_MOMENTUMS; h++) {
      const offsetFromHead = LAB_INITIAL_MOMENTUMS - h;
      const pillar = LAB_PILLARS[(h - 1) % LAB_PILLARS.length];
      const mHash = randomHash();
      const mom: MomentumNode = {
        id: `sim-mom-${h}`,
        height: h,
        hash: mHash,
        shortHash: truncateHash(mHash),
        previousHash: this.momentums.at(-1)?.hash ?? randomHash(),
        changesHash: randomHash(),
        producerAddress: pillar.address,
        producerName: pillar.name,
        timestamp: nowSec - Math.round(offsetFromHead * this.labMomentumInterval),
        latencySec: this.labMomentumInterval,
        anchoredBlockIds: [],
        anchoredCount: 0,
        worldX: -offsetFromHead * stepX,
        bornAt: -10,
        isRealMainnet: false,
      };
      this.momentums.push(mom);
    }

    // Seed initial confirmed Send/Receive/Contract blocks + steady async arcs
    const seedPairs: Array<{
      from: string;
      to: string;
      amount: string;
      symbol: string;
      momIdx: number;
      offset: number;
      isContract?: boolean;
    }> = [
      { from: 'alice', to: 'bob', amount: '12.5 ZNN', symbol: 'ZNN', momIdx: 3, offset: -360 },
      { from: 'charlie', to: 'embedded', amount: '50 QSR', symbol: 'QSR', momIdx: 4, offset: -288, isContract: true },
      { from: 'bob', to: 'alice', amount: '8.0 ZNN', symbol: 'ZNN', momIdx: 5, offset: -214 },
      { from: 'alice', to: 'embedded', amount: '10 QSR', symbol: 'QSR', momIdx: 6, offset: -144, isContract: true },
      { from: 'charlie', to: 'bob', amount: '40.0 ZNN', symbol: 'ZNN', momIdx: 7, offset: -72 },
    ];

    for (const sp of seedPairs) {
      const fromLane = this.getLane(sp.from);
      const toLane = this.getLane(sp.to);
      const mom = this.momentums[sp.momIdx];
      if (!fromLane || !toLane || !mom) continue;

      const sendHash = randomHash();
      const recvHash = randomHash();
      const sendId = `ab-${this.blockSeq++}`;
      const recvId = `ab-${this.blockSeq++}`;

      const sendBlock: AccountBlockNode = {
        id: sendId,
        hash: sendHash,
        shortHash: truncateHash(sendHash),
        kind: sp.isContract ? 'contract' : 'send',
        blockType: 2,
        laneId: fromLane.id,
        address: fromLane.address,
        addressLabel: fromLane.label,
        toAddress: toLane.address,
        toLabel: toLane.label,
        height: 1 + fromLane.blocks.length,
        amountLabel: sp.amount,
        tokenSymbol: sp.symbol,
        plasmaUsed: sp.isContract ? 52_500 : PROTOCOL_CONSTANTS.baseTxPlasma,
        isPow: false,
        powDifficulty: 0,
        pairedBlockId: recvId,
        momentumHeight: mom.height,
        momentumHash: mom.hash,
        momentumId: mom.id,
        confirmations: Math.max(1, this.frontierHeight - mom.height + 1),
        status: 'confirmed',
        worldX: sp.offset,
        bornAt: -10,
        confirmedAt: -8,
        timestamp: mom.timestamp,
        isRealMainnet: false,
        note: sp.isContract ? 'Fuse QSR → Plasma' : undefined,
      };

      const recvBlock: AccountBlockNode = {
        id: recvId,
        hash: recvHash,
        shortHash: truncateHash(recvHash),
        kind: sp.isContract ? 'contract' : 'receive',
        blockType: sp.isContract ? 5 : 3,
        laneId: toLane.id,
        address: toLane.address,
        addressLabel: toLane.label,
        toAddress: fromLane.address,
        toLabel: fromLane.label,
        height: 1 + toLane.blocks.length,
        amountLabel: sp.amount,
        tokenSymbol: sp.symbol,
        plasmaUsed: sp.isContract ? 0 : PROTOCOL_CONSTANTS.baseTxPlasma,
        isPow: false,
        powDifficulty: 0,
        fromBlockHash: sendHash,
        pairedBlockId: sendId,
        momentumHeight: mom.height,
        momentumHash: mom.hash,
        momentumId: mom.id,
        confirmations: Math.max(1, this.frontierHeight - mom.height + 1),
        status: 'confirmed',
        worldX: sp.offset + 28,
        bornAt: -10,
        confirmedAt: -8,
        timestamp: mom.timestamp,
        isRealMainnet: false,
        note: sp.isContract ? 'Plasma Fused' : undefined,
      };

      fromLane.blocks.push(sendBlock);
      toLane.blocks.push(recvBlock);
      mom.anchoredBlockIds.push(sendId, recvId);
      mom.anchoredCount = mom.anchoredBlockIds.length;

      // Persistent delivered async arc so Send→Receive pairs are immediately legible at rest
      this.arcs.push({
        id: `arc-${this.blockSeq++}`,
        sendBlockId: sendId,
        receiveBlockId: recvId,
        fromLaneId: fromLane.id,
        toLaneId: toLane.id,
        sendWorldX: sendBlock.worldX,
        bornAt: -10,
        duration: 0.75,
        delivered: true,
        kind: sp.isContract ? 'contract' : 'transfer',
        amountLabel: sp.amount,
      });
    }

    const latestMom = this.momentums[this.momentums.length - 1];
    if (latestMom) {
      this.pushLog({
        kind: 'momentum',
        title: `Sim Momentum #${latestMom.height}`,
        detail: `${latestMom.producerName} · ${latestMom.anchoredCount} anchored · Sim`,
        targetKind: 'momentum',
        targetId: latestMom.id,
      });
    }
    const aliceLatest = this.getLane('alice')?.blocks.at(-1);
    if (aliceLatest) {
      this.pushLog({
        kind: aliceLatest.kind,
        title: `${aliceLatest.amountLabel} · $0.00 fee`,
        detail: `${aliceLatest.addressLabel.split(' · ')[0]} → ${aliceLatest.toLabel.split(' · ')[0]}`,
        targetKind: 'account',
        targetId: aliceLatest.id,
      });
    }

    this.emitSnapshot(true);
  }

  public initLiveState(data: HydratedMainnetData, pillarMap: Map<string, PillarMeta>): void {
    this.mode = 'live';
    this.paused = false;
    this.simTime = 0;
    this.momentumScrollPos = 0;
    this.momentumClock = 0.5;
    this.arcs = [];
    this.sparks = [];
    this.pendingSlotBlockIds = [];
    this.scheduledReceives = [];
    this.powQueueCount = 0;
    this.activityLog = [];
    this.logVersion += 1;
    this.frontierHeight = data.frontierHeight;

    // Build 4 live semantic lanes from recent mainnet addresses + embedded contracts
    const embeddedAddresses = new Set<string>();
    const userAddresses: string[] = [];

    for (const entry of data.recentBlocks) {
      const addr = entry.block.address;
      if (isEmbeddedAddress(addr)) {
        embeddedAddresses.add(addr);
      } else if (!userAddresses.includes(addr)) {
        userAddresses.push(addr);
      }
      if (isEmbeddedAddress(entry.block.toAddress)) {
        embeddedAddresses.add(entry.block.toAddress);
      }
    }

    const primaryEmbedded =
      Array.from(embeddedAddresses)[0] || PROTOCOL_CONSTANTS.embeddedContracts.pillar;
    const secondaryEmbedded =
      Array.from(embeddedAddresses)[1] || PROTOCOL_CONSTANTS.embeddedContracts.stake;

    const u0 = userAddresses[0] || 'waiting-account-a';
    const u1 = userAddresses[1] || 'waiting-account-b';

    const makeLiveLane = (
      id: string,
      addr: string,
      role: 'user' | 'contract',
      slotIndex: number,
      velocity: number
    ): LaneState => {
      const isPlaceholder = addr.startsWith('waiting-account-');
      const placeholderTag = addr.endsWith('-a') ? 'Account A' : 'Account B';
      const fullLabel = isPlaceholder ? placeholderTag : resolveAddressLabel(addr, pillarMap);
      const isNamed = isPlaceholder || !fullLabel.startsWith('z1q');
      return {
        id,
        label: isNamed ? fullLabel : truncateAddress(addr),
        shortLabel: isNamed ? fullLabel.replace(' Contract', '').slice(0, 11) : addr.slice(0, 8),
        address: addr,
        role,
        slotIndex,
        y: 0,
        scrollPos: 0,
        velocity,
        targetVelocity: velocity,
        velTimer: 4,
        fusedQsr: 0,
        plasmaMax: 0,
        plasmaCurrent: 0,
        powActive: false,
        powProgress: 0,
        blocks: [],
      };
    };

    this.lanes = [
      makeLiveLane('live-0', u0, 'user', 0, 18),
      makeLiveLane('live-1', primaryEmbedded, 'contract', 1, 16),
      makeLiveLane('live-2', u1, 'user', 2, 20),
      makeLiveLane('live-3', secondaryEmbedded, 'contract', 3, 15),
    ];

    // Hydrate recent Momentums onto the Momentum rail:
    // newest Momentum sits cleanly at worldX = 0 (directly at momAnchorX, clear of LIVE ~10S ghost box)
    this.momentums = [];
    const moms = data.momentums.slice(-10);
    moms.forEach((item, idx) => {
      const offsetFromHead = moms.length - 1 - idx;
      const prev = idx > 0 ? moms[idx - 1] : null;
      const latencySec = prev ? Math.max(1, item.momentum.timestamp - prev.momentum.timestamp) : 10;
      const producerName = resolveAddressLabel(item.momentum.producer, pillarMap);
      const momNode: MomentumNode = {
        id: `live-mom-${item.momentum.height}`,
        height: item.momentum.height,
        hash: item.momentum.hash,
        shortHash: truncateHash(item.momentum.hash),
        previousHash: item.momentum.previousHash,
        changesHash: item.momentum.changesHash || '',
        producerAddress: item.momentum.producer,
        producerName,
        timestamp: item.momentum.timestamp,
        latencySec,
        anchoredBlockIds: [],
        anchoredCount: item.blocks?.length ?? item.momentum.content?.length ?? 0,
        worldX: -offsetFromHead * LIVE_MOMENTUM_STEP_X,
        bornAt: -10,
        isRealMainnet: true,
      };
      this.momentums.push(momNode);
    });

    // Hydrate recent real mainnet AccountBlocks into the upper lanes
    const recent = data.recentBlocks.slice(-10);
    this.recentMainnetBlockCount = recent.length;
    const hashToId = new Map<string, string>();

    recent.forEach((entry, idx) => {
      const lane = this.pickLiveLaneForAddress(entry.block.address, pillarMap);
      const { amountLabel, tokenSymbol } = formatTokenAmount(entry.block);
      const kind = blockKindFromType(entry.block.blockType, entry.block.address);
      const id = `live-ab-${entry.block.hash.slice(0, 12)}-${idx}`;
      hashToId.set(entry.block.hash, id);

      const matchedMom = this.momentums.find((m) => m.height === entry.momentumHeight);
      const spacingIdx = recent.length - idx;
      const worldX = -spacingIdx * 62 - lane.slotIndex * 14;

      const node: AccountBlockNode = {
        id,
        hash: entry.block.hash,
        shortHash: truncateHash(entry.block.hash),
        kind,
        blockType: entry.block.blockType,
        laneId: lane.id,
        address: entry.block.address,
        addressLabel: resolveAddressLabel(entry.block.address, pillarMap),
        toAddress: entry.block.toAddress,
        toLabel: resolveAddressLabel(entry.block.toAddress, pillarMap),
        height: entry.block.height,
        amountLabel,
        tokenSymbol,
        plasmaUsed: entry.block.usedPlasma ?? entry.block.fusedPlasma ?? 0,
        isPow: (entry.block.difficulty ?? 0) > 0 && (entry.block.fusedPlasma ?? 0) === 0,
        powDifficulty: entry.block.difficulty ?? 0,
        fromBlockHash:
          entry.block.fromBlockHash && !/^0+$/.test(entry.block.fromBlockHash)
            ? entry.block.fromBlockHash
            : undefined,
        momentumHeight: entry.momentumHeight,
        momentumHash: entry.momentumHash,
        momentumId: matchedMom?.id,
        confirmations: Math.max(1, data.frontierHeight - entry.momentumHeight),
        status: 'confirmed',
        worldX,
        bornAt: -10,
        confirmedAt: -8,
        timestamp: entry.momentumTimestamp,
        isRealMainnet: true,
      };

      lane.blocks.push(node);
      if (matchedMom) {
        matchedMom.anchoredBlockIds.push(id);
        matchedMom.anchoredCount = Math.max(
          matchedMom.anchoredCount,
          matchedMom.anchoredBlockIds.length
        );
      }
    });

    // Link paired real mainnet blocks & keep visible async arcs between them
    for (const lane of this.lanes) {
      for (const b of lane.blocks) {
        if (b.fromBlockHash && hashToId.has(b.fromBlockHash)) {
          const parentId = hashToId.get(b.fromBlockHash)!;
          b.pairedBlockId = parentId;
          const parent = this.findAccountBlock(parentId);
          if (parent) {
            parent.pairedBlockId = b.id;
            if (parent.laneId !== b.laneId) {
              this.arcs.push({
                id: `arc-${this.blockSeq++}`,
                sendBlockId: parent.id,
                receiveBlockId: b.id,
                fromLaneId: parent.laneId,
                toLaneId: b.laneId,
                sendWorldX: parent.worldX,
                bornAt: -10,
                duration: 0.75,
                delivered: true,
                kind: b.kind === 'contract' ? 'contract' : 'transfer',
                amountLabel: b.amountLabel,
              });
            }
          }
        }
      }
    }

    const headMom = this.momentums.at(-1);
    if (headMom) {
      this.pushLog({
        kind: 'momentum',
        title: `Mainnet #${headMom.height.toLocaleString('en-US')}`,
        detail: `${headMom.producerName} · ${recent.length} recent txs hydrated via RPC`,
        targetKind: 'momentum',
        targetId: headMom.id,
      });
    }

    this.emitSnapshot(true);
  }

  public ingestLiveMomentum(
    detailed: RpcDetailedMomentumRaw,
    pillarMap: Map<string, PillarMeta>
  ): void {
    if (this.mode !== 'live') return;
    if (this.momentums.some((m) => m.height === detailed.momentum.height)) return;

    const prev = this.momentums.at(-1);
    const latencySec = prev
      ? Math.max(1, detailed.momentum.timestamp - prev.timestamp)
      : 10;

    // Reset live 10s countdown cleanly
    this.momentumClock = 0;
    this.frontierHeight = Math.max(this.frontierHeight, detailed.momentum.height);

    const producerName = resolveAddressLabel(detailed.momentum.producer, pillarMap);
    const momId = `live-mom-${detailed.momentum.height}`;
    const anchoredIds: string[] = [];

    // Confirm previous anchored blocks
    for (const lane of this.lanes) {
      for (const b of lane.blocks) {
        b.confirmations += 1;
        if (b.status === 'anchored') {
          b.status = 'confirmed';
          b.confirmedAt = this.simTime;
        }
      }
    }

    // Spawn any real mainnet AccountBlocks included in this Momentum
    const blocks = detailed.blocks || [];
    if (blocks.length > 0) {
      this.recentMainnetBlockCount += blocks.length;
    }

    blocks.forEach((raw, idx) => {
      const lane = this.pickLiveLaneForAddress(raw.address, pillarMap);
      const lastX = lane.blocks.at(-1)?.worldX ?? lane.scrollPos - 90;
      const worldX = Math.max(lane.scrollPos, lastX + 58);
      const { amountLabel, tokenSymbol } = formatTokenAmount(raw);
      const kind = blockKindFromType(raw.blockType, raw.address);
      const id = `live-ab-${raw.hash.slice(0, 12)}-${this.blockSeq++}`;

      const node: AccountBlockNode = {
        id,
        hash: raw.hash,
        shortHash: truncateHash(raw.hash),
        kind,
        blockType: raw.blockType,
        laneId: lane.id,
        address: raw.address,
        addressLabel: resolveAddressLabel(raw.address, pillarMap),
        toAddress: raw.toAddress,
        toLabel: resolveAddressLabel(raw.toAddress, pillarMap),
        height: raw.height,
        amountLabel,
        tokenSymbol,
        plasmaUsed: raw.usedPlasma ?? raw.fusedPlasma ?? 0,
        isPow: (raw.difficulty ?? 0) > 0 && (raw.fusedPlasma ?? 0) === 0,
        powDifficulty: raw.difficulty ?? 0,
        fromBlockHash:
          raw.fromBlockHash && !/^0+$/.test(raw.fromBlockHash) ? raw.fromBlockHash : undefined,
        momentumHeight: detailed.momentum.height,
        momentumHash: detailed.momentum.hash,
        momentumId: momId,
        confirmations: 1,
        status: 'anchored',
        worldX,
        bornAt: this.simTime,
        timestamp: detailed.momentum.timestamp,
        isRealMainnet: true,
      };

      lane.blocks.push(node);
      if (lane.blocks.length > 26) lane.blocks.shift();
      anchoredIds.push(id);

      // Pair with an existing Send block if present in lanes
      if (node.fromBlockHash) {
        for (const candidateLane of this.lanes) {
          const parent = candidateLane.blocks.find((b) => b.hash === node.fromBlockHash);
          if (parent) {
            node.pairedBlockId = parent.id;
            parent.pairedBlockId = node.id;
            if (parent.laneId !== node.laneId) {
              this.arcs.push({
                id: `arc-${this.blockSeq++}`,
                sendBlockId: parent.id,
                receiveBlockId: node.id,
                fromLaneId: parent.laneId,
                toLaneId: node.laneId,
                sendWorldX: parent.worldX,
                bornAt: this.simTime,
                duration: 0.75,
                delivered: true,
                kind: node.kind === 'contract' ? 'contract' : 'transfer',
                amountLabel: node.amountLabel,
              });
            }
            break;
          }
        }
      }

      this.sparks.push({
        id: `spark-${this.blockSeq++}`,
        blockId: id,
        laneId: lane.id,
        sourceWorldX: worldX,
        bornAt: this.simTime,
        duration: 0.75,
        targetSlot: idx % 18,
        kind,
        arrived: false,
      });

      this.pushLog({
        kind,
        title: `${amountLabel} · Block #${raw.height}`,
        detail: `${node.addressLabel} → ${node.toLabel}`,
        targetKind: 'account',
        targetId: id,
      });
    });

    const prevX = prev ? prev.worldX : this.momentumScrollPos - LIVE_MOMENTUM_STEP_X;
    const momX = Math.max(this.momentumScrollPos, prevX + LIVE_MOMENTUM_STEP_X);
    this.momentumScrollPos = momX;

    const anchoredCount = blocks.length || detailed.momentum.content?.length || 0;
    const momNode: MomentumNode = {
      id: momId,
      height: detailed.momentum.height,
      hash: detailed.momentum.hash,
      shortHash: truncateHash(detailed.momentum.hash),
      previousHash: detailed.momentum.previousHash,
      changesHash: detailed.momentum.changesHash || '',
      producerAddress: detailed.momentum.producer,
      producerName,
      timestamp: detailed.momentum.timestamp,
      latencySec,
      anchoredBlockIds: anchoredIds,
      anchoredCount,
      worldX: momX,
      bornAt: this.simTime,
      isRealMainnet: true,
    };

    this.momentums.push(momNode);
    if (this.momentums.length > 24) this.momentums.shift();

    this.pushLog({
      kind: 'momentum',
      title: `Momentum #${momNode.height.toLocaleString('en-US')}`,
      detail:
        anchoredCount > 0
          ? `${producerName} · ${anchoredCount} block${anchoredCount === 1 ? '' : 's'} anchored · ${latencySec}s`
          : `${producerName} · Consensus heartbeat (0 txs) · ${latencySec}s`,
      targetKind: 'momentum',
      targetId: momNode.id,
    });

    // Note: Do NOT trigger aria-live announcements on periodic 10s ticks!
    this.emitSnapshot(true);
  }

  private pickLiveLaneForAddress(
    address: string,
    pillarMap: Map<string, PillarMeta>
  ): LaneState {
    const exact = this.lanes.find((l) => l.address === address);
    if (exact) return exact;

    const embedded = isEmbeddedAddress(address);
    const candidates = this.lanes.filter((l) => l.role === (embedded ? 'contract' : 'user'));
    const chosen =
      candidates.sort((a, b) => a.blocks.length - b.blocks.length)[0] || this.lanes[0];
    const label = resolveAddressLabel(address, pillarMap);
    chosen.address = address;
    chosen.label = label;
    chosen.shortLabel = !label.startsWith('z1q')
      ? label.replace(' Contract', '').slice(0, 11)
      : address.slice(0, 8);
    return chosen;
  }

  public getLane(id: string): LaneState | undefined {
    return this.lanes.find((l) => l.id === id);
  }

  public findAccountBlock(id: string): AccountBlockNode | undefined {
    for (const lane of this.lanes) {
      const found = lane.blocks.find((b) => b.id === id);
      if (found) return found;
    }
    return undefined;
  }

  public findMomentum(id: string): MomentumNode | undefined {
    return this.momentums.find((m) => m.id === id);
  }

  public getRelatedIds(selection: SelectionTarget): {
    accountIds: Set<string>;
    momentumIds: Set<string>;
  } {
    const accountIds = new Set<string>();
    const momentumIds = new Set<string>();
    if (!selection) return { accountIds, momentumIds };

    if (selection.kind === 'momentum') {
      const mom = this.findMomentum(selection.id);
      if (mom) {
        momentumIds.add(mom.id);
        for (const aid of mom.anchoredBlockIds) {
          accountIds.add(aid);
        }
      }
    } else {
      const block = this.findAccountBlock(selection.id);
      if (block) {
        accountIds.add(block.id);
        if (block.pairedBlockId) accountIds.add(block.pairedBlockId);
        if (block.momentumId) momentumIds.add(block.momentumId);
      }
    }

    return { accountIds, momentumIds };
  }

  public setAliceFusedQsr(targetQsr: number): AccountBlockNode | null {
    if (this.mode !== 'lab') return null;
    const alice = this.getLane('alice');
    const embedded = this.getLane('embedded');
    if (!alice || !embedded) return null;

    const prevQsr = alice.fusedQsr;
    alice.fusedQsr = targetQsr;
    alice.plasmaMax = targetQsr * PROTOCOL_CONSTANTS.plasmaPerQsr;
    alice.plasmaCurrent = alice.plasmaMax;
    if (targetQsr >= PROTOCOL_CONSTANTS.minFuseQsr) {
      alice.powActive = false;
      alice.powProgress = 0;
    }

    if (prevQsr === targetQsr) {
      this.emitSnapshot(true);
      return null;
    }

    const isCancel = targetQsr < prevQsr;
    const delta = Math.abs(targetQsr - prevQsr);
    const label = isCancel
      ? targetQsr === 0
        ? `Cancel ${delta} QSR`
        : `Unfuse ${delta} QSR`
      : `Fuse +${delta} QSR`;

    const contractBlock = this.spawnLabBlock({
      lane: alice,
      toLane: embedded,
      kind: 'contract',
      blockType: 2,
      amountLabel: `${targetQsr} QSR`,
      tokenSymbol: 'QSR',
      plasmaUsed: targetQsr === 0 ? 0 : 52_500,
      isPow: targetQsr === 0,
      note: label,
    });

    this.scheduleReceive(contractBlock, embedded.id, `${targetQsr} QSR`, 'QSR', true, 0.55);

    this.pushLog({
      kind: 'plasma',
      title: `${label} → ${alice.plasmaMax.toLocaleString('en-US')} Plasma`,
      detail:
        targetQsr === 0
          ? 'PoW fallback active (31.5M diff · $0 fee)'
          : `Reversible lock · ${Math.floor(alice.plasmaMax / PROTOCOL_CONSTANTS.baseTxPlasma)} instant txs/window`,
      targetKind: 'account',
      targetId: contractBlock.id,
    });

    this.onAnnounce?.(
      targetQsr === 0
        ? 'Alice unfused QSR. Switched to client-side PoW fallback with zero gas fees.'
        : `Alice fused ${targetQsr} QSR generating ${alice.plasmaMax.toLocaleString('en-US')} Plasma.`
    );
    this.emitSnapshot(true);
    return contractBlock;
  }

  public triggerUserSend(
    fromId = 'alice',
    toId = 'bob',
    amountZnn?: number,
    instantStep = false
  ): AccountBlockNode | null {
    if (this.mode !== 'lab') return null;
    const fromLane = this.getLane(fromId);
    const toLane = this.getLane(toId);
    if (!fromLane || !toLane) return null;

    const amt = amountZnn ?? +(5 + Math.random() * 45).toFixed(1);

    // If Alice has insufficient fused Plasma, run 1.2s PoW ring (or emit immediately when paused/reduced-motion)
    if (fromLane.id === 'alice' && fromLane.plasmaCurrent < PROTOCOL_CONSTANTS.baseTxPlasma) {
      if (instantStep || this.paused) {
        const powBlock = this.spawnLabBlock({
          lane: fromLane,
          toLane,
          kind: 'send',
          blockType: 2,
          amountLabel: `${amt} ZNN`,
          tokenSymbol: 'ZNN',
          plasmaUsed: 0,
          isPow: true,
          note: 'PoW anti-spam ($0 fee)',
        });
        this.materializeReceive({
          sendBlock: powBlock,
          toLaneId: toLane.id,
          amountLabel: `${amt} ZNN`,
          tokenSymbol: 'ZNN',
          isContract: false,
        });
        this.onAnnounce?.(
          `Feeless PoW Send & Receive pair created for ${amt} ZNN (31.5M difficulty, $0 fee).`
        );
        this.emitSnapshot(true);
        return powBlock;
      }

      if (!fromLane.powActive) {
        fromLane.powActive = true;
        fromLane.powProgress = 0;
        this.powQueueCount = 1;
        this.onAnnounce?.(
          'Zero fused Plasma available — computing lightweight client-side PoW anti-spam (zero gas fee).'
        );
      } else {
        this.powQueueCount = Math.min(3, this.powQueueCount + 1);
      }
      this.emitSnapshot(true);
      return null;
    }

    if (fromLane.plasmaCurrent >= PROTOCOL_CONSTANTS.baseTxPlasma) {
      fromLane.plasmaCurrent = Math.max(
        0,
        fromLane.plasmaCurrent - PROTOCOL_CONSTANTS.baseTxPlasma
      );
    }

    const sendBlock = this.spawnLabBlock({
      lane: fromLane,
      toLane,
      kind: 'send',
      blockType: 2,
      amountLabel: `${amt} ZNN`,
      tokenSymbol: 'ZNN',
      plasmaUsed: PROTOCOL_CONSTANTS.baseTxPlasma,
      isPow: false,
    });

    if (instantStep || this.paused) {
      this.materializeReceive({
        sendBlock,
        toLaneId: toLane.id,
        amountLabel: `${amt} ZNN`,
        tokenSymbol: 'ZNN',
        isContract: false,
      });
    } else {
      this.scheduleReceive(
        sendBlock,
        toLane.id,
        `${amt} ZNN`,
        'ZNN',
        false,
        0.72 + Math.random() * 0.4
      );
    }

    this.onAnnounce?.(
      `Feeless Send block created on ${fromLane.shortLabel}'s chain for ${amt} ZNN using 21,000 Plasma.`
    );
    this.emitSnapshot(true);
    return sendBlock;
  }

  public triggerBurst(): void {
    if (this.mode !== 'lab') return;
    const pairs: Array<[string, string, number]> = [
      ['alice', 'bob', 14.2],
      ['charlie', 'alice', 9.5],
      ['bob', 'charlie', 22.0],
      ['charlie', 'bob', 31.8],
      ['alice', 'charlie', 7.4],
    ];

    pairs.forEach(([from, to, amt], idx) => {
      const fromLane = this.getLane(from);
      const toLane = this.getLane(to);
      if (!fromLane || !toLane) return;
      const isPow =
        fromLane.id === 'alice' && fromLane.plasmaCurrent < PROTOCOL_CONSTANTS.baseTxPlasma;
      if (!isPow && fromLane.plasmaCurrent >= PROTOCOL_CONSTANTS.baseTxPlasma) {
        fromLane.plasmaCurrent = Math.max(
          0,
          fromLane.plasmaCurrent - PROTOCOL_CONSTANTS.baseTxPlasma
        );
      }
      const sendBlock = this.spawnLabBlock({
        lane: fromLane,
        toLane,
        kind: 'send',
        blockType: 2,
        amountLabel: `${amt} ZNN`,
        tokenSymbol: 'ZNN',
        plasmaUsed: isPow ? 0 : PROTOCOL_CONSTANTS.baseTxPlasma,
        isPow,
        extraOffset: idx * 14,
      });
      this.scheduleReceive(sendBlock, toLane.id, `${amt} ZNN`, 'ZNN', false, 0.5 + idx * 0.16);
    });

    this.onAnnounce?.(
      'Parallel burst of 5 feeless transactions dispatched across independent account chains.'
    );
    this.emitSnapshot(true);
  }

  public stepMomentum(): void {
    if (this.mode !== 'lab') return;
    const pendingReceives = this.scheduledReceives.splice(0);
    for (const r of pendingReceives) {
      this.materializeReceive(r);
    }
    if (this.pendingSlotBlockIds.length === 0) {
      const s = this.triggerUserSend('alice', 'bob', 18.5, true);
      if (s) {
        const due = this.scheduledReceives.splice(0);
        for (const r of due) this.materializeReceive(r);
      }
    }
    this.simTime += 0.6;
    this.momentumScrollPos += this.labMomentumInterval * this.momentumSpeed;
    for (const lane of this.lanes) {
      lane.scrollPos += lane.velocity * 1.4;
      if (lane.plasmaMax > 0) {
        lane.plasmaCurrent = Math.min(lane.plasmaMax, lane.plasmaCurrent + 12_000);
      }
    }
    for (const sp of this.sparks) sp.arrived = true;
    this.sparks = [];
    this.sealLabMomentum();
    this.onAnnounce?.(`Stepped simulation forward to Sim Momentum #${this.frontierHeight}.`);
    this.emitSnapshot(true);
  }

  private spawnLabBlock(opts: {
    lane: LaneState;
    toLane: LaneState;
    kind: BlockKind;
    blockType: number;
    amountLabel: string;
    tokenSymbol: string;
    plasmaUsed: number;
    isPow: boolean;
    fromBlockHash?: string;
    pairedBlockId?: string;
    note?: string;
    extraOffset?: number;
  }): AccountBlockNode {
    const lastX = opts.lane.blocks.at(-1)?.worldX ?? opts.lane.scrollPos - 64;
    const minGap = 50;
    const worldX = Math.max(opts.lane.scrollPos + (opts.extraOffset ?? 0), lastX + minGap);
    if (worldX > opts.lane.scrollPos) {
      opts.lane.scrollPos = worldX;
    }

    const hash = randomHash();
    const id = `ab-${this.blockSeq++}`;
    const lastHeight = opts.lane.blocks.at(-1)?.height ?? 0;

    const node: AccountBlockNode = {
      id,
      hash,
      shortHash: truncateHash(hash),
      kind: opts.kind,
      blockType: opts.blockType,
      laneId: opts.lane.id,
      address: opts.lane.address,
      addressLabel: opts.lane.label,
      toAddress: opts.toLane.address,
      toLabel: opts.toLane.label,
      height: lastHeight + 1,
      amountLabel: opts.amountLabel,
      tokenSymbol: opts.tokenSymbol,
      plasmaUsed: opts.plasmaUsed,
      isPow: opts.isPow,
      powDifficulty: opts.isPow ? PROTOCOL_CONSTANTS.powBaseDifficulty : 0,
      fromBlockHash: opts.fromBlockHash,
      pairedBlockId: opts.pairedBlockId,
      confirmations: 0,
      status: 'pending',
      worldX,
      bornAt: this.simTime,
      timestamp: Math.floor(Date.now() / 1000),
      isRealMainnet: false,
      note: opts.note,
    };

    opts.lane.blocks.push(node);
    if (opts.lane.blocks.length > 34) opts.lane.blocks.shift();

    const slotIdx = (this.pendingSlotBlockIds.length + this.sparks.length) % 18;
    this.sparks.push({
      id: `spark-${this.blockSeq++}`,
      blockId: node.id,
      laneId: opts.lane.id,
      sourceWorldX: worldX,
      bornAt: this.simTime,
      duration: 0.75 + Math.random() * 0.3,
      targetSlot: slotIdx,
      kind: opts.kind,
      arrived: false,
    });

    if (opts.kind !== 'contract' || !opts.note) {
      this.pushLog({
        kind: opts.kind,
        title: `${opts.kind === 'send' ? 'Send' : opts.kind === 'receive' ? 'Receive' : 'Contract'} · ${opts.amountLabel}`,
        detail: `${opts.lane.shortLabel} ${opts.kind === 'receive' ? '←' : '→'} ${opts.toLane.shortLabel} · ${opts.isPow ? 'PoW ($0)' : 'Plasma ($0)'}`,
        targetKind: 'account',
        targetId: node.id,
      });
    }

    return node;
  }

  private scheduleReceive(
    sendBlock: AccountBlockNode,
    toLaneId: string,
    amountLabel: string,
    tokenSymbol: string,
    isContract: boolean,
    delaySec: number
  ): void {
    this.arcs.push({
      id: `arc-${this.blockSeq++}`,
      sendBlockId: sendBlock.id,
      fromLaneId: sendBlock.laneId,
      toLaneId,
      sendWorldX: sendBlock.worldX,
      bornAt: this.simTime,
      duration: delaySec,
      delivered: false,
      kind: isContract ? 'contract' : 'transfer',
      amountLabel,
    });

    this.scheduledReceives.push({
      dueAt: this.simTime + delaySec,
      sendBlock,
      toLaneId,
      amountLabel,
      tokenSymbol,
      isContract,
    });
  }

  private materializeReceive(item: {
    sendBlock: AccountBlockNode;
    toLaneId: string;
    amountLabel: string;
    tokenSymbol: string;
    isContract?: boolean;
  }): void {
    const toLane = this.getLane(item.toLaneId);
    const fromLane = this.getLane(item.sendBlock.laneId);
    if (!toLane || !fromLane) return;

    const recvBlock = this.spawnLabBlock({
      lane: toLane,
      toLane: fromLane,
      kind: item.isContract ? 'contract' : 'receive',
      blockType: item.isContract ? 5 : 3,
      amountLabel: item.amountLabel,
      tokenSymbol: item.tokenSymbol,
      plasmaUsed: item.isContract ? 0 : PROTOCOL_CONSTANTS.baseTxPlasma,
      isPow: false,
      fromBlockHash: item.sendBlock.hash,
      pairedBlockId: item.sendBlock.id,
      note: item.isContract ? 'Plasma State Updated' : undefined,
    });

    item.sendBlock.pairedBlockId = recvBlock.id;

    const arc = this.arcs.find((a) => a.sendBlockId === item.sendBlock.id);
    if (arc) {
      arc.receiveBlockId = recvBlock.id;
      arc.delivered = true;
    }
  }

  private sealLabMomentum(): void {
    this.momentumClock = 0;
    this.frontierHeight += 1;
    const pillar = LAB_PILLARS[this.pillarCursor++ % LAB_PILLARS.length];
    const hash = randomHash();
    const momId = `sim-mom-${this.frontierHeight}`;

    for (const lane of this.lanes) {
      for (const b of lane.blocks) {
        if (b.status === 'anchored' || b.status === 'confirmed') {
          b.confirmations += 1;
          if (b.status === 'anchored') {
            b.status = 'confirmed';
            b.confirmedAt = this.simTime;
          }
        }
      }
    }

    const anchoredIds = Array.from(new Set(this.pendingSlotBlockIds));
    for (const lane of this.lanes) {
      for (const b of lane.blocks) {
        if (b.status === 'pending' && this.simTime - b.bornAt > 0.35) {
          if (!anchoredIds.includes(b.id)) anchoredIds.push(b.id);
        }
      }
    }

    for (const bid of anchoredIds) {
      const b = this.findAccountBlock(bid);
      if (b && b.status === 'pending') {
        b.status = 'anchored';
        b.momentumHeight = this.frontierHeight;
        b.momentumHash = hash;
        b.momentumId = momId;
        b.confirmations = 1;
      }
    }

    this.pendingSlotBlockIds = [];

    const stepX = this.labMomentumInterval * this.momentumSpeed;
    const prevX = this.momentums.at(-1)?.worldX ?? this.momentumScrollPos - stepX;
    const worldX = Math.max(this.momentumScrollPos, prevX + stepX);
    this.momentumScrollPos = worldX;

    const mom: MomentumNode = {
      id: momId,
      height: this.frontierHeight,
      hash,
      shortHash: truncateHash(hash),
      previousHash: this.momentums.at(-1)?.hash ?? randomHash(),
      changesHash: randomHash(),
      producerAddress: pillar.address,
      producerName: pillar.name,
      timestamp: Math.floor(Date.now() / 1000),
      latencySec: this.labMomentumInterval,
      anchoredBlockIds: anchoredIds,
      anchoredCount: anchoredIds.length,
      worldX,
      bornAt: this.simTime,
      isRealMainnet: false,
    };

    this.momentums.push(mom);
    if (this.momentums.length > 26) this.momentums.shift();

    this.pushLog({
      kind: 'momentum',
      title: `Sim Momentum #${mom.height}`,
      detail:
        mom.anchoredCount > 0
          ? `${mom.producerName} · ${mom.anchoredCount} anchored · Sim`
          : `${mom.producerName} · Heartbeat (0 txs) · Sim`,
      targetKind: 'momentum',
      targetId: mom.id,
    });
  }

  private pruneStaleArcs(): void {
    if (this.arcs.length === 0) return;
    const liveIds = new Set<string>();
    for (const lane of this.lanes) {
      for (const b of lane.blocks) {
        liveIds.add(b.id);
      }
    }
    this.arcs = this.arcs.filter((arc) => {
      if (!liveIds.has(arc.sendBlockId)) return false;
      if (arc.delivered && arc.receiveBlockId && !liveIds.has(arc.receiveBlockId)) {
        return false;
      }
      return true;
    });
    if (this.arcs.length > MAX_PERSISTENT_ARCS) {
      this.arcs = this.arcs.slice(-MAX_PERSISTENT_ARCS);
    }
  }

  public tick(rawDt: number): void {
    if (this.paused) return;
    const mult = this.mode === 'lab' ? this.speed : 1;
    const dt = Math.min(0.05, rawDt) * mult;
    this.simTime += dt;

    // Scroll Momentum rail smoothly
    if (this.mode === 'lab') {
      this.momentumScrollPos += this.momentumSpeed * dt;
      this.momentumClock += dt;
    } else {
      // Live mainnet: gentle bounded drift proportional to 10s cadence so cards glide cleanly
      const headMom = this.momentums.at(-1);
      const maxDrift = headMom ? headMom.worldX + LIVE_MOMENTUM_STEP_X * 0.72 : this.momentumScrollPos;
      this.momentumScrollPos = Math.min(
        maxDrift,
        this.momentumScrollPos + (LIVE_MOMENTUM_STEP_X / this.liveMomentumInterval) * dt
      );
      this.momentumClock = Math.min(this.liveMomentumInterval, this.momentumClock + dt);
    }

    // Update each account-chain lane independently (Zenon async Block-Lattice)
    for (const lane of this.lanes) {
      if (this.mode === 'lab') {
        lane.velTimer -= dt;
        if (lane.velTimer <= 0) {
          lane.targetVelocity =
            lane.role === 'contract'
              ? 22 + Math.random() * 14
              : 28 + Math.random() * 28;
          lane.velTimer = 2.0 + Math.random() * 2.5;
        }
        lane.velocity += (lane.targetVelocity - lane.velocity) * Math.min(1, dt * 1.8);
      }
      lane.scrollPos += lane.velocity * dt;

      // Regenerate Plasma smoothly on fused lanes
      if (lane.plasmaMax > 0 && lane.plasmaCurrent < lane.plasmaMax) {
        const regenPerSec = Math.max(4_500, lane.plasmaMax / 5.5);
        lane.plasmaCurrent = Math.min(lane.plasmaMax, lane.plasmaCurrent + regenPerSec * dt);
      }

      // Advance client-side PoW computation on Alice when QSR = 0
      if (lane.powActive) {
        lane.powProgress += dt / 1.2;
        if (lane.powProgress >= 1) {
          lane.powActive = false;
          lane.powProgress = 0;
          const bob = this.getLane('bob');
          if (bob) {
            const amt = +(6 + Math.random() * 24).toFixed(1);
            const sb = this.spawnLabBlock({
              lane,
              toLane: bob,
              kind: 'send',
              blockType: 2,
              amountLabel: `${amt} ZNN`,
              tokenSymbol: 'ZNN',
              plasmaUsed: 0,
              isPow: true,
              note: 'PoW anti-spam ($0 fee)',
            });
            this.scheduleReceive(sb, bob.id, `${amt} ZNN`, 'ZNN', false, 0.78);
          }
          this.powQueueCount = Math.max(0, this.powQueueCount - 1);
          if (this.powQueueCount > 0) {
            lane.powActive = true;
            lane.powProgress = 0;
          }
        }
      }
    }

    // Materialize due async Receives
    if (this.scheduledReceives.length > 0) {
      const stillPending: typeof this.scheduledReceives = [];
      for (const item of this.scheduledReceives) {
        if (this.simTime >= item.dueAt) {
          this.materializeReceive(item);
        } else {
          stillPending.push(item);
        }
      }
      this.scheduledReceives = stillPending;
    }

    // Advance anchoring sparks into the pending Momentum box
    this.sparks = this.sparks.filter((sp) => {
      if (this.simTime - sp.bornAt >= sp.duration) {
        if (!this.pendingSlotBlockIds.includes(sp.blockId)) {
          this.pendingSlotBlockIds.push(sp.blockId);
        }
        return false;
      }
      return true;
    });

    // Keep persistent Send→Receive arcs as long as their blocks are alive on canvas
    this.pruneStaleArcs();

    // Lab mode ambient async network activity + Momentum seal cadence
    if (this.mode === 'lab') {
      this.ambientTimer -= dt;
      if (this.ambientTimer <= 0) {
        this.ambientTimer = 1.65 + Math.random() * 1.4;
        this.spawnAmbientLabTx();
      }
      if (this.momentumClock >= this.labMomentumInterval) {
        this.sealLabMomentum();
      }
    }

    // Sync Preact UI ONLY when discrete UI state changes (block spawn/seal, Plasma integer step, or 1Hz countdown)
    this.emitSnapshot(false);
  }

  private spawnAmbientLabTx(): void {
    const routes: Array<[string, string, boolean]> = [
      ['bob', 'charlie', false],
      ['charlie', 'bob', false],
      ['charlie', 'embedded', true],
      ['bob', 'alice', false],
    ];
    const [fromId, toId, isContract] = routes[Math.floor(Math.random() * routes.length)];
    const fromLane = this.getLane(fromId);
    const toLane = this.getLane(toId);
    if (!fromLane || !toLane) return;

    const amt = isContract
      ? `${10 + Math.floor(Math.random() * 4) * 10} QSR`
      : `${+(3 + Math.random() * 35).toFixed(1)} ZNN`;
    const sym = isContract ? 'QSR' : 'ZNN';
    const sendBlock = this.spawnLabBlock({
      lane: fromLane,
      toLane,
      kind: isContract ? 'contract' : 'send',
      blockType: 2,
      amountLabel: amt,
      tokenSymbol: sym,
      plasmaUsed: isContract ? 52_500 : PROTOCOL_CONSTANTS.baseTxPlasma,
      isPow: false,
      note: isContract ? 'Stake / Plasma Call' : undefined,
    });
    this.scheduleReceive(sendBlock, toLane.id, amt, sym, isContract, 0.7 + Math.random() * 0.45);
  }

  private pushLog(entry: Omit<ActivityLogEntry, 'id' | 'timestamp'>): void {
    this.activityLog.unshift({
      ...entry,
      id: `log-${this.blockSeq++}`,
      timestamp: Date.now(),
    });
    if (this.activityLog.length > 10) {
      this.activityLog.length = 10;
    }
    this.logVersion += 1;
  }

  private computeUiSignature(): string {
    const alice = this.getLane('alice');
    let totalBlocks = 0;
    for (const l of this.lanes) totalBlocks += l.blocks.length;
    const plasmaK = Math.round((alice?.plasmaCurrent ?? 0) / 1000);
    const plasmaPct =
      alice && alice.plasmaMax > 0
        ? Math.round((alice.plasmaCurrent / alice.plasmaMax) * 100)
        : 0;
    const countdownWhole = Math.ceil(Math.max(0, this.momentumInterval - this.momentumClock));
    const pending = this.pendingSlotBlockIds.length + this.sparks.length;

    return [
      this.mode,
      this.paused ? 1 : 0,
      this.speed,
      alice?.fusedQsr ?? 0,
      plasmaK,
      plasmaPct,
      alice?.powActive ? 1 : 0,
      this.frontierHeight,
      countdownWhole,
      pending,
      totalBlocks,
      this.recentMainnetBlockCount,
      this.logVersion,
    ].join('|');
  }

  public getSnapshot(): EngineSnapshot {
    const alice = this.getLane('alice');
    let totalBlocks = 0;
    for (const l of this.lanes) totalBlocks += l.blocks.length;

    return {
      mode: this.mode,
      paused: this.paused,
      speed: this.speed,
      aliceFusedQsr: alice?.fusedQsr ?? 0,
      alicePlasmaCurrent: Math.round(alice?.plasmaCurrent ?? 0),
      alicePlasmaMax: Math.round(alice?.plasmaMax ?? 0),
      alicePowActive: alice?.powActive ?? false,
      frontierHeight: this.frontierHeight,
      countdownSec: Math.ceil(Math.max(0, this.momentumInterval - this.momentumClock)),
      momentumIntervalSec: this.momentumInterval,
      pendingCount: this.pendingSlotBlockIds.length + this.sparks.length,
      totalBlocksVisualized: totalBlocks,
      recentMainnetBlockCount: this.recentMainnetBlockCount,
      activityLog: [...this.activityLog],
    };
  }

  public emitSnapshot(force: boolean): void {
    const sig = this.computeUiSignature();
    if (force || sig !== this.lastUiSignature) {
      this.lastUiSignature = sig;
      this.onSnapshot?.(this.getSnapshot());
    }
  }
}
