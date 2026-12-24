/**
 * core/geometry/wrapBox.ts
 * Construtor genérico de caixas envelopantes (4 painéis + aba de cola).
 */

import { Pt, CutShape, CreaseLine, GlueRegion, ArtPanel, DielineGeometry, P, poly } from './shapes';

export type TopStyle = 'none' | 'tuck' | 'handle' | 'strip' | 'lock-tab';

export interface WrapPanel {
  w: number;
  name: string;
  id: string;
  topStyle: TopStyle;
  topH: number;
  botH: number;
}

export interface WrapOptions {
  panels: WrapPanel[];
  bodyH: number;
  glueW: number;
  handleHole?: { halfLen: number; r: number; fromTop: number };
  ribbonHoles?: { r: number; fromTop: number; onPanels: number[] };
  stripCreaseV?: boolean;
  milkDiagonals?: boolean;
  lockSlotOnPanel?: number;
}

export function buildWrapBox(opt: WrapOptions, boxInfo: string): DielineGeometry {
  const { panels, bodyH, glueW } = opt;
  const maxTop = Math.max(...panels.map((p) => p.topH), 0);
  const maxBot = Math.max(...panels.map((p) => p.botH), 0);
  const bodyTop = maxTop;
  const bodyBot = bodyTop + bodyH;

  const xs: number[] = [0];
  for (const p of panels) xs.push(xs[xs.length - 1] + p.w);
  const bodyW = xs[xs.length - 1];

  const outline: Pt[] = [];
  const inset = 1.5;
  const ch = 6;

  // topo, esquerda -> direita
  outline.push(P(0, bodyTop));
  panels.forEach((p, i) => {
    const x0 = xs[i];
    const x1 = xs[i + 1];
    if (p.topStyle === 'none' || p.topH <= 0) {
      outline.push(P(x1, bodyTop));
      return;
    }
    if (p.topStyle === 'strip') {
      outline.push(P(x0, bodyTop - p.topH));
      outline.push(P(x1, bodyTop - p.topH));
      outline.push(P(x1, bodyTop));
      return;
    }
    const yF = bodyTop - p.topH;
    outline.push(P(x0 + inset, bodyTop));
    if (p.topStyle === 'lock-tab') {
      const midW = Math.min(30, (x1 - x0) * 0.5);
      const mid0 = (x0 + x1) / 2 - midW / 2;
      const mid1 = (x0 + x1) / 2 + midW / 2;
      outline.push(P(x0 + inset, yF + 8));
      outline.push(P(x0 + inset + ch, yF));
      outline.push(P(mid0, yF));
      outline.push(P(mid0, yF - 10));
      outline.push(P(mid0 + 3, yF - 13));
      outline.push(P(mid1 - 3, yF - 13));
      outline.push(P(mid1, yF - 10));
      outline.push(P(mid1, yF));
      outline.push(P(x1 - inset - ch, yF));
      outline.push(P(x1 - inset, yF + 8));
    } else {
      outline.push(P(x0 + inset, yF + ch));
      outline.push(P(x0 + inset + ch, yF));
      outline.push(P(x1 - inset - ch, yF));
      outline.push(P(x1 - inset, yF + ch));
    }
    outline.push(P(x1 - inset, bodyTop));
    outline.push(P(x1, bodyTop));
  });

  // aba de cola (direita)
  outline.push(P(bodyW + glueW, bodyTop + 5));
  outline.push(P(bodyW + glueW, bodyBot - 5));
  outline.push(P(bodyW, bodyBot));

  // fundo, direita -> esquerda
  for (let i = panels.length - 1; i >= 0; i--) {
    const p = panels[i];
    const x0 = xs[i];
    const x1 = xs[i + 1];
    if (p.botH <= 0) {
      outline.push(P(x0, bodyBot));
      continue;
    }
    const yF = bodyBot + p.botH;
    outline.push(P(x1 - inset, bodyBot));
    outline.push(P(x1 - inset, yF - ch));
    outline.push(P(x1 - inset - ch, yF));
    outline.push(P(x0 + inset + ch, yF));
    outline.push(P(x0 + inset, yF - ch));
    outline.push(P(x0 + inset, bodyBot));
    outline.push(P(x0, bodyBot));
  }

  const cut: CutShape[] = [poly(outline)];

  if (opt.handleHole) {
    panels.forEach((p, i) => {
      if (p.topStyle === 'handle') {
        const cx = (xs[i] + xs[i + 1]) / 2;
        const cy = bodyTop - p.topH + opt.handleHole!.fromTop;
        cut.push({
          kind: 'stadium',
          cx,
          cy,
          halfLen: opt.handleHole!.halfLen,
          r: opt.handleHole!.r
        });
      }
    });
  }
  if (opt.ribbonHoles) {
    opt.ribbonHoles.onPanels.forEach((idx) => {
      const cx = (xs[idx] + xs[idx + 1]) / 2;
      const cy = bodyTop - maxTop + opt.ribbonHoles!.fromTop;
      cut.push({ kind: 'circle', cx, cy, r: opt.ribbonHoles!.r });
    });
  }
  if (opt.lockSlotOnPanel !== undefined) {
    const idx = opt.lockSlotOnPanel;
    const cx = (xs[idx] + xs[idx + 1]) / 2;
    cut.push({ kind: 'stadium', cx, cy: bodyTop + 8, halfLen: 15, r: 1.6 });
  }

  const crease: CreaseLine[] = [];
  for (let i = 1; i < xs.length - 1; i++) {
    const topExt = opt.stripCreaseV && panels[i - 1].topStyle === 'strip' && panels[i]?.topStyle === 'strip';
    crease.push({
      x1: xs[i],
      y1: topExt ? bodyTop - panels[i].topH : bodyTop,
      x2: xs[i],
      y2: bodyBot
    });
  }
  crease.push({ x1: bodyW, y1: bodyTop, x2: bodyW, y2: bodyBot });
  panels.forEach((p, i) => {
    if (p.topH > 0) crease.push({ x1: xs[i], y1: bodyTop, x2: xs[i + 1], y2: bodyTop });
    if (p.botH > 0) crease.push({ x1: xs[i], y1: bodyBot, x2: xs[i + 1], y2: bodyBot });
  });

  if (opt.milkDiagonals) {
    panels.forEach((p, i) => {
      if (i % 2 === 1 && p.topStyle === 'strip') {
        const x0 = xs[i];
        const x1 = xs[i + 1];
        const yTop = bodyTop - p.topH * 0.62;
        crease.push({ x1: x0, y1: bodyTop, x2: (x0 + x1) / 2, y2: yTop });
        crease.push({ x1: (x0 + x1) / 2, y1: yTop, x2: x1, y2: bodyTop });
      }
    });
  }

  const glue: GlueRegion[] = [
    { x: bodyW, y: bodyTop, w: glueW, h: bodyH, label: 'COLA' }
  ];

  const artPanels: ArtPanel[] = panels.map((p, i) => ({
    id: p.id,
    name: p.name,
    x: xs[i],
    y: bodyTop,
    w: p.w,
    h: bodyH
  }));

  const totalH = bodyBot + maxBot;
  return {
    widthMm: bodyW + glueW,
    heightMm: totalH,
    boxInfo,
    cut,
    crease,
    glue,
    panels: artPanels
  };
}
