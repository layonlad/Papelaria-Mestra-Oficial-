/**
 * core/geometry/paper.ts
 * Configuração de tamanhos de papel, marcas de registro e exportadores vetoriais SVG / DXF.
 */

import { Pt, CutShape, DielineGeometry, P, shapeToPolyline, cutShapesToSvgPath } from './shapes';
import { TextLayer } from '../../types';

export type PaperSizeId = 'A4' | 'Carta' | 'A3';

export const PAPER_SIZES: Record<PaperSizeId, { w: number; h: number; label: string }> = {
  A4: { w: 210, h: 297, label: 'A4 (210 × 297 mm)' },
  Carta: { w: 215.9, h: 279.4, label: 'Carta (216 × 279 mm)' },
  A3: { w: 297, h: 420, label: 'A3 (297 × 420 mm)' }
};

/** Configuração das marcas de registro (Tipo 1 Silhouette). */
export const REG_MARK = {
  insetMm: 10,
  squareMm: 5,
  armMm: 20,
  strokeMm: 1
};

import { BoxType } from '../../types';
import { buildGeometry } from './builders';

export function getFrontPanelCenter(boxType: BoxType, paperSize: PaperSizeId = 'A4', userScale = 1.0) {
  const baseGeo = buildGeometry(boxType);
  const { geo, layout } = bestFit(baseGeo, paperSize, userScale);
  const pFront =
    geo?.panels?.find((p) =>
      p &&
      ['front', 'frente', 'corpo', 'face-1', 'center-front'].some(
        (kw) => (p.id && p.id.toLowerCase().includes(kw)) || (p.name && p.name.toLowerCase().includes(kw))
      )
    ) || geo?.panels?.[0];

  if (!pFront) return { x: 36, y: 148 };

  const centerX = layout.offsetX + (pFront.x + pFront.w / 2) * layout.scale;
  const centerY = layout.offsetY + (pFront.y + pFront.h / 2) * layout.scale;
  return { x: Math.round(centerX), y: Math.round(centerY) };
}

export interface SheetLayout {
  paperW: number;
  paperH: number;
  scale: number;
  offsetX: number;
  offsetY: number;
  finalWidthMm: number;
  finalHeightMm: number;
  rotated: boolean;
}

/** Rotaciona toda a geometria 90° para melhor aproveitamento da folha */
export function rotateGeometry90(geo: DielineGeometry): DielineGeometry {
  const H = geo.heightMm;
  const mapPt = (p: Pt): Pt => P(H - p.y, p.x);
  const mapShape = (s: CutShape): CutShape => {
    if (s.kind === 'polygon') return { kind: 'polygon', pts: s.pts.map(mapPt) };
    if (s.kind === 'circle') return { kind: 'circle', cx: H - s.cy, cy: s.cx, r: s.r };
    return {
      kind: 'stadium',
      cx: H - s.cy,
      cy: s.cx,
      halfLen: s.halfLen,
      r: s.r,
      vertical: !s.vertical
    };
  };
  const mapRect = <T extends { x: number; y: number; w: number; h: number }>(r: T): T => ({
    ...r,
    x: H - (r.y + r.h),
    y: r.x,
    w: r.h,
    h: r.w
  });

  return {
    widthMm: geo.heightMm,
    heightMm: geo.widthMm,
    boxInfo: geo.boxInfo,
    cut: geo.cut.map(mapShape),
    crease: geo.crease.map((c) => {
      const a = mapPt(P(c.x1, c.y1));
      const b = mapPt(P(c.x2, c.y2));
      return { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
    }),
    glue: geo.glue.map(mapRect),
    panels: geo.panels.map(mapRect)
  };
}

/** Encaixa o molde na folha centralizado */
export function fitToPaper(
  geo: DielineGeometry,
  paper: PaperSizeId,
  userScale = 1,
  rotated = false
): SheetLayout {
  const { w: paperW, h: paperH } = PAPER_SIZES[paper];
  const margin = REG_MARK.insetMm + REG_MARK.armMm + 2;
  const availW = paperW - margin * 2;
  const availH = paperH - margin * 2;

  const fit = Math.min(availW / geo.widthMm, availH / geo.heightMm, 1);
  const scale = fit * userScale;

  const w = geo.widthMm * scale;
  const h = geo.heightMm * scale;

  return {
    paperW,
    paperH,
    scale,
    offsetX: (paperW - w) / 2,
    offsetY: (paperH - h) / 2,
    finalWidthMm: w,
    finalHeightMm: h,
    rotated
  };
}

/** Compara normal e rotacionado e escolhe a orientação de maior aproveitamento */
export function bestFit(
  base: DielineGeometry,
  paper: PaperSizeId,
  userScale = 1
): { geo: DielineGeometry; layout: SheetLayout } {
  const normal = fitToPaper(base, paper, userScale, false);
  const rotatedGeo = rotateGeometry90(base);
  const rotated = fitToPaper(rotatedGeo, paper, userScale, true);

  if (rotated.scale > normal.scale * 1.02) {
    return { geo: rotatedGeo, layout: rotated };
  }
  return { geo: base, layout: normal };
}

export function buildSvg(
  geo: DielineGeometry,
  layout: SheetLayout,
  opts: {
    artDataUrl?: string | null;
    includeRegMarks?: boolean;
    textLayers?: TextLayer[];
    bgColor?: string;
  }
): string {
  const { paperW, paperH, scale, offsetX, offsetY } = layout;
  const T = `translate(${offsetX.toFixed(2)} ${offsetY.toFixed(2)}) scale(${scale.toFixed(4)})`;
  const cutD = cutShapesToSvgPath(geo.cut);

  const creases = geo.crease
    .map(
      (c) =>
        `<line x1="${c.x1.toFixed(2)}" y1="${c.y1.toFixed(2)}" x2="${c.x2.toFixed(2)}" y2="${c.y2.toFixed(2)}" />`
    )
    .join('\n      ');

  const glue = geo.glue
    .map(
      (g) =>
        `<rect x="${g.x.toFixed(2)}" y="${g.y.toFixed(2)}" width="${g.w.toFixed(2)}" height="${g.h.toFixed(2)}" fill="#FFFFFF" />`
    )
    .join('\n      ');

  const art = opts.artDataUrl
    ? `<g id="ARTE" transform="${T}" clip-path="url(#clip-corte)">
      <image href="${opts.artDataUrl}" x="0" y="0" width="${geo.widthMm}" height="${geo.heightMm}" preserveAspectRatio="xMidYMid slice" />
      ${glue}
    </g>`
    : opts.bgColor
    ? `<g id="ARTE" transform="${T}" clip-path="url(#clip-corte)">
      <rect x="0" y="0" width="${geo.widthMm}" height="${geo.heightMm}" fill="${opts.bgColor}" />
      ${glue}
    </g>`
    : '';

  const reg = opts.includeRegMarks
    ? `<g id="MARCAS_REGISTRO" fill="#000000" stroke="#000000">
    <rect x="${REG_MARK.insetMm}" y="${REG_MARK.insetMm}" width="${REG_MARK.squareMm}" height="${REG_MARK.squareMm}" stroke="none" />
    <path d="M ${paperW - REG_MARK.insetMm - REG_MARK.armMm} ${REG_MARK.insetMm} L ${paperW - REG_MARK.insetMm} ${REG_MARK.insetMm} L ${paperW - REG_MARK.insetMm} ${REG_MARK.insetMm + REG_MARK.armMm}" fill="none" stroke-width="${REG_MARK.strokeMm}" />
    <path d="M ${REG_MARK.insetMm} ${paperH - REG_MARK.insetMm - REG_MARK.armMm} L ${REG_MARK.insetMm} ${paperH - REG_MARK.insetMm} L ${REG_MARK.insetMm + REG_MARK.armMm} ${paperH - REG_MARK.insetMm}" fill="none" stroke-width="${REG_MARK.strokeMm}" />
  </g>`
    : '';

  const textsSvg = (opts.textLayers || [])
    .map((layer) => {
      const font = layer.fontFamily || 'Arial, sans-serif';
      const weight = layer.bold ? 'bold' : 'normal';
      const style = layer.italic ? 'italic' : 'normal';
      const sizeMm = (layer.fontSize || 14) * 0.352778;
      const strokeAttr = layer.stroke
        ? `stroke="#FFFFFF" stroke-width="${(layer.strokeWidth || 1.2) * 0.352778}" paint-order="stroke fill" stroke-linejoin="round"`
        : '';
      return `<text x="${layer.x.toFixed(2)}" y="${layer.y.toFixed(2)}" transform="rotate(${layer.rotation || 0} ${layer.x.toFixed(2)} ${layer.y.toFixed(2)})" font-family="${font}" font-size="${sizeMm.toFixed(2)}mm" font-weight="${weight}" font-style="${style}" fill="${layer.fill}" text-anchor="middle" ${strokeAttr}>${layer.text}</text>`;
    })
    .join('\n    ');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${paperW} ${paperH}" width="${paperW}mm" height="${paperH}mm">
  <defs>
    <clipPath id="clip-corte" clipPathUnits="userSpaceOnUse">
      <path d="${cutD}" clip-rule="evenodd" />
    </clipPath>
  </defs>
  ${reg}
  ${art}
  <g id="TEXTOS">
    ${textsSvg}
  </g>
  <g id="LINHAS_CORTE" transform="${T}" stroke="#FF0000" stroke-width="${(0.35 / scale).toFixed(3)}" fill="none">
    <path d="${cutD}" fill-rule="evenodd" />
  </g>
  <g id="LINHAS_VINCO" transform="${T}" stroke="#0000FF" stroke-width="${(0.35 / scale).toFixed(3)}" stroke-dasharray="${(3 / scale).toFixed(2)},${(2 / scale).toFixed(2)}" fill="none">
      ${creases}
  </g>
</svg>`;
}

export function buildDxf(geo: DielineGeometry, layout: SheetLayout): string {
  const { paperH, scale, offsetX, offsetY } = layout;
  const tx = (p: Pt) => ({
    x: offsetX + p.x * scale,
    y: paperH - (offsetY + p.y * scale)
  });

  const lines: string[] = [];
  const push = (...vals: (string | number)[]) => vals.forEach((v) => lines.push(String(v)));

  push(0, 'SECTION', 2, 'HEADER', 9, '$INSUNITS', 70, 4, 0, 'ENDSEC');
  push(0, 'SECTION', 2, 'ENTITIES');

  for (const shape of geo.cut) {
    const pts = shapeToPolyline(shape).map(tx);
    push(0, 'LWPOLYLINE', 8, 'CORTE', 62, 1, 90, pts.length, 70, 1);
    for (const p of pts) push(10, p.x.toFixed(3), 20, p.y.toFixed(3));
  }

  for (const c of geo.crease) {
    const a = tx(P(c.x1, c.y1));
    const b = tx(P(c.x2, c.y2));
    push(0, 'LINE', 8, 'VINCO', 62, 5, 10, a.x.toFixed(3), 20, a.y.toFixed(3), 30, 0, 11, b.x.toFixed(3), 21, b.y.toFixed(3), 31, 0);
  }

  push(0, 'ENDSEC', 0, 'EOF');
  return lines.join('\n');
}
