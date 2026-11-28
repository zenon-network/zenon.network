import type { DualLedgerEngine } from './simulation';
import type {
  AccountBlockNode,
  BlockKind,
  GuidedStep,
  HitBox,
  SelectionTarget,
  ThemeMode,
} from './types';

interface CanvasPalette {
  bg: string;
  bgTransparent: string;
  dotGrid: string;
  divider: string;
  zoneLabel: string;
  railLine: string;
  blockFill: string;
  blockFillMuted: string;
  blockBorder: string;
  blockText: string;
  blockTextMuted: string;
  plateBg: string;
  plateBorder: string;
  plateText: string;
  plateSub: string;
  send: string;
  sendBright: string;
  sendGlow: string;
  receive: string;
  receiveText: string;
  receiveGlow: string;
  contract: string;
  contractGlow: string;
  plasmaMeter: string;
  plasmaText: string;
  plasmaMeterBg: string;
  pink: string;
  warning: string;
  warningBg: string;
  warningBorder: string;
  momentumFill: string;
  momentumBorder: string;
  momentumText: string;
  momentumSub: string;
  sealTop: string;
  sealBottom: string;
  sealInk: string;
  ghostBorder: string;
  spotlightStroke: string;
  spotlightFill: string;
  simBadgeBg: string;
  simBadgeBorder: string;
  simBadgeText: string;
  liveBadgeBg: string;
  liveBadgeBorder: string;
  liveBadgeText: string;
  youBg: string;
  youText: string;
}

export interface RenderOptions {
  theme: ThemeMode;
  selection: SelectionTarget;
  hovered: SelectionTarget;
  guidedStep: GuidedStep | null;
  reducedMotion: boolean;
}

function parseRgb(color: string): [number, number, number] | null {
  const c = color.trim();
  if (c.startsWith('#')) {
    const hex = c.slice(1);
    if (hex.length === 3) {
      return [
        parseInt(hex[0] + hex[0], 16),
        parseInt(hex[1] + hex[1], 16),
        parseInt(hex[2] + hex[2], 16),
      ];
    }
    if (hex.length >= 6) {
      return [
        parseInt(hex.slice(0, 2), 16),
        parseInt(hex.slice(2, 4), 16),
        parseInt(hex.slice(4, 6), 16),
      ];
    }
  }
  const match = c.match(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
  if (match) {
    return [Number(match[1]), Number(match[2]), Number(match[3])];
  }
  return null;
}

function withAlpha(cssColor: string, alpha: number): string {
  const rgb = parseRgb(cssColor);
  if (!rgb) return cssColor;
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
}

function scaleRgb(cssColor: string, factor: number): string {
  const rgb = parseRgb(cssColor);
  if (!rgb) return cssColor;
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n * factor)));
  return `rgb(${clamp(rgb[0])}, ${clamp(rgb[1])}, ${clamp(rgb[2])})`;
}

function readToken(style: CSSStyleDeclaration, name: string, fallback: string): string {
  const value = style.getPropertyValue(name).trim();
  return value || fallback;
}

let cachedPaletteTheme: ThemeMode | null = null;
let cachedPalette: CanvasPalette | null = null;

interface DotGridCache {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  dpr: number;
  bg: string;
  dotGrid: string;
}

let dotGridCache: DotGridCache | null = null;

export function invalidateCanvasPalette(): void {
  cachedPaletteTheme = null;
  cachedPalette = null;
  dotGridCache = null;
}

function resolveCanvasPalette(theme: ThemeMode): CanvasPalette {
  if (cachedPalette && cachedPaletteTheme === theme) {
    return cachedPalette;
  }

  const isLight = theme === 'light';
  const style =
    typeof window !== 'undefined' && typeof document !== 'undefined'
      ? window.getComputedStyle(document.documentElement)
      : null;

  const tok = (name: string, fallback: string) =>
    style ? readToken(style, name, fallback) : fallback;

  // Read live design tokens directly from CSS custom properties on :root / [data-theme]
  const bgSubtle = tok('--bg-subtle', isLight ? 'rgb(234, 236, 234)' : 'rgb(18, 19, 18)');
  const bgSurface = tok('--bg-surface', isLight ? 'rgb(255, 255, 255)' : 'rgb(24, 26, 25)');
  const bgElevated = tok('--bg-elevated', isLight ? 'rgb(246, 247, 246)' : 'rgb(33, 36, 34)');
  const fgPrimary = tok('--fg-primary', isLight ? 'rgb(20, 22, 20)' : 'rgb(241, 244, 241)');
  const fgSecondary = tok('--fg-secondary', isLight ? 'rgb(83, 88, 83)' : 'rgb(165, 170, 165)');
  const fgMuted = tok('--fg-muted', isLight ? 'rgb(110, 116, 110)' : 'rgb(113, 118, 113)');
  const fgOnCta = tok('--fg-on-cta', 'rgb(4, 20, 10)');
  const borderSubtle = tok(
    '--border-subtle',
    isLight ? 'rgba(20, 22, 20, 0.08)' : 'rgba(255, 255, 255, 0.07)'
  );
  const borderDefault = tok(
    '--border-default',
    isLight ? 'rgba(20, 22, 20, 0.16)' : 'rgba(255, 255, 255, 0.12)'
  );
  const borderStrong = tok(
    '--border-strong',
    isLight ? 'rgba(20, 22, 20, 0.24)' : 'rgba(255, 255, 255, 0.20)'
  );
  const borderAccent = tok(
    '--border-accent',
    isLight ? 'rgba(21, 128, 61, 0.4)' : 'rgba(0, 213, 87, 0.38)'
  );
  const dotMatrix = tok(
    '--dot-matrix-color',
    isLight ? 'rgba(20, 22, 20, 0.08)' : 'rgba(255, 255, 255, 0.06)'
  );

  const zenonGreen = tok('--zenon-green', 'rgb(0, 213, 87)');
  const zenonTeal = tok('--zenon-teal', 'rgb(29, 184, 158)');
  const zenonBlue = tok('--zenon-blue', 'rgb(0, 97, 235)');
  const zenonPink = tok('--zenon-pink', 'rgb(249, 22, 144)');

  const znnInk = tok('--znn-ink', zenonGreen);
  const qsrInk = tok('--qsr-ink', zenonBlue);
  const pinkInk = tok('--pink-ink', zenonPink);
  const warning = tok('--warning', isLight ? 'rgb(147, 112, 10)' : 'rgb(218, 181, 68)');

  const palette: CanvasPalette = {
    bg: bgSubtle,
    bgTransparent: withAlpha(bgSubtle, 0),
    dotGrid: dotMatrix,
    divider: borderSubtle,
    zoneLabel: fgSecondary,
    railLine: borderStrong,
    blockFill: bgElevated,
    blockFillMuted: bgSurface,
    blockBorder: borderDefault,
    blockText: fgPrimary,
    blockTextMuted: fgMuted,
    plateBg: withAlpha(bgSurface, isLight ? 0.96 : 0.94),
    plateBorder: borderDefault,
    plateText: fgPrimary,
    plateSub: fgSecondary,
    send: znnInk,
    sendBright: zenonGreen,
    sendGlow: withAlpha(zenonGreen, isLight ? 0.20 : 0.26),
    receive: zenonTeal,
    receiveText: isLight ? scaleRgb(zenonTeal, 0.58) : zenonTeal,
    receiveGlow: withAlpha(zenonTeal, isLight ? 0.20 : 0.26),
    contract: qsrInk,
    contractGlow: withAlpha(qsrInk, isLight ? 0.18 : 0.26),
    // Distinct emerald-teal Plasma bar (clearly separated from Contract blue)
    plasmaMeter: zenonTeal,
    plasmaText: isLight ? scaleRgb(zenonTeal, 0.58) : zenonTeal,
    plasmaMeterBg: withAlpha(fgPrimary, isLight ? 0.10 : 0.12),
    pink: pinkInk,
    warning,
    warningBg: withAlpha(warning, isLight ? 0.16 : 0.14),
    warningBorder: withAlpha(warning, isLight ? 0.45 : 0.42),
    momentumFill: bgSurface,
    momentumBorder: borderDefault,
    momentumText: fgPrimary,
    momentumSub: fgSecondary,
    sealTop: isLight ? znnInk : zenonGreen,
    sealBottom: znnInk,
    sealInk: isLight ? bgSurface : fgOnCta,
    ghostBorder: borderAccent,
    spotlightStroke: withAlpha(znnInk, isLight ? 0.55 : 0.50),
    spotlightFill: withAlpha(zenonGreen, isLight ? 0.06 : 0.055),
    simBadgeBg: withAlpha(warning, isLight ? 0.15 : 0.13),
    simBadgeBorder: withAlpha(warning, isLight ? 0.42 : 0.38),
    simBadgeText: warning,
    liveBadgeBg: withAlpha(zenonGreen, isLight ? 0.14 : 0.13),
    liveBadgeBorder: borderAccent,
    liveBadgeText: znnInk,
    youBg: withAlpha(zenonGreen, isLight ? 0.16 : 0.18),
    youText: znnInk,
  };

  cachedPaletteTheme = theme;
  cachedPalette = palette;
  return palette;
}

function getOffscreenDotGrid(
  width: number,
  height: number,
  dpr: number,
  bg: string,
  dotGrid: string
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;

  if (
    dotGridCache &&
    dotGridCache.width === width &&
    dotGridCache.height === height &&
    dotGridCache.dpr === dpr &&
    dotGridCache.bg === bg &&
    dotGridCache.dotGrid === dotGrid
  ) {
    return dotGridCache.canvas;
  }

  const offscreen = dotGridCache?.canvas ?? document.createElement('canvas');
  offscreen.width = Math.max(1, Math.round(width * dpr));
  offscreen.height = Math.max(1, Math.round(height * dpr));

  const octx = offscreen.getContext('2d');
  if (!octx) return null;

  octx.setTransform(dpr, 0, 0, dpr, 0, 0);
  octx.fillStyle = bg;
  octx.fillRect(0, 0, width, height);

  octx.fillStyle = dotGrid;
  for (let gx = 16; gx < width; gx += 24) {
    for (let gy = 16; gy < height; gy += 24) {
      octx.fillRect(gx, gy, 1.25, 1.25);
    }
  }

  dotGridCache = { canvas: offscreen, width, height, dpr, bg, dotGrid };
  return offscreen;
}

function colorForKind(kind: BlockKind, p: CanvasPalette): string {
  if (kind === 'send') return p.send;
  if (kind === 'receive') return p.receive;
  return p.contract;
}

function glowForKind(kind: BlockKind, p: CanvasPalette): string {
  if (kind === 'send') return p.sendGlow;
  if (kind === 'receive') return p.receiveGlow;
  return p.contractGlow;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}

function formatMomentumHeight(
  ctx: CanvasRenderingContext2D,
  height: number,
  maxWidth: number
): string {
  const full = `#${height.toLocaleString('en-US')}`;
  if (ctx.measureText(full).width <= maxWidth) {
    return full;
  }
  const compactTail = `#…${height.toLocaleString('en-US').slice(-6)}`;
  if (ctx.measureText(compactTail).width <= maxWidth) {
    return compactTail;
  }
  return `#${(height / 1_000_000).toFixed(2)}M`;
}

export function renderDualLedger(
  ctx: CanvasRenderingContext2D,
  engine: DualLedgerEngine,
  width: number,
  height: number,
  opts: RenderOptions
): HitBox[] {
  const p = resolveCanvasPalette(opts.theme);
  const hitBoxes: HitBox[] = [];
  const compact = width < 560;
  const dpr = Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1);

  // 1. Pre-rendered architectural dot matrix background (1 blit instead of ~850 fillRects/frame)
  const bgCanvas = getOffscreenDotGrid(width, height, dpr, p.bg, p.dotGrid);
  if (bgCanvas) {
    ctx.drawImage(bgCanvas, 0, 0, width, height);
  } else {
    ctx.fillStyle = p.bg;
    ctx.fillRect(0, 0, width, height);
  }

  // 2. Responsive layout geometry (mathematically overlap-free across desktop & mobile)
  const visibleLanes = compact ? engine.lanes.slice(0, 3) : engine.lanes;
  const plateW = compact ? 112 : 168;
  const contentLeft = plateW + 14;

  const momW = compact ? 96 : 118;
  const momH = compact ? 48 : 54;
  const ghostW = compact ? 78 : 96;
  const ghostH = momH;
  const rightMargin = compact ? 10 : 14;
  const ghostGap = compact ? 12 : 18;

  // Ghost slot pinned cleanly on the right; newest Momentum anchored safely to its left!
  const gxScreen = width - rightMargin - ghostW / 2;
  const ghostLeft = gxScreen - ghostW / 2;
  const momAnchorX = Math.max(contentLeft + momW / 2 + 8, ghostLeft - ghostGap - momW / 2);

  // Upper account-chain head anchor leaves clear space for Alice's PoW charging ring
  const laneAnchorX = width - (compact ? 42 : 76);

  const upperTop = 32;
  const bridgeY = compact ? height - 110 : height - 122;
  const momentumY = compact ? height - 46 : height - 52;
  const laneAreaH = bridgeY - upperTop - 10;
  const laneStep = laneAreaH / Math.max(1, visibleLanes.length);

  visibleLanes.forEach((lane, i) => {
    lane.y = upperTop + laneStep * (i + 0.5);
  });

  // Guided Tour zone dimming weights
  const step = opts.guidedStep;
  const upperAlpha = step === 3 ? 0.35 : 1;
  const bridgeAlpha = step === 0 || step === 1 || step === 2 ? 0.5 : 1;
  const lowerAlpha = step === 0 || step === 1 || step === 2 ? 0.38 : 1;

  // 3. Top Header: Zone label (left) + Honest Simulation / Live RPC Watermark Badge (right)
  ctx.font = compact
    ? '600 10px "JetBrains Mono", ui-monospace, monospace'
    : '600 10.5px "JetBrains Mono", ui-monospace, monospace';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = p.zoneLabel;
  ctx.fillText(
    compact ? 'BLOCK-LATTICE' : 'BLOCK-LATTICE · ASYNCHRONOUS ACCOUNT CHAINS',
    12,
    16
  );

  // Mode watermark pill inside canvas top-right
  const badgeLabel =
    engine.mode === 'lab'
      ? compact
        ? 'SIMULATION · 3.8S'
        : 'SIMULATION · 3.8S CADENCE'
      : compact
        ? 'LIVE · RPC'
        : 'LIVE MAINNET · RPC-OBSERVED';
  ctx.font = '600 10px "JetBrains Mono", ui-monospace, monospace';
  const badgeTextW = ctx.measureText(badgeLabel).width;
  const badgePadX = 8;
  const badgeW = badgeTextW + badgePadX * 2;
  const badgeH = 19;
  const badgeX = width - rightMargin - badgeW;
  const badgeY = 6.5;

  drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, 9.5);
  ctx.fillStyle = engine.mode === 'lab' ? p.simBadgeBg : p.liveBadgeBg;
  ctx.fill();
  ctx.strokeStyle = engine.mode === 'lab' ? p.simBadgeBorder : p.liveBadgeBorder;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = engine.mode === 'lab' ? p.simBadgeText : p.liveBadgeText;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeLabel, badgeX + badgeW / 2, badgeY + badgeH / 2 + 0.5);

  // 4. Middle Commitment Bridge divider + live Momentum progress hairline
  const progress = Math.min(1, engine.momentumClock / Math.max(0.1, engine.momentumInterval));
  ctx.save();
  ctx.globalAlpha = bridgeAlpha;
  ctx.strokeStyle = p.divider;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(12, bridgeY);
  ctx.lineTo(width - 12, bridgeY);
  ctx.stroke();

  const barLeft = contentLeft;
  const barW = Math.max(40, ghostLeft - barLeft);
  ctx.fillStyle = p.sendBright;
  ctx.globalAlpha = bridgeAlpha * 0.6;
  ctx.fillRect(barLeft, bridgeY - 0.75, barW * progress, 1.5);

  ctx.globalAlpha = bridgeAlpha;
  ctx.font = '600 10px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillStyle = p.zoneLabel;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const bridgeLabel =
    engine.mode === 'live'
      ? compact
        ? 'META-DAG · LIVE ~10S'
        : 'META-DAG COMMITMENT · LIVE ~10S CADENCE'
      : compact
        ? 'META-DAG · SIM 3.8S'
        : 'META-DAG COMMITMENT · SIM 3.8S (MAINNET ~10S)';
  ctx.fillText(bridgeLabel, 12, bridgeY + 14);

  ctx.textAlign = 'right';
  const rem = Math.max(0, engine.momentumInterval - engine.momentumClock);
  ctx.fillStyle = p.send;
  ctx.fillText(
    engine.mode === 'live' ? `NEXT PULSE ~${rem.toFixed(1)}S` : `SEAL IN ${rem.toFixed(1)}S`,
    width - rightMargin,
    bridgeY + 14
  );
  ctx.restore();

  // Compute cryptographic relationships for selection illumination
  const related = engine.getRelatedIds(opts.selection);
  const hasSelection = opts.selection !== null;

  const camM = engine.momentumScrollPos - momAnchorX;

  const accountPos = new Map<string, { x: number; y: number; block: AccountBlockNode }>();
  const momentumPos = new Map<string, { x: number; y: number }>();

  const blockW = compact ? 36 : 44;
  const blockH = compact ? 23 : 26;

  // Clip scrollable chain area cleanly to the right of pinned label plates
  ctx.save();
  ctx.beginPath();
  ctx.rect(contentLeft - 6, upperTop - 4, width - contentLeft + 6, height - upperTop + 4);
  ctx.clip();

  // --- ZONE 1: BLOCK-LATTICE ACCOUNT CHAINS ---
  ctx.save();
  ctx.globalAlpha = upperAlpha;

  for (const lane of visibleLanes) {
    const camL = lane.scrollPos - laneAnchorX;

    // Subtle full-width account rail guide
    ctx.strokeStyle = p.divider;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(contentLeft, lane.y);
    ctx.lineTo(width - rightMargin, lane.y);
    ctx.stroke();

    // Connect consecutive blocks on this account chain
    if (lane.blocks.length > 1) {
      ctx.strokeStyle = p.railLine;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      for (let i = 1; i < lane.blocks.length; i++) {
        const x1 = lane.blocks[i - 1].worldX - camL;
        const x2 = lane.blocks[i].worldX - camL;
        if (x2 < contentLeft - 48 || x1 > width + 48) continue;
        ctx.moveTo(x1 + blockW / 2, lane.y);
        ctx.lineTo(x2 - blockW / 2, lane.y);
      }
      ctx.stroke();
    }

    // Draw blocks on this account chain
    for (const b of lane.blocks) {
      const sx = b.worldX - camL;
      if (sx < contentLeft - 52 || sx > width + 52) continue;

      accountPos.set(b.id, { x: sx, y: lane.y, block: b });

      const age = Math.max(0, engine.simTime - b.bornAt);
      const pop = opts.reducedMotion ? 1 : 1 + 0.14 * Math.max(0, 1 - age / 0.28);
      const freshGlow = opts.reducedMotion ? 0 : Math.max(0, 1 - age / 1.1);
      const isSelected = opts.selection?.kind === 'account' && opts.selection.id === b.id;
      const isHovered = opts.hovered?.kind === 'account' && opts.hovered.id === b.id;
      const isRelated = related.accountIds.has(b.id);

      const bw = blockW * pop;
      const bh = blockH * pop;
      const bx = sx - bw / 2;
      const by = lane.y - bh / 2;

      const accent = colorForKind(b.kind, p);
      const glow = glowForKind(b.kind, p);

      ctx.save();
      if (hasSelection && !isRelated) {
        ctx.globalAlpha = upperAlpha * 0.35;
      }

      // Lightweight halo (replaces expensive shadowBlur!)
      if (isSelected || isRelated || isHovered || freshGlow > 0.05) {
        const pad = isSelected ? 4 : isRelated || isHovered ? 3 : 3 * freshGlow;
        drawRoundedRect(ctx, bx - pad, by - pad, bw + pad * 2, bh + pad * 2, 8);
        ctx.fillStyle = glow;
        ctx.fill();
      }

      // Main block pill body
      drawRoundedRect(ctx, bx, by, bw, bh, 6);
      ctx.fillStyle = b.status === 'pending' ? p.blockFill : p.blockFillMuted;
      ctx.fill();

      // Pending blocks have a subtle dashed warning ring until Momentum anchors them
      if (b.status === 'pending') {
        ctx.setLineDash([3, 2]);
      }
      ctx.strokeStyle =
        isSelected || isRelated || isHovered || freshGlow > 0.05
          ? accent
          : b.status === 'pending'
            ? p.warning
            : p.blockBorder;
      ctx.lineWidth = isSelected ? 2 : isRelated || isHovered ? 1.5 : 1;
      ctx.stroke();
      ctx.setLineDash([]);

      // Left color stripe inside block
      ctx.fillStyle = accent;
      drawRoundedRect(ctx, bx + 2.5, by + 4, 2.5, bh - 8, 1.5);
      ctx.fill();

      // Block glyph ('S', 'R', 'C')
      ctx.font = '700 11px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const glyphAccent = b.kind === 'receive' ? p.receiveText : accent;
      ctx.fillStyle = isSelected || isRelated || freshGlow > 0.1 ? glyphAccent : p.blockText;
      const glyph = b.kind === 'send' ? 'S' : b.kind === 'receive' ? 'R' : 'C';
      ctx.fillText(glyph, sx + 1.5, lane.y + 0.5);

      // Tiny confirmation dot on top-right corner once anchored/confirmed
      if (b.status === 'confirmed' || b.status === 'anchored') {
        ctx.beginPath();
        ctx.arc(bx + bw - 5.5, by + 5.5, 2.1, 0, Math.PI * 2);
        ctx.fillStyle = b.status === 'confirmed' ? p.send : p.receive;
        ctx.fill();
      }

      ctx.restore();

      hitBoxes.push({
        kind: 'account',
        id: b.id,
        x: bx - 3,
        y: by - 3,
        w: bw + 6,
        h: bh + 6,
      });
    }

    // Client-side PoW charging ring when Alice sends with 0 QSR fused
    if (lane.powActive) {
      const rx = laneAnchorX + 20;
      const ry = lane.y;
      ctx.save();
      ctx.beginPath();
      ctx.arc(rx, ry, 13, 0, Math.PI * 2);
      ctx.strokeStyle = p.divider;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(
        rx,
        ry,
        13,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * Math.min(1, lane.powProgress)
      );
      ctx.strokeStyle = p.pink;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.font = '700 9px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = p.pink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('PoW', rx, ry + 0.5);
      ctx.restore();
    }
  }

  // --- PERSISTENT ASYNC SEND → RECEIVE ARCS BETWEEN LANES ---
  for (const arc of engine.arcs) {
    const fromLane = visibleLanes.find((l) => l.id === arc.fromLaneId);
    const toLane = visibleLanes.find((l) => l.id === arc.toLaneId);
    if (!fromLane || !toLane) continue;

    const sendPos = accountPos.get(arc.sendBlockId);
    const recvPos = arc.receiveBlockId ? accountPos.get(arc.receiveBlockId) : undefined;

    const sx = sendPos ? sendPos.x : arc.sendWorldX - (fromLane.scrollPos - laneAnchorX);
    const sy = fromLane.y;

    let ex: number;
    const ey = toLane.y;
    if (recvPos) {
      ex = recvPos.x;
    } else if (arc.delivered && arc.receiveBlockId) {
      const recvBlock = engine.findAccountBlock(arc.receiveBlockId);
      if (!recvBlock) continue;
      ex = recvBlock.worldX - (toLane.scrollPos - laneAnchorX);
    } else {
      ex = Math.min(width - rightMargin - 16, sx + 34);
    }

    // Skip arcs completely outside the visible horizontal strip
    if (Math.max(sx, ex) < contentLeft - 24 || Math.min(sx, ex) > width + 24) continue;

    const elapsed = Math.max(0, engine.simTime - arc.bornAt);
    const travel = Math.min(1, elapsed / Math.max(0.05, arc.duration));
    const isArcHighlighted =
      hasSelection &&
      (related.accountIds.has(arc.sendBlockId) ||
        (arc.receiveBlockId ? related.accountIds.has(arc.receiveBlockId) : false));

    // Bright on birth/travel, gently settling to a crisp persistent dashed curve at rest
    let restAlpha = step === 1 ? 0.78 : 0.36;
    if (hasSelection) {
      restAlpha = isArcHighlighted ? 0.9 : 0.14;
    }
    const birthBoost =
      elapsed <= arc.duration
        ? 1
        : Math.max(0, 1 - (elapsed - arc.duration) / 1.4);
    const arcAlpha = restAlpha + (0.9 - restAlpha) * birthBoost;

    const cx = Math.max(sx, ex) + 22;
    const cy = (sy + ey) / 2;

    ctx.save();
    ctx.globalAlpha = upperAlpha * arcAlpha;
    ctx.strokeStyle = arc.kind === 'contract' ? p.contract : p.receive;
    ctx.lineWidth = step === 1 || isArcHighlighted ? 2 : birthBoost > 0.1 ? 1.6 : 1.25;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    ctx.stroke();
    ctx.setLineDash([]);

    // Moving async packet dot during travel (lightweight 2-layer glow, no shadowBlur)
    if (!opts.reducedMotion && !arc.delivered && travel < 1) {
      const t = travel * travel * (3 - 2 * travel);
      const px = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * cx + t * t * ex;
      const py = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * cy + t * t * ey;
      const dotColor = arc.kind === 'contract' ? p.contract : p.sendBright;
      ctx.beginPath();
      ctx.arc(px, py, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = withAlpha(dotColor, 0.28);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px, py, 3.4, 0, Math.PI * 2);
      ctx.fillStyle = dotColor;
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore(); // end upperAlpha

  // --- ZONE 3: META-DAG / MOMENTUM CHAIN ---
  ctx.save();
  ctx.globalAlpha = lowerAlpha;

  // Base Momentum spine line (connects cleanly into ghost box left edge)
  ctx.strokeStyle = p.divider;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(contentLeft, momentumY);
  ctx.lineTo(ghostLeft, momentumY);
  ctx.stroke();

  // Links between sealed Momentums
  if (engine.momentums.length > 1) {
    ctx.strokeStyle = p.railLine;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 1; i < engine.momentums.length; i++) {
      const x1 = engine.momentums[i - 1].worldX - camM;
      const x2 = engine.momentums[i].worldX - camM;
      if (x2 < contentLeft - 80 || x1 > ghostLeft + 20) continue;
      ctx.moveTo(x1 + momW / 2, momentumY);
      ctx.lineTo(x2 - momW / 2, momentumY);
    }
    ctx.stroke();
  }

  // Draw sealed Momentum blocks
  for (const m of engine.momentums) {
    const mx = m.worldX - camM;
    if (mx < contentLeft - momW || mx > ghostLeft + momW / 2) continue;

    momentumPos.set(m.id, { x: mx, y: momentumY });

    const age = Math.max(0, engine.simTime - m.bornAt);
    const flash = opts.reducedMotion ? 0 : Math.max(0, 1 - age / 1.15);
    const isSelected = opts.selection?.kind === 'momentum' && opts.selection.id === m.id;
    const isHovered = opts.hovered?.kind === 'momentum' && opts.hovered.id === m.id;
    const isRelated = related.momentumIds.has(m.id);

    const x = mx - momW / 2;
    const y = momentumY - momH / 2;

    ctx.save();
    if (hasSelection && !isRelated) {
      ctx.globalAlpha = lowerAlpha * 0.38;
    }

    // Expanding seal pulse ring on fresh Momentum
    if (flash > 0.1) {
      const expand = (1 - flash) * 14;
      drawRoundedRect(ctx, x - expand / 2, y - expand / 2, momW + expand, momH + expand, 9);
      ctx.strokeStyle = withAlpha(p.sendBright, flash * 0.55);
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    drawRoundedRect(ctx, x, y, momW, momH, 7);
    if (flash > 0.05) {
      const grad = ctx.createLinearGradient(0, y, 0, y + momH);
      grad.addColorStop(0, p.sealTop);
      grad.addColorStop(1, p.sealBottom);
      ctx.fillStyle = p.momentumFill;
      ctx.fill();
      ctx.save();
      ctx.globalAlpha = flash * 0.88;
      drawRoundedRect(ctx, x, y, momW, momH, 7);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = p.momentumFill;
      ctx.fill();
    }

    ctx.strokeStyle =
      isSelected || isRelated || isHovered || flash > 0.05 ? p.send : p.momentumBorder;
    ctx.lineWidth = isSelected ? 2 : isRelated || isHovered ? 1.5 : 1;
    ctx.stroke();

    const highContrastFlash = flash > 0.48;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Height line (full height cleanly formatted — never sliced to #43936!)
    ctx.font = compact
      ? '600 10.5px "JetBrains Mono", ui-monospace, monospace'
      : '600 11px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillStyle = highContrastFlash ? p.sealInk : p.momentumText;
    const heightText = formatMomentumHeight(ctx, m.height, momW - 10);
    ctx.fillText(heightText, mx, y + (compact ? 12 : 13.5));

    // Producer Pillar name
    ctx.font = compact
      ? '500 9.5px "Space Grotesk", system-ui, sans-serif'
      : '500 10px "Space Grotesk", system-ui, sans-serif';
    ctx.fillStyle = highContrastFlash ? p.sealInk : p.momentumSub;
    const maxChars = compact ? 12 : 14;
    const prod =
      m.producerName.length > maxChars
        ? `${m.producerName.slice(0, maxChars - 1)}…`
        : m.producerName;
    ctx.fillText(prod, mx, y + (compact ? 25 : 28));

    // Bottom honest status line (never stamps ✓ SPV!)
    ctx.font = compact
      ? '600 9px "JetBrains Mono", ui-monospace, monospace'
      : '600 9.5px "JetBrains Mono", ui-monospace, monospace';
    const isHeartbeat = m.anchoredCount === 0;
    ctx.fillStyle = highContrastFlash
      ? p.sealInk
      : isHeartbeat
        ? p.momentumSub
        : p.send;

    const statusText = m.isRealMainnet
      ? isHeartbeat
        ? compact
          ? 'Heartbeat'
          : 'Heartbeat · RPC'
        : compact
          ? `${m.anchoredCount} blk · RPC`
          : `${m.anchoredCount} blk · Anchored`
      : isHeartbeat
        ? 'Heartbeat · Sim'
        : `${m.anchoredCount} blk · Sim`;

    ctx.fillText(statusText, mx, y + momH - (compact ? 9 : 10));

    ctx.restore();

    hitBoxes.push({
      kind: 'momentum',
      id: m.id,
      x: x - 3,
      y: y - 3,
      w: momW + 6,
      h: momH + 6,
    });
  }

  // Pending Momentum ghost slot (pinned cleanly at right edge — zero overlap with sealed Momentums!)
  const ghostX = ghostLeft;
  const ghostY = momentumY - ghostH / 2;
  ctx.save();
  ctx.setLineDash([4, 3]);
  ctx.strokeStyle = p.ghostBorder;
  ctx.lineWidth = 1.25;
  drawRoundedRect(ctx, ghostX, ghostY, ghostW, ghostH, 7);
  ctx.stroke();
  ctx.setLineDash([]);

  // Bottom progress bar inside ghost box
  drawRoundedRect(ctx, ghostX + 5, ghostY + ghostH - 6.5, (ghostW - 10) * progress, 2.5, 1.5);
  ctx.fillStyle = p.sendBright;
  ctx.fill();

  // Ghost label
  ctx.font = '600 9.5px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillStyle = p.zoneLabel;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(engine.mode === 'live' ? 'LIVE ~10S' : 'NEXT MOM', gxScreen, ghostY + 11);

  // Pooled pending tx dots or countdown ring when empty
  const dotCount = Math.min(18, engine.pendingSlotBlockIds.length);
  if (dotCount > 0) {
    for (let i = 0; i < dotCount; i++) {
      const col = i % 6;
      const row = Math.floor(i / 6);
      const dx = gxScreen - 22 + col * 8.8;
      const dy = ghostY + 21 + row * 7;
      ctx.beginPath();
      ctx.arc(dx, dy, 2.4, 0, Math.PI * 2);
      ctx.fillStyle = p.sendBright;
      ctx.fill();
    }
  } else {
    const cy = ghostY + ghostH / 2 + 3.5;
    ctx.beginPath();
    ctx.arc(gxScreen, cy, 8.5, 0, Math.PI * 2);
    ctx.strokeStyle = p.divider;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(gxScreen, cy, 8.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
    ctx.strokeStyle = p.sendBright;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore(); // end lowerAlpha

  // --- ANCHORING SPARKS FLYING FROM ACCOUNT LANES INTO NEXT MOMENTUM ---
  if (!opts.reducedMotion) {
    for (const sp of engine.sparks) {
      const lane = visibleLanes.find((l) => l.id === sp.laneId);
      if (!lane) continue;
      const sx = sp.sourceWorldX - (lane.scrollPos - laneAnchorX);
      const sy = lane.y;
      const col = sp.targetSlot % 6;
      const row = Math.floor(sp.targetSlot / 6);
      const ex = gxScreen - 22 + col * 8.8;
      const ey = ghostY + 21 + row * 7;

      const prog = Math.min(1, Math.max(0, (engine.simTime - sp.bornAt) / sp.duration));
      const e = prog * prog * (3 - 2 * prog);
      const mx = (sx + ex) / 2 + 24;
      const my = (sy + ey) / 2;
      const px = (1 - e) * (1 - e) * sx + 2 * (1 - e) * e * mx + e * e * ex;
      const py = (1 - e) * (1 - e) * sy + 2 * (1 - e) * e * my + e * e * ey;

      const colHex = colorForKind(sp.kind, p);
      ctx.save();
      ctx.strokeStyle = colHex;
      ctx.globalAlpha = 0.24 * (1 - prog * 0.5);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(mx, my, px, py);
      ctx.stroke();

      // Lightweight 2-layer glow circle (no shadowBlur)
      ctx.globalAlpha = 0.3;
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fillStyle = colHex;
      ctx.fill();

      ctx.globalAlpha = 0.95;
      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fillStyle = colHex;
      ctx.fill();
      ctx.restore();
    }
  }

  // --- CRYPTOGRAPHIC RELATIONSHIP BEAMS WHEN INSPECTING A BLOCK OR MOMENTUM ---
  if (opts.selection) {
    ctx.save();
    if (opts.selection.kind === 'momentum') {
      const mp = momentumPos.get(opts.selection.id);
      if (mp) {
        for (const aid of related.accountIds) {
          const ap = accountPos.get(aid);
          if (!ap) continue;
          ctx.strokeStyle = colorForKind(ap.block.kind, p);
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.moveTo(ap.x, ap.y + blockH / 2);
          ctx.bezierCurveTo(ap.x, bridgeY, mp.x, bridgeY, mp.x, mp.y - momH / 2);
          ctx.stroke();
        }
      }
    } else {
      const ap = accountPos.get(opts.selection.id);
      if (ap) {
        if (ap.block.pairedBlockId && accountPos.has(ap.block.pairedBlockId)) {
          const pp = accountPos.get(ap.block.pairedBlockId)!;
          ctx.strokeStyle = p.receive;
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.moveTo(ap.x, ap.y);
          ctx.quadraticCurveTo((ap.x + pp.x) / 2 + 22, (ap.y + pp.y) / 2, pp.x, pp.y);
          ctx.stroke();
        }
        if (ap.block.momentumId && momentumPos.has(ap.block.momentumId)) {
          const mp = momentumPos.get(ap.block.momentumId)!;
          ctx.strokeStyle = p.send;
          ctx.lineWidth = 1.8;
          ctx.setLineDash([]);
          ctx.beginPath();
          ctx.moveTo(ap.x, ap.y + blockH / 2);
          ctx.bezierCurveTo(ap.x, bridgeY, mp.x, bridgeY, mp.x, mp.y - momH / 2);
          ctx.stroke();
        }
      }
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  ctx.restore(); // end scrollable content clip

  // 5. Soft left fade gradient BEFORE Guided Spotlight so fade never paints a dark band over the spotlight!
  const fadeGrad = ctx.createLinearGradient(contentLeft - 6, 0, contentLeft + 24, 0);
  fadeGrad.addColorStop(0, p.bg);
  fadeGrad.addColorStop(1, p.bgTransparent);
  ctx.fillStyle = fadeGrad;
  ctx.fillRect(contentLeft - 6, upperTop - 2, 32, Math.max(0, bridgeY - upperTop));
  ctx.fillRect(contentLeft - 6, bridgeY + 24, 32, Math.max(0, height - (bridgeY + 24)));

  // 6. Guided Tour spotlight box drawn cleanly OVER the fade (never bisected by a dark smudge!)
  if (step === 0) {
    drawRoundedRect(ctx, 8, upperTop - 4, width - 16, bridgeY - upperTop + 2, 10);
    ctx.fillStyle = p.spotlightFill;
    ctx.fill();
    ctx.strokeStyle = p.spotlightStroke;
    ctx.lineWidth = 1.25;
    ctx.stroke();
  } else if (step === 2 && visibleLanes[0]) {
    drawRoundedRect(ctx, 8, visibleLanes[0].y - 26, width - 16, 52, 10);
    ctx.fillStyle = p.spotlightFill;
    ctx.fill();
    ctx.strokeStyle = p.spotlightStroke;
    ctx.lineWidth = 1.25;
    ctx.stroke();
  } else if (step === 3) {
    drawRoundedRect(ctx, 8, bridgeY - 4, width - 16, height - bridgeY - 2, 10);
    ctx.fillStyle = p.spotlightFill;
    ctx.fill();
    ctx.strokeStyle = p.spotlightStroke;
    ctx.lineWidth = 1.25;
    ctx.stroke();
  }

  // 7. PINNED LEFT LANE PLATES (ALWAYS CRISP & VISIBLE ON DESKTOP & MOBILE)
  for (const lane of visibleLanes) {
    const isAliceLab = lane.id === 'alice' && engine.mode === 'lab';
    const px = 10;
    const ph = isAliceLab ? 44 : 26;
    const py = lane.y - ph / 2;

    drawRoundedRect(ctx, px, py, plateW, ph, 6.5);
    ctx.fillStyle = p.plateBg;
    ctx.fill();
    ctx.strokeStyle = isAliceLab ? p.ghostBorder : p.plateBorder;
    ctx.lineWidth = 1;
    ctx.stroke();

    if (isAliceLab) {
      // Row 1: Green role dot + "Alice" + crisp "YOU" tag
      const row1Y = py + 12.5;
      ctx.beginPath();
      ctx.arc(px + 9, row1Y, 3, 0, Math.PI * 2);
      ctx.fillStyle = p.sendBright;
      ctx.fill();

      ctx.font = compact
        ? '600 10.5px "JetBrains Mono", ui-monospace, monospace'
        : '600 11px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = p.plateText;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('Alice', px + 17, row1Y + 0.5);

      // Subtle "YOU" badge right beside Alice
      const youW = 28;
      const youH = 13.5;
      const youX = px + plateW - youW - 6;
      const youY = row1Y - youH / 2;
      drawRoundedRect(ctx, youX, youY, youW, youH, 4);
      ctx.fillStyle = p.youBg;
      ctx.fill();
      ctx.font = '700 8.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = p.youText;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('YOU', youX + youW / 2, row1Y + 0.5);

      // Row 2: Explicit Plasma numeric label + Teal meter bar OR crisp Amber PoW fallback pill
      const innerX = px + 8;
      const innerW = plateW - 16;

      if (lane.plasmaMax > 0) {
        const ratio = Math.min(1, Math.max(0, lane.plasmaCurrent / lane.plasmaMax));
        const curK = Math.round(lane.plasmaCurrent / 1000);
        const pct = Math.round(ratio * 100);

        ctx.font = '600 9.5px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillStyle = p.plasmaText;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(`Plasma ${curK}k`, innerX, py + 26.5);

        if (!compact) {
          ctx.fillStyle = p.plateSub;
          ctx.textAlign = 'right';
          ctx.fillText(`${pct}%`, innerX + innerW, py + 26.5);
        }

        const barY = py + 34.5;
        drawRoundedRect(ctx, innerX, barY, innerW, 4.5, 2.25);
        ctx.fillStyle = p.plasmaMeterBg;
        ctx.fill();

        if (ratio > 0.01) {
          drawRoundedRect(ctx, innerX, barY, Math.max(4, innerW * ratio), 4.5, 2.25);
          ctx.fillStyle = p.plasmaMeter;
          ctx.fill();
        }
      } else if (lane.powActive) {
        ctx.font = '600 9.5px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillStyle = p.pink;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText('PoW hashing…', innerX, py + 26.5);

        const barY = py + 34.5;
        drawRoundedRect(ctx, innerX, barY, innerW, 4.5, 2.25);
        ctx.fillStyle = p.plasmaMeterBg;
        ctx.fill();
        drawRoundedRect(
          ctx,
          innerX,
          barY,
          Math.max(4, innerW * Math.min(1, lane.powProgress)),
          4.5,
          2.25
        );
        ctx.fillStyle = p.pink;
        ctx.fill();
      } else {
        // Amber/muted PoW fallback pill — never a misleading 35% pink "low health" bar!
        const pillY = py + 22.5;
        const pillH = 16;
        drawRoundedRect(ctx, innerX, pillY, innerW, pillH, 4.5);
        ctx.fillStyle = p.warningBg;
        ctx.fill();
        ctx.strokeStyle = p.warningBorder;
        ctx.lineWidth = 0.85;
        ctx.stroke();

        ctx.font = '600 9.5px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillStyle = p.warning;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          compact ? 'PoW fallback' : 'PoW fallback · $0',
          innerX + innerW / 2,
          pillY + pillH / 2 + 0.5
        );
      }
    } else {
      // Standard lane plate
      ctx.beginPath();
      ctx.arc(px + 9, py + ph / 2, 3, 0, Math.PI * 2);
      ctx.fillStyle = lane.role === 'contract' ? p.contract : p.send;
      ctx.fill();

      ctx.font = '600 10.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = p.plateText;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const maxTextW = plateW - 23;
      let labelText = compact ? lane.shortLabel : lane.label;
      if (ctx.measureText(labelText).width > maxTextW) {
        while (labelText.length > 3 && ctx.measureText(`${labelText}…`).width > maxTextW) {
          labelText = labelText.slice(0, -1);
        }
        labelText = `${labelText}…`;
      }
      ctx.fillText(labelText, px + 17, py + ph / 2 + 0.5);
    }
  }

  // Pinned bottom plate for MOMENTUM CHAIN
  const mpH = 28;
  drawRoundedRect(ctx, 10, momentumY - mpH / 2, plateW, mpH, 6.5);
  ctx.fillStyle = p.plateBg;
  ctx.fill();
  ctx.strokeStyle = p.ghostBorder;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(19, momentumY, 3.2, 0, Math.PI * 2);
  ctx.fillStyle = p.sendBright;
  ctx.fill();

  ctx.font = compact
    ? '700 10px "JetBrains Mono", ui-monospace, monospace'
    : '700 10.5px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillStyle = p.plateText;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(compact ? 'MOMENTUM' : 'MOMENTUM CHAIN', 27, momentumY + 0.5);

  return hitBoxes;
}
