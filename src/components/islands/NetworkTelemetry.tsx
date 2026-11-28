import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { Activity, ArrowUpRight, Radio, Zap } from 'lucide-preact';
import { RPC_ENDPOINTS } from '../../data/links';

interface TelemetryState {
  momentumHeight: number;
  pillars: number;
  sentinels: number;
  isLive: boolean;
  nodeLabel: string;
  lastUpdated: string | null;
}

interface JsonRpcResponse<T> {
  jsonrpc?: string;
  id?: number;
  result?: T;
  error?: { code: number; message: string };
}

interface FrontierMomentumResult {
  height: number;
  timestamp: number;
  hash: string;
}

interface CountResult {
  count: number;
}

const BASELINE_STATE: TelemetryState = {
  momentumHeight: 14_743_500,
  pillars: 98,
  sentinels: 226,
  isLive: false,
  nodeLabel: 'Verified baseline',
  lastUpdated: null,
};

const RPC_NODES = [
  { label: 'my.hc1node.com', url: RPC_ENDPOINTS.http[0].url },
  { label: 'node.zenonhub.io', url: RPC_ENDPOINTS.http[1].url },
] as const;

const POLL_INTERVAL_MS = 10_000;
const REQUEST_TIMEOUT_MS = 4_500;

async function rpcCall<T>(
  endpoint: string,
  method: string,
  params: unknown[],
  signal?: AbortSignal,
): Promise<T> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  const onParentAbort = () => controller.abort();
  signal?.addEventListener('abort', onParentAbort, { once: true });

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const payload = (await response.json()) as JsonRpcResponse<T>;
    if (payload.error || payload.result === undefined) {
      throw new Error(payload.error?.message ?? 'Invalid RPC payload');
    }

    return payload.result;
  } finally {
    window.clearTimeout(timeoutId);
    signal?.removeEventListener('abort', onParentAbort);
  }
}

async function queryNode(
  endpoint: string,
  includeCounts: boolean,
  signal?: AbortSignal,
): Promise<{ height: number; pillars?: number; sentinels?: number }> {
  if (includeCounts) {
    const [frontier, pillarsRes, sentinelsRes] = await Promise.all([
      rpcCall<FrontierMomentumResult>(endpoint, 'ledger.getFrontierMomentum', [], signal),
      rpcCall<CountResult>(endpoint, 'embedded.pillar.getAll', [0, 1], signal),
      rpcCall<CountResult>(endpoint, 'embedded.sentinel.getAllActive', [0, 1], signal),
    ]);

    return {
      height: Number(frontier.height),
      pillars: Number(pillarsRes.count),
      sentinels: Number(sentinelsRes.count),
    };
  }

  const frontier = await rpcCall<FrontierMomentumResult>(
    endpoint,
    'ledger.getFrontierMomentum',
    [],
    signal,
  );

  return { height: Number(frontier.height) };
}

function formatNumber(value: number): string {
  return value.toLocaleString('en-US');
}

export default function NetworkTelemetry() {
  const [telemetry, setTelemetry] = useState<TelemetryState>(BASELINE_STATE);
  const [flashTick, setFlashTick] = useState(0);
  const activeNodeIdxRef = useRef(0);
  const lastHeightRef = useRef<number>(BASELINE_STATE.momentumHeight);
  const tickCountRef = useRef(0);

  const poll = useCallback(async (forceCounts: boolean, signal?: AbortSignal) => {
    const startIdx = activeNodeIdxRef.current;
    const order = [startIdx, (startIdx + 1) % RPC_NODES.length];

    for (const idx of order) {
      const node = RPC_NODES[idx];
      try {
        const res = await queryNode(node.url, forceCounts, signal);
        if (!Number.isFinite(res.height) || res.height <= 0) {
          continue;
        }

        activeNodeIdxRef.current = idx;
        const heightChanged = res.height !== lastHeightRef.current;
        if (heightChanged) {
          lastHeightRef.current = res.height;
          setFlashTick((prev) => prev + 1);
        }

        const nowLabel = new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        });

        setTelemetry((prev) => ({
          momentumHeight: res.height,
          pillars:
            typeof res.pillars === 'number' && Number.isFinite(res.pillars) && res.pillars > 0
              ? res.pillars
              : prev.pillars,
          sentinels:
            typeof res.sentinels === 'number' &&
            Number.isFinite(res.sentinels) &&
            res.sentinels > 0
              ? res.sentinels
              : prev.sentinels,
          isLive: true,
          nodeLabel: node.label,
          lastUpdated: nowLabel,
        }));
        return;
      } catch {
        if (signal?.aborted) return;
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    void poll(true, controller.signal);

    const timer = window.setInterval(() => {
      if (document.hidden) return;
      tickCountRef.current += 1;
      const refreshCounts = tickCountRef.current % 6 === 0;
      void poll(refreshCounts, controller.signal);
    }, POLL_INTERVAL_MS);

    const onVisibilityChange = () => {
      if (!document.hidden) {
        void poll(false, controller.signal);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      controller.abort();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [poll]);

  const formattedHeight = telemetry.isLive
    ? `#${formatNumber(telemetry.momentumHeight)}`
    : `#${formatNumber(telemetry.momentumHeight)}+`;

  return (
    <div
      class="w-full"
      role="region"
      aria-label="Live Zenon mainnet network telemetry"
    >
      {/* Syrius-style top telemetry status bar */}
      <div class="mb-2.5 flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
        <div class="flex items-center gap-2.5">
          <span
            class="pulse-dot"
            aria-hidden="true"
            title={telemetry.isLive ? 'Connected to live mainnet RPC' : 'Showing verified mainnet baseline'}
          />
          <span class="font-mono text-[0.75rem] font-medium text-[var(--fg-primary)]">
            {telemetry.isLive ? 'Mainnet Live' : 'Mainnet Alphanet'}
          </span>
          <span class="text-[var(--fg-muted)]" aria-hidden="true">·</span>
          <span class="inline-flex items-center gap-1.5 font-mono text-[0.75rem] text-[var(--fg-muted)]">
            <Radio size={12} strokeWidth={1.75} aria-hidden="true" />
            <span>{telemetry.nodeLabel}</span>
            {telemetry.lastUpdated && (
              <span class="hidden sm:inline text-[var(--fg-muted)]">
                · {telemetry.lastUpdated}
              </span>
            )}
          </span>
        </div>

        <div class="flex items-center gap-3 font-mono text-[0.75rem] text-[var(--fg-muted)]">
          <span class="hidden sm:inline">Chain 1 · Genesis BTC #710,968</span>
          <a
            href="https://zenonhub.io/explorer"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1 text-[var(--fg-secondary)] hover:text-[var(--info)] transition-colors"
          >
            <span>Explorer</span>
            <ArrowUpRight size={13} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* 5-column Syrius strip card */}
      <div class="strip-card">
        {/* 1. Momentum Height */}
        <div class="strip-card-item flex flex-col justify-between gap-1">
          <span class="text-ledger flex items-center gap-1.5">
            <Activity size={11} strokeWidth={1.75} class="text-[var(--znn-ink)]" aria-hidden="true" />
            Momentum Height
          </span>
          <div class="flex items-baseline gap-2">
            <span
              key={flashTick}
              class={`font-metric text-[1.1875rem] font-medium leading-tight text-[var(--fg-primary)] rounded-[var(--radius-xs)] px-1 -mx-1 ${
                flashTick > 0 ? 'value-flash' : ''
              }`}
              aria-live="polite"
            >
              {formattedHeight}
            </span>
          </div>
          <span class="font-mono text-[0.6875rem] text-[var(--fg-muted)]">
            Meta-DAG frontier
          </span>
        </div>

        {/* 2. Cadence */}
        <div class="strip-card-item flex flex-col justify-between gap-1">
          <span class="text-ledger">Cadence</span>
          <div class="flex items-baseline gap-1.5">
            <span class="font-metric text-[1.1875rem] font-medium leading-tight text-[var(--fg-primary)]">
              ~10s
            </span>
            <span class="font-mono text-xs text-[var(--qsr-ink)]">tick</span>
          </div>
          <span class="font-mono text-[0.6875rem] text-[var(--fg-muted)]">
            Canonical ordering
          </span>
        </div>

        {/* 3. Active Pillars */}
        <div class="strip-card-item flex flex-col justify-between gap-1">
          <span class="text-ledger">Active Pillars</span>
          <div class="flex items-baseline gap-1.5">
            <span class="font-metric text-[1.1875rem] font-medium leading-tight text-[var(--fg-primary)]">
              {formatNumber(telemetry.pillars)}
            </span>
            <span class="font-mono text-xs text-[var(--znn-ink)]">ZNN</span>
          </div>
          <span class="font-mono text-[0.6875rem] text-[var(--fg-muted)]">
            Momentum producers
          </span>
        </div>

        {/* 4. Active Sentinels */}
        <div class="strip-card-item flex flex-col justify-between gap-1">
          <span class="text-ledger">Active Sentinels</span>
          <div class="flex items-baseline gap-1.5">
            <span class="font-metric text-[1.1875rem] font-medium leading-tight text-[var(--fg-primary)]">
              {formatNumber(telemetry.sentinels)}
            </span>
            <span class="font-mono text-xs text-[var(--qsr-ink)]">nodes</span>
          </div>
          <span class="font-mono text-[0.6875rem] text-[var(--fg-muted)]">
            Network observers
          </span>
        </div>

        {/* 5. Tx Fee */}
        <div class="strip-card-item flex flex-col justify-between gap-1">
          <span class="text-ledger flex items-center gap-1.5">
            <Zap size={11} strokeWidth={1.75} class="text-[var(--qsr-ink)]" aria-hidden="true" />
            Tx Fee
          </span>
          <div class="flex items-baseline gap-1.5">
            <span class="font-metric text-[1.1875rem] font-medium leading-tight text-[var(--fg-primary)]">
              $0.00
            </span>
            <span class="font-mono text-xs text-[var(--qsr-ink)]">· Plasma</span>
          </div>
          <span class="font-mono text-[0.6875rem] text-[var(--fg-muted)]">
            Refundable QSR / PoW
          </span>
        </div>
      </div>
    </div>
  );
}
