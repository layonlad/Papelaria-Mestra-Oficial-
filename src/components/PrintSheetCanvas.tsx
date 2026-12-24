import React, { useEffect, useRef, useState, useCallback } from 'react';
import { DesignState, TextLayer, ArtLayer } from '../types';
import { bestFit, buildGeometry, REG_MARK, cutShapesToSvgPath, shapeToPolyline } from '../data/silhouetteGeometry';
import { drawArtLayerOnContext, getCachedImage } from '../utils/artLayerRenderer';
import { ZoomIn, ZoomOut, Maximize2, Move, MousePointer, Layers, Box, RotateCcw, RotateCw, Eye, ShieldCheck, Undo2, Redo2, RefreshCw, Grid, Magnet } from 'lucide-react';

interface PrintSheetCanvasProps {
  design: DesignState;
  setDesign: React.Dispatch<React.SetStateAction<DesignState>>;
  onOpen3dModal?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
  onResetDesign?: () => void;
}

export const PrintSheetCanvas: React.FC<PrintSheetCanvasProps> = ({
  design,
  setDesign,
  onOpen3dModal,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onResetDesign
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [patternImg, setPatternImg] = useState<HTMLImageElement | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragInitialPos, setDragInitialPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [fontsLoaded, setFontsLoaded] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(1.0);

  // Load custom pattern image if present
  useEffect(() => {
    if (!design.customPatternImageUrl) {
      setPatternImg(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = design.customPatternImageUrl;
    img.onload = () => {
      setPatternImg(img);
    };
  }, [design.customPatternImageUrl]);

  // Ensure Google Fonts are loaded before rendering
  useEffect(() => {
    if ('fonts' in document) {
      document.fonts.ready.then(() => {
        setFontsLoaded(true);
      });
    } else {
      setFontsLoaded(true);
    }
  }, []);

  const baseGeo = buildGeometry(design.boxType);
  const { geo, layout } = bestFit(baseGeo, design.paperSize, design.userScale);

  // Render method for canvas
  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const containerW = Math.max(280, (containerRef.current?.clientWidth || 550) - 16);
    const containerH = Math.max(320, (containerRef.current?.clientHeight || 480) - 16);

    const fitScaleX = containerW / layout.paperW;
    const fitScaleY = containerH / layout.paperH;
    const fitPxPerMm = Math.min(fitScaleX, fitScaleY);
    const pxPerMm = fitPxPerMm * zoom;

    const displayW = layout.paperW * pxPerMm;
    const displayH = layout.paperH * pxPerMm;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(displayW * dpr);
    canvas.height = Math.round(displayH * dpr);
    canvas.style.width = `${displayW}px`;
    canvas.style.height = `${displayH}px`;

    ctx.save();
    ctx.scale(pxPerMm * dpr, pxPerMm * dpr);

    // 1. Sheet Background (White paper)
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, layout.paperW, layout.paperH);

    // 1.1 Alignment Grid Lines (if showGrid is enabled)
    if (design.showGrid) {
      ctx.save();
      const gridSize = design.gridSizeMm || 5;

      // Fine Grid lines
      ctx.strokeStyle = 'rgba(90, 90, 64, 0.12)';
      ctx.lineWidth = 0.2;
      ctx.beginPath();
      for (let x = 0; x <= layout.paperW; x += gridSize) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, layout.paperH);
      }
      for (let y = 0; y <= layout.paperH; y += gridSize) {
        ctx.moveTo(0, y);
        ctx.lineTo(layout.paperW, y);
      }
      ctx.stroke();

      // Major Accent Grid lines
      const majorGrid = gridSize * 2;
      ctx.strokeStyle = 'rgba(90, 90, 64, 0.28)';
      ctx.lineWidth = 0.4;
      ctx.beginPath();
      for (let x = 0; x <= layout.paperW; x += majorGrid) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, layout.paperH);
      }
      for (let y = 0; y <= layout.paperH; y += majorGrid) {
        ctx.moveTo(0, y);
        ctx.lineTo(layout.paperW, y);
      }
      ctx.stroke();

      ctx.restore();
    }

    // 2. Registration Marks (Silhouette Type 1)
    if (design.showRegistrationMarks) {
      ctx.fillStyle = '#000000';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = REG_MARK.strokeMm;

      // Top-Left Solid Square
      ctx.fillRect(REG_MARK.insetMm, REG_MARK.insetMm, REG_MARK.squareMm, REG_MARK.squareMm);

      // Top-Right "L"
      ctx.beginPath();
      const trX = layout.paperW - REG_MARK.insetMm;
      const trY = REG_MARK.insetMm;
      ctx.moveTo(trX - REG_MARK.armMm, trY);
      ctx.lineTo(trX, trY);
      ctx.lineTo(trX, trY + REG_MARK.armMm);
      ctx.stroke();

      // Bottom-Left "L"
      ctx.beginPath();
      const blX = REG_MARK.insetMm;
      const blY = layout.paperH - REG_MARK.insetMm;
      ctx.moveTo(blX, blY - REG_MARK.armMm);
      ctx.lineTo(blX, blY);
      ctx.lineTo(blX + REG_MARK.armMm, blY);
      ctx.stroke();
    }

    // 3. Pattern / Artwork clipped inside Cut Contour + Bleed
    ctx.save();
    ctx.translate(layout.offsetX, layout.offsetY);
    ctx.scale(layout.scale, layout.scale);

    // Create Path2D for outer boundary
    const cutPathString = cutShapesToSvgPath(geo.cut);
    const clipPath = new Path2D(cutPathString);

    ctx.save();
    ctx.clip(clipPath, 'evenodd');

    // Solid color background base
    ctx.fillStyle = design.bgColor || '#FAF6F0';
    ctx.fillRect(-10, -10, geo.widthMm + 20, geo.heightMm + 20);

    const layers = design.artLayers || [];
    if (layers.length > 0) {
      // Sort layers by zIndex ascending (lowest zIndex drawn first)
      const sortedLayers = [...layers].sort((a, b) => a.zIndex - b.zIndex);
      for (const layer of sortedLayers) {
        const img = getCachedImage(layer.url, () => {
          if (canvasRef.current) renderCanvas();
        });
        if (img) {
          drawArtLayerOnContext(ctx, img, layer, geo.widthMm, geo.heightMm);
        }
      }
    } else if (patternImg && patternImg.complete && patternImg.naturalWidth > 0) {
      // Legacy single pattern fallback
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
    } else {
      // Subtle decorative watermark when canvas is completely blank
      ctx.fillStyle = design.primaryColor || '#5A5A40';
      ctx.globalAlpha = 0.08;
      ctx.font = 'bold 12mm sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Papelaria Mestra', geo.widthMm / 2, geo.heightMm / 2);
      ctx.globalAlpha = 1.0;
    }
    ctx.restore(); // end clip

    // 4. Glue Flaps (Abas de Cola - Solid White for ink-free adhesion)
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

    ctx.restore(); // end mold transform

    // 5. Text Layers
    for (const layer of design.textLayers) {
      ctx.save();
      ctx.translate(layer.x, layer.y);
      ctx.rotate((layer.rotation * Math.PI) / 180);

      const sizeMm = layer.fontSize * 0.352778; // pt to mm
      const fontStyle = `${layer.italic ? 'italic ' : ''}${layer.bold ? 'bold ' : ''}${sizeMm}mm ${layer.fontFamily}`;
      ctx.font = fontStyle;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // White outline for readability over patterns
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

    // 6. Cut & Crease Lines (if enabled in preview)
    if (design.showLinesInPreview) {
      ctx.save();
      ctx.translate(layout.offsetX, layout.offsetY);
      ctx.scale(layout.scale, layout.scale);

      // Cut lines (Red solid)
      ctx.strokeStyle = '#FF0000';
      ctx.lineWidth = 0.35 / layout.scale;
      ctx.setLineDash([]);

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

      // Crease lines (Blue dashed)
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

    // 7. Selection Bounding Box (ONLY on screen canvas preview, NOT on export)
    if (design.selectedLayerId) {
      if (design.selectedLayerId === 'pattern') {
        // Outline around the pattern / mold area
        ctx.save();
        ctx.translate(layout.offsetX, layout.offsetY);
        ctx.scale(layout.scale, layout.scale);

        ctx.strokeStyle = '#D97724';
        ctx.lineWidth = 0.8 / layout.scale;
        ctx.setLineDash([4 / layout.scale, 3 / layout.scale]);
        ctx.strokeRect(-2, -2, geo.widthMm + 4, geo.heightMm + 4);
        ctx.restore();
      } else {
        const layer = design.textLayers.find((l) => l.id === design.selectedLayerId);
        if (layer) {
          ctx.save();
          ctx.translate(layer.x, layer.y);
          ctx.rotate((layer.rotation * Math.PI) / 180);

          const sizeMm = layer.fontSize * 0.352778;
          ctx.font = `${sizeMm}mm ${layer.fontFamily}`;
          const metrics = ctx.measureText(layer.text);
          const w = metrics.width + 6;
          const h = sizeMm * 1.4 + 4;

          ctx.strokeStyle = '#5A5A40';
          ctx.lineWidth = 0.6;
          ctx.setLineDash([3, 2]);
          ctx.strokeRect(-w / 2, -h / 2, w, h);

          // Corner handles
          ctx.fillStyle = '#5A5A40';
          ctx.fillRect(-w / 2 - 1.5, -h / 2 - 1.5, 3, 3);
          ctx.fillRect(w / 2 - 1.5, -h / 2 - 1.5, 3, 3);
          ctx.fillRect(-w / 2 - 1.5, h / 2 - 1.5, 3, 3);
          ctx.fillRect(w / 2 - 1.5, h / 2 - 1.5, 3, 3);

          ctx.restore();
        }
      }

      // 7.1 Alignment Crosshairs & Snap Coordinate Badge
      let guideX: number | null = null;
      let guideY: number | null = null;

      if (design.selectedLayerId === 'pattern') {
        const currentArtLayer = (design.artLayers || []).find((l) => l.id === design.selectedArtLayerId);
        guideX = layout.offsetX + (currentArtLayer ? currentArtLayer.x : design.imgOffsetX || 0);
        guideY = layout.offsetY + (currentArtLayer ? currentArtLayer.y : design.imgOffsetY || 0);
      } else {
        const layer = design.textLayers.find((l) => l.id === design.selectedLayerId);
        if (layer) {
          guideX = layer.x;
          guideY = layer.y;
        }
      }

      if (guideX !== null && guideY !== null) {
        ctx.save();
        ctx.strokeStyle = design.snapToGrid !== false ? '#89A47E' : '#D97724';
        ctx.lineWidth = 0.35;
        ctx.setLineDash([2, 2]);

        // Vertical Guide Line across canvas
        ctx.beginPath();
        ctx.moveTo(guideX, 0);
        ctx.lineTo(guideX, layout.paperH);
        ctx.stroke();

        // Horizontal Guide Line across canvas
        ctx.beginPath();
        ctx.moveTo(0, guideY);
        ctx.lineTo(layout.paperW, guideY);
        ctx.stroke();

        // Tooltip coordinate pill
        if (isDragging) {
          ctx.fillStyle = '#3d3d3d';
          ctx.fillRect(guideX + 2, guideY - 9, 36, 7);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 3mm sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`${Math.round(guideX)} × ${Math.round(guideY)}mm`, guideX + 20, guideY - 5.5);
        }

        ctx.restore();
      }
    }

    ctx.restore();
  }, [design, patternImg, geo, layout, fontsLoaded, isDragging]);

  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);

  // Convert client mouse/touch event coordinates to sheet mm
  const getMmFromEvent = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    const xRatio = (clientX - rect.left) / rect.width;
    const yRatio = (clientY - rect.top) / rect.height;

    return {
      x: xRatio * layout.paperW,
      y: yRatio * layout.paperH,
    };
  };

  const handlePointerDown = (e: React.MouseEvent | React.TouchEvent) => {
    const pt = getMmFromEvent(e);

    // Hit test text layers first (top to bottom)
    let hitLayerId: string | null = null;

    for (let i = design.textLayers.length - 1; i >= 0; i--) {
      const layer = design.textLayers[i];
      const dist = Math.hypot(pt.x - layer.x, pt.y - layer.y);
      const hitRadius = Math.max(12, (layer.fontSize * 0.352778) / 1.2);

      if (dist <= hitRadius) {
        hitLayerId = layer.id;
        break;
      }
    }

    if (hitLayerId) {
      const targetLayer = design.textLayers.find((l) => l.id === hitLayerId)!;
      setDesign((prev) => ({ ...prev, selectedLayerId: hitLayerId }));
      setIsDragging(true);
      setDragStart(pt);
      setDragInitialPos({ x: targetLayer.x, y: targetLayer.y });
    } else {
      // Check if clicked inside mold area for pattern dragging
      const moldMinX = layout.offsetX;
      const moldMaxX = layout.offsetX + geo.widthMm * layout.scale;
      const moldMinY = layout.offsetY;
      const moldMaxY = layout.offsetY + geo.heightMm * layout.scale;

      if (pt.x >= moldMinX && pt.x <= moldMaxX && pt.y >= moldMinY && pt.y <= moldMaxY) {
        setDesign((prev) => ({ ...prev, selectedLayerId: 'pattern' }));
        setIsDragging(true);
        setDragStart(pt);

        const currentArtLayer = (design.artLayers || []).find((l) => l.id === design.selectedArtLayerId);
        if (currentArtLayer) {
          setDragInitialPos({ x: currentArtLayer.x, y: currentArtLayer.y });
        } else {
          setDragInitialPos({ x: design.imgOffsetX, y: design.imgOffsetY });
        }
      } else {
        setDesign((prev) => ({ ...prev, selectedLayerId: null }));
      }
    }
  };

  const handlePointerMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging) return;
    const pt = getMmFromEvent(e);
    const dx = pt.x - dragStart.x;
    const dy = pt.y - dragStart.y;

    const rawX = dragInitialPos.x + dx;
    const rawY = dragInitialPos.y + dy;
    const gridSize = design.gridSizeMm || 5;

    let targetX: number;
    let targetY: number;

    if (design.snapToGrid !== false) {
      targetX = Math.round(rawX / gridSize) * gridSize;
      targetY = Math.round(rawY / gridSize) * gridSize;
    } else {
      targetX = Math.round(rawX * 10) / 10;
      targetY = Math.round(rawY * 10) / 10;
    }

    if (design.selectedLayerId && design.selectedLayerId !== 'pattern') {
      setDesign((prev) => ({
        ...prev,
        textLayers: prev.textLayers.map((layer) =>
          layer.id === prev.selectedLayerId
            ? {
                ...layer,
                x: targetX,
                y: targetY,
              }
            : layer
        ),
      }));
    } else if (design.selectedLayerId === 'pattern') {
      setDesign((prev) => {
        const artLayers = prev.artLayers || [];
        if (prev.selectedArtLayerId && artLayers.some((l) => l.id === prev.selectedArtLayerId)) {
          return {
            ...prev,
            artLayers: artLayers.map((l) =>
              l.id === prev.selectedArtLayerId ? { ...l, x: targetX, y: targetY } : l
            ),
            imgOffsetX: targetX,
            imgOffsetY: targetY
          };
        }
        return {
          ...prev,
          imgOffsetX: targetX,
          imgOffsetY: targetY
        };
      });
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  return (
    <div className="bg-[#fffdf9] border border-[#e5e1d8] rounded-2xl p-3 shadow-sm flex flex-col h-full min-h-[460px] relative">
      {/* Interactive Canvas Container (Fits 100% in available height) */}
      <div
        ref={containerRef}
        className="relative flex-1 bg-[#f6f3ec] border border-[#e5e1d8] rounded-xl overflow-hidden flex items-center justify-center p-2 cursor-crosshair shadow-inner min-h-[400px]"
        onMouseDown={handlePointerDown}
        onMouseMove={handlePointerMove}
        onMouseUp={handlePointerUp}
        onMouseLeave={handlePointerUp}
        onTouchStart={handlePointerDown}
        onTouchMove={handlePointerMove}
        onTouchEnd={handlePointerUp}
      >
        {/* Canvas Element */}
        <canvas ref={canvasRef} className="rounded shadow-xs transition-transform" />

        {/* Floating Overlay Toolbar directly over canvas */}
        <div className="absolute top-2 left-2 right-2 flex flex-wrap items-center justify-between gap-2 pointer-events-none z-10">
          {/* Fit Badge */}
          <div className="pointer-events-auto bg-[#3d3d3d]/90 backdrop-blur-xs text-white text-[10px] font-mono px-2.5 py-1 rounded-full shadow-sm flex items-center gap-1.5 border border-[#5a5a40]">
            <span className="w-2 h-2 rounded-full bg-[#89A47E] animate-pulse" />
            <span>Folha {design.paperSize} ({layout.paperW}×{layout.paperH}mm) • Escala {Math.round(layout.scale * 100)}% • 100% Visível</span>
          </div>

          {/* Global Floating Toolbar over Canvas */}
          <div className="pointer-events-auto bg-white/95 backdrop-blur-md border border-[#e5e1d8] rounded-xl p-1 shadow-lg flex items-center gap-1 text-[#5a564d]">
            {/* Undo / Redo Controls */}
            {onUndo && (
              <button
                type="button"
                onClick={onUndo}
                disabled={!canUndo}
                className="p-1.5 hover:bg-[#f5f2eb] disabled:opacity-30 text-[#3d3d3d] rounded-lg transition flex items-center gap-1"
                title="Desfazer (Undo)"
              >
                <Undo2 size={13} />
              </button>
            )}

            {onRedo && (
              <button
                type="button"
                onClick={onRedo}
                disabled={!canRedo}
                className="p-1.5 hover:bg-[#f5f2eb] disabled:opacity-30 text-[#3d3d3d] rounded-lg transition flex items-center gap-1"
                title="Refazer (Redo)"
              >
                <Redo2 size={13} />
              </button>
            )}

            {onResetDesign && (
              <button
                type="button"
                onClick={onResetDesign}
                className="p-1.5 hover:bg-[#f5f2eb] text-amber-700 rounded-lg transition"
                title="Resetar Posições do Projeto"
              >
                <RotateCcw size={13} />
              </button>
            )}

            {(onUndo || onRedo || onResetDesign) && <div className="w-px h-3.5 bg-[#e5e1d8] mx-0.5" />}

            {/* Zoom Controls */}
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.6, z - 0.1))}
              className="p-1 hover:bg-[#f5f2eb] text-[#5A5A40] rounded-lg transition"
              title="Reduzir Zoom"
            >
              <ZoomOut size={13} />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1.0)}
              className="px-1.5 py-0.5 hover:bg-[#f5f2eb] text-[#3d3d3d] text-[10px] font-mono font-bold rounded-lg transition"
              title="Ajustar à Tela (100%)"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.0, z + 0.1))}
              className="p-1 hover:bg-[#f5f2eb] text-[#5A5A40] rounded-lg transition"
              title="Aumentar Zoom"
            >
              <ZoomIn size={13} />
            </button>

            <div className="w-px h-3.5 bg-[#e5e1d8] mx-0.5" />

            <button
              type="button"
              onClick={() => setDesign((prev) => ({ ...prev, showGrid: !prev.showGrid }))}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition flex items-center gap-1 ${
                design.showGrid
                  ? 'bg-[#5A5A40] text-white shadow-2xs'
                  : 'text-[#5a564d] hover:bg-[#f5f2eb]'
              }`}
              title="Mostrar / Ocultar Grade Visível no Canvas"
            >
              <Grid size={12} />
              <span className="hidden sm:inline">Grade</span>
            </button>

            <button
              type="button"
              onClick={() => setDesign((prev) => ({ ...prev, snapToGrid: prev.snapToGrid === false ? true : false }))}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition flex items-center gap-1 ${
                design.snapToGrid !== false
                  ? 'bg-[#89A47E] text-white shadow-2xs'
                  : 'text-[#5a564d] hover:bg-[#f5f2eb]'
              }`}
              title="Ativar / Desativar Imã de Alinhamento Magnético (Snap to Grid)"
            >
              <Magnet size={12} />
              <span className="hidden sm:inline">Snap</span>
            </button>

            {(design.showGrid || design.snapToGrid !== false) && (
              <button
                type="button"
                onClick={() =>
                  setDesign((prev) => {
                    const current = prev.gridSizeMm || 5;
                    const next = current === 2 ? 5 : current === 5 ? 10 : 2;
                    return { ...prev, gridSizeMm: next };
                  })
                }
                className="px-1.5 py-0.5 bg-[#f5f2eb] hover:bg-[#ece8df] text-[#5a564d] border border-[#e5e1d8] rounded-md text-[9px] font-mono font-bold transition"
                title="Tamanho do Passo da Grade (2mm, 5mm, 10mm)"
              >
                {design.gridSizeMm || 5}mm
              </button>
            )}

            <button
              type="button"
              onClick={() => setDesign((prev) => ({ ...prev, showRegistrationMarks: !prev.showRegistrationMarks }))}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition flex items-center gap-1 ${
                design.showRegistrationMarks
                  ? 'bg-[#5A5A40] text-white shadow-2xs'
                  : 'text-[#5a564d] hover:bg-[#f5f2eb]'
              }`}
              title="Alternar Marcas de Registro"
            >
              <ShieldCheck size={12} />
              <span className="hidden sm:inline">Marcas</span>
            </button>

            <button
              type="button"
              onClick={() => setDesign((prev) => ({ ...prev, showLinesInPreview: !prev.showLinesInPreview }))}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition flex items-center gap-1 ${
                design.showLinesInPreview
                  ? 'bg-[#E11D48] text-white shadow-2xs'
                  : 'text-[#5a564d] hover:bg-[#f5f2eb]'
              }`}
              title="Alternar Linhas da Faca"
            >
              <Eye size={12} />
              <span className="hidden sm:inline">Linhas</span>
            </button>

            {onOpen3dModal && (
              <>
                <div className="w-px h-3.5 bg-[#e5e1d8] mx-0.5" />
                <button
                  type="button"
                  onClick={onOpen3dModal}
                  className="px-2 py-0.5 bg-[#5a5a40] hover:bg-[#4a4a35] text-white text-[10px] font-bold rounded-lg shadow-2xs transition flex items-center gap-1"
                  title="Abrir Simulador 3D"
                >
                  <Box size={12} className="text-amber-300" />
                  <span>Simulador 3D</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Dragging Overlay Tip */}
        <div className="absolute bottom-2 left-2 right-2 bg-white/95 backdrop-blur-xs px-3 py-1.5 rounded-lg border border-[#e5e1d8] flex items-center justify-between text-[10px] text-[#5a564d] shadow-2xs z-10">
          <span className="flex items-center gap-1">
            <Move size={12} className="text-[#5A5A40]" />
            Clique e arraste diretamente na folha para posicionar elementos!
          </span>
          {design.selectedLayerId && (
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#D97724]">
                {design.selectedLayerId === 'pattern' ? 'Estampa Selecionada' : 'Texto Selecionado'}
              </span>
              <button
                type="button"
                onClick={() => setDesign({ ...design, selectedLayerId: null })}
                className="text-[10px] font-bold text-[#5A5A40] hover:underline"
              >
                Concluir
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
