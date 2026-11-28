import { useState } from 'preact/hooks';
import {
  Zap,
  ShieldCheck,
  Flame,
  Cpu,
  ArrowRightLeft,
  Check,
  AlertTriangle,
} from 'lucide-preact';
import { PROTOCOL_CONSTANTS } from '../../data/links';

interface Preset {
  qsr: number;
  label: string;
  tag: string;
}

const PRESETS: readonly Preset[] = [
  { qsr: 0, label: '0 QSR', tag: 'PoW' },
  { qsr: 10, label: '10 QSR', tag: 'Min' },
  { qsr: 50, label: '50 QSR', tag: 'Daily' },
  { qsr: 120, label: '120 QSR', tag: 'Active' },
  { qsr: 500, label: '500 QSR', tag: 'Power' },
  { qsr: 5000, label: '5,000 QSR', tag: 'Cap' },
] as const;

const SLIDER_KNOTS = [0, 10, 50, 120, 500, 5000] as const;

function sliderPosToQsr(pos: number): number {
  const clamped = Math.max(0, Math.min(100, pos));
  if (clamped < 10) return 0;
  if (clamped <= 20) return 10;

  const seg = Math.min(4, Math.floor(clamped / 20));
  const localT = (clamped - seg * 20) / 20;
  const start = SLIDER_KNOTS[seg];
  const end = SLIDER_KNOTS[seg + 1];
  const raw = start + (end - start) * localT;

  if (raw < 50) return Math.round(raw);
  if (raw < 120) return Math.round(raw / 5) * 5;
  if (raw < 500) return Math.round(raw / 10) * 10;
  return Math.round(raw / 50) * 50;
}

function qsrToSliderPos(qsr: number): number {
  if (qsr <= 0) return 0;
  if (qsr <= 10) return 20;
  for (let i = 1; i < SLIDER_KNOTS.length - 1; i++) {
    const start = SLIDER_KNOTS[i];
    const end = SLIDER_KNOTS[i + 1];
    if (qsr <= end) {
      const localT = (qsr - start) / (end - start);
      return Math.round(i * 20 + localT * 20);
    }
  }
  return 100;
}

interface PlasmaTier {
  label: 'PoW Fallback' | 'Low' | 'Medium' | 'High' | 'Max';
  chipClass: string;
  barPercent: number;
  orbOpacity: number;
  summary: string;
}

function getPlasmaTier(qsr: number): PlasmaTier {
  if (qsr === 0) {
    return {
      label: 'PoW Fallback',
      chipClass: 'chip-warning',
      barPercent: 6,
      orbOpacity: 0.42,
      summary: '~1.5s local SHA3-256 PoW per tx · $0.00 fee without holding QSR',
    };
  }
  if (qsr < 50) {
    return {
      label: 'Low',
      chipClass: 'chip-qsr',
      barPercent: 24,
      orbOpacity: 0.62,
      summary: 'Instant feeless transfers above the 10 QSR minimum fusion threshold',
    };
  }
  if (qsr < 120) {
    return {
      label: 'Medium',
      chipClass: 'chip-qsr',
      barPercent: 48,
      orbOpacity: 0.78,
      summary: 'Smooth everyday wallet transfers, delegation claims, and ZTS usage',
    };
  }
  if (qsr < 5000) {
    return {
      label: 'High',
      chipClass: 'chip-znn',
      barPercent: qsr >= 500 ? 86 : 70,
      orbOpacity: 0.92,
      summary: 'Sustained burst capacity for active dApps, swaps, and embedded calls',
    };
  }
  return {
    label: 'Max',
    chipClass: 'chip-pink',
    barPercent: 100,
    orbOpacity: 1,
    summary: 'Per-address protocol ceiling · 10.5M continuously regenerating Plasma',
  };
}

export default function PlasmaCalculator() {
  const [qsr, setQsr] = useState<number>(120);

  const isPow = qsr === 0;
  const plasma = qsr * PROTOCOL_CONSTANTS.plasmaPerQsr;
  const txPerMomentum = isPow
    ? 1
    : Math.floor(plasma / PROTOCOL_CONSTANTS.baseTxPlasma);
  const windowsPerMinute = 60 / PROTOCOL_CONSTANTS.momentumCadenceSeconds;
  const sustainedTxPerMin = isPow ? 6 : txPerMomentum * windowsPerMinute;
  const sustainedTxPerDay = sustainedTxPerMin * 60 * 24;
  const tier = getPlasmaTier(qsr);
  const sliderPos = qsrToSliderPos(qsr);

  const handleSliderChange = (e: Event) => {
    const target = e.currentTarget as HTMLInputElement;
    setQsr(sliderPosToQsr(Number(target.value)));
  };

  return (
    <div class="surface-card flex h-full flex-col overflow-hidden">
      {/* Top Plasma Orb & Meter Readout — inspired by Syrius 21-plasma */}
      <div class="relative border-b border-[var(--border-subtle)] p-5 sm:p-6">
        <div class="flex flex-col sm:flex-row sm:items-center gap-5">
          {/* Breathing Plasma Heatmap Orb */}
          <div
            class="relative flex h-24 w-24 shrink-0 items-center justify-center self-center sm:self-auto"
            aria-hidden="true"
          >
            <span
              class={`pointer-events-none absolute inset-1 rounded-full blur-lg transition-all duration-300 ${
                isPow ? '' : 'motion-safe:animate-pulse'
              }`}
              style={{
                background: 'var(--gradient-plasma-orb)',
                opacity: tier.orbOpacity,
                transform: `scale(${0.86 + tier.barPercent * 0.0024})`,
              }}
            />
            <span class="relative flex h-14 w-14 items-center justify-center rounded-full border border-white/15 bg-[#14171c]/90 shadow-[var(--shadow-md)]">
              <Zap
                size={26}
                strokeWidth={1.85}
                class="text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.45)]"
              />
            </span>
          </div>

          {/* Primary Numeric Readout + Meter */}
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-ledger">
                {isPow ? 'Client PoW Mode' : 'Regenerating Plasma'}
              </span>
              <span class={`chip ${tier.chipClass}`}>
                {isPow ? (
                  <Cpu size={12} strokeWidth={2} />
                ) : (
                  <Zap size={12} strokeWidth={2} />
                )}
                {tier.label}
              </span>
            </div>

            <div class="mt-1.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <span class="font-metric text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-[var(--fg-primary)]">
                {isPow ? 'PoW' : plasma.toLocaleString('en-US')}
              </span>
              <span class="font-mono text-xs uppercase tracking-[0.06em] text-[var(--fg-muted)]">
                {isPow ? '~1.5s SHA3-256' : 'Plasma units'}
              </span>
            </div>

            {/* QSR Blue Horizontal Flow Bar */}
            <div
              class="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-hover)] border border-[var(--border-subtle)]"
              role="progressbar"
              aria-label="Plasma capacity meter"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={tier.barPercent}
            >
              <div
                class={`h-full rounded-full transition-all duration-300 ${
                  isPow ? 'bg-[var(--warning)]' : 'plasma-bar-flow'
                }`}
                style={{ width: `${tier.barPercent}%` }}
              />
            </div>

            <div class="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="text-[var(--fg-secondary)]">
                Fused{' '}
                <strong class="font-metric font-medium text-[var(--fg-primary)]">
                  {qsr.toLocaleString('en-US')}
                </strong>{' '}
                <span class="font-mono font-medium text-[var(--qsr-ink)]">
                  QSR
                </span>
              </span>
              <span class="font-metric text-[var(--fg-secondary)]">
                {isPow
                  ? '~1 feeless tx / 10s (PoW)'
                  : `${txPerMomentum.toLocaleString('en-US')} instant ${
                      txPerMomentum === 1 ? 'send' : 'sends'
                    } / ~${PROTOCOL_CONSTANTS.momentumCadenceSeconds}s`}
              </span>
            </div>
          </div>
        </div>

        <p class="mt-4 text-xs text-[var(--fg-muted)] leading-relaxed">
          {tier.summary}
        </p>
      </div>

      {/* Interactive QSR Fusion Slider & Quick Presets */}
      <div class="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 p-5 sm:p-6">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <label
            for="plasma-qsr-slider"
            class="text-ledger text-[var(--fg-secondary)]"
          >
            Simulate Fused QSR
          </label>
          <span class="font-mono text-xs text-[var(--fg-muted)]">
            1 QSR ={' '}
            <span class="font-metric text-[var(--fg-primary)]">
              {PROTOCOL_CONSTANTS.plasmaPerQsr.toLocaleString('en-US')}
            </span>{' '}
            Plasma ·{' '}
            <span class="font-metric text-[var(--fg-primary)]">
              {PROTOCOL_CONSTANTS.baseTxPlasma.toLocaleString('en-US')}
            </span>{' '}
            / tx
          </span>
        </div>

        <input
          id="plasma-qsr-slider"
          type="range"
          min={0}
          max={100}
          step={1}
          value={sliderPos}
          onInput={handleSliderChange}
          aria-label="Fused QSR amount"
          aria-valuetext={`${qsr.toLocaleString('en-US')} QSR fused`}
          class="h-2 w-full cursor-pointer appearance-none rounded-full bg-[var(--bg-hover)] accent-[var(--zenon-blue)] focus-visible:outline-2 focus-visible:outline-[var(--ring)]"
        />

        {/* Quick Preset Pills */}
        <div
          class="mt-4 flex flex-wrap gap-1.5"
          role="group"
          aria-label="QSR fusion presets"
        >
          {PRESETS.map((preset) => {
            const active = qsr === preset.qsr;
            return (
              <button
                key={preset.qsr}
                type="button"
                onClick={() => setQsr(preset.qsr)}
                aria-pressed={active}
                class={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--zenon-blue)] bg-[color-mix(in_srgb,var(--zenon-blue)_16%,transparent)] text-[var(--fg-primary)]'
                    : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--fg-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--fg-primary)]'
                }`}
              >
                <span class="font-metric">{preset.label}</span>
                <span class="font-mono text-[10px] uppercase tracking-[0.05em] text-[var(--fg-muted)]">
                  {preset.tag}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sustained Throughput & Zero-Fee Strip */}
      <div class="grid grid-cols-1 sm:grid-cols-3 border-b border-[var(--border-subtle)]">
        <div class="p-4 sm:p-5 border-b sm:border-b-0 sm:border-r border-[var(--border-subtle)]">
          <div class="text-ledger">Sustained / min</div>
          <div class="mt-1 font-metric text-xl font-semibold text-[var(--fg-primary)]">
            {isPow ? '~6' : sustainedTxPerMin.toLocaleString('en-US')}
            <span class="ml-1.5 text-xs font-normal text-[var(--fg-muted)]">
              tx/min
            </span>
          </div>
        </div>

        <div class="p-4 sm:p-5 border-b sm:border-b-0 sm:border-r border-[var(--border-subtle)]">
          <div class="text-ledger">Sustained / day</div>
          <div class="mt-1 font-metric text-xl font-semibold text-[var(--fg-primary)]">
            {isPow ? '~8,640' : sustainedTxPerDay.toLocaleString('en-US')}
            <span class="ml-1.5 text-xs font-normal text-[var(--fg-muted)]">
              tx/day
            </span>
          </div>
        </div>

        <div class="p-4 sm:p-5">
          <div class="text-ledger">User tx fee</div>
          <div class="mt-1 flex items-baseline gap-2">
            <span class="font-metric text-xl font-semibold text-[var(--fg-primary)]">
              0
            </span>
            <span class="font-mono text-xs font-semibold text-[var(--znn-ink)]">
              ZNN
            </span>
            <span class="chip chip-znn font-metric">$0.00</span>
          </div>
        </div>
      </div>

      {/* Refundable Guarantee Banner */}
      <div class="border-b border-[var(--border-subtle)] px-5 py-3.5 flex items-center gap-2.5 bg-[color-mix(in_srgb,var(--zenon-green)_6%,transparent)]">
        <ShieldCheck
          size={16}
          strokeWidth={1.85}
          class="shrink-0 text-[var(--znn-ink)]"
        />
        <p class="text-xs sm:text-[13px] text-[var(--fg-primary)]">
          <strong class="font-semibold">
            Refundable anytime after {PROTOCOL_CONSTANTS.fuseLockHours}h — QSR
            is never burned.
          </strong>{' '}
          <span class="text-[var(--fg-secondary)]">
            Cancel a fuse entry to reclaim 100% of your QSR, or fuse Plasma for
            any beneficiary address.
          </span>
        </p>
      </div>

      {/* Side-by-Side Comparison Strip: Zenon Plasma vs Fee-Market Chains */}
      <div class="grid grid-cols-1 sm:grid-cols-2 flex-1">
        <div class="p-4 sm:p-5 border-b sm:border-b-0 sm:border-r border-[var(--border-subtle)]">
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--fg-primary)]">
              <Check size={14} strokeWidth={2.2} class="text-[var(--znn-ink)]" />
              Zenon Plasma
            </span>
            <span class="chip chip-znn font-metric">$0.00 · QSR stays yours</span>
          </div>
          <ul class="space-y-1.5 text-xs text-[var(--fg-secondary)] leading-relaxed">
            <li class="flex items-start gap-2">
              <ArrowRightLeft
                size={12}
                strokeWidth={2}
                class="mt-0.5 shrink-0 text-[var(--znn-ink)]"
              />
              <span>
                Reversible QSR fusion or client PoW replaces gas auctions.
              </span>
            </li>
            <li class="flex items-start gap-2">
              <Zap
                size={12}
                strokeWidth={2}
                class="mt-0.5 shrink-0 text-[var(--qsr-ink)]"
              />
              <span>
                Plasma regenerates continuously with zero coin burn on sends.
              </span>
            </li>
          </ul>
        </div>

        <div class="p-4 sm:p-5 bg-[var(--bg-subtle)]/50">
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--fg-secondary)]">
              <Flame size={14} strokeWidth={2} class="text-[var(--error)]" />
              Fee-Market Chains
            </span>
            <span class="chip chip-error">Gas spikes &amp; burn</span>
          </div>
          <ul class="space-y-1.5 text-xs text-[var(--fg-muted)] leading-relaxed">
            <li class="flex items-start gap-2">
              <AlertTriangle
                size={12}
                strokeWidth={2}
                class="mt-0.5 shrink-0 text-[var(--warning)]"
              />
              <span>
                Users bid against congested mempools during demand spikes.
              </span>
            </li>
            <li class="flex items-start gap-2">
              <Flame
                size={12}
                strokeWidth={2}
                class="mt-0.5 shrink-0 text-[var(--error)]"
              />
              <span>
                Every transfer, token approval, and contract call permanently
                drains balance.
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
