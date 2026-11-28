import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  Copy,
  Cpu,
  ExternalLink,
  Flame,
  Layers,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Send,
  ShieldCheck,
  SkipForward,
  Sparkles,
  X,
  Zap,
} from 'lucide-preact';
import { LINKS } from '../../../data/links';
import { renderDualLedger } from './canvasRenderer';
import {
  BASELINE_HEARTBEAT,
  fetchNetworkHeartbeat,
  fetchPillarDirectory,
  hydrateRecentMainnet,
  LiveMainnetStream,
} from './rpcClient';
import { DualLedgerEngine } from './simulation';
import type {
  EngineSnapshot,
  GuidedStep,
  HitBox,
  LiveConnectionState,
  NetworkHeartbeat,
  PillarMeta,
  SelectionTarget,
  ThemeMode,
  VisualizerMode,
} from './types';

const QSR_PRESETS = [0, 10, 50, 100] as const;
const SPEED_PRESETS = [0.5, 1, 2] as const;

const GUIDED_STEPS: Array<{
  title: string;
  eyebrow: string;
  body: string;
  actionLabel: string;
}> = [
  {
    eyebrow: 'Step 01 · Block-Lattice',
    title: 'Every account owns its own chain',
    body: 'Alice, Bob, and Embedded contracts append blocks asynchronously in parallel—no shared global mempool bottleneck or fee auction.',
    actionLabel: 'Burst 5 parallel txs',
  },
  {
    eyebrow: 'Step 02 · Async Send ↔ Receive',
    title: 'Transfers split into paired blocks',
    body: 'Alice signs a feeless Send (S) block. An async arc links to Bob’s chain, where Bob independently signs a Receive (R) block referencing the Send hash.',
    actionLabel: 'Send Feeless Tx',
  },
  {
    eyebrow: 'Step 03 · Reversible Plasma',
    title: 'Zero gas fees via fused QSR or PoW',
    body: 'Fusing 10 QSR yields 21,000 regenerating Plasma for instant feeless transactions (locked, never burned). With 0 QSR, clients fall back to lightweight PoW.',
    actionLabel: 'Toggle 0 ↔ 50 QSR',
  },
  {
    eyebrow: 'Step 04 · Momentum Meta-DAG & SPV',
    title: 'Ordering proofs for browser verification',
    body: 'Every 10s, Pillars seal a compact Momentum header (~184 bytes) anchoring account-chain blocks—enabling trustless local SPV verification without trusting remote RPCs.',
    actionLabel: 'Connect Live Mainnet',
  },
];

function readCurrentTheme(): ThemeMode {
  if (typeof document === 'undefined') return 'dark';
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

export default function DualLedgerVisualizer() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const engineRef = useRef<DualLedgerEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new DualLedgerEngine(BASELINE_HEARTBEAT.height);
  }

  const hitBoxesRef = useRef<HitBox[]>([]);
  const liveStreamRef = useRef<LiveMainnetStream | null>(null);
  const pillarMapRef = useRef<Map<string, PillarMeta>>(new Map());
  const hoveredRef = useRef<SelectionTarget>(null);

  const [theme, setTheme] = useState<ThemeMode>(readCurrentTheme);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [snapshot, setSnapshot] = useState<EngineSnapshot>(() =>
    engineRef.current!.getSnapshot()
  );
  const [heartbeat, setHeartbeat] = useState<NetworkHeartbeat>(BASELINE_HEARTBEAT);
  const [liveConn, setLiveConn] = useState<LiveConnectionState>({
    status: 'idle',
    endpointName: '',
    latencyMs: null,
    message: null,
  });
  const [selection, setSelection] = useState<SelectionTarget>(null);
  const [guidedStep, setGuidedStep] = useState<GuidedStep | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');

  const selectionRef = useRef<SelectionTarget>(selection);
  const guidedStepRef = useRef<GuidedStep | null>(guidedStep);
  const themeRef = useRef<ThemeMode>(theme);
  const reducedRef = useRef<boolean>(reducedMotion);

  selectionRef.current = selection;
  guidedStepRef.current = guidedStep;
  themeRef.current = theme;
  reducedRef.current = reducedMotion;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Listen for theme toggles & prefers-reduced-motion changes
  useEffect(() => {
    setTheme(readCurrentTheme());
    const onTheme = (e: Event) => {
      const custom = e as CustomEvent<{ theme?: ThemeMode }>;
      setTheme(custom.detail?.theme === 'light' ? 'light' : readCurrentTheme());
    };
    window.addEventListener('zenon:theme-change', onTheme);

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq) {
      setReducedMotion(mq.matches);
      const onMq = (ev: MediaQueryListEvent) => setReducedMotion(ev.matches);
      mq.addEventListener?.('change', onMq);
      return () => {
        window.removeEventListener('zenon:theme-change', onTheme);
        mq.removeEventListener?.('change', onMq);
      };
    }

    return () => window.removeEventListener('zenon:theme-change', onTheme);
  }, []);

  // Wire engine callbacks
  useEffect(() => {
    const engine = engineRef.current!;
    engine.onSnapshot = (snap) => setSnapshot(snap);
    engine.onAnnounce = (text) => setAnnouncement(text);
    return () => {
      engine.onSnapshot = undefined;
      engine.onAnnounce = undefined;
    };
  }, []);

  // Lightweight live mainnet heartbeat on mount (single HTTP POST + 25s refresh while visible)
  useEffect(() => {
    const controller = new AbortController();
    let timer: number | null = null;

    const refresh = async () => {
      if (document.visibilityState === 'hidden') return;
      const hb = await fetchNetworkHeartbeat(controller.signal);
      if (controller.signal.aborted) return;
      setHeartbeat(hb);
      const engine = engineRef.current;
      if (engine && engine.mode === 'lab' && hb.source === 'live') {
        // Align lab frontier height upward softly only on initial hydration
        if (Math.abs(engine.frontierHeight - hb.height) > 50) {
          engine.frontierHeight = hb.height;
        }
      }
    };

    void refresh();
    timer = window.setInterval(() => void refresh(), 25_000);

    return () => {
      controller.abort();
      if (timer !== null) window.clearInterval(timer);
    };
  }, []);

  // Helper to draw a single crisp frame immediately (used on reduced-motion & discrete steps)
  const drawFrameNow = useCallback(() => {
    const cv = canvasRef.current;
    const engine = engineRef.current;
    if (!cv || !engine) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = cv.clientWidth || 640;
    const h = cv.clientHeight || 380;
    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (cv.width !== targetW || cv.height !== targetH) {
      cv.width = targetW;
      cv.height = targetH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    hitBoxesRef.current = renderDualLedger(ctx, engine, w, h, {
      theme: themeRef.current,
      selection: selectionRef.current,
      hovered: hoveredRef.current,
      guidedStep: guidedStepRef.current,
      reducedMotion: reducedRef.current,
    });
  }, []);

  // Re-draw when theme, selection, guided step, or reduced-motion changes
  useEffect(() => {
    drawFrameNow();
  }, [theme, selection, guidedStep, reducedMotion, snapshot.frontierHeight, drawFrameNow]);

  // Main 60fps Canvas rAF loop with IntersectionObserver + visibilitychange + ResizeObserver
  useEffect(() => {
    const cv = canvasRef.current;
    const container = containerRef.current;
    const engine = engineRef.current;
    if (!cv || !container || !engine) return;

    let rafId = 0;
    let isVisible = true;
    let lastMs = performance.now();

    const loop = (nowMs: number) => {
      const dt = Math.min(0.05, Math.max(0, (nowMs - lastMs) / 1000));
      lastMs = nowMs;

      if (!reducedRef.current) {
        engine.tick(dt);
      }
      drawFrameNow();

      if (isVisible && document.visibilityState !== 'hidden' && !reducedRef.current) {
        rafId = window.requestAnimationFrame(loop);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (reducedRef.current) {
        drawFrameNow();
        return;
      }
      if (!rafId && isVisible && document.visibilityState !== 'hidden') {
        lastMs = performance.now();
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') stopLoop();
      else startLoop();
    };

    document.addEventListener('visibilitychange', onVisibility);

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0]?.isIntersecting ?? true;
          if (isVisible) startLoop();
          else stopLoop();
        },
        { threshold: 0.05 }
      );
      io.observe(container);
    } else {
      startLoop();
    }

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => drawFrameNow());
      ro.observe(cv);
    }

    return () => {
      stopLoop();
      document.removeEventListener('visibilitychange', onVisibility);
      io?.disconnect();
      ro?.disconnect();
    };
  }, [drawFrameNow, reducedMotion]);

  // Clean up Live WSS on unmount
  useEffect(() => {
    return () => {
      liveStreamRef.current?.dispose();
      liveStreamRef.current = null;
    };
  }, []);

  // Switch Mode: Lab <-> Live Mainnet
  const switchMode = useCallback(
    async (nextMode: VisualizerMode) => {
      const engine = engineRef.current!;
      if (nextMode === engine.mode && (nextMode === 'lab' || liveConn.status === 'wss')) return;

      liveStreamRef.current?.dispose();
      liveStreamRef.current = null;
      setSelection(null);

      if (nextMode === 'lab') {
        setLiveConn({ status: 'idle', endpointName: '', latencyMs: null, message: null });
        engine.initLabState();
        drawFrameNow();
        setAnnouncement('Switched to Interactive Lab simulation mode.');
        return;
      }

      // Connect Live Mainnet
      setLiveConn({
        status: 'connecting',
        endpointName: 'hc1node',
        latencyMs: null,
        message: 'Hydrating recent mainnet Momentums & Account Blocks…',
      });

      try {
        const [pillarMap, hydrated] = await Promise.all([
          fetchPillarDirectory(),
          hydrateRecentMainnet(),
        ]);
        pillarMapRef.current = pillarMap;
        engine.initLiveState(hydrated, pillarMap);
        setHeartbeat((prev) => ({
          ...prev,
          height: hydrated.frontierHeight,
          pillarCount: pillarMap.size || prev.pillarCount,
          endpointName: hydrated.endpointName,
          latencyMs: hydrated.latencyMs,
          source: 'live',
          updatedAt: Date.now(),
        }));
        drawFrameNow();

        const stream = new LiveMainnetStream(hydrated.frontierHeight, {
          onStateChange: (st) => {
            setLiveConn(st);
            if (st.status === 'fallback') {
              showToast(st.message || 'Mainnet RPC unreachable — reverted to Interactive Lab');
              engine.initLabState();
              drawFrameNow();
            } else if (st.status === 'http-poll' && st.message) {
              showToast(st.message);
            }
          },
          onMomentum: (detailed) => {
            engine.ingestLiveMomentum(detailed, pillarMapRef.current);
            setHeartbeat((prev) => ({
              ...prev,
              height: Math.max(prev.height, detailed.momentum.height),
              source: 'live',
              updatedAt: Date.now(),
            }));
            drawFrameNow();
          },
        });
        liveStreamRef.current = stream;
        void stream.start();
        setAnnouncement(
          `Connected to Zenon mainnet at Momentum ${hydrated.frontierHeight.toLocaleString('en-US')}.`
        );
      } catch {
        setLiveConn({
          status: 'fallback',
          endpointName: 'offline',
          latencyMs: null,
          message: 'Mainnet RPC unreachable — running local Interactive Lab',
        });
        showToast('Mainnet RPC unreachable right now — running local Interactive Lab');
        engine.initLabState();
        drawFrameNow();
      }
    },
    [drawFrameNow, liveConn.status, showToast]
  );

  // Canvas pointer hover + click hit-testing
  const hitTest = useCallback((clientX: number, clientY: number): SelectionTarget => {
    const cv = canvasRef.current;
    if (!cv) return null;
    const rect = cv.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const boxes = hitBoxesRef.current;
    for (let i = boxes.length - 1; i >= 0; i--) {
      const b = boxes[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        return { kind: b.kind, id: b.id };
      }
    }
    return null;
  }, []);

  const onCanvasMove = useCallback(
    (e: MouseEvent) => {
      const hit = hitTest(e.clientX, e.clientY);
      const prev = hoveredRef.current;
      hoveredRef.current = hit;
      if (canvasRef.current) {
        canvasRef.current.style.cursor = hit ? 'pointer' : 'default';
      }
      if (prev?.id !== hit?.id || prev?.kind !== hit?.kind) {
        drawFrameNow();
      }
    },
    [drawFrameNow, hitTest]
  );

  const onCanvasLeave = useCallback(() => {
    if (hoveredRef.current) {
      hoveredRef.current = null;
      drawFrameNow();
    }
  }, [drawFrameNow]);

  const onCanvasClick = useCallback(
    (e: MouseEvent) => {
      const hit = hitTest(e.clientX, e.clientY);
      setSelection(hit);
    },
    [hitTest]
  );

  // Action handlers
  const handleSendTx = useCallback(() => {
    const engine = engineRef.current!;
    if (engine.mode !== 'lab') {
      void switchMode('lab');
      return;
    }
    const blk = engine.triggerUserSend('alice', 'bob', undefined, reducedRef.current);
    if (blk) setSelection({ kind: 'account', id: blk.id });
    drawFrameNow();
  }, [drawFrameNow, switchMode]);

  const handleFuseQsr = useCallback(
    (qsr: number) => {
      const engine = engineRef.current!;
      if (engine.mode !== 'lab') return;
      const blk = engine.setAliceFusedQsr(qsr);
      if (blk) setSelection({ kind: 'account', id: blk.id });
      drawFrameNow();
    },
    [drawFrameNow]
  );

  const handleBurst = useCallback(() => {
    const engine = engineRef.current!;
    if (engine.mode !== 'lab') return;
    engine.triggerBurst();
    drawFrameNow();
  }, [drawFrameNow]);

  const handleTogglePause = useCallback(() => {
    const engine = engineRef.current!;
    engine.paused = !engine.paused;
    engine.emitSnapshot(true);
    drawFrameNow();
  }, [drawFrameNow]);

  const handleSpeed = useCallback((spd: 0.5 | 1 | 2) => {
    const engine = engineRef.current!;
    engine.speed = spd;
    engine.emitSnapshot(true);
  }, []);

  const handleStep = useCallback(() => {
    const engine = engineRef.current!;
    engine.stepMomentum();
    const head = engine.momentums.at(-1);
    if (head) setSelection({ kind: 'momentum', id: head.id });
    drawFrameNow();
  }, [drawFrameNow]);

  const handleReset = useCallback(() => {
    const engine = engineRef.current!;
    setSelection(null);
    if (engine.mode === 'lab') {
      engine.initLabState();
      drawFrameNow();
    } else {
      void switchMode('live');
    }
  }, [drawFrameNow, switchMode]);

  const handleGuidedAction = useCallback(
    (stepIdx: GuidedStep) => {
      if (stepIdx === 0) {
        if (snapshot.mode !== 'lab') void switchMode('lab');
        handleBurst();
      } else if (stepIdx === 1) {
        handleSendTx();
      } else if (stepIdx === 2) {
        handleFuseQsr(snapshot.aliceFusedQsr === 0 ? 50 : 0);
      } else {
        setGuidedStep(null);
        void switchMode('live');
      }
    },
    [handleBurst, handleFuseQsr, handleSendTx, snapshot.aliceFusedQsr, snapshot.mode, switchMode]
  );

  const copyText = useCallback(async (val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedHash(val);
      window.setTimeout(() => setCopiedHash(null), 1600);
    } catch {
      // ignore clipboard restrictions
    }
  }, []);

  // Resolve currently inspected object from engine
  const inspected = useMemo(() => {
    const engine = engineRef.current;
    if (!engine || !selection) return null;
    if (selection.kind === 'momentum') {
      const m = engine.findMomentum(selection.id);
      if (!m) return null;
      const anchoredBlocks = m.anchoredBlockIds
        .map((id) => engine.findAccountBlock(id))
        .filter((x): x is NonNullable<typeof x> => Boolean(x));
      return { kind: 'momentum' as const, data: m, anchoredBlocks };
    }
    const b = engine.findAccountBlock(selection.id);
    if (!b) return null;
    const paired = b.pairedBlockId ? engine.findAccountBlock(b.pairedBlockId) : undefined;
    const mom = b.momentumId ? engine.findMomentum(b.momentumId) : undefined;
    return { kind: 'account' as const, data: b, paired, mom };
  }, [selection, snapshot.frontierHeight, snapshot.totalBlocksVisualized, snapshot.pendingCount]);

  const plasmaRatio =
    snapshot.alicePlasmaMax > 0
      ? Math.min(100, Math.round((snapshot.alicePlasmaCurrent / snapshot.alicePlasmaMax) * 100))
      : 0;

  return (
    <div
      ref={containerRef}
      class="surface-card overflow-hidden"
      aria-label="Interactive Dual-Ledger Live Visualizer"
    >
      {/* Screen-reader live announcements */}
      <div class="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      {/* 1. TOP COMMAND & LIVE HEARTBEAT BAR */}
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 sm:px-5">
        {/* Left: Mode Toggle */}
        <div class="flex flex-wrap items-center gap-2.5">
          <div class="seg" role="tablist" aria-label="Visualizer data mode">
            <button
              type="button"
              role="tab"
              aria-selected={snapshot.mode === 'lab'}
              onClick={() => void switchMode('lab')}
              class="seg-btn"
            >
              <Sparkles size={13} aria-hidden="true" />
              <span>Interactive Lab</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={snapshot.mode === 'live'}
              onClick={() => void switchMode('live')}
              class="seg-btn"
            >
              <span
                class={`inline-block h-2 w-2 rounded-full ${
                  snapshot.mode === 'live' && liveConn.status === 'wss'
                    ? 'pulse-dot'
                    : snapshot.mode === 'live'
                      ? 'bg-[var(--warning)]'
                      : 'bg-[var(--zenon-green)] opacity-75'
                }`}
                aria-hidden="true"
              />
              <span>Live Mainnet</span>
            </button>
          </div>

          {snapshot.mode === 'live' && (
            <span
              class={`chip font-metric ${
                liveConn.status === 'wss'
                  ? 'chip-znn'
                  : liveConn.status === 'http-poll'
                    ? 'chip-qsr'
                    : 'chip-warning'
              }`}
            >
              <Radio size={11} aria-hidden="true" />
              {liveConn.status === 'connecting' && 'Connecting…'}
              {liveConn.status === 'wss' &&
                `${liveConn.endpointName} · WSS${liveConn.latencyMs ? ` ${liveConn.latencyMs}ms` : ''}`}
              {liveConn.status === 'http-poll' &&
                `${liveConn.endpointName} · HTTPS`}
              {liveConn.status === 'fallback' && 'Offline fallback'}
            </span>
          )}
        </div>

        {/* Center: Always-Live Mainnet Telemetry Strip */}
        <div class="hidden xl:flex items-center gap-4 text-xs text-[var(--fg-secondary)]">
          <div class="flex items-center gap-1.5">
            <span
              class={`inline-block h-1.5 w-1.5 rounded-full ${
                heartbeat.source === 'live' ? 'bg-[var(--zenon-green)]' : 'bg-[var(--fg-muted)]'
              }`}
              aria-hidden="true"
            />
            <span class="text-[var(--fg-muted)]">Mainnet</span>
            <span class="font-metric font-semibold text-[var(--fg-primary)]">
              #{heartbeat.height.toLocaleString('en-US')}
            </span>
          </div>
          <span class="text-[var(--border-strong)]" aria-hidden="true">·</span>
          <div class="flex items-center gap-1">
            <span class="font-metric font-medium text-[var(--fg-primary)]">
              {heartbeat.pillarCount}
            </span>
            <span class="text-[var(--fg-muted)]">Pillars</span>
          </div>
          <span class="text-[var(--border-strong)]" aria-hidden="true">·</span>
          <div class="flex items-center gap-1">
            <span class="font-metric font-medium text-[var(--fg-primary)]">
              {heartbeat.sentinelCount}
            </span>
            <span class="text-[var(--fg-muted)]">Sentinels</span>
          </div>
          <span class="text-[var(--border-strong)]" aria-hidden="true">·</span>
          <span class="chip chip-znn font-metric">$0.00 Gas</span>
        </div>

        {/* Right: Guided Tour Toggle */}
        <div class="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setGuidedStep((prev) => (prev === null ? 0 : null))}
            aria-pressed={guidedStep !== null}
            class={`btn-secondary btn-secondary-sm text-xs ${
              guidedStep !== null
                ? '!border-[var(--border-accent)] !text-[var(--znn-ink)]'
                : ''
            }`}
          >
            <Compass size={14} aria-hidden="true" />
            <span>{guidedStep !== null ? `Guided ${guidedStep + 1}/4` : 'Guided Tour'}</span>
          </button>
        </div>
      </div>

      {/* Compact Mainnet Heartbeat Sub-Bar for Mobile & Tablet (< xl) */}
      <div class="flex xl:hidden flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 px-4 py-1.5 text-[11px] text-[var(--fg-secondary)]">
        <div class="flex items-center gap-2">
          <span
            class={`inline-block h-1.5 w-1.5 rounded-full ${
              heartbeat.source === 'live' ? 'bg-[var(--zenon-green)]' : 'bg-[var(--fg-muted)]'
            }`}
            aria-hidden="true"
          />
          <span class="font-metric font-semibold text-[var(--fg-primary)]">
            #{heartbeat.height.toLocaleString('en-US')}
          </span>
          <span class="text-[var(--fg-muted)]">·</span>
          <span class="font-metric">{heartbeat.pillarCount} Pillars</span>
          <span class="hidden sm:inline text-[var(--fg-muted)]">·</span>
          <span class="hidden sm:inline font-metric">{heartbeat.sentinelCount} Sentinels</span>
        </div>
        <span class="font-metric font-medium text-[var(--znn-ink)]">$0.00 Gas</span>
      </div>

      {/* Optional Toast Banner */}
      {toast && (
        <div
          role="status"
          class="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-xs text-[var(--fg-secondary)]"
        >
          <span class="flex items-center gap-2">
            <Activity size={13} class="text-[var(--qsr-ink)] shrink-0" aria-hidden="true" />
            <span>{toast}</span>
          </span>
          <button
            type="button"
            onClick={() => setToast(null)}
            class="text-[var(--fg-muted)] hover:text-[var(--fg-primary)] cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {/* 2. MAIN SPLIT STAGE: CANVAS + INSPECTOR DRAWER */}
      <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_336px]">
        {/* LEFT: CANVAS STAGE */}
        <div class="relative flex flex-col border-b lg:border-b-0 lg:border-r border-[var(--border-subtle)]">
          {/* Compact Legend & Status Sub-Bar */}
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 px-4 py-2 text-[11px]">
            <div class="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[var(--fg-secondary)]">
              <span class="inline-flex items-center gap-1.5">
                <span class="inline-flex h-4 w-4 items-center justify-center rounded bg-[var(--zenon-green)]/15 font-mono text-[10px] font-bold text-[var(--znn-ink)]">
                  S
                </span>
                <span>Send</span>
              </span>
              <span class="inline-flex items-center gap-1.5">
                <span class="inline-flex h-4 w-4 items-center justify-center rounded bg-[var(--zenon-teal)]/15 font-mono text-[10px] font-bold text-[var(--zenon-teal)]">
                  R
                </span>
                <span>Receive</span>
              </span>
              <span class="inline-flex items-center gap-1.5">
                <span class="inline-flex h-4 w-4 items-center justify-center rounded bg-[var(--zenon-blue)]/15 font-mono text-[10px] font-bold text-[var(--qsr-ink)]">
                  C
                </span>
                <span>Contract</span>
              </span>
              <span class="inline-flex items-center gap-1.5">
                <ShieldCheck size={13} class="text-[var(--znn-ink)]" aria-hidden="true" />
                <span>SPV Momentum</span>
              </span>
            </div>
            <span class="font-mono text-[10.5px] text-[var(--fg-muted)]">
              {reducedMotion
                ? 'Reduced-motion step mode · Click blocks to inspect'
                : 'Click any block or Momentum to trace proofs'}
            </span>
          </div>

          {/* Canvas Viewport */}
          <div class="relative h-[320px] sm:h-[370px] lg:h-[404px] w-full select-none">
            <canvas
              ref={canvasRef}
              onMouseMove={onCanvasMove}
              onMouseLeave={onCanvasLeave}
              onClick={onCanvasClick}
              role="img"
              aria-label={`Dual-ledger diagram in ${snapshot.mode} mode at Momentum height ${snapshot.frontierHeight.toLocaleString('en-US')} with ${snapshot.pendingCount} pending account blocks`}
              class="block h-full w-full"
            />

            {/* Guided Tour Floating Callout Card */}
            {guidedStep !== null && (
              <div class="glass-panel absolute right-3 top-3 z-20 w-[min(320px,calc(100%-24px))] rounded-[var(--radius-md)] p-3.5">
                <div class="flex items-center justify-between gap-2 mb-1.5">
                  <span class="text-ledger !text-[var(--znn-ink)]">
                    {GUIDED_STEPS[guidedStep].eyebrow}
                  </span>
                  <button
                    type="button"
                    onClick={() => setGuidedStep(null)}
                    class="text-[var(--fg-muted)] hover:text-[var(--fg-primary)] cursor-pointer"
                    aria-label="Close guided tour"
                  >
                    <X size={14} />
                  </button>
                </div>
                <h3 class="text-sm font-semibold text-[var(--fg-primary)]">
                  {GUIDED_STEPS[guidedStep].title}
                </h3>
                <p class="mt-1 text-xs leading-relaxed text-[var(--fg-secondary)]">
                  {GUIDED_STEPS[guidedStep].body}
                </p>
                <div class="mt-3 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleGuidedAction(guidedStep)}
                    class="chip chip-znn hover:brightness-110 cursor-pointer transition"
                  >
                    <Zap size={11} aria-hidden="true" />
                    <span>{GUIDED_STEPS[guidedStep].actionLabel}</span>
                  </button>
                  <div class="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={guidedStep === 0}
                      onClick={() =>
                        setGuidedStep((s) => (s !== null && s > 0 ? ((s - 1) as GuidedStep) : s))
                      }
                      class="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-default)] bg-[var(--bg-elevated)] text-[var(--fg-secondary)] hover:text-[var(--fg-primary)] disabled:opacity-35 cursor-pointer"
                      aria-label="Previous tour step"
                    >
                      <ArrowLeft size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setGuidedStep((s) =>
                          s === null ? 0 : s < 3 ? ((s + 1) as GuidedStep) : null
                        )
                      }
                      class="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-default)] bg-[var(--bg-elevated)] text-[var(--fg-secondary)] hover:text-[var(--fg-primary)] cursor-pointer"
                      aria-label={guidedStep === 3 ? 'Finish tour' : 'Next tour step'}
                    >
                      <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: CONTEXTUAL INSPECTOR DRAWER */}
        <aside
          aria-label="Ledger Inspector"
          class="flex flex-col bg-[var(--bg-surface)] max-h-[460px] lg:max-h-[444px]"
        >
          <div class="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-4 py-2.5">
            <span class="text-ledger flex items-center gap-1.5">
              <Layers size={12} class="text-[var(--znn-ink)]" aria-hidden="true" />
              <span>
                {inspected
                  ? inspected.kind === 'momentum'
                    ? 'Momentum Inspector'
                    : 'Account Block Inspector'
                  : 'Live Ledger Feed'}
              </span>
            </span>
            {inspected && (
              <button
                type="button"
                onClick={() => setSelection(null)}
                class="text-xs text-[var(--fg-muted)] hover:text-[var(--fg-primary)] flex items-center gap-1 cursor-pointer"
              >
                <span>Back</span>
                <X size={12} />
              </button>
            )}
          </div>

          <div class="flex-1 overflow-y-auto p-4 text-xs">
            {/* INSPECTING A MOMENTUM */}
            {inspected?.kind === 'momentum' && (
              <div class="space-y-3">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <p class="text-ledger">Meta-DAG Checkpoint</p>
                    <h3 class="font-metric text-lg font-bold text-[var(--fg-primary)]">
                      #{inspected.data.height.toLocaleString('en-US')}
                    </h3>
                  </div>
                  <span class="chip chip-znn">
                    <ShieldCheck size={12} aria-hidden="true" />
                    <span>SPV Header</span>
                  </span>
                </div>

                <dl class="space-y-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
                  <div class="flex items-center justify-between gap-2">
                    <dt class="text-[var(--fg-muted)]">Producer Pillar</dt>
                    <dd class="font-medium text-[var(--fg-primary)] truncate max-w-[165px]">
                      {inspected.data.producerName}
                    </dd>
                  </div>
                  <div class="flex items-center justify-between gap-2">
                    <dt class="text-[var(--fg-muted)]">Hash</dt>
                    <dd class="flex items-center gap-1.5 font-metric text-[var(--fg-primary)]">
                      <span>{inspected.data.shortHash}</span>
                      <button
                        type="button"
                        onClick={() => void copyText(inspected.data.hash)}
                        class="text-[var(--fg-muted)] hover:text-[var(--znn-ink)] cursor-pointer"
                        aria-label="Copy Momentum hash"
                      >
                        {copiedHash === inspected.data.hash ? (
                          <Check size={12} class="text-[var(--znn-ink)]" />
                        ) : (
                          <Copy size={12} />
                        )}
                      </button>
                    </dd>
                  </div>
                  <div class="flex items-center justify-between gap-2">
                    <dt class="text-[var(--fg-muted)]">Cadence</dt>
                    <dd class="font-metric text-[var(--fg-primary)]">
                      {inspected.data.latencySec.toFixed(1)}s · {inspected.data.spvHeaderBytes}B header
                    </dd>
                  </div>
                  <div class="flex items-center justify-between gap-2">
                    <dt class="text-[var(--fg-muted)]">Anchored Blocks</dt>
                    <dd class="font-metric font-semibold text-[var(--znn-ink)]">
                      {inspected.data.anchoredCount}
                    </dd>
                  </div>
                  {inspected.data.changesHash && (
                    <div class="flex items-center justify-between gap-2">
                      <dt class="text-[var(--fg-muted)]">State Root</dt>
                      <dd class="font-metric text-[var(--fg-secondary)]">
                        {inspected.data.changesHash.slice(0, 8)}…{inspected.data.changesHash.slice(-4)}
                      </dd>
                    </div>
                  )}
                </dl>

                {/* Anchored account blocks quick jump */}
                <div>
                  <p class="text-ledger mb-2">Anchored Account Blocks</p>
                  {inspected.anchoredBlocks.length > 0 ? (
                    <div class="space-y-1.5">
                      {inspected.anchoredBlocks.map((ab) => (
                        <button
                          key={ab.id}
                          type="button"
                          onClick={() => setSelection({ kind: 'account', id: ab.id })}
                          class="flex w-full items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-2 text-left hover:border-[var(--border-strong)] transition-colors cursor-pointer"
                        >
                          <span class="flex items-center gap-2 min-w-0">
                            <span
                              class={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded font-mono text-[10px] font-bold ${
                                ab.kind === 'send'
                                  ? 'bg-[var(--zenon-green)]/15 text-[var(--znn-ink)]'
                                  : ab.kind === 'receive'
                                    ? 'bg-[var(--zenon-teal)]/15 text-[var(--zenon-teal)]'
                                    : 'bg-[var(--zenon-blue)]/15 text-[var(--qsr-ink)]'
                              }`}
                            >
                              {ab.kind === 'send' ? 'S' : ab.kind === 'receive' ? 'R' : 'C'}
                            </span>
                            <span class="truncate text-[var(--fg-primary)] font-medium">
                              {ab.amountLabel}
                            </span>
                          </span>
                          <span class="font-metric text-[10.5px] text-[var(--fg-muted)] shrink-0">
                            {ab.shortHash.slice(0, 6)}…
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p class="text-[var(--fg-muted)] leading-relaxed">
                      Empty heartbeat Momentum—extends the SPV header spine every 10s so light clients stay cryptographically synchronized.
                    </p>
                  )}
                </div>

                <a
                  href={
                    inspected.data.isRealMainnet
                      ? `${LINKS.zenonHub}/momentum/${inspected.data.hash}`
                      : LINKS.zenonHub
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-1.5 text-[var(--qsr-ink)] hover:underline font-medium"
                >
                  <span>
                    {inspected.data.isRealMainnet
                      ? 'Verify Momentum on ZenonHub'
                      : 'Open ZenonHub Mainnet Explorer'}
                  </span>
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
              </div>
            )}

            {/* INSPECTING AN ACCOUNT BLOCK */}
            {inspected?.kind === 'account' && (
              <div class="space-y-3">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <p class="text-ledger">
                      {inspected.data.kind === 'send'
                        ? 'Block-Lattice · User Send'
                        : inspected.data.kind === 'receive'
                          ? 'Block-Lattice · User Receive'
                          : 'Embedded Contract Call'}
                    </p>
                    <h3 class="font-metric text-base font-bold text-[var(--fg-primary)] mt-0.5">
                      {inspected.data.amountLabel}
                    </h3>
                  </div>
                  <span
                    class={`chip ${
                      inspected.data.status === 'pending'
                        ? 'chip-warning'
                        : 'chip-znn'
                    }`}
                  >
                    {inspected.data.status === 'pending'
                      ? 'Pending'
                      : `Confirmed (${inspected.data.confirmations})`}
                  </span>
                </div>

                <dl class="space-y-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
                  <div class="flex items-center justify-between gap-2">
                    <dt class="text-[var(--fg-muted)]">Hash</dt>
                    <dd class="flex items-center gap-1.5 font-metric text-[var(--fg-primary)]">
                      <span>{inspected.data.shortHash}</span>
                      <button
                        type="button"
                        onClick={() => void copyText(inspected.data.hash)}
                        class="text-[var(--fg-muted)] hover:text-[var(--znn-ink)] cursor-pointer"
                        aria-label="Copy block hash"
                      >
                        {copiedHash === inspected.data.hash ? (
                          <Check size={12} class="text-[var(--znn-ink)]" />
                        ) : (
                          <Copy size={12} />
                        )}
                      </button>
                    </dd>
                  </div>
                  <div class="flex items-center justify-between gap-2">
                    <dt class="text-[var(--fg-muted)]">Account Chain</dt>
                    <dd class="font-metric text-[var(--fg-primary)] truncate max-w-[165px]">
                      {inspected.data.addressLabel} · #{inspected.data.height}
                    </dd>
                  </div>
                  <div class="flex items-center justify-between gap-2">
                    <dt class="text-[var(--fg-muted)]">
                      {inspected.data.kind === 'receive' ? 'From' : 'To'}
                    </dt>
                    <dd class="font-metric text-[var(--fg-secondary)] truncate max-w-[165px]">
                      {inspected.data.toLabel}
                    </dd>
                  </div>
                  <div class="flex items-center justify-between gap-2">
                    <dt class="text-[var(--fg-muted)]">Network Fee</dt>
                    <dd class="font-metric font-semibold text-[var(--znn-ink)]">$0.00 (Feeless)</dd>
                  </div>
                  <div class="flex items-center justify-between gap-2">
                    <dt class="text-[var(--fg-muted)]">Anti-Spam</dt>
                    <dd class="font-metric text-[var(--fg-primary)]">
                      {inspected.data.isPow ? (
                        <span class="text-[var(--pink-ink)]">
                          PoW {(inspected.data.powDifficulty / 1_000_000).toFixed(1)}M diff
                        </span>
                      ) : (
                        <span class="text-[var(--qsr-ink)]">
                          {inspected.data.plasmaUsed.toLocaleString('en-US')} Plasma
                        </span>
                      )}
                    </dd>
                  </div>
                </dl>

                {/* Cryptographic Links (Paired Send/Receive + Anchoring Momentum) */}
                <div class="space-y-1.5">
                  {inspected.paired && (
                    <button
                      type="button"
                      onClick={() =>
                        setSelection({ kind: 'account', id: inspected.paired!.id })
                      }
                      class="flex w-full items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-elevated)] px-2.5 py-2 hover:border-[var(--zenon-teal)] transition-colors cursor-pointer"
                    >
                      <span class="text-[var(--fg-secondary)]">
                        Paired {inspected.paired.kind === 'receive' ? 'Receive' : 'Send'} Block
                      </span>
                      <span class="font-metric text-[var(--zenon-teal)]">
                        {inspected.paired.shortHash.slice(0, 8)} →
                      </span>
                    </button>
                  )}

                  {inspected.mom && (
                    <button
                      type="button"
                      onClick={() =>
                        setSelection({ kind: 'momentum', id: inspected.mom!.id })
                      }
                      class="flex w-full items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-elevated)] px-2.5 py-2 hover:border-[var(--border-accent)] transition-colors cursor-pointer"
                    >
                      <span class="text-[var(--fg-secondary)]">Anchored in Momentum</span>
                      <span class="font-metric text-[var(--znn-ink)]">
                        #{inspected.mom.height.toLocaleString('en-US')} →
                      </span>
                    </button>
                  )}
                </div>

                <a
                  href={
                    inspected.data.isRealMainnet
                      ? `${LINKS.zenonHub}/transaction/${inspected.data.hash}`
                      : LINKS.zenonHub
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-1.5 text-[var(--qsr-ink)] hover:underline font-medium"
                >
                  <span>
                    {inspected.data.isRealMainnet
                      ? 'Inspect tx on ZenonHub'
                      : 'Explore live txs on ZenonHub'}
                  </span>
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
              </div>
            )}

            {/* DEFAULT STATE: CLICKABLE LIVE LEDGER STREAM + PROOF-FIRST NOTE */}
            {!inspected && (
              <div class="space-y-3">
                <div class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
                  <p class="text-ledger mb-1 flex items-center gap-1.5 !text-[var(--znn-ink)]">
                    <ShieldCheck size={12} aria-hidden="true" />
                    <span>Don’t trust. Verify.</span>
                  </p>
                  <p class="text-[11.5px] leading-relaxed text-[var(--fg-secondary)]">
                    Consensus orders; executors compute; settlement anchors. Click any block or Momentum to inspect proofs locally.
                  </p>
                </div>

                <div>
                  <p class="text-ledger mb-2">Recent Events (Click to Trace)</p>
                  <ul class="space-y-1.5">
                    {snapshot.activityLog.slice(0, 6).map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() =>
                            setSelection({ kind: item.targetKind, id: item.targetId })
                          }
                          class="flex w-full items-start gap-2.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 px-2.5 py-2 text-left hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
                        >
                          <span
                            class={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded font-mono text-[9.5px] font-bold ${
                              item.kind === 'momentum'
                                ? 'bg-[var(--zenon-green)]/20 text-[var(--znn-ink)]'
                                : item.kind === 'send'
                                  ? 'bg-[var(--zenon-green)]/15 text-[var(--znn-ink)]'
                                  : item.kind === 'receive'
                                    ? 'bg-[var(--zenon-teal)]/15 text-[var(--zenon-teal)]'
                                    : 'bg-[var(--zenon-blue)]/15 text-[var(--qsr-ink)]'
                            }`}
                          >
                            {item.kind === 'momentum'
                              ? 'M'
                              : item.kind === 'send'
                                ? 'S'
                                : item.kind === 'receive'
                                  ? 'R'
                                  : 'P'}
                          </span>
                          <span class="min-w-0 flex-1">
                            <span class="block truncate font-medium text-[var(--fg-primary)]">
                              {item.title}
                            </span>
                            <span class="block truncate text-[10.5px] text-[var(--fg-muted)]">
                              {item.detail}
                            </span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* 3. BOTTOM INTERACTIVE ACTION & PLAYBACK DOCK */}
      <div class="flex flex-col gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
        {snapshot.mode === 'lab' ? (
          <div class="flex flex-wrap items-center gap-2.5">
            {/* Send Feeless Tx */}
            <button
              type="button"
              onClick={handleSendTx}
              class="btn-primary btn-primary-sm"
            >
              {snapshot.aliceFusedQsr === 0 ? (
                <Cpu size={14} aria-hidden="true" />
              ) : (
                <Send size={14} aria-hidden="true" />
              )}
              <span>
                {snapshot.aliceFusedQsr === 0
                  ? 'Send Feeless Tx (PoW)'
                  : 'Send Feeless Tx'}
              </span>
            </button>

            {/* Burst 5 Txs */}
            <button
              type="button"
              onClick={handleBurst}
              class="btn-secondary btn-secondary-sm"
            >
              <Zap size={14} class="text-[var(--znn-ink)]" aria-hidden="true" />
              <span>Burst 5 Txs</span>
            </button>

            {/* Fuse QSR -> Plasma Stepper + Live Gauge */}
            <div class="flex flex-wrap items-center gap-2 rounded-full border border-[var(--border-default)] bg-[var(--bg-elevated)] px-2.5 py-1">
              <span class="flex items-center gap-1 text-[11px] font-medium text-[var(--qsr-ink)]">
                <Flame size={13} aria-hidden="true" />
                <span>Fuse QSR</span>
              </span>
              <div class="flex items-center gap-0.5" role="group" aria-label="Fuse QSR amount for Alice">
                {QSR_PRESETS.map((qsr) => (
                  <button
                    key={qsr}
                    type="button"
                    onClick={() => handleFuseQsr(qsr)}
                    aria-pressed={snapshot.aliceFusedQsr === qsr}
                    class={`h-6 rounded-full px-2 font-metric text-[11px] transition-colors cursor-pointer ${
                      snapshot.aliceFusedQsr === qsr
                        ? 'bg-[var(--zenon-blue)] text-white font-semibold'
                        : 'text-[var(--fg-secondary)] hover:text-[var(--fg-primary)] hover:bg-[var(--bg-hover)]'
                    }`}
                  >
                    {qsr}
                  </button>
                ))}
              </div>
              <div class="hidden sm:flex items-center gap-1.5 pl-1 border-l border-[var(--border-subtle)]">
                <div class="h-1.5 w-14 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                  <div
                    class={`h-full rounded-full transition-all duration-200 ${
                      snapshot.aliceFusedQsr > 0
                        ? 'plasma-bar-flow'
                        : 'bg-[var(--zenon-pink)]'
                    }`}
                    style={{ width: `${snapshot.aliceFusedQsr > 0 ? plasmaRatio : 28}%` }}
                  />
                </div>
                <span class="font-metric text-[10.5px] text-[var(--fg-secondary)] min-w-[66px]">
                  {snapshot.aliceFusedQsr === 0
                    ? 'PoW ($0)'
                    : `${(snapshot.alicePlasmaCurrent / 1000).toFixed(0)}k Plasma`}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div class="flex flex-wrap items-center gap-2.5 text-xs text-[var(--fg-secondary)]">
            <span class="inline-flex items-center gap-2">
              <span class="pulse-dot" aria-hidden="true" />
              <span>
                Streaming live mainnet Momentums every ~10s (recent non-empty account blocks hydrated above).
              </span>
            </span>
            <button
              type="button"
              onClick={() => void switchMode('lab')}
              class="btn-secondary btn-secondary-sm text-xs"
            >
              <Sparkles size={13} aria-hidden="true" />
              <span>Switch to Lab to simulate</span>
            </button>
          </div>
        )}

        {/* Right: Playback & Step Controls */}
        <div class="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleTogglePause}
            class="btn-secondary btn-secondary-sm !px-3"
            aria-label={snapshot.paused ? 'Resume visualizer' : 'Pause visualizer'}
          >
            {snapshot.paused ? <Play size={13} /> : <Pause size={13} />}
            <span class="text-xs">{snapshot.paused ? 'Play' : 'Pause'}</span>
          </button>

          {snapshot.mode === 'lab' && (
            <>
              <div class="seg !p-0.5" role="group" aria-label="Simulation speed">
                {SPEED_PRESETS.map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => handleSpeed(spd)}
                    aria-pressed={snapshot.speed === spd}
                    class="seg-btn !h-7 !px-2 font-metric !text-[11px]"
                  >
                    {spd}×
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleStep}
                class="btn-secondary btn-secondary-sm !px-3"
                title="Advance one Momentum seal"
              >
                <SkipForward size={13} aria-hidden="true" />
                <span class="text-xs">Step</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={handleReset}
            class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-default)] bg-[var(--bg-elevated)] text-[var(--fg-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--fg-primary)] transition-colors cursor-pointer"
            aria-label="Reset visualizer"
            title="Reset"
          >
            <RotateCcw size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}
