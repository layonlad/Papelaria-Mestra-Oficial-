import React from 'react';
import { DesignState, ArtLayer, BlendMode, FadeEdgeEffect } from '../types';
import {
  Layers,
  Upload,
  Plus,
  Trash2,
  Copy,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  RotateCw,
  ZoomIn,
  Move,
  FlipHorizontal,
  FlipVertical,
  Sparkles,
  Sliders,
  Maximize2
} from 'lucide-react';

interface ArtLayersPanelProps {
  design: DesignState;
  setDesign: React.Dispatch<React.SetStateAction<DesignState>>;
}

export const ArtLayersPanel: React.FC<ArtLayersPanelProps> = ({ design, setDesign }) => {
  const artLayers = design.artLayers || [];
  const selectedLayer = artLayers.find((l) => l.id === design.selectedArtLayerId) || null;

  // Add new image layer(s)
  const handleAddImages = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const newLayers: ArtLayer[] = [];
    const maxZ = artLayers.reduce((max, l) => Math.max(max, l.zIndex || 0), 0);

    Array.from(files).forEach((file, index) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const url = ev.target?.result as string;
        const layerId = 'art_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);

        const newLayer: ArtLayer = {
          id: layerId,
          name: file.name.replace(/\.[^/.]+$/, '') || `Arte ${artLayers.length + index + 1}`,
          url,
          x: 0,
          y: 0,
          scale: 100,
          rotation: 0,
          flipH: false,
          flipV: false,
          opacity: 1.0,
          blendMode: 'normal',
          fadeEdge: 'none',
          fadeAmount: 40,
          visible: true,
          zIndex: maxZ + index + 1
        };

        setDesign((prev) => ({
          ...prev,
          artLayers: [...(prev.artLayers || []), newLayer],
          selectedArtLayerId: layerId,
          // Sync primary legacy URL for backward compatibility if it's the first one
          customPatternImageUrl: prev.customPatternImageUrl || url
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  // Update specific art layer properties
  const updateLayer = (id: string, updates: Partial<ArtLayer>) => {
    setDesign((prev) => ({
      ...prev,
      artLayers: (prev.artLayers || []).map((l) => (l.id === id ? { ...l, ...updates } : l))
    }));
  };

  // Reorder layers (bring up / down)
  const handleMoveLayer = (id: string, direction: 'up' | 'down') => {
    const sorted = [...artLayers].sort((a, b) => a.zIndex - b.zIndex);
    const idx = sorted.findIndex((l) => l.id === id);
    if (idx === -1) return;

    if (direction === 'up' && idx < sorted.length - 1) {
      const tempZ = sorted[idx].zIndex;
      sorted[idx].zIndex = sorted[idx + 1].zIndex;
      sorted[idx + 1].zIndex = tempZ;
    } else if (direction === 'down' && idx > 0) {
      const tempZ = sorted[idx].zIndex;
      sorted[idx].zIndex = sorted[idx - 1].zIndex;
      sorted[idx - 1].zIndex = tempZ;
    }

    setDesign((prev) => ({
      ...prev,
      artLayers: [...sorted]
    }));
  };

  // Duplicate layer
  const handleDuplicateLayer = (layer: ArtLayer) => {
    const maxZ = artLayers.reduce((max, l) => Math.max(max, l.zIndex || 0), 0);
    const newId = 'art_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);

    const dupLayer: ArtLayer = {
      ...layer,
      id: newId,
      name: `${layer.name} (Cópia)`,
      x: layer.x + 10,
      y: layer.y + 10,
      zIndex: maxZ + 1
    };

    setDesign((prev) => ({
      ...prev,
      artLayers: [...prev.artLayers, dupLayer],
      selectedArtLayerId: newId
    }));
  };

  // Delete layer
  const handleDeleteLayer = (id: string) => {
    setDesign((prev) => {
      const updated = prev.artLayers.filter((l) => l.id !== id);
      return {
        ...prev,
        artLayers: updated,
        selectedArtLayerId: updated.length > 0 ? updated[updated.length - 1].id : null,
        customPatternImageUrl: updated.length > 0 ? updated[0].url : null
      };
    });
  };

  // Display layers in descending order of zIndex (topmost rendered layer at the top of list)
  const displayLayers = [...artLayers].sort((a, b) => b.zIndex - a.zIndex);

  return (
    <div className="space-y-4 text-xs">
      {/* Upload Zone */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <label className="flex-1 w-full border-2 border-dashed border-[#e5e1d8] hover:border-[#5a5a40] bg-[#f6f3ec] hover:bg-[#ece8df] rounded-xl p-3.5 text-center cursor-pointer transition flex flex-col items-center justify-center gap-1.5 shadow-2xs">
          <Upload size={22} className="text-[#5a5a40]" />
          <span className="text-xs font-bold text-[#3d3d3d]">
            Adicionar Artes &amp; Imagens (Você pode adicionar várias!)
          </span>
          <span className="text-[10px] text-[#8a8578]">
            Selecione PNG, JPG, Aquarelas, Ilustrações ou Texturas
          </span>
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleAddImages(e.target.files)}
          />
        </label>
      </div>

      {/* Layers List */}
      {artLayers.length > 0 && (
        <div className="bg-[#f6f3ec] p-3 rounded-xl border border-[#e5e1d8] space-y-3">
          <div className="flex items-center justify-between border-b border-[#e5e1d8] pb-2">
            <div className="flex items-center gap-1.5 font-bold text-[#5a5a40] uppercase tracking-wider text-[11px]">
              <Layers size={15} />
              <span>Camadas de Artes ({artLayers.length})</span>
            </div>
            <span className="text-[10px] text-[#8a8578] font-medium">
              A camada mais alta fica no topo
            </span>
          </div>

          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {displayLayers.map((layer, idx) => {
              const isSelected = layer.id === design.selectedArtLayerId;
              return (
                <div
                  key={layer.id}
                  onClick={() => setDesign((prev) => ({ ...prev, selectedArtLayerId: layer.id }))}
                  className={`p-2.5 rounded-xl border transition flex items-center justify-between gap-2 cursor-pointer ${
                    isSelected
                      ? 'bg-white border-[#5a5a40] shadow-2xs ring-2 ring-[#5a5a40]/20'
                      : 'bg-[#fffdf9] border-[#e5e1d8] hover:bg-[#ece8df]'
                  }`}
                >
                  {/* Thumbnail & Title */}
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <img
                      src={layer.url}
                      alt={layer.name}
                      className="w-9 h-9 object-cover rounded-lg border border-[#e5e1d8] bg-white shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-[#3d3d3d] truncate text-xs">{layer.name}</div>
                      <div className="flex items-center gap-2 text-[10px] text-[#8a8578]">
                        <span>Opacidade: {Math.round(layer.opacity * 100)}%</span>
                        <span>•</span>
                        <span className="capitalize">{layer.blendMode}</span>
                        {layer.fadeEdge !== 'none' && (
                          <>
                            <span>•</span>
                            <span className="text-amber-700 font-medium">Borda Suave</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions & Reordering */}
                  <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => updateLayer(layer.id, { visible: !layer.visible })}
                      className={`p-1.5 rounded-lg border transition ${
                        layer.visible
                          ? 'text-[#5a5a40] bg-[#f6f3ec] border-[#e5e1d8]'
                          : 'text-gray-400 bg-gray-100 border-gray-200'
                      }`}
                      title={layer.visible ? 'Ocultar Camada' : 'Mostrar Camada'}
                    >
                      {layer.visible ? <Eye size={14} /> : <EyeOff size={14} />}
                    </button>

                    <button
                      onClick={() => handleMoveLayer(layer.id, 'up')}
                      disabled={idx === 0}
                      className="p-1.5 text-[#5a5a40] hover:bg-[#ece8df] disabled:opacity-30 rounded-lg border border-[#e5e1d8]"
                      title="Mover Para Cima (Frente)"
                    >
                      <ArrowUp size={14} />
                    </button>

                    <button
                      onClick={() => handleMoveLayer(layer.id, 'down')}
                      disabled={idx === displayLayers.length - 1}
                      className="p-1.5 text-[#5a5a40] hover:bg-[#ece8df] disabled:opacity-30 rounded-lg border border-[#e5e1d8]"
                      title="Mover Para Baixo (Fundo)"
                    >
                      <ArrowDown size={14} />
                    </button>

                    <button
                      onClick={() => handleDuplicateLayer(layer)}
                      className="p-1.5 text-[#5a5a40] hover:bg-[#ece8df] rounded-lg border border-[#e5e1d8]"
                      title="Duplicar Camada"
                    >
                      <Copy size={14} />
                    </button>

                    <button
                      onClick={() => handleDeleteLayer(layer.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg border border-red-200"
                      title="Excluir Camada"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Selected Layer Properties Editor */}
      {selectedLayer && (
        <div className="bg-[#fffdf9] p-4 rounded-xl border-2 border-[#5a5a40]/30 space-y-4 shadow-2xs">
          <div className="flex items-center justify-between border-b border-[#e5e1d8] pb-2">
            <span className="font-bold text-[#5a5a40] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
              <Sliders size={14} />
              Ajustes &amp; Efeitos: <span className="text-[#3d3d3d] normal-case">{selectedLayer.name}</span>
            </span>
            <input
              type="text"
              value={selectedLayer.name}
              onChange={(e) => updateLayer(selectedLayer.id, { name: e.target.value })}
              className="px-2 py-0.5 border border-[#e5e1d8] rounded-lg text-xs font-semibold max-w-[140px] focus:outline-none focus:border-[#5a5a40]"
              placeholder="Nome da arte"
            />
          </div>

          {/* 1. ESMAECER A IMAGEM (Opacidade Geral) */}
          <div className="space-y-1.5 bg-[#f6f3ec] p-3 rounded-xl border border-[#e5e1d8]">
            <div className="flex justify-between font-bold text-[#3d3d3d]">
              <span>Esmaecer Imagem (Transparência/Opacidade)</span>
              <span className="text-[#5a5a40] font-mono">{Math.round(selectedLayer.opacity * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.02"
              value={selectedLayer.opacity}
              onChange={(e) => updateLayer(selectedLayer.id, { opacity: Number(e.target.value) })}
              className="w-full accent-[#5a5a40]"
            />
            <span className="text-[10px] text-[#8a8578] block">
              Deslize para a esquerda para esmaecer suavemente a imagem no fundo
            </span>
          </div>

          {/* 2. JUNTAR UMA NA OUTRA (Modos de Mesclagem / Fusão) */}
          <div className="space-y-1.5 bg-[#f6f3ec] p-3 rounded-xl border border-[#e5e1d8]">
            <div className="flex justify-between font-bold text-[#3d3d3d]">
              <span>Juntar com Outras Artes (Modo de Mesclagem)</span>
              <Sparkles size={14} className="text-amber-600" />
            </div>
            <select
              value={selectedLayer.blendMode}
              onChange={(e) => updateLayer(selectedLayer.id, { blendMode: e.target.value as BlendMode })}
              className="w-full p-2 bg-white border border-[#e5e1d8] rounded-lg font-bold text-xs focus:outline-none focus:border-[#5a5a40]"
            >
              <option value="normal">Normal (Sem mesclagem)</option>
              <option value="multiply">Multiplicar (Ótimo para aquarelas e fundos)</option>
              <option value="screen">Tela / Brilho (Destaca partes claras)</option>
              <option value="overlay">Sobrepor (Fusão dinâmica de cores)</option>
              <option value="darken">Escurecer (Mistura tons escuros)</option>
              <option value="lighten">Clarear (Mistura tons claros)</option>
            </select>
            <span className="text-[10px] text-[#8a8578] block">
              Permite fundir ilustrações com papéis de parede e texturas sem cortar os fundos brancos
            </span>
          </div>

          {/* 3. ESMAECER PARTE DA IMAGEM (Bordas Suaves e Degradê de Esmaecimento) */}
          <div className="space-y-2 bg-[#f6f3ec] p-3 rounded-xl border border-[#e5e1d8]">
            <div className="flex justify-between font-bold text-[#3d3d3d]">
              <span>Esmaecer Parte da Imagem (Bordas Suaves)</span>
              <span className="text-[#5a5a40] font-mono">{selectedLayer.fadeAmount}%</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[11px]">
              {[
                { id: 'none', label: '🚫 Nenhum' },
                { id: 'radial', label: '⭕ Centro Suave' },
                { id: 'vignette', label: '🖼️ Vinheta' },
                { id: 'linear-top', label: '⬆️ Esmaecer Topo' },
                { id: 'linear-bottom', label: '⬇️ Esmaecer Base' },
                { id: 'linear-left', label: '⬅️ Esmaecer Esq.' },
                { id: 'linear-right', label: '➡️ Esmaecer Dir.' }
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => updateLayer(selectedLayer.id, { fadeEdge: f.id as FadeEdgeEffect })}
                  className={`px-2 py-1.5 rounded-lg font-bold text-center border transition ${
                    selectedLayer.fadeEdge === f.id
                      ? 'bg-[#5a5a40] text-white border-[#5a5a40] shadow-2xs'
                      : 'bg-white text-[#5a564d] border-[#e5e1d8] hover:bg-[#ece8df]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {selectedLayer.fadeEdge !== 'none' && (
              <div className="pt-2">
                <div className="flex justify-between font-semibold text-[11px] mb-1">
                  <span>Intensidade do Esmaecimento das Bordas</span>
                  <span>{selectedLayer.fadeAmount}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="100"
                  value={selectedLayer.fadeAmount}
                  onChange={(e) => updateLayer(selectedLayer.id, { fadeAmount: Number(e.target.value) })}
                  className="w-full accent-[#5a5a40]"
                />
              </div>
            )}
          </div>

          {/* 4. POSIÇÃO, ESCALA E ROTAÇÃO */}
          <div className="space-y-3 bg-[#f6f3ec] p-3 rounded-xl border border-[#e5e1d8]">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#3d3d3d]">Posição &amp; Dimensões</span>
              <button
                onClick={() =>
                  updateLayer(selectedLayer.id, {
                    x: 0,
                    y: 0,
                    scale: 100,
                    rotation: 0,
                    flipH: false,
                    flipV: false
                  })
                }
                className="text-[10px] font-bold text-[#8a8578] hover:text-[#3d3d3d] underline"
              >
                Centralizar / Resetar
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between font-semibold mb-1">
                  <span>Zoom / Escala</span>
                  <span>{selectedLayer.scale}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="400"
                  value={selectedLayer.scale}
                  onChange={(e) => updateLayer(selectedLayer.id, { scale: Number(e.target.value) })}
                  className="w-full accent-[#5a5a40]"
                />
              </div>

              <div>
                <div className="flex justify-between font-semibold mb-1">
                  <span>Rotação</span>
                  <span>{selectedLayer.rotation}°</span>
                </div>
                <input
                  type="range"
                  min="-180"
                  max="180"
                  value={selectedLayer.rotation}
                  onChange={(e) => updateLayer(selectedLayer.id, { rotation: Number(e.target.value) })}
                  className="w-full accent-[#5a5a40]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="font-semibold block mb-1">Deslocamento X (mm)</span>
                <input
                  type="number"
                  value={selectedLayer.x}
                  onChange={(e) => updateLayer(selectedLayer.id, { x: Number(e.target.value) })}
                  className="w-full p-1.5 bg-white border border-[#e5e1d8] rounded-lg font-bold"
                />
              </div>
              <div>
                <span className="font-semibold block mb-1">Deslocamento Y (mm)</span>
                <input
                  type="number"
                  value={selectedLayer.y}
                  onChange={(e) => updateLayer(selectedLayer.id, { y: Number(e.target.value) })}
                  className="w-full p-1.5 bg-white border border-[#e5e1d8] rounded-lg font-bold"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={() => updateLayer(selectedLayer.id, { flipH: !selectedLayer.flipH })}
                className={`flex-1 py-1.5 rounded-lg border font-bold transition flex items-center justify-center gap-1.5 ${
                  selectedLayer.flipH
                    ? 'bg-[#5a5a40] text-white border-[#5a5a40]'
                    : 'bg-white text-[#5a564d] border-[#e5e1d8] hover:bg-[#ece8df]'
                }`}
              >
                <FlipHorizontal size={14} />
                <span>Espelhar H</span>
              </button>

              <button
                onClick={() => updateLayer(selectedLayer.id, { flipV: !selectedLayer.flipV })}
                className={`flex-1 py-1.5 rounded-lg border font-bold transition flex items-center justify-center gap-1.5 ${
                  selectedLayer.flipV
                    ? 'bg-[#5a5a40] text-white border-[#5a5a40]'
                    : 'bg-white text-[#5a564d] border-[#e5e1d8] hover:bg-[#ece8df]'
                }`}
              >
                <FlipVertical size={14} />
                <span>Espelhar V</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
