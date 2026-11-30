import { useEffect, useRef, useState } from 'preact/hooks';
import { Activity, ArrowUpRight, Radio, Zap } from 'lucide-preact';
import {
  fetchMainnetHeartbeat,
  getCachedHeartbeat,
  HEARTBEAT_TTL_MS,
  subscribeMainnetHeartbeat,
  type MainnetHeartbeat,
} from '../../utils/zenonRpc';

function formatNumber(value: number): string {
  return value.toLocaleString('en-US');
}

function formatUtcTimestamp(epochMs: number): string {
  const d = new Date(epochMs);
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  const ss = String(d.getUTCSeconds()).padStart(2, '0');
  return `Synced ${hh}:${mm}:${ss} UTC`;
}

export default function NetworkTelemetry() {
  const [telemetry, setTelemetry] = useState<MainnetHeartbeat>(() => getCachedHeartbeat());
  const [flashTick, setFlashTick] = useState(0);
  const lastHeightRef = useRef<number | null>(telemetry.height);

  useEffect(() => {
    const controller = new AbortController();

    const applyUpdate = (next: MainnetHeartbeat) => {
      if (
        next.isLive &&
        next.height !== null &&
        lastHeightRef.current !== null &&
        next.height !== lastHeightRef.current
      ) {
        setFlashTick((prev) => prev + 1);
      }
      if (next.isLive && next.height !== null) {
        lastHeightRef.current = next.height;
      }
      setTelemetry(next);
    };

    const unsubscribe = subscribeMainnetHeartbeat(applyUpdate);

    const poll = (force = false) => {
      void fetchMainnetHeartbeat({ force, signal: controller.signal }).then(
        (hb) => {
          if (!controller.signal.aborted) {
            applyUpdate(hb);
          }
        },
        () => {
          // Ignore aborted requests on unmount
        }
      );
    };

    poll(false);

    const timer = window.setInterval(() => {
      if (document.hidden) return;
      poll(false);
    }, HEARTBEAT_TTL_MS);

    const onVisibilityChange = () => {
      if (!document.hidden) {
        poll(false);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      controller.abort();
      unsubscribe();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const isLive = telemetry.status === 'live' && telemetry.isLive;
  const isOffline = telemetry.status === 'offline';

  const formattedHeight =
    isLive && telemetry.height !== null ? `#${formatNumber(telemetry.height)}` : '—';
  const formattedPillars =
    isLive && telemetry.pillarCount !== null ? formatNumber(telemetry.pillarCount) : '—';
  const formattedSentinels =
    isLive && telemetry.sentinelCount !== null ? formatNumber(telemetry.sentinelCount) : '—';

  const syncedUtc =
    isLive && telemetry.updatedAt !== null ? formatUtcTimestamp(telemetry.updatedAt) : null;

  return (
    <div
      class="w-full"
      role="region"
      aria-label="Live Zenon mainnet network telemetry"
    >
      {/* Top telemetry status bar (fixed single-row height prevents CLS when RPC connects) */}
      <div class="mb-2.5 flex flex-nowrap items-center justify-between gap-2 px-1 text-xs min-h-[20px]">
        <div class="flex items-center gap-2 min-w-0 truncate">
          {isLive ? (
            <span
              class="pulse-dot"
              aria-hidden="true"
              title="Connected to live mainnet RPC"
            />
          ) : (
            <span
              class={`inline-block h-2 w-2 shrink-0 rounded-full ${
                isOffline ? 'bg-[var(--warning)]' : 'bg-[var(--fg-muted)]'
              }`}
              aria-hidden="true"
              title={isOffline ? 'Mainnet RPC unreachable' : 'Connecting to mainnet RPC'}
            />
          )}

          <span class="font-mono text-[0.75rem] font-medium text-[var(--fg-primary)] shrink-0">
            {isLive
              ? 'Mainnet Live'
              : isOffline
                ? 'Offline'
                : 'Connecting…'}
          </span>

          <span class="text-[var(--fg-muted)] shrink-0" aria-hidden="true">·</span>

          <span
            class="inline-flex items-center gap-1.5 font-mono text-[0.75rem] text-[var(--fg-muted)] min-w-0 truncate"
            title="Live chain telemetry fetched directly from public community RPC nodes"
          >
            <Radio size={12} strokeWidth={1.75} class="shrink-0" aria-hidden="true" />
            <span class="truncate">{telemetry.endpointHost}</span>
            {isLive && (
              <span class="hidden lg:inline text-[var(--fg-muted)] shrink-0">
                · Public RPC
              </span>
            )}
            {syncedUtc && (
              <span class="hidden sm:inline text-[var(--fg-muted)] shrink-0">
                · {syncedUtc}
              </span>
            )}
          </span>
        </div>

        <div class="flex items-center gap-3 font-mono text-[0.75rem] text-[var(--fg-muted)] shrink-0">
          <span class="hidden lg:inline">Chain 1 · Genesis BTC #710,968</span>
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

      {/* Responsive KPI strip: 2-col on mobile, 3-col on sm, 5-col on lg */}
      <div class="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)]">
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-px bg-[var(--border-subtle)]">
          {/* 1. Momentum Height */}
          <div class="bg-[var(--bg-surface)] px-3.5 py-3 sm:px-4 sm:py-3.5 flex flex-col justify-between gap-1 min-w-0">
            <span class="text-ledger flex items-center gap-1.5">
              <Activity size={11} strokeWidth={1.75} class="text-[var(--znn-ink)] shrink-0" aria-hidden="true" />
              <span class="truncate">Momentum Height</span>
            </span>
            <div class="flex items-baseline gap-2 min-w-0">
              <span
                key={flashTick}
                class={`font-metric text-[1.0625rem] sm:text-[1.1875rem] font-medium leading-tight text-[var(--fg-primary)] rounded-[var(--radius-xs)] px-1 -mx-1 truncate ${
                  flashTick > 0 ? 'value-flash' : ''
                }`}
              >
                {formattedHeight}
              </span>
            </div>
            <span class="font-mono text-[0.6875rem] text-[var(--fg-muted)] truncate">
              {isOffline ? 'RPC unavailable' : isLive ? 'Meta-DAG frontier' : 'Querying RPC…'}
            </span>
          </div>

          {/* 2. Cadence */}
          <div class="bg-[var(--bg-surface)] px-3.5 py-3 sm:px-4 sm:py-3.5 flex flex-col justify-between gap-1 min-w-0">
            <span class="text-ledger">Cadence</span>
            <div class="flex items-baseline gap-1.5">
              <span class="font-metric text-[1.0625rem] sm:text-[1.1875rem] font-medium leading-tight text-[var(--fg-primary)]">
                ~10s
              </span>
              <span class="font-mono text-xs text-[var(--qsr-ink)]">tick</span>
            </div>
            <span class="font-mono text-[0.6875rem] text-[var(--fg-muted)] truncate">
              Canonical ordering
            </span>
          </div>

          {/* 3. Registered Pillars */}
          <div class="bg-[var(--bg-surface)] px-3.5 py-3 sm:px-4 sm:py-3.5 flex flex-col justify-between gap-1 min-w-0">
            <span class="text-ledger">Registered Pillars</span>
            <div class="flex items-baseline gap-1.5">
              <span class="font-metric text-[1.0625rem] sm:text-[1.1875rem] font-medium leading-tight text-[var(--fg-primary)]">
                {formattedPillars}
              </span>
              {isLive && telemetry.pillarCount !== null && (
                <span class="font-mono text-xs text-[var(--znn-ink)]">Pillars</span>
              )}
            </div>
            <span class="font-mono text-[0.6875rem] text-[var(--fg-muted)] truncate">
              {isOffline ? 'RPC unavailable' : 'Consensus registry'}
            </span>
          </div>

          {/* 4. Active Sentinels */}
          <div class="bg-[var(--bg-surface)] px-3.5 py-3 sm:px-4 sm:py-3.5 flex flex-col justify-between gap-1 min-w-0">
            <span class="text-ledger">Active Sentinels</span>
            <div class="flex items-baseline gap-1.5">
              <span class="font-metric text-[1.0625rem] sm:text-[1.1875rem] font-medium leading-tight text-[var(--fg-primary)]">
                {formattedSentinels}
              </span>
              {isLive && telemetry.sentinelCount !== null && (
                <span class="font-mono text-xs text-[var(--qsr-ink)]">nodes</span>
              )}
            </div>
            <span class="font-mono text-[0.6875rem] text-[var(--fg-muted)] truncate">
              {isOffline ? 'RPC unavailable' : 'Network observers'}
            </span>
          </div>

          {/* 5. Tx Fee — spans 2 cols cleanly on mobile (2-col) and sm (3-col), 1 col on lg (5-col) */}
          <div class="col-span-2 sm:col-span-2 lg:col-span-1 bg-[var(--bg-surface)] px-3.5 py-3 sm:px-4 sm:py-3.5 flex flex-row sm:flex-col items-center sm:items-stretch justify-between gap-2 sm:gap-1 min-w-0">
            <div class="flex flex-col gap-1">
              <span class="text-ledger flex items-center gap-1.5">
                <Zap size={11} strokeWidth={1.75} class="text-[var(--qsr-ink)] shrink-0" aria-hidden="true" />
                Tx Fee
              </span>
              <div class="flex items-baseline gap-1.5">
                <span class="font-metric text-[1.0625rem] sm:text-[1.1875rem] font-medium leading-tight text-[var(--fg-primary)]">
                  $0.00
                </span>
                <span class="font-mono text-xs text-[var(--qsr-ink)]">· Plasma</span>
              </div>
            </div>
            <span class="font-mono text-[0.6875rem] text-[var(--fg-muted)] text-right sm:text-left">
              Refundable QSR / PoW
            </span>
          </div>
        </div>
      </div>

      {/* Reserved mobile UTC sync row (unconditional height prevents CLS on hydration) */}
      <p class="mt-1.5 min-h-[1.125rem] px-1 font-mono text-[0.6875rem] text-[var(--fg-muted)] sm:hidden">
        {syncedUtc ?? (isOffline ? 'Public RPC unreachable' : 'Syncing public RPC…')}
      </p>
    </div>
  );
}
