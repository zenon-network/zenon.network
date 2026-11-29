import { RPC_ENDPOINTS } from '../data/links';

export type HeartbeatStatus = 'connecting' | 'live' | 'offline';

export interface MainnetHeartbeat {
  status: HeartbeatStatus;
  height: number | null;
  pillarCount: number | null;
  sentinelCount: number | null;
  endpointName: string;
  endpointHost: string;
  latencyMs: number | null;
  isLive: boolean;
  updatedAt: number | null;
}

interface JsonRpcResponse<T> {
  jsonrpc?: string;
  id?: number;
  result?: T;
  error?: { code?: number; message?: string };
}

interface FrontierMomentumResult {
  height: number;
  timestamp: number;
  hash: string;
}

interface CountResult {
  count: number;
}

export const HEARTBEAT_TTL_MS = 30_000;
const COUNTS_TTL_MS = 5 * 60_000;
const DEFAULT_TIMEOUT_MS = 4_500;
const SESSION_CACHE_KEY = 'zenon_mainnet_heartbeat_v1';

interface PersistedHeartbeat {
  heartbeat: MainnetHeartbeat;
  lastSuccessAt: number;
  lastCountsAt: number;
}

function loadSessionHeartbeat(): PersistedHeartbeat | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedHeartbeat>;
    if (
      !parsed.heartbeat ||
      !parsed.heartbeat.isLive ||
      typeof parsed.lastSuccessAt !== 'number'
    ) {
      return null;
    }
    if (Date.now() - parsed.lastSuccessAt > COUNTS_TTL_MS) return null;
    return {
      heartbeat: parsed.heartbeat,
      lastSuccessAt: parsed.lastSuccessAt,
      lastCountsAt: typeof parsed.lastCountsAt === 'number' ? parsed.lastCountsAt : 0,
    };
  } catch {
    return null;
  }
}

function saveSessionHeartbeat(
  heartbeat: MainnetHeartbeat,
  successAt: number,
  countsAt: number
): void {
  if (typeof window === 'undefined' || !heartbeat.isLive) return;
  try {
    const payload: PersistedHeartbeat = {
      heartbeat,
      lastSuccessAt: successAt,
      lastCountsAt: countsAt,
    };
    window.sessionStorage.setItem(SESSION_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota / privacy errors
  }
}

export const INITIAL_HEARTBEAT: MainnetHeartbeat = {
  status: 'connecting',
  height: null,
  pillarCount: null,
  sentinelCount: null,
  endpointName: '',
  endpointHost: 'Querying RPC…',
  latencyMs: null,
  isLive: false,
  updatedAt: null,
};

export const OFFLINE_HEARTBEAT: MainnetHeartbeat = {
  status: 'offline',
  height: null,
  pillarCount: null,
  sentinelCount: null,
  endpointName: 'offline',
  endpointHost: 'RPC unavailable',
  latencyMs: null,
  isLive: false,
  updatedAt: null,
};

function hostFromUrl(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

const HTTP_NODES = RPC_ENDPOINTS.http.map((ep) => ({
  name: ep.name,
  host: hostFromUrl(ep.url),
  url: ep.url,
}));

const restoredSession = loadSessionHeartbeat();
let preferredNodeIdx = 0;
let cachedHeartbeat: MainnetHeartbeat = restoredSession?.heartbeat ?? INITIAL_HEARTBEAT;
let lastSuccessAt = restoredSession?.lastSuccessAt ?? 0;
let lastCountsAt = restoredSession?.lastCountsAt ?? 0;
let inflightPromise: Promise<MainnetHeartbeat> | null = null;
const listeners = new Set<(hb: MainnetHeartbeat) => void>();

function notifyListeners(hb: MainnetHeartbeat): void {
  cachedHeartbeat = hb;
  if (hb.isLive) {
    saveSessionHeartbeat(hb, lastSuccessAt, lastCountsAt);
  }
  for (const listener of listeners) {
    try {
      listener(hb);
    } catch {
      // Isolate subscriber errors
    }
  }
}

export function getCachedHeartbeat(): MainnetHeartbeat {
  return cachedHeartbeat;
}

export function subscribeMainnetHeartbeat(
  listener: (hb: MainnetHeartbeat) => void
): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function publishExternalHeartbeatUpdate(update: {
  height?: number;
  pillarCount?: number;
  sentinelCount?: number;
  endpointName?: string;
  endpointHost?: string;
  latencyMs?: number | null;
}): void {
  const now = Date.now();
  const nextHeight =
    typeof update.height === 'number' && Number.isFinite(update.height) && update.height > 0
      ? Math.max(cachedHeartbeat.height ?? 0, update.height)
      : cachedHeartbeat.height;
  const nextPillars =
    typeof update.pillarCount === 'number' &&
    Number.isFinite(update.pillarCount) &&
    update.pillarCount > 0
      ? update.pillarCount
      : cachedHeartbeat.pillarCount;
  const nextSentinels =
    typeof update.sentinelCount === 'number' &&
    Number.isFinite(update.sentinelCount) &&
    update.sentinelCount > 0
      ? update.sentinelCount
      : cachedHeartbeat.sentinelCount;

  if (nextHeight === null) return;

  const matchedNode = update.endpointName
    ? HTTP_NODES.find((n) => n.name === update.endpointName || n.host === update.endpointName)
    : undefined;

  lastSuccessAt = now;
  if (typeof update.pillarCount === 'number' && update.pillarCount > 0) {
    lastCountsAt = now;
  }

  notifyListeners({
    status: 'live',
    height: nextHeight,
    pillarCount: nextPillars,
    sentinelCount: nextSentinels,
    endpointName: matchedNode?.name ?? update.endpointName ?? cachedHeartbeat.endpointName,
    endpointHost:
      update.endpointHost ??
      matchedNode?.host ??
      (cachedHeartbeat.isLive ? cachedHeartbeat.endpointHost : HTTP_NODES[0].host),
    latencyMs: update.latencyMs ?? cachedHeartbeat.latencyMs,
    isLive: true,
    updatedAt: now,
  });
}

export async function httpRpcCall<T>(
  url: string,
  method: string,
  params: unknown[] = [],
  timeoutMs = DEFAULT_TIMEOUT_MS,
  signal?: AbortSignal
): Promise<{ result: T; latencyMs: number }> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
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
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const payload = (await res.json()) as JsonRpcResponse<T>;
    if (payload.error || payload.result === undefined) {
      throw new Error(payload.error?.message || 'Invalid RPC payload');
    }
    return { result: payload.result, latencyMs: Math.round(performance.now() - t0) };
  } finally {
    window.clearTimeout(timer);
    signal?.removeEventListener('abort', onParentAbort);
  }
}

export async function rpcWithFailover<T>(
  method: string,
  params: unknown[] = [],
  signal?: AbortSignal,
  timeoutMs = DEFAULT_TIMEOUT_MS
): Promise<{
  result: T;
  endpointName: string;
  endpointHost: string;
  url: string;
  latencyMs: number;
}> {
  let lastErr: unknown;
  const total = HTTP_NODES.length;

  for (let offset = 0; offset < total; offset++) {
    if (signal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }
    const idx = (preferredNodeIdx + offset) % total;
    const node = HTTP_NODES[idx];
    try {
      const { result, latencyMs } = await httpRpcCall<T>(
        node.url,
        method,
        params,
        timeoutMs,
        signal
      );
      preferredNodeIdx = idx;
      return {
        result,
        endpointName: node.name,
        endpointHost: node.host,
        url: node.url,
        latencyMs,
      };
    } catch (err) {
      lastErr = err;
    }
  }

  throw lastErr ?? new Error('All Zenon RPC endpoints unreachable');
}

function awaitWithSignal<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return promise;
  if (signal.aborted) {
    return Promise.reject(new DOMException('Aborted', 'AbortError'));
  }
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(new DOMException('Aborted', 'AbortError'));
    signal.addEventListener('abort', onAbort, { once: true });
    promise.then(
      (val) => {
        signal.removeEventListener('abort', onAbort);
        resolve(val);
      },
      (err) => {
        signal.removeEventListener('abort', onAbort);
        reject(err);
      }
    );
  });
}

async function runHeartbeatFetch(needCounts: boolean): Promise<MainnetHeartbeat> {
  try {
    const frontier = await rpcWithFailover<FrontierMomentumResult>(
      'ledger.getFrontierMomentum',
      [],
      undefined,
      DEFAULT_TIMEOUT_MS
    );
    const height = Number(frontier.result.height);
    if (!Number.isFinite(height) || height <= 0) {
      throw new Error('Invalid frontier height');
    }

    let pillarCount = cachedHeartbeat.pillarCount;
    let sentinelCount = cachedHeartbeat.sentinelCount;

    if (needCounts || pillarCount === null || sentinelCount === null) {
      const [pillarsRes, sentinelsRes] = await Promise.allSettled([
        httpRpcCall<CountResult>(
          frontier.url,
          'embedded.pillar.getAll',
          [0, 1],
          4_000
        ),
        httpRpcCall<CountResult>(
          frontier.url,
          'embedded.sentinel.getAllActive',
          [0, 1],
          4_000
        ),
      ]);

      if (
        pillarsRes.status === 'fulfilled' &&
        Number.isFinite(Number(pillarsRes.value.result.count)) &&
        Number(pillarsRes.value.result.count) > 0
      ) {
        pillarCount = Number(pillarsRes.value.result.count);
      }

      if (
        sentinelsRes.status === 'fulfilled' &&
        Number.isFinite(Number(sentinelsRes.value.result.count)) &&
        Number(sentinelsRes.value.result.count) > 0
      ) {
        sentinelCount = Number(sentinelsRes.value.result.count);
      }

      if (pillarCount !== null && sentinelCount !== null) {
        lastCountsAt = Date.now();
      }
    }

    const now = Date.now();
    lastSuccessAt = now;

    const next: MainnetHeartbeat = {
      status: 'live',
      height,
      pillarCount,
      sentinelCount,
      endpointName: frontier.endpointName,
      endpointHost: frontier.endpointHost,
      latencyMs: frontier.latencyMs,
      isLive: true,
      updatedAt: now,
    };
    notifyListeners(next);
    return next;
  } catch {
    notifyListeners(OFFLINE_HEARTBEAT);
    return OFFLINE_HEARTBEAT;
  }
}

export async function fetchMainnetHeartbeat(options?: {
  force?: boolean;
  includeCounts?: boolean;
  signal?: AbortSignal;
}): Promise<MainnetHeartbeat> {
  const now = Date.now();
  const force = options?.force ?? false;
  const countsStale =
    cachedHeartbeat.pillarCount === null ||
    cachedHeartbeat.sentinelCount === null ||
    now - lastCountsAt >= COUNTS_TTL_MS;
  const needCounts = Boolean(options?.includeCounts) || countsStale;

  if (
    !force &&
    cachedHeartbeat.isLive &&
    now - lastSuccessAt < HEARTBEAT_TTL_MS &&
    !(options?.includeCounts && countsStale)
  ) {
    return cachedHeartbeat;
  }

  if (!inflightPromise) {
    inflightPromise = runHeartbeatFetch(needCounts).finally(() => {
      inflightPromise = null;
    });
  }

  return awaitWithSignal(inflightPromise, options?.signal);
}
