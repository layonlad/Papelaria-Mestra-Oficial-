/**
 * core/geometry/shapes.ts
 * Primitivas e utilitários geométricos para desenho de facas de corte.
 */

export interface Pt {
  x: number;
  y: number;
}

export type CutShape =
  | { kind: 'polygon'; pts: Pt[] }
  | { kind: 'circle'; cx: number; cy: number; r: number }
  | { kind: 'stadium'; cx: number; cy: number; halfLen: number; r: number; vertical?: boolean };

export interface CreaseLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface GlueRegion {
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
}

export interface ArtPanel {
  id: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface DielineGeometry {
  widthMm: number;
  heightMm: number;
  boxInfo: string;
  cut: CutShape[];
  crease: CreaseLine[];
  glue: GlueRegion[];
  panels: ArtPanel[];
}

export const poly = (pts: Pt[]): CutShape => ({ kind: 'polygon', pts });
export const P = (x: number, y: number): Pt => ({ x, y });

/** Amostra um círculo em polilinha */
export function circlePts(cx: number, cy: number, r: number, seg = 32): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    pts.push(P(cx + r * Math.cos(a), cy + r * Math.sin(a)));
  }
  return pts;
}

/** Amostra um estádio (furo de alça oblongo) em polilinha */
export function stadiumPts(
  cx: number,
  cy: number,
  halfLen: number,
  r: number,
  vertical = false,
  seg = 12
): Pt[] {
  const pts: Pt[] = [];
  const arc = (acx: number, acy: number, start: number) => {
    for (let i = 0; i <= seg; i++) {
      const a = start + (i / seg) * Math.PI;
      pts.push(P(acx + r * Math.cos(a), acy + r * Math.sin(a)));
    }
  };
  if (!vertical) {
    arc(cx + halfLen, cy, -Math.PI / 2);
    arc(cx - halfLen, cy, Math.PI / 2);
  } else {
    arc(cx, cy + halfLen, 0);
    arc(cx, cy - halfLen, Math.PI);
  }
  return pts;
}

/** Converte qualquer CutShape em polilinha fechada (mm) */
export function shapeToPolyline(s: CutShape): Pt[] {
  if (s.kind === 'polygon') return s.pts;
  if (s.kind === 'circle') return circlePts(s.cx, s.cy, s.r);
  return stadiumPts(s.cx, s.cy, s.halfLen, s.r, s.vertical);
}

/** Converte CutShape em atributo "d" de path SVG (mm) */
export function shapeToSvgPath(s: CutShape): string {
  const pts = shapeToPolyline(s);
  if (!pts.length) return '';
  const d = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
    .join(' ');
  return `${d} Z`;
}

/** Path SVG combinado de todos os cortes (com furos via fill-rule evenodd) */
export function cutShapesToSvgPath(shapes: CutShape[]): string {
  return shapes.map(shapeToSvgPath).join(' ');
}
