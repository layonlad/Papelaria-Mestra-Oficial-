import { ArtLayer } from '../types';

// Image element cache to avoid re-instantiating images on every canvas render frame
const imageCache: Map<string, HTMLImageElement> = new Map();

export function getCachedImage(url: string, onLoadCallback?: () => void): HTMLImageElement | null {
  if (!url) return null;
  if (imageCache.has(url)) {
    const cached = imageCache.get(url)!;
    if (cached.complete && cached.naturalWidth > 0) {
      return cached;
    }
  }

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = url;
  img.onload = () => {
    imageCache.set(url, img);
    if (onLoadCallback) onLoadCallback();
  };

  return img.complete && img.naturalWidth > 0 ? img : null;
}

/**
 * Draws an ArtLayer with rotation, scaling, opacity, blendMode and edge-fade feathering.
 */
export function drawArtLayerOnContext(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  layer: ArtLayer,
  geoWidthMm: number,
  geoHeightMm: number
) {
  if (!layer.visible || layer.opacity <= 0 || !img || !img.complete || img.naturalWidth === 0) {
    return;
  }

  const centerX = geoWidthMm / 2 + layer.x;
  const centerY = geoHeightMm / 2 + layer.y;

  const baseScale = Math.max(geoWidthMm / img.width, geoHeightMm / img.height);
  const userMult = layer.scale / 100;
  const drawW = Math.max(1, img.width * baseScale * userMult);
  const drawH = Math.max(1, img.height * baseScale * userMult);

  // Use an offscreen canvas to process edge fading and blend modes cleanly
  const offscreen = document.createElement('canvas');
  offscreen.width = Math.ceil(drawW);
  offscreen.height = Math.ceil(drawH);
  const offCtx = offscreen.getContext('2d');

  if (!offCtx) return;

  // 1. Draw base image flipped if needed onto offscreen canvas
  offCtx.save();
  offCtx.translate(drawW / 2, drawH / 2);
  offCtx.scale(layer.flipH ? -1 : 1, layer.flipV ? -1 : 1);
  offCtx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
  offCtx.restore();

  // 2. Apply Edge Fade Feathering ("esmaecer parte da imagem")
  if (layer.fadeEdge && layer.fadeEdge !== 'none' && layer.fadeAmount > 0) {
    offCtx.save();
    offCtx.globalCompositeOperation = 'destination-in';

    const fadeRatio = Math.min(Math.max(layer.fadeAmount / 100, 0.05), 1.0);

    if (layer.fadeEdge === 'radial' || layer.fadeEdge === 'vignette') {
      const radius = Math.max(drawW, drawH) / 2;
      const grad = offCtx.createRadialGradient(
        drawW / 2,
        drawH / 2,
        radius * (1 - fadeRatio),
        drawW / 2,
        drawH / 2,
        radius
      );
      if (layer.fadeEdge === 'radial') {
        grad.addColorStop(0, 'rgba(0,0,0,1)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
      } else {
        // Vignette
        grad.addColorStop(0, 'rgba(0,0,0,1)');
        grad.addColorStop(0.6, 'rgba(0,0,0,0.8)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
      }
      offCtx.fillStyle = grad;
      offCtx.fillRect(0, 0, drawW, drawH);
    } else if (layer.fadeEdge === 'linear-top') {
      const grad = offCtx.createLinearGradient(0, 0, 0, drawH * fadeRatio);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(0,0,0,1)');
      offCtx.fillStyle = grad;
      offCtx.fillRect(0, 0, drawW, drawH);
    } else if (layer.fadeEdge === 'linear-bottom') {
      const grad = offCtx.createLinearGradient(0, drawH * (1 - fadeRatio), 0, drawH);
      grad.addColorStop(0, 'rgba(0,0,0,1)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      offCtx.fillStyle = grad;
      offCtx.fillRect(0, 0, drawW, drawH);
    } else if (layer.fadeEdge === 'linear-left') {
      const grad = offCtx.createLinearGradient(0, 0, drawW * fadeRatio, 0);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(0,0,0,1)');
      offCtx.fillStyle = grad;
      offCtx.fillRect(0, 0, drawW, drawH);
    } else if (layer.fadeEdge === 'linear-right') {
      const grad = offCtx.createLinearGradient(drawW * (1 - fadeRatio), 0, drawW, 0);
      grad.addColorStop(0, 'rgba(0,0,0,1)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      offCtx.fillStyle = grad;
      offCtx.fillRect(0, 0, drawW, drawH);
    }

    offCtx.restore();
  }

  // 3. Render offscreen image onto target context with Opacity & Blend Mode ("esmaecer a imagem" & "juntar uma na outra")
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate((layer.rotation * Math.PI) / 180);
  ctx.globalAlpha = Math.max(0, Math.min(1, layer.opacity));

  let compOp: GlobalCompositeOperation = 'source-over';
  if (layer.blendMode === 'multiply') compOp = 'multiply';
  else if (layer.blendMode === 'screen') compOp = 'screen';
  else if (layer.blendMode === 'overlay') compOp = 'overlay';
  else if (layer.blendMode === 'darken') compOp = 'darken';
  else if (layer.blendMode === 'lighten') compOp = 'lighten';

  ctx.globalCompositeOperation = compOp;
  ctx.drawImage(offscreen, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();
}
