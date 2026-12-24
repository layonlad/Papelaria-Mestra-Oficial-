/**
 * core/geometry/builders/index.ts
 * Despachante e centralizador de construtores geométricos.
 */

import { BoxType } from '../../../types';
import { DielineGeometry, CutShape, CreaseLine, P, poly } from '../shapes';
import { buildWrapBox } from '../wrapBox';

export function caixaAlca(): DielineGeometry {
  const W = 70, D = 45, H = 92;
  return buildWrapBox(
    {
      panels: [
        { id: 'front', name: 'Frente', w: W, topStyle: 'handle', topH: 40, botH: 30 },
        { id: 'side-right', name: 'Lateral Dir.', w: D, topStyle: 'tuck', topH: 14, botH: 30 },
        { id: 'back', name: 'Verso', w: W, topStyle: 'handle', topH: 40, botH: 30 },
        { id: 'side-left', name: 'Lateral Esq.', w: D, topStyle: 'tuck', topH: 14, botH: 30 }
      ],
      bodyH: H,
      glueW: 12,
      handleHole: { halfLen: 15, r: 7, fromTop: 15 }
    },
    `Caixa montada: ${W / 10}cm × ${D / 10}cm × ${H / 10}cm`
  );
}

export function caixaMilk(): DielineGeometry {
  const S = 62, H = 108;
  return buildWrapBox(
    {
      panels: [
        { id: 'front', name: 'Frente', w: S, topStyle: 'strip', topH: 42, botH: 26 },
        { id: 'side-right', name: 'Lateral Dir.', w: S, topStyle: 'strip', topH: 42, botH: 26 },
        { id: 'back', name: 'Verso', w: S, topStyle: 'strip', topH: 42, botH: 26 },
        { id: 'side-left', name: 'Lateral Esq.', w: S, topStyle: 'strip', topH: 42, botH: 26 }
      ],
      bodyH: H,
      glueW: 11,
      ribbonHoles: { r: 3, fromTop: 7, onPanels: [0, 2] },
      stripCreaseV: true,
      milkDiagonals: true
    },
    `Caixa montada: ${S / 10}cm × ${S / 10}cm × ${H / 10}cm`
  );
}

export function caixaCubo(): DielineGeometry {
  const S = 58;
  return buildWrapBox(
    {
      panels: [
        { id: 'front', name: 'Frente', w: S, topStyle: 'tuck', topH: 16, botH: 34 },
        { id: 'side-right', name: 'Lateral Dir.', w: S, topStyle: 'tuck', topH: 16, botH: 34 },
        { id: 'back', name: 'Verso (Tampa)', w: S, topStyle: 'lock-tab', topH: 44, botH: 34 },
        { id: 'side-left', name: 'Lateral Esq.', w: S, topStyle: 'tuck', topH: 16, botH: 34 }
      ],
      bodyH: S,
      glueW: 11,
      lockSlotOnPanel: 0
    },
    `Cubo montado: ${S / 10}cm × ${S / 10}cm × ${S / 10}cm`
  );
}

export function caixaSushi(): DielineGeometry {
  const W = 58, D = 42, H = 74;
  return buildWrapBox(
    {
      panels: [
        { id: 'front', name: 'Frente', w: W, topStyle: 'tuck', topH: 14, botH: 26 },
        { id: 'side-right', name: 'Lateral Dir.', w: D, topStyle: 'tuck', topH: 14, botH: 26 },
        { id: 'back', name: 'Verso (Trava)', w: W, topStyle: 'lock-tab', topH: 36, botH: 26 },
        { id: 'side-left', name: 'Lateral Esq.', w: D, topStyle: 'tuck', topH: 14, botH: 26 }
      ],
      bodyH: H,
      glueW: 11,
      lockSlotOnPanel: 0
    },
    `Caixa montada: ${W / 10}cm × ${D / 10}cm × ${H / 10}cm`
  );
}

export function caixaBisDuplo(): DielineGeometry {
  const geo = buildWrapBox(
    {
      panels: [
        { id: 'front', name: 'Frente', w: 58, topStyle: 'none', topH: 0, botH: 0 },
        { id: 'side-right', name: 'Lateral Dir.', w: 40, topStyle: 'none', topH: 0, botH: 0 },
        { id: 'back', name: 'Verso', w: 58, topStyle: 'none', topH: 0, botH: 0 },
        { id: 'side-left', name: 'Lateral Esq.', w: 40, topStyle: 'none', topH: 0, botH: 0 }
      ],
      bodyH: 42,
      glueW: 10
    },
    'Luva montada: 5.8cm × 4cm × 4.2cm (para 2 chocolates Bis)'
  );
  geo.cut.push({ kind: 'circle', cx: 29, cy: 0, r: 9 });
  return geo;
}

export function caixaBala(): DielineGeometry {
  const fringe = 34, bodyW = 132, H = 78, totalW = fringe * 2 + bodyW;
  const cut: CutShape[] = [poly([P(0, 0), P(totalW, 0), P(totalW, H), P(0, H)])];
  const diamond = (cx: number, cy: number, r: number): CutShape =>
    poly([P(cx, cy - r), P(cx + r * 0.6, cy), P(cx, cy + r), P(cx - r * 0.6, cy)]);
  [fringe / 2 - 8, fringe / 2 + 8].forEach((dx) => {
    [H * 0.3, H * 0.7].forEach((cy) => {
      cut.push(diamond(dx, cy, 7));
      cut.push(diamond(totalW - dx, cy, 7));
    });
  });

  const crease: CreaseLine[] = [
    { x1: fringe, y1: 0, x2: fringe, y2: H },
    { x1: totalW - fringe, y1: 0, x2: totalW - fringe, y2: H }
  ];
  for (let i = 1; i <= 3; i++) {
    const x = (fringe / 4) * i;
    crease.push({ x1: x, y1: 0, x2: x, y2: H });
    crease.push({ x1: totalW - x, y1: 0, x2: totalW - x, y2: H });
  }
  [H * 0.25, H * 0.5, H * 0.75].forEach((y) => {
    crease.push({ x1: fringe, y1: y, x2: totalW - fringe, y2: y });
  });

  return {
    widthMm: totalW,
    heightMm: H,
    boxInfo: 'Caixa bala montada: ~13cm de corpo + amarrações',
    cut,
    crease,
    glue: [{ x: fringe, y: 0, w: 10, h: H, label: 'COLA' }],
    panels: [
      { id: 'center-front', name: 'Corpo Central', x: fringe, y: 0, w: bodyW, h: H },
      { id: 'twist-left', name: 'Sanfona Esq.', x: 0, y: 0, w: fringe, h: H },
      { id: 'twist-right', name: 'Sanfona Dir.', x: totalW - fringe, y: 0, w: fringe, h: H }
    ]
  };
}

export function caixaPiramide(): DielineGeometry {
  const s = 64, t = 92;
  const cx = s / 2 + t, cy = s / 2 + t, half = s / 2;
  const outline = [
    P(cx - half, cy - half), P(cx, cy - half - t), P(cx + half, cy - half),
    P(cx + half + t, cy), P(cx + half, cy + half),
    P(cx, cy + half + t), P(cx - half, cy + half),
    P(cx - half - t, cy)
  ];
  const cut: CutShape[] = [poly(outline)];
  const tip = 10;
  cut.push({ kind: 'circle', cx, cy: cy - half - t + tip, r: 2.6 });
  cut.push({ kind: 'circle', cx: cx + half + t - tip, cy, r: 2.6 });
  cut.push({ kind: 'circle', cx, cy: cy + half + t - tip, r: 2.6 });
  cut.push({ kind: 'circle', cx: cx - half - t + tip, cy, r: 2.6 });

  const crease: CreaseLine[] = [
    { x1: cx - half, y1: cy - half, x2: cx + half, y2: cy - half },
    { x1: cx + half, y1: cy - half, x2: cx + half, y2: cy + half },
    { x1: cx + half, y1: cy + half, x2: cx - half, y2: cy + half },
    { x1: cx - half, y1: cy + half, x2: cx - half, y2: cy - half }
  ];

  return {
    widthMm: s + 2 * t,
    heightMm: s + 2 * t,
    boxInfo: `Pirâmide montada: base ${s / 10}cm × altura ~${Math.round((t * 0.9) / 10)}cm`,
    cut,
    crease,
    glue: [],
    panels: [
      { id: 'face-1', name: 'Face Frontal', x: cx - half, y: cy + half * 0.2, w: s, h: t * 0.8 },
      { id: 'face-2', name: 'Face Esquerda', x: cx - half - t * 0.8, y: cy - half, w: t * 0.8, h: s },
      { id: 'face-3', name: 'Face Direita', x: cx + half, y: cy - half, w: t * 0.8, h: s },
      { id: 'face-4', name: 'Face Superior', x: cx - half, y: cy - half - t * 0.8, w: s, h: t * 0.8 },
      { id: 'base', name: 'Base Central', x: cx - half, y: cy - half, w: s, h: s }
    ]
  };
}

function heartOutline(cx: number, cy: number, size: number, seg = 48) {
  const pts = [];
  for (let i = 0; i < seg; i++) {
    const t = (i / seg) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    pts.push(P(cx + (x / 32) * size, cy + (y / 32) * size));
  }
  return pts;
}

export function caixaCoracao(): DielineGeometry {
  const size = 78, gap = 8;
  const h1x = size * 0.55;
  const h2x = size * 0.55 + size + gap;
  const cy = size * 0.52;
  const bandY = size * 1.12, bandH = 26, bandW = size * 2.6;

  const cut: CutShape[] = [
    poly(heartOutline(h1x, cy, size)),
    poly(heartOutline(h2x, cy, size)),
    poly([P(0, bandY), P(bandW, bandY), P(bandW, bandY + bandH), P(0, bandY + bandH)])
  ];

  const crease: CreaseLine[] = [
    { x1: 0, y1: bandY + 6, x2: bandW, y2: bandY + 6 },
    { x1: 0, y1: bandY + bandH - 6, x2: bandW, y2: bandY + bandH - 6 }
  ];
  for (let x = 8; x < bandW; x += 8) {
    crease.push({ x1: x, y1: bandY, x2: x, y2: bandY + 6 });
    crease.push({ x1: x, y1: bandY + bandH - 6, x2: x, y2: bandY + bandH });
  }

  return {
    widthMm: Math.max(bandW, h2x + size * 0.55),
    heightMm: bandY + bandH,
    boxInfo: `Coração montado: ~${Math.round(size / 10)}cm`,
    cut,
    crease,
    glue: [
      { x: 0, y: bandY, w: bandW, h: 6, label: 'ABAS DE COLA' },
      { x: 0, y: bandY + bandH - 6, w: bandW, h: 6, label: 'ABAS DE COLA' }
    ],
    panels: [
      { id: 'front', name: 'Coração Frente', x: h1x - size / 2, y: cy - size / 2, w: size, h: size },
      { id: 'back', name: 'Coração Verso', x: h2x - size / 2, y: cy - size / 2, w: size, h: size },
      { id: 'band', name: 'Faixa Lateral', x: 0, y: bandY + 6, w: bandW, h: bandH - 12 }
    ]
  };
}

export function caixaCanudo(): DielineGeometry {
  const S = 58, H = 120;
  const geo = buildWrapBox(
    {
      panels: [
        { id: 'front', name: 'Frente', w: S, topStyle: 'strip', topH: 35, botH: 26 },
        { id: 'side-right', name: 'Lateral Dir.', w: S, topStyle: 'strip', topH: 35, botH: 26 },
        { id: 'back', name: 'Verso', w: S, topStyle: 'strip', topH: 35, botH: 26 },
        { id: 'side-left', name: 'Lateral Esq.', w: S, topStyle: 'strip', topH: 35, botH: 26 }
      ],
      bodyH: H,
      glueW: 12,
      milkDiagonals: true,
      stripCreaseV: true
    },
    `Caixa Canudo: ${S / 10}cm × ${S / 10}cm × ${H / 10}cm`
  );
  geo.cut.push({ kind: 'circle', cx: (S * 4) / 2, cy: 35 / 2, r: 4 });
  return geo;
}

export function caixaMaletaRedonda(): DielineGeometry {
  const W = 80, D = 48, H = 85;
  return buildWrapBox(
    {
      panels: [
        { id: 'front', name: 'Frente Arredondada', w: W, topStyle: 'handle', topH: 45, botH: 28 },
        { id: 'side-right', name: 'Lateral Dir.', w: D, topStyle: 'tuck', topH: 15, botH: 28 },
        { id: 'back', name: 'Verso Arredondado', w: W, topStyle: 'handle', topH: 45, botH: 28 },
        { id: 'side-left', name: 'Lateral Esq.', w: D, topStyle: 'tuck', topH: 15, botH: 28 }
      ],
      bodyH: H,
      glueW: 12,
      handleHole: { halfLen: 16, r: 6.5, fromTop: 16 }
    },
    `Maleta Redonda: ${W / 10}cm × ${D / 10}cm × ${H / 10}cm`
  );
}

export function caixaEscalopeDocinho(): DielineGeometry {
  const b = 35, p = 26, offset = p;
  const outerPoly = [
    P(offset, offset), P(offset + 3, offset - p), P(offset + b / 3, offset - p - 3),
    P(offset + (b * 2) / 3, offset - p - 3), P(offset + b - 3, offset - p), P(offset + b, offset),
    P(offset + b + p, offset + 3), P(offset + b + p + 3, offset + b / 3),
    P(offset + b + p + 3, offset + (b * 2) / 3), P(offset + b + p, offset + b - 3), P(offset + b, offset + b),
    P(offset + b - 3, offset + b + p), P(offset + (b * 2) / 3, offset + b + p + 3),
    P(offset + b / 3, offset + b + p + 3), P(offset + 3, offset + b + p), P(offset, offset + b),
    P(offset - p, offset + b - 3), P(offset - p - 3, offset + (b * 2) / 3),
    P(offset - p - 3, offset + b / 3), P(offset - p, offset + 3)
  ];
  const crease = [
    { x1: offset, y1: offset, x2: offset + b, y2: offset },
    { x1: offset + b, y1: offset, x2: offset + b, y2: offset + b },
    { x1: offset + b, y1: offset + b, x2: offset, y2: offset + b },
    { x1: offset, y1: offset + b, x2: offset, y2: offset }
  ];

  return {
    widthMm: b + p * 2,
    heightMm: b + p * 2,
    boxInfo: `Forminha Escalope Docinho: ${b}mm × ${b}mm (Base)`,
    cut: [poly(outerPoly)],
    crease,
    glue: [],
    panels: [
      { id: 'base', name: 'Base do Docinho', x: offset, y: offset, w: b, h: b },
      { id: 'front', name: 'Pétala Frontal', x: offset, y: offset - p, w: b, h: p },
      { id: 'right', name: 'Pétala Direita', x: offset + b, y: offset, w: p, h: b },
      { id: 'back', name: 'Pétala Traseira', x: offset, y: offset + b, w: b, h: p },
      { id: 'left', name: 'Pétala Esquerda', x: offset - p, y: offset, w: p, h: b }
    ]
  };
}

export function topoDeBolo3d(): DielineGeometry {
  const w = 180, h = 200, offX = 15, offY = 15;
  const outerPoly = [
    P(offX + 20, offY + h), P(offX + w - 20, offY + h), P(offX + w, offY + h - 20),
    P(offX + w, offY + 60), P(offX + w / 2, offY), P(offX, offY + 60), P(offX, offY + h - 20)
  ];
  const stickHole1 = { kind: 'circle' as const, cx: offX + 45, cy: offY + h - 25, r: 3.5 };
  const stickHole2 = { kind: 'circle' as const, cx: offX + w - 45, cy: offY + h - 25, r: 3.5 };

  return {
    widthMm: w + offX * 2,
    heightMm: h + offY * 2,
    boxInfo: `Topo de Bolo 3D: ${w}mm × ${h}mm (3 Camadas em Relevo com Fita Banana)`,
    cut: [poly(outerPoly), stickHole1, stickHole2],
    crease: [],
    glue: [],
    panels: [
      { id: 'front-layer3', name: 'Camada 3 - Nome Frontal 3D', x: offX + 30, y: offY + 110, w: 120, h: 45 },
      { id: 'mid-layer2', name: 'Camada 2 - Moldura Intermediária', x: offX + 20, y: offY + 60, w: 140, h: 100 },
      { id: 'base-layer1', name: 'Camada 1 - Base de Fundo / Banners', x: offX + 10, y: offY + 20, w: 160, h: 160 }
    ]
  };
}

export function capaCadernoA5(): DielineGeometry {
  const boardW = 155, boardH = 215, turn = 15, wireO = 20;
  const totalW = boardW + turn * 2, totalH = boardH + turn * 2;
  const outerPoly = [
    P(turn, 0), P(totalW - turn, 0), P(totalW, turn), P(totalW, totalH - turn),
    P(totalW - turn, totalH), P(turn, totalH), P(0, totalH - turn), P(0, turn)
  ];
  const crease: CreaseLine[] = [
    { x1: turn, y1: turn, x2: turn + boardW, y2: turn },
    { x1: turn + boardW, y1: turn, x2: turn + boardW, y2: turn + boardH },
    { x1: turn + boardW, y1: turn + boardH, x2: turn, y2: turn + boardH },
    { x1: turn, y1: turn + boardH, x2: turn, y2: turn }
  ];

  return {
    widthMm: totalW,
    heightMm: totalH,
    boxInfo: `Capa Dura Caderno/Planner A5: ${boardW}mm × ${boardH}mm (+ 15mm Vira + 20mm Wire-O)`,
    cut: [poly(outerPoly)],
    crease,
    glue: [
      { x: 0, y: 0, w: totalW, h: turn, label: 'VIRA SUPERIOR' },
      { x: 0, y: totalH - turn, w: totalW, h: turn, label: 'VIRA INFERIOR' },
      { x: 0, y: 0, w: turn, h: totalH, label: 'VIRA ESQUERDA' },
      { x: totalW - turn, y: 0, w: turn, h: totalH, label: 'VIRA DIREITA' }
    ],
    panels: [
      { id: 'front-cover', name: 'Capa Frontal', x: turn, y: turn, w: boardW, h: boardH },
      { id: 'wire-o-zone', name: 'Zona Wire-O (Sem Texto)', x: turn, y: turn, w: wireO, h: boardH },
      { id: 'turn-margin', name: 'Margem de Vira 1.5cm', x: 0, y: 0, w: totalW, h: totalH }
    ]
  };
}

export function calendarioMesa(): DielineGeometry {
  const w = 210, h = 148, base = 70;
  const totalH = h * 2 + base;
  const outerPoly = [P(0, 0), P(w, 0), P(w, totalH), P(0, totalH)];
  const crease: CreaseLine[] = [
    { x1: 0, y1: h, x2: w, y2: h },
    { x1: 0, y1: h * 2, x2: w, y2: h * 2 },
    { x1: 0, y1: h * 2 + base / 2, x2: w, y2: h * 2 + base / 2 }
  ];
  const holeCuts: CutShape[] = [];
  for (let x = 20; x <= w - 20; x += 15) {
    holeCuts.push({ kind: 'circle', cx: x, cy: h, r: 2.5 });
  }

  return {
    widthMm: w,
    heightMm: totalH,
    boxInfo: `Calendário de Mesa (Tenda A5): ${w}mm × ${h}mm (com Vincos e Furos Espiral)`,
    cut: [poly(outerPoly), ...holeCuts],
    crease,
    glue: [{ x: 0, y: h * 2 + base / 2, w, h: base / 2, label: 'ABA DE ENCAIXE / COLA' }],
    panels: [
      { id: 'front-face', name: 'Face Frontal (Meses)', x: 0, y: 0, w, h },
      { id: 'back-face', name: 'Face Traseira (Ano)', x: 0, y: h, w, h },
      { id: 'tent-base', name: 'Base Dobrável Tenda', x: 0, y: h * 2, w, h: base }
    ]
  };
}

export function tagProduto(): DielineGeometry {
  const w = 50, h = 90, chamfer = 10;
  const outerPoly = [
    P(chamfer, 0), P(w - chamfer, 0), P(w, chamfer),
    P(w, h), P(0, h), P(0, chamfer)
  ];
  const tagHole = { kind: 'circle' as const, cx: w / 2, cy: 12, r: 4 };

  return {
    widthMm: w,
    heightMm: h,
    boxInfo: `Tag de Produto: ${w}mm × ${h}mm (Furo 1cm + Margem 5mm)`,
    cut: [poly(outerPoly), tagHole],
    crease: [],
    glue: [],
    panels: [
      { id: 'front-tag', name: 'Frente da Tag', x: 0, y: 0, w, h },
      { id: 'tag-hole-area', name: 'Zona do Furo (10mm)', x: w / 2 - 5, y: 7, w: 10, h: 10 }
    ]
  };
}

export function cartaoAgradecimento(): DielineGeometry {
  const w = 105, h = 148;
  const outerPoly = [P(0, 0), P(w, 0), P(w, h), P(0, h)];
  return {
    widthMm: w,
    heightMm: h,
    boxInfo: `Cartão de Agradecimento Unboxing: ${w}mm × ${h}mm (Formato A6)`,
    cut: [poly(outerPoly)],
    crease: [],
    glue: [],
    panels: [{ id: 'front-card', name: 'Frente do Cartão', x: 0, y: 0, w, h }]
  };
}

export function adesivoLacre(): DielineGeometry {
  const r = 35, cx = 50, cy = 50;
  const outerCircle: CutShape = { kind: 'circle', cx, cy, r };
  return {
    widthMm: cx * 2,
    heightMm: cy * 2,
    boxInfo: `Adesivo Lacre de Vedação: Selo Circular ${r * 2}mm`,
    cut: [outerCircle],
    crease: [],
    glue: [],
    panels: [{ id: 'seal-center', name: 'Centro do Lacre', x: cx - r, y: cy - r, w: r * 2, h: r * 2 }]
  };
}

export function mascaraEspecialFoil(): DielineGeometry {
  const w = 210, h = 297;
  const outerPoly = [P(0, 0), P(w, 0), P(w, h), P(0, h)];
  return {
    widthMm: w,
    heightMm: h,
    boxInfo: `Máscara Técnica de Acabamento (Hot Stamping / Verniz Localizado / Laser)`,
    cut: [poly(outerPoly)],
    crease: [],
    glue: [],
    panels: [{ id: 'mask-panel', name: 'Máscara de Acabamento', x: 0, y: 0, w, h }]
  };
}

export function conviteDigital916(): DielineGeometry {
  const w = 120, h = 213.3;
  const outerPoly = [P(0, 0), P(w, 0), P(w, h), P(0, h)];
  return {
    widthMm: w,
    heightMm: h,
    boxInfo: `Convite Digital Interativo 9:16 (1080×1920px com Botões Clicáveis)`,
    cut: [poly(outerPoly)],
    crease: [],
    glue: [],
    panels: [
      { id: 'top-header', name: 'Topo Visual / Título', x: 10, y: 15, w: 100, h: 100 },
      { id: 'event-details', name: 'Centro - Dados do Evento', x: 10, y: 120, w: 100, h: 40 },
      { id: 'cta-buttons', name: 'Terço Inferior - Botões Clicáveis', x: 10, y: 165, w: 100, h: 40 }
    ]
  };
}

const BUILDERS: Record<BoxType, () => DielineGeometry> = {
  'caixa-alca': caixaAlca,
  'caixa-milk': caixaMilk,
  'caixa-piramide': caixaPiramide,
  'caixa-sushi': caixaSushi,
  'caixa-bala': caixaBala,
  'caixa-bis-duplo': caixaBisDuplo,
  'caixa-cubo': caixaCubo,
  'caixa-coracao': caixaCoracao,
  'caixa-canudo': caixaCanudo,
  'caixa-maleta-redonda': caixaMaletaRedonda,
  'caixa-escalope-docinho': caixaEscalopeDocinho,
  'topo-de-bolo-3d': topoDeBolo3d,
  'capa-caderno-a5': capaCadernoA5,
  'calendario-mesa': calendarioMesa,
  'tag-produto': tagProduto,
  'cartao-agradecimento': cartaoAgradecimento,
  'adesivo-lacre': adesivoLacre,
  'mascara-especial-foil': mascaraEspecialFoil,
  'convite-digital-916': conviteDigital916
};

export function buildGeometry(boxType: BoxType): DielineGeometry {
  return (BUILDERS[boxType] || caixaAlca)();
}
