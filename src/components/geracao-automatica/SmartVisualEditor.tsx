import React, { useState } from 'react';
import {
  ComposedItem,
  CreativeDirectorBrief,
  SmartZone,
  globalSmartAssetLibrary,
  renderComposedItemSvg,
} from '../../core/pipeline';
import {
  X,
  Palette,
  Type,
  Image as ImageIcon,
  Sparkles,
  Layers,
  Save,
  RefreshCw,
  Sliders,
  Check,
  CheckCircle,
} from 'lucide-react';

interface SmartVisualEditorProps {
  item: ComposedItem;
  brief: CreativeDirectorBrief;
  allComposedItems: ComposedItem[];
  onSaveItem: (updatedItem: ComposedItem) => void;
  onApplyToAll: (updatedBrief: CreativeDirectorBrief, updatedZonesTemplate: SmartZone[]) => void;
  onClose: () => void;
}

export const SmartVisualEditor: React.FC<SmartVisualEditorProps> = ({
  item,
  brief,
  allComposedItems,
  onSaveItem,
  onApplyToAll,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'zones' | 'palette' | 'text' | 'assets'>('zones');
  const [currentZones, setCurrentZones] = useState<SmartZone[]>(item.zones);
  const [currentBrief, setCurrentBrief] = useState<CreativeDirectorBrief>({ ...brief });
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(item.zones[0]?.id || null);
  const [savedNotification, setSavedNotification] = useState<string | null>(null);

  const availableAssets = globalSmartAssetLibrary.getAllAssets();
  const assetsMap = availableAssets.reduce((acc, a) => {
    acc[a.id] = a;
    return acc;
  }, {} as Record<string, typeof availableAssets[0]>);

  const currentPreviewSvg = renderComposedItemSvg(
    {
      id: item.templateId,
      name: item.name,
      category: item.category,
      description: item.description,
      dimensionsMm: item.dimensionsMm,
      recommendedPaper: item.recommendedPaper,
      cutLineColor: item.cutLineColor,
      creaseLineColor: item.creaseLineColor,
      defaultPhrase: item.customPhrase,
      zones: currentZones,
      hasCutLine: true,
      hasCreaseLine: true,
    },
    currentBrief,
    currentZones,
    assetsMap
  );

  const selectedZone = currentZones.find((z) => z.id === selectedZoneId);

  const updateZone = (zoneId: string, patch: Partial<SmartZone>) => {
    setCurrentZones((prev) =>
      prev.map((z) => (z.id === zoneId ? { ...z, ...patch } : z))
    );
  };

  const handlePaletteChange = (index: number, newColor: string) => {
    const newPal = [...currentBrief.paleta];
    newPal[index] = newColor;
    setCurrentBrief((prev) => ({ ...prev, paleta: newPal }));
  };

  const handleSaveCurrentOnly = () => {
    const updated: ComposedItem = {
      ...item,
      zones: currentZones,
      paletteUsed: currentBrief.paleta,
      fontsUsed: currentBrief.fontes,
      previewSvgUrl: currentPreviewSvg,
    };
    onSaveItem(updated);
    setSavedNotification('Alterações salvas exclusivamente para este item!');
    setTimeout(() => setSavedNotification(null), 3000);
  };

  const handleApplyToAllCollection = () => {
    onApplyToAll(currentBrief, currentZones);
    setSavedNotification('Alterações aplicadas com sucesso a toda a coleção!');
    setTimeout(() => setSavedNotification(null), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-5xl w-full overflow-hidden shadow-2xl border border-stone-200 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 bg-stone-900 text-white flex items-center justify-between border-b border-stone-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-pink-500/20 text-pink-400 border border-pink-500/30">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight">Editor Inteligente Visual</h2>
              <p className="text-xs text-stone-400">
                Ajuste zonas, substitua personagens e fontes com propagação inteligente
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-stone-400 hover:text-white rounded-full hover:bg-stone-800 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Saved Toast */}
        {savedNotification && (
          <div className="bg-emerald-600 text-white px-6 py-2.5 text-sm font-semibold flex items-center justify-center gap-2 animate-fadeIn">
            <CheckCircle className="w-4 h-4" />
            {savedNotification}
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 overflow-hidden">
          {/* Left Canvas Preview (5 cols) */}
          <div className="lg:col-span-5 p-6 bg-stone-50 flex flex-col items-center justify-center border-b lg:border-b-0 lg:border-r border-stone-200">
            <div className="w-full max-w-[340px] aspect-square rounded-2xl bg-white p-3 shadow-lg border border-stone-200 overflow-hidden relative group">
              <img
                src={currentPreviewSvg}
                alt={item.name}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="mt-4 text-center">
              <span className="text-xs font-bold text-pink-600 uppercase tracking-widest px-3 py-1 bg-pink-50 rounded-full border border-pink-100">
                {item.category}
              </span>
              <h3 className="text-lg font-extrabold text-stone-800 mt-1">{item.name}</h3>
              <p className="text-xs text-stone-500 mt-0.5">{item.dimensionsMm}</p>
            </div>
          </div>

          {/* Right Editing Panel (7 cols) */}
          <div className="lg:col-span-7 flex flex-col flex-1 overflow-hidden">
            {/* Tabs */}
            <div className="flex border-b border-stone-200 bg-stone-100/80 p-2 gap-1 overflow-x-auto">
              <button
                onClick={() => setActiveTab('zones')}
                className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition ${
                  activeTab === 'zones'
                    ? 'bg-white text-stone-900 shadow-sm border border-stone-200'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
                }`}
              >
                <Layers className="w-4 h-4 text-pink-500" />
                Zonas & Elementos
              </button>
              <button
                onClick={() => setActiveTab('palette')}
                className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition ${
                  activeTab === 'palette'
                    ? 'bg-white text-stone-900 shadow-sm border border-stone-200'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
                }`}
              >
                <Palette className="w-4 h-4 text-purple-500" />
                Cores & Paleta
              </button>
              <button
                onClick={() => setActiveTab('text')}
                className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition ${
                  activeTab === 'text'
                    ? 'bg-white text-stone-900 shadow-sm border border-stone-200'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
                }`}
              >
                <Type className="w-4 h-4 text-blue-500" />
                Textos & Tipografia
              </button>
            </div>

            {/* Tab Body */}
            <div className="flex-1 p-6 overflow-y-auto">
              {/* Tab: Zonas & Elementos */}
              {activeTab === 'zones' && (
                <div className="space-y-6">
                  <div>
                    <label className="text-xs font-bold text-stone-500 uppercase tracking-wider block mb-2">
                      Selecione uma Zona Inteligente para Editar:
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {currentZones.map((z) => (
                        <button
                          key={z.id}
                          onClick={() => setSelectedZoneId(z.id)}
                          className={`p-3 rounded-xl text-left border text-xs font-bold flex items-center justify-between transition ${
                            selectedZoneId === z.id
                              ? 'bg-pink-50 border-pink-500 text-pink-700 shadow-sm'
                              : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
                          }`}
                        >
                          <span className="capitalize">{z.type}</span>
                          {selectedZoneId === z.id && <Check className="w-4 h-4 text-pink-600" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  {selectedZone && (
                    <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-4">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-stone-700">
                        Ajustes da Zona: <span className="text-pink-600">{selectedZone.type}</span>
                      </h4>

                      {/* Position & Size Sliders */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs text-stone-600 font-semibold block mb-1">
                            Posição X ({selectedZone.x}%)
                          </label>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={selectedZone.x}
                            onChange={(e) =>
                              updateZone(selectedZone.id, { x: Number(e.target.value) })
                            }
                            className="w-full accent-pink-500"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-stone-600 font-semibold block mb-1">
                            Posição Y ({selectedZone.y}%)
                          </label>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={selectedZone.y}
                            onChange={(e) =>
                              updateZone(selectedZone.id, { y: Number(e.target.value) })
                            }
                            className="w-full accent-pink-500"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-stone-600 font-semibold block mb-1">
                            Largura ({selectedZone.width}%)
                          </label>
                          <input
                            type="range"
                            min="10"
                            max="100"
                            value={selectedZone.width}
                            onChange={(e) =>
                              updateZone(selectedZone.id, { width: Number(e.target.value) })
                            }
                            className="w-full accent-pink-500"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-stone-600 font-semibold block mb-1">
                            Altura ({selectedZone.height}%)
                          </label>
                          <input
                            type="range"
                            min="10"
                            max="100"
                            value={selectedZone.height}
                            onChange={(e) =>
                              updateZone(selectedZone.id, { height: Number(e.target.value) })
                            }
                            className="w-full accent-pink-500"
                          />
                        </div>
                      </div>

                      {/* Asset Swap Selector */}
                      {(selectedZone.type === 'character' ||
                        selectedZone.type === 'background' ||
                        selectedZone.type === 'frame' ||
                        selectedZone.type === 'decor') && (
                        <div>
                          <label className="text-xs font-bold text-stone-700 block mb-2">
                            Trocar Elemento da Biblioteca:
                          </label>
                          <div className="flex gap-2 overflow-x-auto pb-2">
                            {availableAssets
                              .filter((a) => {
                                if (selectedZone.type === 'character') return a.category === 'Personagens';
                                if (selectedZone.type === 'background') return a.category === 'Fundos';
                                if (selectedZone.type === 'frame') return a.category === 'Molduras';
                                return true;
                              })
                              .map((ast) => (
                                <button
                                  key={ast.id}
                                  onClick={() =>
                                    updateZone(selectedZone.id, { assetId: ast.id })
                                  }
                                  className={`p-1.5 rounded-xl border flex-shrink-0 w-16 h-16 bg-white overflow-hidden transition ${
                                    selectedZone.assetId === ast.id
                                      ? 'border-pink-500 ring-2 ring-pink-500/20'
                                      : 'border-stone-200 hover:border-stone-300'
                                  }`}
                                >
                                  <img
                                    src={ast.imageUrl}
                                    alt={ast.name}
                                    className="w-full h-full object-contain"
                                  />
                                </button>
                              ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Tab: Cores & Paleta */}
              {activeTab === 'palette' && (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-stone-700 mb-3">
                      Paleta de Cores do Projeto:
                    </h4>
                    <div className="grid grid-cols-5 gap-3">
                      {currentBrief.paleta.map((col, idx) => (
                        <div key={idx} className="flex flex-col items-center gap-1.5">
                          <input
                            type="color"
                            value={col}
                            onChange={(e) => handlePaletteChange(idx, e.target.value)}
                            className="w-12 h-12 rounded-xl cursor-pointer border border-stone-300 p-1 bg-white"
                          />
                          <span className="text-[10px] font-mono uppercase text-stone-500">{col}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Tab: Textos */}
              {activeTab === 'text' && (
                <div className="space-y-5">
                  {currentZones
                    .filter((z) => z.type === 'name' || z.type === 'age' || z.type === 'text')
                    .map((tz) => (
                      <div key={tz.id} className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
                        <label className="text-xs font-extrabold text-stone-700 uppercase tracking-wider block">
                          Texto: <span className="text-pink-600">{tz.type}</span>
                        </label>
                        <input
                          type="text"
                          value={tz.customText || ''}
                          placeholder="Digite o texto personalizado..."
                          onChange={(e) => updateZone(tz.id, { customText: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm font-medium focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 outline-none"
                        />
                        <div className="flex items-center gap-4">
                          <div className="flex-1">
                            <label className="text-xs text-stone-500 block mb-1">Tamanho Fonte ({tz.fontSize || 20}px)</label>
                            <input
                              type="range"
                              min="10"
                              max="60"
                              value={tz.fontSize || 20}
                              onChange={(e) => updateZone(tz.id, { fontSize: Number(e.target.value) })}
                              className="w-full accent-pink-500"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-stone-500 block mb-1">Cor Texto</label>
                            <input
                              type="color"
                              value={tz.color || '#1E1B4B'}
                              onChange={(e) => updateZone(tz.id, { color: e.target.value })}
                              className="w-9 h-9 rounded-lg border border-stone-300 p-0.5 cursor-pointer bg-white"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* Footer Action Bar */}
            <div className="p-4 bg-stone-100 border-t border-stone-200 flex items-center justify-between gap-3">
              <button
                onClick={handleSaveCurrentOnly}
                className="px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-stone-800 text-xs font-bold hover:bg-stone-50 transition flex items-center gap-2 shadow-sm"
              >
                <Save className="w-4 h-4 text-stone-600" />
                Salvar Somente Nesta Peça
              </button>

              <button
                onClick={handleApplyToAllCollection}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 text-white text-xs font-extrabold hover:from-pink-700 hover:to-purple-700 transition flex items-center gap-2 shadow-md shadow-pink-500/20"
              >
                <RefreshCw className="w-4 h-4" />
                Aplicar em Toda a Coleção ({allComposedItems.length} Peças)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
