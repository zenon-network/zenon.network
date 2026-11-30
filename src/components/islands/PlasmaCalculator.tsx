import { useState } from 'preact/hooks';
import { Zap, ShieldCheck, Cpu } from 'lucide-preact';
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

const SLIDER_MAX = 1000;
const MAX_QSR = PROTOCOL_CONSTANTS.maxFuseQsr;

function sliderPosToQsr(pos: number): number {
  const clamped = Math.max(0, Math.min(SLIDER_MAX, pos));
  if (clamped === 0) return 0;
  const t = (clamped - 1) / (SLIDER_MAX - 1);
  return Math.min(MAX_QSR, Math.max(1, Math.round(Math.pow(MAX_QSR, t))));
}

function qsrToSliderPos(qsr: number): number {
  const clamped = Math.max(0, Math.min(MAX_QSR, qsr));
  if (clamped <= 0) return 0;
  const t = Math.log(clamped) / Math.log(MAX_QSR);
  return Math.round(1 + t * (SLIDER_MAX - 1));
}

function qsrToBarPercent(qsr: number): number {
  const clamped = Math.max(0, Math.min(MAX_QSR, qsr));
  if (clamped <= 0) return 0;
  const pct = (Math.log1p(clamped / 4) / Math.log1p(MAX_QSR / 4)) * 100;
  return Math.min(100, Math.round(pct * 10) / 10);
}

interface PlasmaTier {
  label: 'PoW Fallback' | 'Below 10 QSR' | 'Low' | 'Medium' | 'High' | 'Max';
  chipClass: string;
  barPercent: number;
  orbOpacity: number;
}

function getPlasmaTier(qsr: number): PlasmaTier {
  const barPercent = qsrToBarPercent(qsr);
  const orbOpacity =
    qsr === 0 ? 0.42 : Number((0.48 + (barPercent / 100) * 0.52).toFixed(2));

  if (qsr === 0) {
    return { label: 'PoW Fallback', chipClass: 'chip-warning', barPercent, orbOpacity };
  }
  if (qsr < PROTOCOL_CONSTANTS.minFuseQsr) {
    return { label: 'Below 10 QSR', chipClass: 'chip-warning', barPercent, orbOpacity };
  }
  if (qsr < 50) {
    return { label: 'Low', chipClass: 'chip-qsr', barPercent, orbOpacity };
  }
  if (qsr < 120) {
    return { label: 'Medium', chipClass: 'chip-qsr', barPercent, orbOpacity };
  }
  if (qsr < MAX_QSR) {
    return { label: 'High', chipClass: 'chip-znn', barPercent, orbOpacity };
  }
  return { label: 'Max', chipClass: 'chip-pink', barPercent: 100, orbOpacity: 1 };
}

export default function PlasmaCalculator() {
  const [qsr, setQsr] = useState<number>(120);
  const [sliderPos, setSliderPos] = useState<number>(() => qsrToSliderPos(120));

  const isPow = qsr === 0;
  const usesPow = qsr < PROTOCOL_CONSTANTS.minFuseQsr;
  const plasma = qsr * PROTOCOL_CONSTANTS.plasmaPerQsr;
  const txPerMomentum = usesPow
    ? 0
    : Math.floor(plasma / PROTOCOL_CONSTANTS.baseTxPlasma);
  const windowsPerMinute = 60 / PROTOCOL_CONSTANTS.momentumCadenceSeconds;
  const sustainedTxPerMin = usesPow ? 0 : txPerMomentum * windowsPerMinute;
  const sustainedTxPerDay = sustainedTxPerMin * 60 * 24;
  const tier = getPlasmaTier(qsr);

  const handleSliderChange = (e: Event) => {
    const target = e.currentTarget as HTMLInputElement;
    const nextPos = Number(target.value);
    setSliderPos(nextPos);
    setQsr(sliderPosToQsr(nextPos));
  };

  const handlePresetClick = (presetQsr: number) => {
    setQsr(presetQsr);
    setSliderPos(qsrToSliderPos(presetQsr));
  };

  return (
    <div class="surface-card overflow-hidden">
      <div class="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Orb + Live Meter + Slider */}
        <div class="lg:col-span-7 p-5 sm:p-6 border-b lg:border-b-0 lg:border-r border-[var(--border-subtle)]">
          <div class="flex flex-col sm:flex-row sm:items-center gap-5">
            {/* Breathing Plasma Orb */}
            <div
              class="relative flex h-20 w-20 shrink-0 items-center justify-center self-center sm:self-auto"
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
              <span class="relative flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#14171c]/90 shadow-[var(--shadow-md)]">
                <Zap
                  size={22}
                  strokeWidth={1.85}
                  class="text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.45)]"
                />
              </span>
            </div>

            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="text-ledger">
                  {usesPow ? 'Local PoW Fallback' : 'Regenerating Plasma'}
                </span>
                <span class={`chip ${tier.chipClass}`}>
                  {usesPow ? <Cpu size={12} strokeWidth={2} /> : <Zap size={12} strokeWidth={2} />}
                  {tier.label}
                </span>
              </div>

              <div class="mt-1 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                <span class="font-metric text-3xl font-semibold tracking-[-0.02em] text-[var(--fg-primary)]">
                  {isPow ? '0 QSR' : plasma.toLocaleString('en-US')}
                </span>
                <span class="font-mono text-xs uppercase tracking-[0.06em] text-[var(--fg-muted)]">
                  {isPow ? 'PoW mode' : 'Plasma'}
                </span>
              </div>

              <div
                class="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-hover)] border border-[var(--border-subtle)]"
                role="progressbar"
                aria-label="Plasma capacity meter"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(tier.barPercent)}
              >
                <div
                  class={`h-full rounded-full transition-[width] duration-150 ease-out ${
                    usesPow ? 'bg-[var(--warning)]' : 'plasma-bar-flow'
                  }`}
                  style={{ width: `${tier.barPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Slider & Quick Presets */}
          <div class="mt-6">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <label for="plasma-qsr-slider" class="text-xs font-medium text-[var(--fg-secondary)]">
                Fused{' '}
                <strong class="font-metric text-sm text-[var(--fg-primary)]">
                  {qsr.toLocaleString('en-US')}
                </strong>{' '}
                <span class="font-mono text-[var(--qsr-ink)]">QSR</span>
              </label>
              <span class="font-mono text-xs text-[var(--fg-muted)]">
                1 QSR = 2,100 Plasma · 21,000 / tx
              </span>
            </div>

            <input
              id="plasma-qsr-slider"
              type="range"
              min={0}
              max={SLIDER_MAX}
              step={1}
              value={sliderPos}
              onInput={handleSliderChange}
              aria-label="Fused QSR amount"
              aria-valuetext={`${qsr.toLocaleString('en-US')} QSR fused`}
              class="h-2.5 w-full cursor-pointer appearance-none rounded-full bg-[var(--bg-hover)] accent-[var(--zenon-blue)] focus-visible:outline-2 focus-visible:outline-[var(--ring)]"
            />

            <div class="mt-3.5 flex flex-wrap gap-1.5" role="group" aria-label="QSR fusion presets">
              {PRESETS.map((preset) => {
                const active = qsr === preset.qsr;
                return (
                  <button
                    key={preset.qsr}
                    type="button"
                    onClick={() => handlePresetClick(preset.qsr)}
                    aria-pressed={active}
                    class={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--zenon-blue)] bg-[color-mix(in_srgb,var(--zenon-blue)_16%,transparent)] text-[var(--fg-primary)]'
                        : 'border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--fg-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--fg-primary)]'
                    }`}
                  >
                    <span class="font-metric">{preset.label}</span>
                    <span class="font-mono text-[10px] uppercase text-[var(--fg-muted)]">
                      {preset.tag}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Crisp 3-Metric Output */}
        <div class="lg:col-span-5 flex flex-col justify-between bg-[var(--bg-elevated)]/40">
          <div class="grid grid-cols-2 lg:grid-cols-1 divide-y divide-[var(--border-subtle)] flex-1">
            <div class="p-4 sm:px-6 sm:py-4 border-r lg:border-r-0 border-[var(--border-subtle)]">
              <div class="text-ledger">Instant Sends / ~10s</div>
              <div class="mt-1 font-metric text-xl font-semibold text-[var(--fg-primary)]">
                {usesPow ? 'Local PoW' : txPerMomentum.toLocaleString('en-US')}
                <span class="ml-1.5 text-xs font-normal text-[var(--fg-muted)]">
                  {usesPow ? 'a few seconds / tx' : txPerMomentum === 1 ? 'tx / momentum' : 'txs / momentum'}
                </span>
              </div>
            </div>

            <div class="p-4 sm:px-6 sm:py-4">
              <div class="text-ledger">Sustained Capacity</div>
              <div class="mt-1 font-metric text-xl font-semibold text-[var(--fg-primary)]">
                {usesPow ? 'CPU-bound' : sustainedTxPerDay.toLocaleString('en-US')}
                <span class="ml-1.5 text-xs font-normal text-[var(--fg-muted)]">
                  {usesPow ? 'no QSR needed' : `tx / day (${sustainedTxPerMin.toLocaleString('en-US')}/min)`}
                </span>
              </div>
            </div>

            <div class="col-span-2 lg:col-span-1 p-4 sm:px-6 sm:py-4">
              <div class="text-ledger">Transaction Fee</div>
              <div class="mt-1 flex items-baseline gap-2">
                <span class="font-metric text-xl font-semibold text-[var(--fg-primary)]">0</span>
                <span class="font-mono text-xs font-semibold text-[var(--znn-ink)]">ZNN</span>
                <span class="chip chip-znn font-metric">$0.00 · Never burned</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Single-Line Refundable Guarantee Footer */}
      <div class="border-t border-[var(--border-subtle)] px-5 py-3 flex items-center gap-2.5 bg-[color-mix(in_srgb,var(--zenon-green)_6%,transparent)]">
        <ShieldCheck size={15} strokeWidth={1.85} class="shrink-0 text-[var(--znn-ink)]" aria-hidden="true" />
        <p class="text-xs text-[var(--fg-secondary)]">
          <strong class="font-medium text-[var(--fg-primary)]">
            QSR stays yours.
          </strong>{' '}
          Cancel any fuse after {PROTOCOL_CONSTANTS.fuseLockHours}h to reclaim 100% of your QSR, or send with 0 QSR using a few seconds of local PoW.
        </p>
      </div>
    </div>
  );
}
