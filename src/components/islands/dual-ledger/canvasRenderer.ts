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
  sendGlow: string;
  receive: string;
  receiveGlow: string;
  contract: string;
  contractGlow: string;
  pink: string;
  warning: string;
  momentumFill: string;
  momentumBorder: string;
  momentumText: string;
  momentumSub: string;
  plasmaTop: string;
  plasmaBottom: string;
  plasmaInk: string;
  ghostBorder: string;
  spotlightStroke: string;
  spotlightFill: string;
}

const DARK_PALETTE: CanvasPalette = {
  bg: '#121312',
  bgTransparent: 'rgba(18, 19, 18, 0)',
  dotGrid: 'rgba(255, 255, 255, 0.048)',
  divider: 'rgba(255, 255, 255, 0.08)',
  zoneLabel: '#787f78',
  railLine: 'rgba(255, 255, 255, 0.13)',
  blockFill: '#1b1d1c',
  blockFillMuted: '#161817',
  blockBorder: 'rgba(255, 255, 255, 0.14)',
  blockText: '#f1f4f1',
  blockTextMuted: '#8d948d',
  plateBg: 'rgba(18, 19, 18, 0.94)',
  plateBorder: 'rgba(255, 255, 255, 0.10)',
  plateText: '#e6ebe6',
  plateSub: '#7a817a',
  send: '#00d557',
  sendGlow: 'rgba(0, 213, 87, 0.32)',
  receive: '#1db89e',
  receiveGlow: 'rgba(29, 184, 158, 0.34)',
  contract: '#4c8dff',
  contractGlow: 'rgba(0, 97, 235, 0.34)',
  pink: '#f91690',
  warning: '#dab544',
  momentumFill: '#1a1d1b',
  momentumBorder: 'rgba(255, 255, 255, 0.15)',
  momentumText: '#f1f4f1',
  momentumSub: '#919891',
  plasmaTop: '#6ff34d',
  plasmaBottom: '#00c250',
  plasmaInk: '#04140a',
  ghostBorder: 'rgba(0, 213, 87, 0.42)',
  spotlightStroke: 'rgba(0, 213, 87, 0.48)',
  spotlightFill: 'rgba(0, 213, 87, 0.05)',
};

const LIGHT_PALETTE: CanvasPalette = {
  bg: '#f8faf8',
  bgTransparent: 'rgba(248, 250, 248, 0)',
  dotGrid: 'rgba(20, 22, 20, 0.065)',
  divider: 'rgba(20, 22, 20, 0.09)',
  zoneLabel: '#5e655e',
  railLine: 'rgba(20, 22, 20, 0.16)',
  blockFill: '#ffffff',
  blockFillMuted: '#f1f3f1',
  blockBorder: 'rgba(20, 22, 20, 0.15)',
  blockText: '#141614',
  blockTextMuted: '#5c635c',
  plateBg: 'rgba(255, 255, 255, 0.96)',
  plateBorder: 'rgba(20, 22, 20, 0.12)',
  plateText: '#141614',
  plateSub: '#5e655e',
  send: '#15803d',
  sendGlow: 'rgba(21, 128, 61, 0.22)',
  receive: '#0d9488',
  receiveGlow: 'rgba(13, 148, 136, 0.22)',
  contract: '#0058d6',
  contractGlow: 'rgba(0, 88, 214, 0.22)',
  pink: '#d92f8c',
  warning: '#9a7409',
  momentumFill: '#ffffff',
  momentumBorder: 'rgba(20, 22, 20, 0.16)',
  momentumText: '#141614',
  momentumSub: '#535a53',
  plasmaTop: '#22d36b',
  plasmaBottom: '#15803d',
  plasmaInk: '#ffffff',
  ghostBorder: 'rgba(21, 128, 61, 0.48)',
  spotlightStroke: 'rgba(21, 128, 61, 0.45)',
  spotlightFill: 'rgba(21, 128, 61, 0.05)',
};

export interface RenderOptions {
  theme: ThemeMode;
  selection: SelectionTarget;
  hovered: SelectionTarget;
  guidedStep: GuidedStep | null;
  reducedMotion: boolean;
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

export function renderDualLedger(
  ctx: CanvasRenderingContext2D,
  engine: DualLedgerEngine,
  width: number,
  height: number,
  opts: RenderOptions
): HitBox[] {
  const p = opts.theme === 'light' ? LIGHT_PALETTE : DARK_PALETTE;
  const hitBoxes: HitBox[] = [];
  const compact = width < 560;

  // Background fill + subtle architectural dot matrix
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = p.dotGrid;
  for (let gx = 16; gx < width; gx += 24) {
    for (let gy = 16; gy < height; gy += 24) {
      ctx.fillRect(gx, gy, 1.25, 1.25);
    }
  }

  // Responsive layout coordinates
  const visibleLanes = compact ? engine.lanes.slice(0, 3) : engine.lanes;
  const plateW = compact ? 74 : 138;
  const contentLeft = plateW + 14;
  const anchorX = width - (compact ? 64 : 108);

  const upperTop = 26;
  const bridgeY = compact ? height - 104 : height - 116;
  const momentumY = compact ? height - 48 : height - 54;
  const laneAreaH = bridgeY - upperTop - 10;
  const laneStep = laneAreaH / Math.max(1, visibleLanes.length);

  visibleLanes.forEach((lane, i) => {
    lane.y = upperTop + laneStep * (i + 0.5);
  });

  // Guided Tour zone dimming & spotlight
  const step = opts.guidedStep;
  const upperAlpha = step === 3 ? 0.35 : 1;
  const bridgeAlpha = step === 0 || step === 1 || step === 2 ? 0.45 : 1;
  const lowerAlpha = step === 0 || step === 1 || step === 2 ? 0.35 : 1;

  if (step === 0) {
    drawRoundedRect(ctx, 8, 8, width - 16, bridgeY - 14, 10);
    ctx.fillStyle = p.spotlightFill;
    ctx.fill();
    ctx.strokeStyle = p.spotlightStroke;
    ctx.lineWidth = 1;
    ctx.stroke();
  } else if (step === 2 && visibleLanes[0]) {
    drawRoundedRect(ctx, 8, visibleLanes[0].y - 24, width - 16, 48, 10);
    ctx.fillStyle = p.spotlightFill;
    ctx.fill();
    ctx.strokeStyle = p.spotlightStroke;
    ctx.lineWidth = 1;
    ctx.stroke();
  } else if (step === 3) {
    drawRoundedRect(ctx, 8, bridgeY - 12, width - 16, height - bridgeY + 4, 10);
    ctx.fillStyle = p.spotlightFill;
    ctx.fill();
    ctx.strokeStyle = p.spotlightStroke;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Zone Headers
  ctx.font = '600 9.5px "JetBrains Mono", ui-monospace, monospace';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = p.zoneLabel;
  ctx.fillText(
    compact ? 'BLOCK-LATTICE · ASYNC CHAINS' : 'BLOCK-LATTICE · ASYNCHRONOUS FEELESS ACCOUNT CHAINS',
    14,
    14
  );

  // Middle Commitment Bridge divider + live Momentum progress bar
  const progress = Math.min(1, engine.momentumClock / Math.max(0.1, engine.momentumInterval));
  ctx.save();
  ctx.globalAlpha = bridgeAlpha;
  ctx.strokeStyle = p.divider;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(12, bridgeY);
  ctx.lineTo(width - 12, bridgeY);
  ctx.stroke();

  // Animated progress hairline along the Commitment Bridge
  const barLeft = contentLeft;
  const barW = Math.max(40, anchorX - barLeft);
  ctx.fillStyle = p.send;
  ctx.globalAlpha = bridgeAlpha * 0.55;
  ctx.fillRect(barLeft, bridgeY - 0.75, barW * progress, 1.5);

  ctx.globalAlpha = bridgeAlpha;
  ctx.font = '600 9px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillStyle = p.zoneLabel;
  ctx.textAlign = 'left';
  const bridgeLabel =
    engine.mode === 'live'
      ? `META-DAG COMMITMENT · LIVE 10S CADENCE`
      : `META-DAG COMMITMENT · ANCHORING TO MOMENTUM`;
  ctx.fillText(compact ? 'META-DAG ANCHORING' : bridgeLabel, 14, bridgeY + 13);

  ctx.textAlign = 'right';
  const rem = Math.max(0, engine.momentumInterval - engine.momentumClock);
  ctx.fillStyle = p.send;
  ctx.fillText(
    engine.mode === 'live'
      ? `NEXT PULSE ~${rem.toFixed(1)}S`
      : `SEAL IN ${rem.toFixed(1)}S`,
    width - 14,
    bridgeY + 13
  );
  ctx.restore();

  // Compute cryptographic relationships for selection illumination
  const related = engine.getRelatedIds(opts.selection);
  const hasSelection = opts.selection !== null;

  const camM = engine.momentumScrollPos - anchorX;
  const ghostSpacing = engine.mode === 'lab' ? engine.labMomentumInterval * engine.momentumSpeed : 112;
  const gxWorld =
    engine.momentumScrollPos +
    Math.max(0, 1 - progress) * (engine.mode === 'lab' ? ghostSpacing * 0.65 : 58);
  const gxScreen = Math.min(width - (compact ? 42 : 52), Math.max(anchorX + 18, gxWorld - camM));

  // Track screen positions of visible account blocks & momentums for relationship beams
  const accountPos = new Map<string, { x: number; y: number; block: AccountBlockNode }>();
  const momentumPos = new Map<string, { x: number; y: number }>();

  const blockW = compact ? 34 : 42;
  const blockH = compact ? 22 : 24;
  const momW = compact ? 74 : 92;
  const momH = compact ? 42 : 46;

  // Clip scrollable chain area cleanly to the right of pinned label plates
  ctx.save();
  ctx.beginPath();
  ctx.rect(contentLeft - 6, upperTop - 8, width - contentLeft + 6, height - upperTop + 8);
  ctx.clip();

  // --- ZONE 1: BLOCK-LATTICE ACCOUNT CHAINS ---
  ctx.save();
  ctx.globalAlpha = upperAlpha;

  for (const lane of visibleLanes) {
    const camL = lane.scrollPos - anchorX;

    // Subtle full-width account rail guide
    ctx.strokeStyle = p.divider;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(contentLeft, lane.y);
    ctx.lineTo(width - 14, lane.y);
    ctx.stroke();

    // Connect consecutive blocks on this account chain
    if (lane.blocks.length > 1) {
      ctx.strokeStyle = p.railLine;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      for (let i = 1; i < lane.blocks.length; i++) {
        const x1 = lane.blocks[i - 1].worldX - camL;
        const x2 = lane.blocks[i].worldX - camL;
        if (x2 < contentLeft - 40 || x1 > width + 40) continue;
        ctx.moveTo(x1 + blockW / 2, lane.y);
        ctx.lineTo(x2 - blockW / 2, lane.y);
      }
      ctx.stroke();
    }

    // Draw blocks on this account chain
    for (const b of lane.blocks) {
      const sx = b.worldX - camL;
      if (sx < contentLeft - 48 || sx > width + 48) continue;

      accountPos.set(b.id, { x: sx, y: lane.y, block: b });

      const age = Math.max(0, engine.simTime - b.bornAt);
      const pop = opts.reducedMotion ? 1 : 1 + 0.16 * Math.max(0, 1 - age / 0.28);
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

      // Fresh birth or selection halo
      if (isSelected || isRelated || isHovered || freshGlow > 0.05) {
        ctx.save();
        ctx.shadowColor = accent;
        ctx.shadowBlur = isSelected ? 16 : isRelated || isHovered ? 11 : 10 * freshGlow;
        drawRoundedRect(ctx, bx, by, bw, bh, 6);
        ctx.fillStyle = glow;
        ctx.fill();
        ctx.restore();
      }

      // Main block pill body
      drawRoundedRect(ctx, bx, by, bw, bh, 5.5);
      ctx.fillStyle = b.status === 'pending' ? p.blockFill : p.blockFillMuted;
      ctx.fill();

      // Pending blocks have a subtle dashed amber/accent ring until Momentum anchors them
      if (b.status === 'pending') {
        ctx.setLineDash([3, 2]);
      }
      ctx.strokeStyle =
        isSelected || isRelated || isHovered
          ? accent
          : freshGlow > 0.05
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
      ctx.font = '600 10px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle =
        isSelected || isRelated || freshGlow > 0.1 ? accent : p.blockText;
      const glyph = b.kind === 'send' ? 'S' : b.kind === 'receive' ? 'R' : 'C';
      ctx.fillText(glyph, sx + 1.5, lane.y + 0.5);

      // Tiny confirmation dot on top-right corner once anchored/confirmed
      if (b.status === 'confirmed' || b.status === 'anchored') {
        ctx.beginPath();
        ctx.arc(bx + bw - 5, by + 5, 2, 0, Math.PI * 2);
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

    // Client-side PoW charging ring when Alice sends with 0 QSR fused!
    if (lane.powActive) {
      const rx = anchorX + 18;
      const ry = lane.y;
      ctx.save();
      ctx.beginPath();
      ctx.arc(rx, ry, 11, 0, Math.PI * 2);
      ctx.strokeStyle = p.divider;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(
        rx,
        ry,
        11,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * Math.min(1, lane.powProgress)
      );
      ctx.strokeStyle = p.pink;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.font = '600 8px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = p.pink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('PoW', rx, ry + 0.5);
      ctx.restore();
    }
  }

  // --- ASYNC SEND → RECEIVE ARCS BETWEEN LANES ---
  for (const arc of engine.arcs) {
    const fromLane = visibleLanes.find((l) => l.id === arc.fromLaneId);
    const toLane = visibleLanes.find((l) => l.id === arc.toLaneId);
    if (!fromLane || !toLane) continue;

    const sx = arc.sendWorldX - (fromLane.scrollPos - anchorX);
    const sy = fromLane.y;

    let ex = anchorX;
    let ey = toLane.y;
    if (arc.receiveBlockId && accountPos.has(arc.receiveBlockId)) {
      const rp = accountPos.get(arc.receiveBlockId)!;
      ex = rp.x;
      ey = rp.y;
    } else {
      ex = Math.min(width - 28, sx + 34);
    }

    const elapsed = engine.simTime - arc.bornAt;
    const travel = Math.min(1, Math.max(0, elapsed / Math.max(0.05, arc.duration)));
    const fade =
      elapsed > arc.duration ? Math.max(0, 1 - (elapsed - arc.duration) / 1.5) : 1;
    if (fade <= 0.02) continue;

    const cx = Math.max(sx, ex) + 26;
    const cy = (sy + ey) / 2;

    ctx.save();
    ctx.globalAlpha = upperAlpha * fade * (step === 1 ? 1 : 0.85);
    ctx.strokeStyle = arc.kind === 'contract' ? p.contract : p.receive;
    ctx.lineWidth = step === 1 ? 2 : 1.4;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    ctx.stroke();
    ctx.setLineDash([]);

    // Moving async packet dot along the Send → Receive arc
    if (!opts.reducedMotion && travel < 1) {
      const t = travel * travel * (3 - 2 * travel);
      const px = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * cx + t * t * ex;
      const py = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * cy + t * t * ey;
      ctx.beginPath();
      ctx.arc(px, py, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = arc.kind === 'contract' ? p.contract : p.send;
      ctx.shadowColor = arc.kind === 'contract' ? p.contract : p.send;
      ctx.shadowBlur = 8;
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore(); // end upperAlpha

  // --- ZONE 3: META-DAG / MOMENTUM CHAIN ---
  ctx.save();
  ctx.globalAlpha = lowerAlpha;

  // Base Momentum spine line
  ctx.strokeStyle = p.divider;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(contentLeft, momentumY);
  ctx.lineTo(gxScreen - momW / 2, momentumY);
  ctx.stroke();

  // Links between sealed Momentums
  if (engine.momentums.length > 1) {
    ctx.strokeStyle = p.railLine;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 1; i < engine.momentums.length; i++) {
      const x1 = engine.momentums[i - 1].worldX - camM;
      const x2 = engine.momentums[i].worldX - camM;
      if (x2 < contentLeft - 60 || x1 > width + 60) continue;
      ctx.moveTo(x1 + momW / 2, momentumY);
      ctx.lineTo(x2 - momW / 2, momentumY);
    }
    ctx.stroke();
  }

  // Draw sealed Momentum blocks
  for (const m of engine.momentums) {
    const mx = m.worldX - camM;
    if (mx < contentLeft - 70 || mx > width + 70) continue;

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
      ctx.strokeStyle = `rgba(0, 213, 87, ${flash * 0.55})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    drawRoundedRect(ctx, x, y, momW, momH, 7);
    if (flash > 0.05) {
      const grad = ctx.createLinearGradient(0, y, 0, y + momH);
      grad.addColorStop(0, p.plasmaTop);
      grad.addColorStop(1, p.plasmaBottom);
      ctx.fillStyle = p.momentumFill;
      ctx.fill();
      ctx.save();
      ctx.globalAlpha = flash * 0.92;
      drawRoundedRect(ctx, x, y, momW, momH, 7);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = p.momentumFill;
      ctx.fill();
    }

    ctx.strokeStyle =
      isSelected || isRelated || isHovered
        ? p.send
        : flash > 0.05
          ? p.send
          : p.momentumBorder;
    ctx.lineWidth = isSelected ? 2 : isRelated || isHovered ? 1.5 : 1;
    ctx.stroke();

    const highContrastFlash = flash > 0.48;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Height line
    ctx.font = '600 9.5px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillStyle = highContrastFlash ? p.plasmaInk : p.momentumText;
    const heightShort = `#${(m.height % 100000).toString().padStart(5, '0')}`;
    ctx.fillText(compact ? heightShort : `#${m.height.toLocaleString('en-US')}`, mx, y + 12);

    // Producer Pillar name
    ctx.font = '500 8.5px "Space Grotesk", system-ui, sans-serif';
    ctx.fillStyle = highContrastFlash ? p.plasmaInk : p.momentumSub;
    const prod = m.producerName.length > 11 ? `${m.producerName.slice(0, 10)}…` : m.producerName;
    ctx.fillText(prod, mx, y + 25);

    // Bottom pill: block count + ✓ SPV
    ctx.font = '600 8px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillStyle = highContrastFlash ? p.plasmaInk : p.send;
    ctx.fillText(
      `${m.anchoredCount} blk · ✓ SPV`,
      mx,
      y + momH - 8
    );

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

  // Sliding dashed PENDING Momentum ghost box with pooled tx dots + countdown bar
  const ghostX = gxScreen - momW / 2;
  const ghostY = momentumY - momH / 2;
  ctx.save();
  ctx.setLineDash([4, 3]);
  ctx.strokeStyle = p.ghostBorder;
  ctx.lineWidth = 1.25;
  drawRoundedRect(ctx, ghostX, ghostY, momW, momH, 7);
  ctx.stroke();
  ctx.setLineDash([]);

  // Bottom progress fill inside ghost box
  drawRoundedRect(ctx, ghostX + 4, ghostY + momH - 6, (momW - 8) * progress, 2.5, 1.5);
  ctx.fillStyle = p.send;
  ctx.fill();

  // Ghost label
  ctx.font = '500 8px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillStyle = p.zoneLabel;
  ctx.textAlign = 'center';
  ctx.fillText(engine.mode === 'live' ? 'LIVE 10S' : 'NEXT MOM', gxScreen, ghostY + 9);

  // Pooled pending tx dots inside the ghost box (6 cols × 3 rows) or live countdown ring when empty
  const dotCount = Math.min(18, engine.pendingSlotBlockIds.length);
  if (dotCount > 0) {
    for (let i = 0; i < dotCount; i++) {
      const col = i % 6;
      const row = Math.floor(i / 6);
      const dx = gxScreen - 22 + col * 8.8;
      const dy = ghostY + 18 + row * 7;
      ctx.beginPath();
      ctx.arc(dx, dy, 2.4, 0, Math.PI * 2);
      ctx.fillStyle = p.send;
      ctx.fill();
    }
  } else {
    const cy = ghostY + momH / 2 + 2;
    ctx.beginPath();
    ctx.arc(gxScreen, cy, 8, 0, Math.PI * 2);
    ctx.strokeStyle = p.divider;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(gxScreen, cy, 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
    ctx.strokeStyle = p.send;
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
      const sx = sp.sourceWorldX - (lane.scrollPos - anchorX);
      const sy = lane.y;
      const col = sp.targetSlot % 6;
      const row = Math.floor(sp.targetSlot / 6);
      const ex = gxScreen - 22 + col * 8.8;
      const ey = ghostY + 18 + row * 7;

      const prog = Math.min(1, Math.max(0, (engine.simTime - sp.bornAt) / sp.duration));
      const e = prog * prog * (3 - 2 * prog);
      const mx = (sx + ex) / 2 + 24;
      const my = (sy + ey) / 2;
      const px = (1 - e) * (1 - e) * sx + 2 * (1 - e) * e * mx + e * e * ex;
      const py = (1 - e) * (1 - e) * sy + 2 * (1 - e) * e * my + e * e * ey;

      const colHex = colorForKind(sp.kind, p);
      ctx.save();
      ctx.strokeStyle = colHex;
      ctx.globalAlpha = 0.22 * (1 - prog * 0.5);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(mx, my, px, py);
      ctx.stroke();

      ctx.globalAlpha = 0.95;
      ctx.shadowColor = colHex;
      ctx.shadowBlur = 8;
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
        // Beam to paired Send/Receive counterpart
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
        // Beam down to anchoring Momentum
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

  // Soft left fade gradient so scrolled blocks dissolve cleanly behind pinned lane plates
  // Split around the Commitment Bridge label strip (bridgeY..bridgeY+22) so text is never smeared
  const fadeGrad = ctx.createLinearGradient(contentLeft - 6, 0, contentLeft + 26, 0);
  fadeGrad.addColorStop(0, p.bg);
  fadeGrad.addColorStop(1, p.bgTransparent);
  ctx.fillStyle = fadeGrad;
  ctx.fillRect(contentLeft - 6, upperTop - 4, 34, Math.max(0, bridgeY - upperTop + 2));
  ctx.fillRect(contentLeft - 6, bridgeY + 22, 34, Math.max(0, height - (bridgeY + 22)));

  // --- PINNED LEFT LANE PLATES (ALWAYS VISIBLE ON DESKTOP & MOBILE!) ---
  for (const lane of visibleLanes) {
    const px = 10;
    const ph = lane.id === 'alice' && engine.mode === 'lab' ? 32 : 24;
    const py = lane.y - ph / 2;

    drawRoundedRect(ctx, px, py, plateW, ph, 6);
    ctx.fillStyle = p.plateBg;
    ctx.fill();
    ctx.strokeStyle =
      lane.id === 'alice' && engine.mode === 'lab' ? p.ghostBorder : p.plateBorder;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Role dot
    ctx.beginPath();
    ctx.arc(px + 9, py + (ph > 24 ? 10.5 : ph / 2), 3, 0, Math.PI * 2);
    ctx.fillStyle = lane.role === 'contract' ? p.contract : p.send;
    ctx.fill();

    // Label text
    ctx.font = '600 10px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillStyle = p.plateText;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const labelText = compact ? lane.shortLabel : lane.label;
    ctx.fillText(labelText, px + 17, py + (ph > 24 ? 11 : ph / 2 + 0.5));

    // Inline live Plasma meter directly inside Alice's lane plate in Lab mode!
    if (lane.id === 'alice' && engine.mode === 'lab') {
      const barX = px + 8;
      const barY = py + 22;
      const barW = plateW - 16;
      drawRoundedRect(ctx, barX, barY, barW, 4, 2);
      ctx.fillStyle = p.divider;
      ctx.fill();

      if (lane.plasmaMax > 0) {
        const ratio = Math.min(1, lane.plasmaCurrent / lane.plasmaMax);
        drawRoundedRect(ctx, barX, barY, Math.max(2, barW * ratio), 4, 2);
        ctx.fillStyle = p.contract;
        ctx.fill();
      } else {
        // PoW indicator bar in pink
        drawRoundedRect(ctx, barX, barY, barW * (lane.powActive ? lane.powProgress : 0.35), 4, 2);
        ctx.fillStyle = p.pink;
        ctx.fill();
      }
    }
  }

  // Pinned bottom plate for MOMENTUM CHAIN (always visible even on mobile!)
  const mpH = 26;
  drawRoundedRect(ctx, 10, momentumY - mpH / 2, plateW, mpH, 6);
  ctx.fillStyle = p.plateBg;
  ctx.fill();
  ctx.strokeStyle = p.ghostBorder;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(19, momentumY, 3.2, 0, Math.PI * 2);
  ctx.fillStyle = p.send;
  ctx.fill();

  ctx.font = '700 9.5px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillStyle = p.plateText;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(compact ? 'MOMENTUM' : 'MOMENTUM CHAIN', 27, momentumY + 0.5);

  return hitBoxes;
}
