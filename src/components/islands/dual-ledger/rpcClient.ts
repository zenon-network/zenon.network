import { PROTOCOL_CONSTANTS, RPC_ENDPOINTS } from '../../../data/links';
import type {
  HydratedMainnetData,
  LiveConnectionState,
  NetworkHeartbeat,
  PillarMeta,
  RpcAccountBlockRaw,
  RpcDetailedMomentumRaw,
  RpcMomentumRaw,
} from './types';

const ZNN_ZTS = 'zts1znnxxxxxxxxxxxxx9z4ulx';
const QSR_ZTS = 'zts1qsrxxxxxxxxxxxxxmrhjll';
const EMPTY_ZTS = 'zts1qqqqqqqqqqqqqqqqtq587y';

const EMBEDDED_LABELS: Record<string, string> = {
  [PROTOCOL_CONSTANTS.embeddedContracts.pillar]: 'Pillar Contract',
  [PROTOCOL_CONSTANTS.embeddedContracts.stake]: 'Stake Contract',
  [PROTOCOL_CONSTANTS.embeddedContracts.plasma]: 'Plasma Contract',
  [PROTOCOL_CONSTANTS.embeddedContracts.sentinel]: 'Sentinel Contract',
  [PROTOCOL_CONSTANTS.embeddedContracts.token]: 'ZTS Token Contract',
  [PROTOCOL_CONSTANTS.embeddedContracts.accelerator]: 'Accelerator-Z',
  [PROTOCOL_CONSTANTS.embeddedContracts.spork]: 'Spork Contract',
  [PROTOCOL_CONSTANTS.embeddedContracts.swap]: 'Swap Contract',
  [PROTOCOL_CONSTANTS.embeddedContracts.bridge]: 'Bridge Contract',
  [PROTOCOL_CONSTANTS.embeddedContracts.liquidity]: 'Liquidity Contract',
  [PROTOCOL_CONSTANTS.embeddedContracts.htlc]: 'HTLC Contract',
};

let cachedPillarMap: Map<string, PillarMeta> | null = null;
let cachedPillarFetchedAt = 0;
const PILLAR_CACHE_TTL_MS = 10 * 60 * 1000;

export function truncateAddress(addr: string): string {
  if (!addr || addr.length < 14) return addr || 'z1q…';
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

export function truncateHash(hash: string): string {
  if (!hash || hash.length < 14) return hash || '0000…0000';
  return `${hash.slice(0, 8)}…${hash.slice(-6)}`;
}

export function isEmbeddedAddress(addr: string): boolean {
  return addr.startsWith('z1qxemdeddedx') || addr in EMBEDDED_LABELS;
}

export function resolveAddressLabel(
  addr: string,
  pillarMap?: Map<string, PillarMeta>
): string {
  if (!addr) return 'Unknown';
  if (addr in EMBEDDED_LABELS) return EMBEDDED_LABELS[addr];
  if (addr.startsWith('z1qxemdeddedx')) return 'Embedded Contract';
  if (pillarMap) {
    const byProd = pillarMap.get(addr);
    if (byProd) return byProd.name;
    for (const p of pillarMap.values()) {
      if (p.ownerAddress === addr) return `${p.name} (Owner)`;
    }
  }
  return truncateAddress(addr);
}

export function formatTokenAmount(block: RpcAccountBlockRaw): {
  amountLabel: string;
  tokenSymbol: string;
} {
  const symbol =
    block.token?.symbol ||
    (block.tokenStandard === ZNN_ZTS
      ? 'ZNN'
      : block.tokenStandard === QSR_ZTS
        ? 'QSR'
        : block.tokenStandard === EMPTY_ZTS
          ? 'CALL'
          : 'ZTS');
  const decimals = block.token?.decimals ?? 8;
  const rawStr = block.amount ?? '0';
  if (!rawStr || rawStr === '0') {
    return {
      amountLabel: symbol === 'CALL' ? 'Contract Call' : `0 ${symbol}`,
      tokenSymbol: symbol,
    };
  }
  try {
    const val = BigInt(rawStr);
    const divisor = BigInt(10) ** BigInt(decimals);
    const whole = val / divisor;
    const frac = val % divisor;
    const fracStr = frac.toString().padStart(decimals, '0').slice(0, 2).replace(/0+$/, '');
    const formatted = fracStr
      ? `${whole.toLocaleString('en-US')}.${fracStr}`
      : whole.toLocaleString('en-US');
    return { amountLabel: `${formatted} ${symbol}`, tokenSymbol: symbol };
  } catch {
    return { amountLabel: `${rawStr} ${symbol}`, tokenSymbol: symbol };
  }
}

async function httpRpcCall<T>(
  url: string,
  method: string,
  params: unknown[] = [],
  timeoutMs = 4500,
  signal?: AbortSignal
): Promise<{ result: T; latencyMs: number }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const onParentAbort = () => controller.abort();
  signal?.addEventListener('abort', onParentAbort, { once: true });

  const t0 = performance.now();
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as { result?: T; error?: { message?: string } };
    if (data.error) throw new Error(data.error.message || 'RPC error');
    if (data.result === undefined) throw new Error('Empty RPC result');
    return { result: data.result, latencyMs: Math.round(performance.now() - t0) };
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onParentAbort);
  }
}

export async function rpcWithFailover<T>(
  method: string,
  params: unknown[] = [],
  signal?: AbortSignal
): Promise<{ result: T; endpointName: string; url: string; latencyMs: number }> {
  let lastErr: unknown;
  for (const ep of RPC_ENDPOINTS.http) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    try {
      const { result, latencyMs } = await httpRpcCall<T>(ep.url, method, params, 4500, signal);
      return { result, endpointName: ep.name, url: ep.url, latencyMs };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr ?? new Error('All Zenon RPC endpoints unreachable');
}

export const BASELINE_HEARTBEAT: NetworkHeartbeat = {
  height: 14_743_556,
  pillarCount: 98,
  sentinelCount: 226,
  endpointName: 'baseline',
  latencyMs: null,
  source: 'baseline',
  updatedAt: Date.now(),
};

export async function fetchNetworkHeartbeat(signal?: AbortSignal): Promise<NetworkHeartbeat> {
  try {
    const frontier = await rpcWithFailover<RpcMomentumRaw>(
      'ledger.getFrontierMomentum',
      [],
      signal
    );
    const [pillarsRes, sentinelsRes] = await Promise.allSettled([
      httpRpcCall<{ count: number }>(frontier.url, 'embedded.pillar.getAll', [0, 1], 4000, signal),
      httpRpcCall<{ count: number }>(
        frontier.url,
        'embedded.sentinel.getAllActive',
        [0, 1],
        4000,
        signal
      ),
    ]);

    return {
      height: frontier.result.height,
      pillarCount:
        pillarsRes.status === 'fulfilled'
          ? pillarsRes.value.result.count
          : BASELINE_HEARTBEAT.pillarCount,
      sentinelCount:
        sentinelsRes.status === 'fulfilled'
          ? sentinelsRes.value.result.count
          : BASELINE_HEARTBEAT.sentinelCount,
      endpointName: frontier.endpointName,
      latencyMs: frontier.latencyMs,
      source: 'live',
      updatedAt: Date.now(),
    };
  } catch {
    return { ...BASELINE_HEARTBEAT, updatedAt: Date.now() };
  }
}

export async function fetchPillarDirectory(
  signal?: AbortSignal
): Promise<Map<string, PillarMeta>> {
  if (cachedPillarMap && Date.now() - cachedPillarFetchedAt < PILLAR_CACHE_TTL_MS) {
    return cachedPillarMap;
  }
  const map = new Map<string, PillarMeta>();
  try {
    const { result } = await rpcWithFailover<{
      count: number;
      list: Array<{
        name: string;
        rank: number;
        ownerAddress: string;
        producerAddress: string;
      }>;
    }>('embedded.pillar.getAll', [0, 120], signal);

    for (const p of result.list || []) {
      const meta: PillarMeta = {
        name: p.name,
        rank: p.rank,
        ownerAddress: p.ownerAddress,
        producerAddress: p.producerAddress,
      };
      map.set(p.producerAddress, meta);
    }
    cachedPillarMap = map;
    cachedPillarFetchedAt = Date.now();
  } catch {
    // Return empty map gracefully; addresses will still truncate cleanly.
  }
  return map;
}

export async function hydrateRecentMainnet(
  signal?: AbortSignal
): Promise<HydratedMainnetData> {
  const frontier = await rpcWithFailover<RpcMomentumRaw>(
    'ledger.getFrontierMomentum',
    [],
    signal
  );
  const H = frontier.result.height;
  const startLatest = Math.max(1, H - 11);

  // Batch 1: latest 12 momentums for the bottom Momentum rail
  const latestRes = await httpRpcCall<{ list: RpcDetailedMomentumRaw[] }>(
    frontier.url,
    'ledger.getDetailedMomentumsByHeight',
    [startLatest, 12],
    5500,
    signal
  );

  const momentums = (latestRes.result.list || []).sort(
    (a, b) => a.momentum.height - b.momentum.height
  );

  const recentBlocks: HydratedMainnetData['recentBlocks'] = [];
  const collectBlocks = (items: RpcDetailedMomentumRaw[]) => {
    for (const item of items) {
      if (!item.blocks || item.blocks.length === 0) continue;
      for (const b of item.blocks) {
        recentBlocks.push({
          block: b,
          momentumHeight: item.momentum.height,
          momentumHash: item.momentum.hash,
          momentumTimestamp: item.momentum.timestamp,
        });
      }
    }
  };

  collectBlocks(momentums);

  // Mainnet has ~4.5% non-empty momentums; do up to 2 fast reverse scans of 100 momentums
  // so upper Block-Lattice lanes are immediately populated with genuine recent mainnet txs!
  if (recentBlocks.length < 7) {
    const scanOffsets = [
      { start: Math.max(1, startLatest - 100), count: 100 },
      { start: Math.max(1, startLatest - 200), count: 100 },
    ];
    for (const scan of scanOffsets) {
      if (recentBlocks.length >= 9 || signal?.aborted) break;
      try {
        const res = await httpRpcCall<{ list: RpcDetailedMomentumRaw[] }>(
          frontier.url,
          'ledger.getDetailedMomentumsByHeight',
          [scan.start, scan.count],
          5500,
          signal
        );
        collectBlocks(res.result.list || []);
      } catch {
        break;
      }
    }
  }

  recentBlocks.sort((a, b) => a.momentumHeight - b.momentumHeight);

  return {
    frontierHeight: H,
    momentums,
    recentBlocks: recentBlocks.slice(-12),
    endpointName: frontier.endpointName,
    latencyMs: frontier.latencyMs,
  };
}

export interface LiveStreamCallbacks {
  onStateChange: (state: LiveConnectionState) => void;
  onMomentum: (detailed: RpcDetailedMomentumRaw) => void;
}

export class LiveMainnetStream {
  private ws: WebSocket | null = null;
  private pollTimer: number | null = null;
  private disposed = false;
  private lastHeight: number;
  private abortController = new AbortController();
  private callbacks: LiveStreamCallbacks;
  private pendingDetailRequests = new Map<number, (detailed: RpcDetailedMomentumRaw | null) => void>();
  private nextReqId = 10;

  constructor(initialHeight: number, callbacks: LiveStreamCallbacks) {
    this.lastHeight = initialHeight;
    this.callbacks = callbacks;
  }

  public async start(): Promise<void> {
    if (this.disposed) return;

    for (const ep of RPC_ENDPOINTS.wss) {
      if (this.disposed) return;
      this.callbacks.onStateChange({
        status: 'connecting',
        endpointName: ep.name,
        latencyMs: null,
        message: `Connecting WSS (${ep.name})…`,
      });
      const connected = await this.tryConnectWss(ep.url, ep.name);
      if (connected) return;
    }

    // Both WSS endpoints failed or blocked -> graceful HTTP polling fallback
    this.startHttpPolling();
  }

  private tryConnectWss(url: string, name: string): Promise<boolean> {
    return new Promise((resolve) => {
      if (this.disposed) {
        resolve(false);
        return;
      }
      let settled = false;
      const t0 = performance.now();
      let ws: WebSocket;
      try {
        ws = new WebSocket(url);
      } catch {
        resolve(false);
        return;
      }

      const timeout = window.setTimeout(() => {
        if (!settled) {
          settled = true;
          try {
            ws.close();
          } catch {
            // ignore
          }
          resolve(false);
        }
      }, 4500);

      ws.addEventListener('open', () => {
        if (this.disposed) {
          ws.close();
          return;
        }
        window.clearTimeout(timeout);
        if (!settled) {
          settled = true;
          this.ws = ws;
          const latencyMs = Math.round(performance.now() - t0);
          ws.send(
            JSON.stringify({
              jsonrpc: '2.0',
              id: 1,
              method: 'ledger.subscribe',
              params: ['momentums'],
            })
          );
          ws.send(
            JSON.stringify({
              jsonrpc: '2.0',
              id: 2,
              method: 'ledger.subscribe',
              params: ['allAccountBlocks'],
            })
          );
          this.callbacks.onStateChange({
            status: 'wss',
            endpointName: name,
            latencyMs,
            message: null,
          });
          resolve(true);
        }
      });

      ws.addEventListener('message', (ev) => {
        if (this.disposed) return;
        try {
          const msg = JSON.parse(String(ev.data)) as {
            id?: number;
            method?: string;
            result?: { list?: RpcDetailedMomentumRaw[] };
            params?: {
              result?: Array<{ height?: number; hash?: string }>;
            };
          };

          // Handle direct response to our detailed momentum lookup
          if (typeof msg.id === 'number' && this.pendingDetailRequests.has(msg.id)) {
            const resolver = this.pendingDetailRequests.get(msg.id)!;
            this.pendingDetailRequests.delete(msg.id);
            const detailed = msg.result?.list?.[0] ?? null;
            resolver(detailed);
            return;
          }

          // Handle live momentum subscription push
          if (msg.method === 'ledger.subscription' && Array.isArray(msg.params?.result)) {
            const first = msg.params.result[0];
            if (first && typeof first.height === 'number' && !('blockType' in first)) {
              const height = first.height;
              if (height > this.lastHeight) {
                this.lastHeight = height;
                void this.fetchAndEmitDetailed(height);
              }
            }
          }
        } catch {
          // Ignore malformed frames
        }
      });

      ws.addEventListener('error', () => {
        window.clearTimeout(timeout);
        if (!settled) {
          settled = true;
          resolve(false);
        }
      });

      ws.addEventListener('close', () => {
        window.clearTimeout(timeout);
        if (!settled) {
          settled = true;
          resolve(false);
          return;
        }
        if (!this.disposed && this.ws === ws) {
          this.ws = null;
          // Seamlessly fall back to HTTP polling on unexpected disconnect
          this.startHttpPolling();
        }
      });
    });
  }

  private async fetchAndEmitDetailed(height: number): Promise<void> {
    if (this.disposed) return;

    // Prefer fetching over existing open WebSocket to avoid extra HTTP round-trip
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      const reqId = this.nextReqId++;
      const detailed = await new Promise<RpcDetailedMomentumRaw | null>((resolve) => {
        const timer = window.setTimeout(() => {
          this.pendingDetailRequests.delete(reqId);
          resolve(null);
        }, 3500);
        this.pendingDetailRequests.set(reqId, (val) => {
          window.clearTimeout(timer);
          resolve(val);
        });
        try {
          this.ws?.send(
            JSON.stringify({
              jsonrpc: '2.0',
              id: reqId,
              method: 'ledger.getDetailedMomentumsByHeight',
              params: [height, 1],
            })
          );
        } catch {
          window.clearTimeout(timer);
          this.pendingDetailRequests.delete(reqId);
          resolve(null);
        }
      });
      if (detailed && !this.disposed) {
        this.callbacks.onMomentum(detailed);
        return;
      }
    }

    // Fallback to HTTP RPC
    try {
      const { result } = await rpcWithFailover<{ list: RpcDetailedMomentumRaw[] }>(
        'ledger.getDetailedMomentumsByHeight',
        [height, 1],
        this.abortController.signal
      );
      if (result.list?.[0] && !this.disposed) {
        this.callbacks.onMomentum(result.list[0]);
      }
    } catch {
      // ignore transient failure; next momentum tick recovers
    }
  }

  private startHttpPolling(): void {
    if (this.disposed) return;
    let consecutiveErrors = 0;

    const poll = async () => {
      if (this.disposed) return;
      try {
        const frontier = await rpcWithFailover<RpcMomentumRaw>(
          'ledger.getFrontierMomentum',
          [],
          this.abortController.signal
        );
        consecutiveErrors = 0;
        this.callbacks.onStateChange({
          status: 'http-poll',
          endpointName: frontier.endpointName,
          latencyMs: frontier.latencyMs,
          message: 'WSS unavailable — streaming via HTTPS RPC polling',
        });

        if (frontier.result.height > this.lastHeight) {
          const count = Math.min(3, frontier.result.height - this.lastHeight);
          const start = frontier.result.height - count + 1;
          const res = await httpRpcCall<{ list: RpcDetailedMomentumRaw[] }>(
            frontier.url,
            'ledger.getDetailedMomentumsByHeight',
            [start, count],
            4500,
            this.abortController.signal
          );
          this.lastHeight = frontier.result.height;
          for (const item of res.result.list || []) {
            if (!this.disposed) this.callbacks.onMomentum(item);
          }
        }
      } catch {
        consecutiveErrors++;
        if (consecutiveErrors >= 2 && !this.disposed) {
          this.callbacks.onStateChange({
            status: 'fallback',
            endpointName: 'offline',
            latencyMs: null,
            message: 'Mainnet RPC unreachable — switched smoothly to Interactive Lab',
          });
          this.dispose();
          return;
        }
      }
      if (!this.disposed) {
        this.pollTimer = window.setTimeout(() => void poll(), 5000);
      }
    };

    void poll();
  }

  public dispose(): void {
    this.disposed = true;
    this.abortController.abort();
    if (this.pollTimer !== null) {
      window.clearTimeout(this.pollTimer);
      this.pollTimer = null;
    }
    if (this.ws) {
      try {
        this.ws.close();
      } catch {
        // ignore
      }
      this.ws = null;
    }
    this.pendingDetailRequests.clear();
  }
}
