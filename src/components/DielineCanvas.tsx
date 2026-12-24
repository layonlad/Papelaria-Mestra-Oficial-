import React, { useState } from 'react';
import { DielineTemplate, DesignState, PanelConfig } from '../types';
import { DIELINE_TEMPLATES } from '../data/dielineTemplates';
import { buildGeometry, cutShapesToSvgPath, shapeToPolyline } from '../data/silhouetteGeometry';
import { ZoomIn, ZoomOut, RotateCcw, Eye, Download, Info, Printer } from 'lucide-react';

interface DielineCanvasProps {
  template?: DielineTemplate;
  design: DesignState;
  onSelectPanel?: (panel: PanelConfig) => void;
  selectedPanelId?: string;
  onExportSvg?: () => void;
  onExportPng?: () => void;
  onOpenSilhouetteModal?: () => void;
}

export const DielineCanvas: React.FC<DielineCanvasProps> = ({
  template,
  design,
  onSelectPanel,
  selectedPanelId,
  onExportSvg,
  onExportPng,
  onOpenSilhouetteModal
}) => {
  const activeTemplate = template || DIELINE_TEMPLATES.find((t) => t.id === design.boxType) || DIELINE_TEMPLATES[0];
  const [zoom, setZoom] = useState(1);
  const [activeTab, setActiveTab] = useState<'2d' | 'layers'>('2d');

  // Helper pattern generators based on design.patternType
  const renderPatternFill = () => {
    const { primaryColor, secondaryColor, bgColor, patternType } = design;
    
    return (
      <defs>
        {/* Pattern: Dots */}
        <pattern id="pattern-dots" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
          <rect width="20" height="20" fill={bgColor} />
          <circle cx="5" cy="5" r="3" fill={primaryColor} opacity="0.3" />
          <circle cx="15" cy="15" r="3" fill={secondaryColor} opacity="0.3" />
        </pattern>

        {/* Pattern: Stripes */}
        <pattern id="pattern-stripes" x="0" y="0" width="20" height="20" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
          <rect width="20" height="20" fill={bgColor} />
          <line x1="0" y1="0" x2="0" y2="20" stroke={primaryColor} strokeWidth="6" opacity="0.25" />
          <line x1="10" y1="0" x2="10" y2="20" stroke={secondaryColor} strokeWidth="4" opacity="0.2" />
        </pattern>

        {/* Pattern: Foliage / Botanical */}
        <pattern id="pattern-foliage" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
          <rect width="40" height="40" fill={bgColor} />
          <path d="M10 30 C 5 20, 20 10, 30 10 C 25 20, 15 35, 10 30 Z" fill={primaryColor} opacity="0.25" />
          <path d="M25 35 C 20 25, 30 15, 35 15 C 32 25, 28 35, 25 35 Z" fill={secondaryColor} opacity="0.3" />
        </pattern>

        {/* Pattern: Stars */}
        <pattern id="pattern-stars" x="0" y="0" width="30" height="30" patternUnits="userSpaceOnUse">
          <rect width="30" height="30" fill={bgColor} />
          <polygon points="15,3 18,10 26,11 20,16 22,24 15,20 8,24 10,16 4,11 12,10" fill={primaryColor} opacity="0.3" />
        </pattern>

        {/* Pattern: Hearts */}
        <pattern id="pattern-hearts" x="0" y="0" width="30" height="30" patternUnits="userSpaceOnUse">
          <rect width="30" height="30" fill={bgColor} />
          <path d="M 15 22 C 15 22 8 16 8 11 A 4 4 0 0 1 15 9 A 4 4 0 0 1 22 11 C 22 16 15 22 15 22 Z" fill={primaryColor} opacity="0.35" />
        </pattern>

        {/* Pattern: Clean Gradient */}
        <linearGradient id="pattern-clean" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={bgColor} />
          <stop offset="100%" stopColor={secondaryColor} stopOpacity="0.15" />
        </linearGradient>

        {/* Pattern: AI Custom Image */}
        {design.customPatternImageUrl && (
          <pattern id="pattern-ai-image" x="0" y="0" width="200" height="200" patternUnits="userSpaceOnUse">
            <image href={design.customPatternImageUrl} x="0" y="0" width="200" height="200" preserveAspectRatio="xMidYMid slice" />
          </pattern>
        )}

        {/* Filter for Drop Shadows on 3D elements */}
        <filter id="shadow" x="-10%" y="-10%" width="130%" height="130%">
          <feDropShadow dx="2" dy="3" stdDeviation="3" floodColor="#000" floodOpacity="0.15" />
        </filter>
      </defs>
    );
  };

  const getPatternUrl = () => {
    if (design.customPatternImageUrl) {
      return 'url(#pattern-ai-image)';
    }

    switch (design.patternType) {
      case 'dots': return 'url(#pattern-dots)';
      case 'stripes': return 'url(#pattern-stripes)';
      case 'foliage': return 'url(#pattern-foliage)';
      case 'stars': return 'url(#pattern-stars)';
      case 'hearts': return 'url(#pattern-hearts)';
      default: return design.bgColor;
    }
  };

  // Render Dieline Geometry from central geometry builder
  const renderDielineGeometry = () => {
    const { showCutLines, showCreaseLines } = design;
    const geo = buildGeometry(activeTemplate.id);
    const cutD = cutShapesToSvgPath(geo.cut);

    return (
      <g id="dieline-geometry">
        <defs>
          <clipPath id="dieline-cut-clip" clipPathUnits="userSpaceOnUse">
            <path d={cutD} clipRule="evenodd" />
          </clipPath>
        </defs>

        {/* Pattern / Artwork Background clipped to cut contour */}
        <g clipPath="url(#dieline-cut-clip)">
          <rect x="0" y="0" width={geo.widthMm} height={geo.heightMm} fill={getPatternUrl()} />

          {/* Render Panels */}
          {geo.panels.map((p) => {
            if (p.id === 'glue-flap' || p.id.includes('glue')) return null;
            const isSelected = selectedPanelId === p.id;

            return (
              <g
                key={p.id}
                onClick={() => onSelectPanel && onSelectPanel(p as any)}
                className="cursor-pointer transition-opacity hover:opacity-90"
              >
                {isSelected && (
                  <rect
                    x={p.x}
                    y={p.y}
                    width={p.w}
                    height={p.h}
                    fill="rgba(59, 130, 246, 0.15)"
                    stroke="#3B82F6"
                    strokeWidth="1.5"
                  />
                )}

                {/* Panel Label */}
                <text
                  x={p.x + p.w / 2}
                  y={p.y + Math.min(20, p.h / 2)}
                  fontSize="8"
                  fontWeight="600"
                  fill="#475569"
                  textAnchor="middle"
                  className="pointer-events-none select-none"
                >
                  {p.name}
                </text>
              </g>
            );
          })}
        </g>

        {/* GLUE FLAPS (White background) */}
        {geo.glue.map((g, idx) => (
          <g key={idx}>
            <rect x={g.x} y={g.y} width={g.w} height={g.h} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.5" />
            <text
              x={g.x + g.w / 2}
              y={g.y + g.h / 2 + 3}
              fontSize="6"
              fill="#94A3B8"
              textAnchor="middle"
              fontWeight="600"
            >
              COLA
            </text>
          </g>
        ))}

        {/* CUT LINES (Continuous - Red) */}
        {showCutLines && (
          <path d={cutD} fill="none" stroke="#E11D48" strokeWidth="1" fillRule="evenodd" />
        )}

        {/* CREASE / FOLD LINES (Dashed - Blue) */}
        {showCreaseLines && (
          <g stroke="#2563EB" strokeWidth="0.8" strokeDasharray="3,2" fill="none">
            {geo.crease.map((c, i) => (
              <line key={i} x1={c.x1} y1={c.y1} x2={c.x2} y2={c.y2} />
            ))}
          </g>
        )}
      </g>
    );
  };

  return (
    <div className="bg-white border border-[#e5e1d8] rounded-2xl p-5 shadow-xs flex flex-col h-full">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#e5e1d8] mb-4">
        <div>
          <h2 className="text-base font-semibold text-[#3d3d3d] font-serif-title italic flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#5A5A40] animate-pulse"></span>
            Faca de Corte (Dieline Canvas 2D)
          </h2>
          <p className="text-xs text-[#8a8578]">
            {activeTemplate.name} • {activeTemplate.dimensions}
          </p>
        </div>

        {/* Controls Toolbar */}
        <div className="flex items-center gap-2">
          <div className="flex bg-[#f8f6f2] rounded-full p-1 border border-[#e5e1d8]">
            <button
              onClick={() => setZoom((z) => Math.max(0.6, z - 0.2))}
              className="p-1.5 text-[#5a564d] hover:text-[#3d3d3d] rounded-full hover:bg-[#ece8df] transition"
              title="Reduzir Zoom"
            >
              <ZoomOut size={16} />
            </button>
            <span className="px-2 text-xs font-mono flex items-center text-[#5a564d]">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom((z) => Math.min(2, z + 0.2))}
              className="p-1.5 text-[#5a564d] hover:text-[#3d3d3d] rounded-full hover:bg-[#ece8df] transition"
              title="Aumentar Zoom"
            >
              <ZoomIn size={16} />
            </button>
            <button
              onClick={() => setZoom(1)}
              className="p-1.5 text-[#5a564d] hover:text-[#3d3d3d] rounded-full hover:bg-[#ece8df] transition"
              title="Resetar Zoom"
            >
              <RotateCcw size={16} />
            </button>
          </div>

          {onOpenSilhouetteModal && (
            <button
              onClick={onOpenSilhouetteModal}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-[#89A47E] hover:bg-[#78936d] text-white text-xs font-bold rounded-full shadow-xs transition"
              title="Gerar Folha Pronta para Silhouette Print & Cut"
            >
              <Printer size={14} />
              Gerar Imagem p/ Silhouette
            </button>
          )}

          {onExportSvg && (
            <button
              onClick={onExportSvg}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#f8f6f2] hover:bg-[#ece8df] text-[#5a564d] border border-[#e5e1d8] text-xs font-semibold rounded-full shadow-2xs transition"
            >
              <Download size={14} />
              SVG / DXF
            </button>
          )}
        </div>
      </div>

      {/* SVG Canvas Container */}
      <div className="relative flex-1 bg-[#efede8] rounded-xl border border-[#e5e1d8] overflow-hidden flex items-center justify-center p-4 min-h-[360px]">
        {/* Layer Legend Indicator */}
        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur border border-[#e5e1d8] text-[11px] p-2.5 rounded-xl space-y-1.5 z-10 shadow-xs">
          <div className="flex items-center gap-2">
            <span className="w-3 h-0.5 bg-rose-600 font-bold"></span>
            <span className="text-[#5a564d] font-medium">Linha de Corte (Contínua)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-0.5 border-t border-dashed border-blue-600"></span>
            <span className="text-[#5a564d] font-medium">Linha de Vinco / Dobra</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-0.5 border-t border-dashed border-[#5A5A40]"></span>
            <span className="text-[#5a564d] font-medium">Sangria (+3mm)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-0.5 border-t border-dashed border-amber-600"></span>
            <span className="text-[#5a564d] font-medium">Margem de Segurança (-5mm)</span>
          </div>
        </div>

        {/* Interactive SVG Rendering */}
        <div
          className="transition-transform duration-200 ease-out origin-center flex items-center justify-center"
          style={{ transform: `scale(${zoom})` }}
        >
          <svg
            id="dieline-svg-root"
            width="480"
            height="390"
            viewBox="0 0 460 380"
            className="drop-shadow-md select-none"
          >
            {renderPatternFill()}
            {renderDielineGeometry()}
          </svg>
        </div>

        {/* Footer info note */}
        <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur border border-[#e5e1d8] text-[11px] px-3 py-1.5 rounded-xl text-[#8a8578] flex items-center gap-1.5">
          <Info size={12} className="text-[#5A5A40]" />
          Clique nos painéis para editar os detalhes visuais
        </div>
      </div>
    </div>
  );
};
