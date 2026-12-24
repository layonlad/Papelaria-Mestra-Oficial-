/**
 * core/export/png.ts
 * Exportador PNG 300 DPI de alta resolução.
 */

import { DesignState, ArtLayer } from '../../types';
import { bestFit, buildGeometry, REG_MARK, cutShapesToSvgPath, shapeToPolyline } from '../geometry';
import { drawArtLayerOnContext, getCachedImage } from '../../utils/artLayerRenderer';

export function export300DpiPng(
  design: DesignState,
  patternImgUrl: string | null,
  onComplete?: () => void
) {
  const baseGeo = buildGeometry(design.boxType);
  const { geo, layout } = bestFit(baseGeo, design.paperSize, design.userScale);

  const dpi = 300;
  const pxPerMm = dpi / 25.4;

  const widthPx = Math.round(layout.paperW * pxPerMm);
  const heightPx = Math.round(layout.paperH * pxPerMm);

  const canvas = document.createElement('canvas');
  canvas.width = widthPx;
  canvas.height = heightPx;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const drawAll = (patternImg: HTMLImageElement | null) => {
    ctx.save();
    ctx.scale(pxPerMm, pxPerMm);

    // 1. White paper background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, layout.paperW, layout.paperH);

    // 2. Registration marks (Silhouette Type 1)
    if (design.showRegistrationMarks) {
      ctx.fillStyle = '#000000';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = REG_MARK.strokeMm;

      ctx.fillRect(REG_MARK.insetMm, REG_MARK.insetMm, REG_MARK.squareMm, REG_MARK.squareMm);

      ctx.beginPath();
      const trX = layout.paperW - REG_MARK.insetMm;
      const trY = REG_MARK.insetMm;
      ctx.moveTo(trX - REG_MARK.armMm, trY);
      ctx.lineTo(trX, trY);
      ctx.lineTo(trX, trY + REG_MARK.armMm);
      ctx.stroke();

      ctx.beginPath();
      const blX = REG_MARK.insetMm;
      const blY = layout.paperH - REG_MARK.insetMm;
      ctx.moveTo(blX, blY - REG_MARK.armMm);
      ctx.lineTo(blX, blY);
      ctx.lineTo(blX + REG_MARK.armMm, blY);
      ctx.stroke();
    }

    // 3. Pattern / Artwork clipped
    ctx.save();
    ctx.translate(layout.offsetX, layout.offsetY);
    ctx.scale(layout.scale, layout.scale);

    const cutPathString = cutShapesToSvgPath(geo.cut);
    const clipPath = new Path2D(cutPathString);

    ctx.save();
    ctx.clip(clipPath, 'evenodd');

    ctx.fillStyle = design.bgColor || '#FAF6F0';
    ctx.fillRect(-10, -10, geo.widthMm + 20, geo.heightMm + 20);

    const artLayers = design.artLayers || [];
    if (artLayers.length > 0) {
      const sortedLayers = [...artLayers].sort((a, b) => a.zIndex - b.zIndex);
      for (const layer of sortedLayers) {
        const img = getCachedImage(layer.url);
        if (img) {
          drawArtLayerOnContext(ctx, img, layer, geo.widthMm, geo.heightMm);
        }
      }
    } else if (patternImg && patternImg.complete && patternImg.naturalWidth > 0) {
      const legacyLayer: ArtLayer = {
        id: 'legacy_pattern',
        name: 'Estampa',
        url: design.customPatternImageUrl || '',
        x: design.imgOffsetX,
        y: design.imgOffsetY,
        scale: design.imgScale,
        rotation: design.imgRotation,
        flipH: design.imgFlipH,
        opacity: 1.0,
        blendMode: 'normal',
        fadeEdge: 'none',
        fadeAmount: 0,
        visible: true,
        zIndex: 0
      };
      drawArtLayerOnContext(ctx, patternImg, legacyLayer, geo.widthMm, geo.heightMm);
    }
    ctx.restore();

    // 4. Glue Flaps
    for (const g of geo.glue) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(g.x, g.y, g.w, g.h);
      ctx.strokeStyle = '#E5E1D8';
      ctx.lineWidth = 0.2;
      ctx.strokeRect(g.x, g.y, g.w, g.h);

      ctx.fillStyle = '#8A8578';
      ctx.font = '3mm sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('COLA', g.x + g.w / 2, g.y + g.h / 2);
    }

    ctx.restore();

    // 5. Text Layers
    for (const layer of design.textLayers) {
      ctx.save();
      ctx.translate(layer.x, layer.y);
      ctx.rotate((layer.rotation * Math.PI) / 180);

      const sizeMm = layer.fontSize * 0.352778;
      const fontStyle = `${layer.italic ? 'italic ' : ''}${layer.bold ? 'bold ' : ''}${sizeMm}mm ${layer.fontFamily}`;
      ctx.font = fontStyle;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (layer.stroke) {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = (layer.strokeWidth || 1.5) * 0.352778;
        ctx.lineJoin = 'round';
        ctx.strokeText(layer.text, 0, 0);
      }

      ctx.fillStyle = layer.fill || '#3d3d3d';
      ctx.fillText(layer.text, 0, 0);

      ctx.restore();
    }

    // 6. Include Cut & Crease Lines if requested
    if (design.includeLinesInPng) {
      ctx.save();
      ctx.translate(layout.offsetX, layout.offsetY);
      ctx.scale(layout.scale, layout.scale);

      ctx.strokeStyle = '#FF0000';
      ctx.lineWidth = 0.35 / layout.scale;

      for (const shape of geo.cut) {
        const pts = shapeToPolyline(shape);
        if (pts.length > 0) {
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length; i++) {
            ctx.lineTo(pts[i].x, pts[i].y);
          }
          ctx.closePath();
          ctx.stroke();
        }
      }

      ctx.strokeStyle = '#0000FF';
      ctx.lineWidth = 0.35 / layout.scale;
      ctx.setLineDash([3 / layout.scale, 2 / layout.scale]);

      ctx.beginPath();
      for (const c of geo.crease) {
        ctx.moveTo(c.x1, c.y1);
        ctx.lineTo(c.x2, c.y2);
      }
      ctx.stroke();

      ctx.restore();
    }

    ctx.restore();

    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `papelaria_mestra_${design.boxType}_${design.paperSize}_300dpi.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    if (onComplete) onComplete();
  };

  if (patternImgUrl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = patternImgUrl;
    img.onload = () => drawAll(img);
    img.onerror = () => drawAll(null);
  } else {
    drawAll(null);
  }
}
