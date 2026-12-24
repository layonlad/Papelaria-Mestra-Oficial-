/**
 * core/export/maskPng.ts
 * Exportador de Máscara PNG 300 DPI em Preto 100% sobre Branco para acabamentos especiais (Foil / Verniz Localizado).
 */

import { DesignState } from '../../types';
import { PAPER_SIZES } from '../geometry';

export function exportMaskPng(design: DesignState) {
  const paper = PAPER_SIZES[design.paperSize] || PAPER_SIZES.A4;
  const dpi = 300;
  const mmToPx = dpi / 25.4;

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(paper.w * mmToPx);
  canvas.height = Math.round(paper.h * mmToPx);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Fundo branco puro
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.scale(mmToPx, mmToPx);

  for (const layer of design.textLayers) {
    if (design.isMaskMode || layer.isMaskElement) {
      ctx.save();
      ctx.translate(layer.x, layer.y);
      ctx.rotate((layer.rotation * Math.PI) / 180);

      const fontStyle = `${layer.bold ? 'bold ' : ''}${layer.italic ? 'italic ' : ''}${layer.fontSize * 0.352778}mm ${layer.fontFamily}`;
      ctx.font = fontStyle;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Elemento em preto 100% puro
      ctx.fillStyle = '#000000';
      ctx.fillText(layer.text, 0, 0);

      ctx.restore();
    }
  }

  ctx.restore();

  const dataUrl = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `mascara_especial_foil_verniz_${design.boxType}_300dpi.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
