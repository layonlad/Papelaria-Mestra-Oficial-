/**
 * core/export/svg.ts
 * Exportador vetorial SVG.
 */

import { DesignState } from '../../types';
import { bestFit, buildGeometry, buildSvg } from '../geometry';

export function downloadFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportSvg(design: DesignState) {
  const baseGeo = buildGeometry(design.boxType);
  const { geo, layout } = bestFit(baseGeo, design.paperSize, design.userScale);

  const svgContent = buildSvg(geo, layout, {
    artDataUrl: design.customPatternImageUrl,
    includeRegMarks: design.showRegistrationMarks,
    textLayers: design.textLayers,
    bgColor: design.bgColor
  });

  downloadFile(`faca_corte_${design.boxType}_${design.paperSize}.svg`, svgContent, 'image/svg+xml');
}
