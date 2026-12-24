import React, { useState, useEffect } from 'react';
import { DielineTemplate, DesignState } from '../types';
import { DIELINE_TEMPLATES } from '../data/dielineTemplates';
import { ThreeBoxCanvas } from './ThreeBoxCanvas';
import {
  X,
  RotateCw,
  Box,
  Play,
  Pause,
  ZoomIn,
  ZoomOut
} from 'lucide-react';

interface Box3DViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  template?: DielineTemplate;
  design: DesignState;
}

export const Box3DViewerModal: React.FC<Box3DViewerModalProps> = ({
  isOpen,
  onClose,
  template,
  design
}) => {
  const activeTemplate = template || DIELINE_TEMPLATES.find((t) => t.id === design.boxType) || DIELINE_TEMPLATES[0];
  const [rotationY, setRotationY] = useState(25);
  const [rotationX, setRotationX] = useState(15);
  const [autoRotate, setAutoRotate] = useState(true);
  const [foldProgress, setFoldProgress] = useState(1.0); // 1.0 = Fully Assembled 3D Box
  const [isAnimatingFold, setIsAnimatingFold] = useState(false);
  const [zoom, setZoom] = useState(1.0);

  // Animate fold progress continuously when toggled
  useEffect(() => {
    if (!isAnimatingFold) return;

    let direction = -1;
    const interval = setInterval(() => {
      setFoldProgress((prev) => {
        let next = prev + 0.02 * direction;
        if (next >= 1.0) {
          next = 1.0;
          direction = -1;
        } else if (next <= 0.1) {
          next = 0.1;
          direction = 1;
        }
        return next;
      });
    }, 40);

    return () => clearInterval(interval);
  }, [isAnimatingFold]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#3d3d3d]/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 animate-fadeIn">
      <div className="bg-[#fffdf9] border border-[#e5e1d8] rounded-2xl max-w-4xl w-full p-5 sm:p-6 shadow-2xl flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-[#e5e1d8]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#5a5a40] text-white rounded-xl shadow-xs">
              <Box size={22} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#3d3d3d] font-serif italic flex items-center gap-2">
                Simulador 3D Realista - {activeTemplate?.name || 'Caixa'}
                <span className="text-[10px] px-2.5 py-0.5 bg-[#89A47E]/20 text-[#5a5a40] border border-[#89A47E]/30 rounded-full font-sans font-bold uppercase tracking-wider not-italic">
                  Geometria Real 3D
                </span>
              </h3>
              <p className="text-xs text-[#8a8578]">
                Visualização 3D montada com estampa, cores e textos fiéis ao arquivo de impressão.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-[#8a8578] hover:text-[#3d3d3d] rounded-xl hover:bg-[#f6f3ec] transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* 3D Viewport Stage */}
        <div className="relative flex-1 min-h-[400px] bg-[#f0ece1] rounded-2xl border border-[#e5e1d8] my-4 overflow-hidden shadow-inner flex items-center justify-center">
          {/* Top Control Bar Overlay */}
          <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            {/* Left Controls */}
            <div className="flex items-center gap-2 pointer-events-auto">
              <button
                onClick={() => setAutoRotate(!autoRotate)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl shadow-xs transition ${
                  autoRotate
                    ? 'bg-[#5a5a40] text-white'
                    : 'bg-white/90 text-[#3d3d3d] border border-[#e5e1d8] hover:bg-white'
                }`}
              >
                <RotateCw size={14} className={autoRotate ? 'animate-spin' : ''} />
                {autoRotate ? 'Girando 360°' : 'Girar Auto'}
              </button>

              <button
                onClick={() => setIsAnimatingFold(!isAnimatingFold)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl shadow-xs transition ${
                  isAnimatingFold
                    ? 'bg-[#D97724] text-white'
                    : 'bg-white/90 text-[#3d3d3d] border border-[#e5e1d8] hover:bg-white'
                }`}
              >
                {isAnimatingFold ? <Pause size={14} /> : <Play size={14} />}
                {isAnimatingFold ? 'Pausar Dobras' : 'Simular Dobra'}
              </button>
            </div>

            {/* Right Controls: Camera Presets */}
            <div className="flex items-center gap-1.5 bg-white/90 p-1 rounded-xl border border-[#e5e1d8] shadow-xs pointer-events-auto text-[11px] font-bold text-[#5a5a40]">
              <button
                onClick={() => {
                  setAutoRotate(false);
                  setRotationX(15);
                  setRotationY(25);
                }}
                className="px-2.5 py-1 hover:bg-[#f6f3ec] rounded-lg transition"
              >
                ISO
              </button>
              <button
                onClick={() => {
                  setAutoRotate(false);
                  setRotationX(0);
                  setRotationY(0);
                }}
                className="px-2.5 py-1 hover:bg-[#f6f3ec] rounded-lg transition"
              >
                Frente
              </button>
              <button
                onClick={() => {
                  setAutoRotate(false);
                  setRotationX(0);
                  setRotationY(180);
                }}
                className="px-2.5 py-1 hover:bg-[#f6f3ec] rounded-lg transition"
              >
                Verso
              </button>
              <button
                onClick={() => {
                  setAutoRotate(false);
                  setRotationX(75);
                  setRotationY(0);
                }}
                className="px-2.5 py-1 hover:bg-[#f6f3ec] rounded-lg transition"
              >
                Topo
              </button>
            </div>
          </div>

          {/* Interactive Three.js Canvas */}
          <ThreeBoxCanvas
            design={design}
            template={activeTemplate}
            isFolding={isAnimatingFold}
            foldProgress={foldProgress}
            autoRotate={autoRotate}
            rotationX={rotationX}
            rotationY={rotationY}
            zoom={zoom}
            onRotateChange={(rx, ry) => {
              setRotationX(rx);
              setRotationY(ry);
            }}
          />

          {/* Bottom Zoom & Drag Hint Overlay */}
          <div className="absolute bottom-3 left-3 right-3 z-10 flex items-center justify-between pointer-events-none">
            <span className="text-[11px] font-bold text-[#8a8578] bg-white/80 backdrop-blur-xs px-3 py-1 rounded-full border border-[#e5e1d8]">
              💡 Arraste com o mouse para rotacionar o modelo em qualquer ângulo
            </span>

            {/* Zoom controls */}
            <div className="flex items-center gap-1 bg-white/90 p-1 rounded-xl border border-[#e5e1d8] shadow-xs pointer-events-auto">
              <button
                onClick={() => setZoom((z) => Math.min(2.5, z + 0.2))}
                className="p-1 hover:bg-[#f6f3ec] text-[#3d3d3d] rounded-lg transition"
                title="Aumentar Zoom"
              >
                <ZoomIn size={16} />
              </button>
              <span className="text-[11px] font-bold px-1 text-[#5a5a40]">
                {Math.round(zoom * 100)}%
              </span>
              <button
                onClick={() => setZoom((z) => Math.max(0.6, z - 0.2))}
                className="p-1 hover:bg-[#f6f3ec] text-[#3d3d3d] rounded-lg transition"
                title="Diminuir Zoom"
              >
                <ZoomOut size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Footer Sliders */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#e5e1d8] text-xs text-[#5a564d]">
          {/* Fold Slider */}
          <div className="bg-[#f6f3ec] p-2.5 rounded-xl border border-[#e5e1d8]">
            <div className="flex items-center justify-between font-bold mb-1">
              <span className="text-[#5a5a40]">Progresso da Dobra:</span>
              <span className="text-[#D97724] font-mono">{Math.round(foldProgress * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="1.0"
              step="0.02"
              value={foldProgress}
              onChange={(e) => {
                setIsAnimatingFold(false);
                setFoldProgress(Number(e.target.value));
              }}
              className="w-full accent-[#D97724]"
            />
          </div>

          {/* Rotation Y Slider */}
          <div className="bg-[#f6f3ec] p-2.5 rounded-xl border border-[#e5e1d8]">
            <div className="flex items-center justify-between font-bold mb-1">
              <span className="text-[#5a5a40]">Rotação Y (Horizontal):</span>
              <span className="font-mono">{Math.round(rotationY)}°</span>
            </div>
            <input
              type="range"
              min="-180"
              max="180"
              value={rotationY}
              onChange={(e) => {
                setAutoRotate(false);
                setRotationY(Number(e.target.value));
              }}
              className="w-full accent-[#5a5a40]"
            />
          </div>

          {/* Rotation X Slider */}
          <div className="bg-[#f6f3ec] p-2.5 rounded-xl border border-[#e5e1d8]">
            <div className="flex items-center justify-between font-bold mb-1">
              <span className="text-[#5a5a40]">Rotação X (Inclinação):</span>
              <span className="font-mono">{Math.round(rotationX)}°</span>
            </div>
            <input
              type="range"
              min="-85"
              max="85"
              value={rotationX}
              onChange={(e) => {
                setAutoRotate(false);
                setRotationX(Number(e.target.value));
              }}
              className="w-full accent-[#5a5a40]"
            />
          </div>
        </div>

        {/* Modal Action Footer */}
        <div className="flex items-center justify-between pt-3 mt-3 border-t border-[#e5e1d8]">
          <span className="text-xs text-[#8a8578] font-bold">
            Modelo: <strong className="text-[#3d3d3d]">{activeTemplate?.name || 'Caixa'}</strong> • Dimensões: {activeTemplate?.dimensions || ''}
          </span>

          <button
            onClick={onClose}
            className="px-6 py-2 bg-[#5a5a40] hover:bg-[#4a4a35] text-white rounded-xl font-bold transition text-xs shadow-xs"
          >
            Concluído
          </button>
        </div>
      </div>
    </div>
  );
};

