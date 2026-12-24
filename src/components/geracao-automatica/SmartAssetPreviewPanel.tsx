import React, { useState } from 'react';
import { AssetItem, AssetCategory, CreativeDirectorBrief } from '../../core/pipeline/types';
import { globalSmartAssetLibrary } from '../../core/pipeline/module2_AssetLibrary';
import { generateAssetComponent } from '../../core/pipeline/module3_AssetGenerator';
import {
  Sparkles,
  CheckCircle2,
  RefreshCw,
  Eye,
  Layers,
  X,
  Wand2,
  Library,
  ArrowRightLeft,
  Check,
  Search,
  Tag,
} from 'lucide-react';

interface SmartAssetPreviewPanelProps {
  brief: CreativeDirectorBrief;
  selectedAssets: AssetItem[];
  onUpdateAsset: (category: AssetCategory, newAsset: AssetItem) => void;
  onConfirmAll: () => void;
  isConfirmed: boolean;
}

export const SmartAssetPreviewPanel: React.FC<SmartAssetPreviewPanelProps> = ({
  brief,
  selectedAssets,
  onUpdateAsset,
  onConfirmAll,
  isConfirmed,
}) => {
  const [swappingCategory, setSwappingCategory] = useState<AssetCategory | null>(null);
  const [zoomedAsset, setZoomedAsset] = useState<AssetItem | null>(null);
  const [isGeneratingNew, setIsGeneratingNew] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Open swap modal for a specific category
  const handleOpenSwapModal = (category: AssetCategory) => {
    setSwappingCategory(category);
    setSearchQuery('');
  };

  // Select an alternative asset from library
  const handleSelectAlternativeAsset = (asset: AssetItem) => {
    if (swappingCategory) {
      onUpdateAsset(swappingCategory, asset);
      setSwappingCategory(null);
    }
  };

  // Generate new asset via Module 3 (AI Generator)
  const handleRegenerateAsset = async (category: AssetCategory) => {
    setIsGeneratingNew(category);
    try {
      const newAsset = await generateAssetComponent(brief, category);
      globalSmartAssetLibrary.saveAsset(newAsset);
      onUpdateAsset(category, newAsset);
    } catch (err) {
      console.error('Erro ao gerar novo elemento por IA:', err);
    } finally {
      setIsGeneratingNew(null);
    }
  };

  // Filter library assets for swapping
  const libraryAssetsForCategory = swappingCategory
    ? globalSmartAssetLibrary.getAllAssets().filter((a) => {
        const matchesCategory = a.category === swappingCategory;
        const matchesSearch =
          !searchQuery ||
          a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          a.theme.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (a.tags && a.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())));
        return matchesCategory && matchesSearch;
      })
    : [];

  return (
    <div className="bg-stone-900/90 border border-amber-500/30 rounded-3xl p-6 shadow-2xl backdrop-blur-md space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-800 pb-5">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-amber-400">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-lg font-serif font-bold text-stone-100">
                Prévia de Elementos da Biblioteca Inteligente
              </h3>
              <span
                className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full border transition-all ${
                  isConfirmed
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                }`}
              >
                {isConfirmed ? '✓ Elementos Confirmados' : 'Aguardando Confirmação'}
              </span>
            </div>
            <p className="text-xs text-stone-400 mt-0.5">
              Confirme ou substitua os elementos visuais isolados (fundos, molduras, personagens) carregados da Biblioteca Inteligente.
            </p>
          </div>
        </div>

        <button
          onClick={onConfirmAll}
          className={`flex items-center space-x-2 px-5 py-2.5 text-xs font-bold rounded-xl transition-all shadow-lg cursor-pointer ${
            isConfirmed
              ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
              : 'bg-amber-500 hover:bg-amber-400 text-stone-950 font-extrabold shadow-amber-500/20'
          }`}
        >
          {isConfirmed ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              <span>Elementos Confirmados na Coleção</span>
            </>
          ) : (
            <>
              <Check className="w-4 h-4" />
              <span>Confirmar Escolhas da IA</span>
            </>
          )}
        </button>
      </div>

      {/* Assets Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {selectedAssets.map((asset) => {
          const isGeneratingThis = isGeneratingNew === asset.category;

          return (
            <div
              key={asset.id}
              className="bg-stone-950/80 border border-stone-800 hover:border-amber-500/40 rounded-2xl p-4 flex flex-col justify-between transition-all duration-200 group"
            >
              {/* Category Pill & Source */}
              <div className="flex items-center justify-between mb-3">
                <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-md bg-stone-800 text-amber-400 border border-stone-700">
                  {asset.category}
                </span>
                <span className="text-[10px] text-stone-500 flex items-center gap-1">
                  {asset.source === 'library' ? (
                    <>
                      <Library className="w-3 h-3 text-stone-400" />
                      Acervo
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-3 h-3 text-pink-400" />
                      IA (Módulo 3)
                    </>
                  )}
                </span>
              </div>

              {/* Preview Thumbnail Box */}
              <div className="w-full h-36 bg-stone-900 rounded-xl border border-stone-800/80 flex items-center justify-center p-3 relative overflow-hidden group-hover:border-stone-700 transition">
                {/* Transparency pattern for isolated asset preview */}
                <div
                  className="absolute inset-0 opacity-10 pointer-events-none"
                  style={{
                    backgroundImage:
                      'radial-gradient(#ffffff 1px, transparent 1px), radial-gradient(#ffffff 1px, #1c1917 1px)',
                    backgroundSize: '16px 16px',
                    backgroundPosition: '0 0, 8px 8px',
                  }}
                />

                {isGeneratingThis ? (
                  <div className="text-center space-y-2 z-10">
                    <Wand2 className="w-6 h-6 text-pink-400 animate-spin mx-auto" />
                    <p className="text-[10px] text-pink-300 font-semibold">Sintetizando por IA...</p>
                  </div>
                ) : asset.imageUrl ? (
                  <img
                    src={asset.imageUrl}
                    alt={asset.name}
                    className="max-h-full max-w-full object-contain filter drop-shadow-md group-hover:scale-105 transition-transform duration-300 z-10"
                  />
                ) : (
                  <Layers className="w-8 h-8 text-stone-600 z-10" />
                )}

                {/* Quick Zoom Overlay Button */}
                <button
                  onClick={() => setZoomedAsset(asset)}
                  className="absolute top-2 right-2 p-1.5 bg-stone-950/80 hover:bg-stone-900 text-stone-300 rounded-lg opacity-0 group-hover:opacity-100 transition z-20 cursor-pointer"
                  title="Ampliar Elemento"
                >
                  <Eye className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Info */}
              <div className="mt-3 space-y-1">
                <h4 className="text-xs font-bold text-stone-200 line-clamp-1 group-hover:text-amber-300 transition-colors">
                  {asset.name}
                </h4>
                <div className="flex items-center justify-between text-[10px] text-stone-400">
                  <span className="capitalize">Estilo: {asset.style || 'Aquarela'}</span>
                  {asset.palette && asset.palette.length > 0 && (
                    <div className="flex items-center space-x-1">
                      {asset.palette.slice(0, 3).map((hex, idx) => (
                        <span
                          key={idx}
                          className="w-2.5 h-2.5 rounded-full border border-stone-700"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-stone-800">
                <button
                  onClick={() => handleOpenSwapModal(asset.category)}
                  className="flex items-center justify-center space-x-1 py-1.5 px-2 bg-stone-800 hover:bg-stone-700 text-stone-200 text-[11px] font-semibold rounded-lg transition cursor-pointer"
                  title="Substituir por outro elemento da biblioteca"
                >
                  <ArrowRightLeft className="w-3 h-3 text-amber-400" />
                  <span>Trocar</span>
                </button>

                <button
                  onClick={() => handleRegenerateAsset(asset.category)}
                  disabled={isGeneratingThis}
                  className="flex items-center justify-center space-x-1 py-1.5 px-2 bg-pink-500/10 hover:bg-pink-500/20 text-pink-300 text-[11px] font-semibold rounded-lg border border-pink-500/20 transition cursor-pointer disabled:opacity-50"
                  title="Gerar nova variação com IA"
                >
                  <RefreshCw className={`w-3 h-3 ${isGeneratingThis ? 'animate-spin' : ''}`} />
                  <span>Gerar IA</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* SWAP ASSET MODAL */}
      {swappingCategory && (
        <div className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-stone-900 border border-stone-800 rounded-3xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="p-5 border-b border-stone-800 flex items-center justify-between bg-stone-950/50">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400">
                  <Library className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-serif font-bold text-stone-100">
                    Selecione um elemento de "{swappingCategory}" na Biblioteca
                  </h3>
                  <p className="text-xs text-stone-400">
                    Escolha um gráfico alternativo para substituir o elemento atual da coleção.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSwappingCategory(null)}
                className="p-2 text-stone-400 hover:text-stone-100 hover:bg-stone-800 rounded-xl transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Filter Search */}
            <div className="p-4 border-b border-stone-800 bg-stone-900/50 flex items-center">
              <div className="relative w-full">
                <Search className="w-4 h-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={`Buscar em ${swappingCategory} por nome ou tag...`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl pl-9 pr-3 py-2 text-xs text-stone-200 placeholder-stone-500 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {/* Assets Selection Grid */}
            <div className="p-5 overflow-y-auto flex-1">
              {libraryAssetsForCategory.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <Library className="w-10 h-10 text-stone-600 mx-auto" />
                  <p className="text-xs text-stone-400">
                    Nenhum elemento adicional encontrado para a categoria "{swappingCategory}".
                  </p>
                  <button
                    onClick={() => {
                      const cat = swappingCategory;
                      setSwappingCategory(null);
                      handleRegenerateAsset(cat);
                    }}
                    className="inline-flex items-center space-x-2 px-4 py-2 bg-pink-500 hover:bg-pink-400 text-stone-950 text-xs font-bold rounded-xl transition cursor-pointer"
                  >
                    <Wand2 className="w-4 h-4" />
                    <span>Gerar Novo Elemento por IA (Módulo 3)</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {libraryAssetsForCategory.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => handleSelectAlternativeAsset(item)}
                      className="bg-stone-950 border border-stone-800 hover:border-amber-500 rounded-2xl p-3 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 group flex flex-col justify-between"
                    >
                      <div className="w-full h-28 bg-stone-900 rounded-xl flex items-center justify-center p-2 mb-2 relative overflow-hidden">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform"
                          />
                        ) : (
                          <Layers className="w-6 h-6 text-stone-600" />
                        )}
                      </div>

                      <div>
                        <h4 className="text-xs font-bold text-stone-200 group-hover:text-amber-300 transition-colors line-clamp-1">
                          {item.name}
                        </h4>
                        <p className="text-[10px] text-stone-400">Tema: {item.theme}</p>
                      </div>

                      <div className="mt-3 pt-2 border-t border-stone-800/80 flex items-center justify-between text-[10px] text-amber-400 font-semibold">
                        <span>Selecionar Este</span>
                        <Check className="w-3.5 h-3.5 group-hover:scale-125 transition-transform" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ZOOM MODAL */}
      {zoomedAsset && (
        <div className="fixed inset-0 z-50 bg-stone-950/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-stone-900 border border-stone-800 rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-stone-800 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                  {zoomedAsset.category}
                </span>
                <h3 className="text-base font-serif font-bold text-stone-100 mt-1">
                  {zoomedAsset.name}
                </h3>
              </div>
              <button
                onClick={() => setZoomedAsset(null)}
                className="p-2 text-stone-400 hover:text-stone-100 rounded-xl transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="w-full h-72 bg-stone-950 rounded-2xl flex items-center justify-center p-6 border border-stone-800 relative">
              <img
                src={zoomedAsset.imageUrl}
                alt={zoomedAsset.name}
                className="max-h-full max-w-full object-contain filter drop-shadow-xl"
              />
            </div>

            <div className="flex items-center justify-between text-xs text-stone-400">
              <span>Estilo: {zoomedAsset.style}</span>
              <span>Tema: {zoomedAsset.theme}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
