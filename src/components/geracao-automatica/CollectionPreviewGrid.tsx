import React, { useState } from 'react';
import { CollectionItem, CollectionIdentity, CollectionCategory } from '../../types/geracaoAutomatica';
import { ItemCard } from './ItemCard';
import { Search, Filter, Palette, Type, RefreshCw, Download, Sparkles, X, Check, Eye, Box, Sliders } from 'lucide-react';

interface CollectionPreviewGridProps {
  items: CollectionItem[];
  identity: CollectionIdentity;
  childName: string;
  childAge: string;
  onUpdateItems: (newItems: CollectionItem[]) => void;
  onUpdateIdentity: (newIdentity: CollectionIdentity) => void;
  onExportClick: () => void;
  onRegenerateAll: () => void;
  onOpenSmartEditor?: (itemId: string) => void;
}

const CATEGORIES: { id: 'Todos' | CollectionCategory; name: string }[] = [
  { id: 'Todos', name: 'Todos os Itens' },
  { id: 'Caixas', name: 'Caixas Personalizadas' },
  { id: 'Topos', name: 'Topos & Toppers' },
  { id: 'Adesivos', name: 'Adesivos & Rótulos' },
  { id: 'Papelaria', name: 'Papelaria & Decoração' },
  { id: 'Encadernacao', name: 'Encadernação & Cadernos' },
];

const PRESET_PALETTES = [
  { name: 'Rosa & Lilás', colors: ['#F472B6', '#C084FC', '#FDE047', '#A7F3D0', '#E0E7FF'] },
  { name: 'Azul & Ouro', colors: ['#38BDF8', '#818CF8', '#FACC15', '#93C5FD', '#F1F5F9'] },
  { name: 'Verde Sálvia & Kraft', colors: ['#86EFAC', '#A3E635', '#D97706', '#FEF08A', '#F5F5F4'] },
  { name: 'Sereia Encantada', colors: ['#C084FC', '#22D3EE', '#F472B6', '#E0E7FF', '#FEF08A'] },
  { name: 'Tons Terrosos', colors: ['#FB923C', '#F59E0B', '#B45309', '#FED7AA', '#FAFAF9'] },
];

const FONT_PRESETS = ['Playfair Display', 'Plus Jakarta Sans', 'Montserrat', 'Pacifico', 'Great Vibes'];

export const CollectionPreviewGrid: React.FC<CollectionPreviewGridProps> = ({
  items,
  identity,
  childName,
  childAge,
  onUpdateItems,
  onUpdateIdentity,
  onExportClick,
  onRegenerateAll,
  onOpenSmartEditor,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'Todos' | CollectionCategory>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingItem, setEditingItem] = useState<CollectionItem | null>(null);
  const [viewingDielineItem, setViewingDielineItem] = useState<CollectionItem | null>(null);
  const [showGlobalTweaks, setShowGlobalTweaks] = useState(false);

  // Filter items
  const filteredItems = items.filter((item) => {
    const matchesCategory = selectedCategory === 'Todos' || item.category === selectedCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleDeleteItem = (itemId: string) => {
    onUpdateItems(items.filter((i) => i.id !== itemId));
  };

  const handleRegenerateItem = (item: CollectionItem) => {
    const updated = items.map((i) => {
      if (i.id === item.id) {
        return {
          ...i,
          customPhrase: `Arte Exclusiva da ${childName} - ${childAge}`,
          customColors: [identity.palette[1], identity.palette[2], identity.palette[0]],
        };
      }
      return i;
    });
    onUpdateItems(updated);
  };

  const handleSaveItemEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    const updated = items.map((i) => (i.id === editingItem.id ? editingItem : i));
    onUpdateItems(updated);
    setEditingItem(null);
  };

  const handleApplyPalette = (palette: string[]) => {
    onUpdateIdentity({
      ...identity,
      palette,
    });
  };

  return (
    <div className="space-y-8">
      {/* Top Banner & Main Action Header */}
      <div className="bg-gradient-to-r from-stone-900 via-stone-850 to-stone-900 border border-stone-800 p-6 sm:p-8 rounded-3xl shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold mb-3">
            <Check className="w-3.5 h-3.5" />
            <span>Coleção Sintetizada com Sucesso • {items.length} Itens Gerados</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-100">
            {identity.themeTitle || `Festa da ${childName}`}
          </h2>
          <p className="text-stone-400 text-sm mt-1">
            Identidade visual consistente em todos os arquivos de corte, adesivos, topos e papelaria.
          </p>

          {/* Color Palette Display */}
          <div className="flex items-center space-x-3 mt-4">
            <span className="text-xs font-medium text-stone-400">Paleta Oficial:</span>
            <div className="flex space-x-1.5">
              {identity.palette.map((hex, idx) => (
                <div key={idx} className="w-6 h-6 rounded-full border border-stone-700 shadow-sm" style={{ backgroundColor: hex }} title={hex} />
              ))}
            </div>
            <span className="text-xs text-stone-500 italic">| Tipografia: {identity.typography.titleFont}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setShowGlobalTweaks(!showGlobalTweaks)}
            className="flex items-center space-x-2 px-4 py-3 bg-stone-800 hover:bg-stone-750 text-stone-200 border border-stone-700 text-xs font-bold rounded-2xl transition cursor-pointer"
          >
            <Sliders className="w-4 h-4 text-amber-400" />
            <span>Ajustes Globais</span>
          </button>

          <button
            onClick={onExportClick}
            className="flex items-center space-x-2 px-6 py-3.5 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-stone-950 text-sm font-bold rounded-2xl shadow-lg shadow-amber-500/20 transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Exportar Coleção Completa (ZIP)</span>
          </button>
        </div>
      </div>

      {/* Global Tweaks Bar Drawer */}
      {showGlobalTweaks && (
        <div className="bg-stone-900 border border-amber-500/30 p-6 rounded-3xl space-y-6 animate-fadeIn">
          <div className="flex items-center justify-between border-b border-stone-800 pb-4">
            <h3 className="text-base font-bold text-amber-300 flex items-center space-x-2">
              <Palette className="w-4 h-4" />
              <span>Ajustes Globais de Cores & Tipografia</span>
            </h3>
            <button onClick={() => setShowGlobalTweaks(false)} className="text-stone-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Palette Swapper */}
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase text-stone-300">
                Trocar Paleta Globalmente (Em todos os {items.length} itens):
              </label>
              <div className="flex flex-wrap gap-2">
                {PRESET_PALETTES.map((pal, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleApplyPalette(pal.colors)}
                    className="flex items-center space-x-2 p-2 bg-stone-950 hover:bg-stone-800 border border-stone-800 rounded-xl transition cursor-pointer"
                  >
                    <div className="flex space-x-1">
                      {pal.colors.slice(0, 3).map((c, i) => (
                        <div key={i} className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: c }} />
                      ))}
                    </div>
                    <span className="text-xs text-stone-300 font-medium">{pal.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Typography Switcher */}
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase text-stone-300">
                Tipografia Principal:
              </label>
              <div className="flex flex-wrap gap-2">
                {FONT_PRESETS.map((font) => (
                  <button
                    key={font}
                    onClick={() =>
                      onUpdateIdentity({
                        ...identity,
                        typography: { ...identity.typography, titleFont: font },
                      })
                    }
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition ${
                      identity.typography.titleFont === font
                        ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                        : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-white'
                    }`}
                  >
                    {font}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filter Tabs & Search Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-stone-900 p-4 rounded-2xl border border-stone-800">
        {/* Category Tabs */}
        <div className="flex items-center space-x-1 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
          {CATEGORIES.map((cat) => {
            const count = cat.id === 'Todos' ? items.length : items.filter((i) => i.category === cat.id).length;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer flex items-center space-x-1.5 ${
                  selectedCategory === cat.id
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                    : 'bg-stone-950/60 text-stone-400 hover:text-stone-200 hover:bg-stone-800 border border-transparent'
                }`}
              >
                <span>{cat.name}</span>
                <span className="px-1.5 py-0.2 rounded-full bg-stone-800 text-[10px] text-stone-400">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Search Bar */}
        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3 top-3 text-stone-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por nome do item..."
            className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl pl-9 pr-4 py-2 text-xs text-stone-100 placeholder-stone-600 focus:outline-none"
          />
        </div>
      </div>

      {/* Items Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredItems.map((item) => (
          <ItemCard
            key={item.id}
            item={item}
            identity={identity}
            childName={childName}
            childAge={childAge}
            onEdit={(it) => {
              if (onOpenSmartEditor) {
                onOpenSmartEditor(it.id);
              } else {
                setEditingItem(it);
              }
            }}
            onRegenerate={handleRegenerateItem}
            onDelete={handleDeleteItem}
            onView3D={(it) => setViewingDielineItem(it)}
          />
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center py-12 bg-stone-900/50 rounded-3xl border border-stone-800">
          <p className="text-stone-400 text-sm">Nenhum item encontrado nesta categoria ou busca.</p>
        </div>
      )}

      {/* Edit Item Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-stone-900 border border-stone-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-6 animate-scaleIn">
            <div className="flex items-center justify-between border-b border-stone-800 pb-4">
              <h3 className="text-lg font-bold text-stone-100 font-serif">Editar {editingItem.name}</h3>
              <button onClick={() => setEditingItem(null)} className="text-stone-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveItemEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-stone-400 mb-1">Nome do Item</label>
                <input
                  type="text"
                  value={editingItem.name}
                  onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-2.5 text-sm text-stone-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-stone-400 mb-1">Frase / Texto Personalizado</label>
                <input
                  type="text"
                  value={editingItem.customText || editingItem.customPhrase}
                  onChange={(e) => setEditingItem({ ...editingItem, customText: e.target.value })}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-2.5 text-sm text-stone-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-stone-400 mb-1">Papel Recomendado</label>
                <input
                  type="text"
                  value={editingItem.recommendedPaper}
                  onChange={(e) => setEditingItem({ ...editingItem, recommendedPaper: e.target.value })}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-2.5 text-sm text-stone-100"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-stone-800">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 text-xs font-bold text-stone-400 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold rounded-xl shadow-md"
                >
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Viewing Dieline & Vector Preview Modal */}
      {viewingDielineItem && (
        <div className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-stone-900 border border-stone-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-6 animate-scaleIn">
            <div className="flex items-center justify-between border-b border-stone-800 pb-4">
              <div>
                <h3 className="text-lg font-bold text-stone-100 font-serif">{viewingDielineItem.name}</h3>
                <p className="text-xs text-stone-400 mt-0.5">Faca estrutural vetorial com marcas de registro Silhouette Tipo 1</p>
              </div>
              <button onClick={() => setViewingDielineItem(null)} className="text-stone-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Simulated Dieline Diagram */}
            <div className="bg-stone-950 rounded-2xl p-6 border border-stone-800 flex flex-col items-center justify-center space-y-4">
              <svg viewBox="0 0 400 280" className="w-full max-h-72 drop-shadow-lg">
                {/* Silhouette Registration Marks */}
                <rect x="10" y="10" width="12" height="12" fill="#FFFFFF" />
                <path d="M 370 10 L 390 10 L 390 30" stroke="#FFFFFF" strokeWidth="3" fill="none" />
                <path d="M 10 250 L 10 270 L 30 270" stroke="#FFFFFF" strokeWidth="3" fill="none" />

                {/* Box outline - Cut lines */}
                <rect x="60" y="40" width="280" height="200" fill="none" stroke="#EF4444" strokeWidth="2.5" />

                {/* Crease fold lines */}
                <line x1="130" y1="40" x2="130" y2="240" stroke="#3B82F6" strokeWidth="2" strokeDasharray="6 4" />
                <line x1="200" y1="40" x2="200" y2="240" stroke="#3B82F6" strokeWidth="2" strokeDasharray="6 4" />
                <line x1="270" y1="40" x2="270" y2="240" stroke="#3B82F6" strokeWidth="2" strokeDasharray="6 4" />
                <line x1="60" y1="90" x2="340" y2="90" stroke="#3B82F6" strokeWidth="2" strokeDasharray="6 4" />
                <line x1="60" y1="190" x2="340" y2="190" stroke="#3B82F6" strokeWidth="2" strokeDasharray="6 4" />

                {/* Glue flap indicator */}
                <rect x="40" y="90" width="20" height="100" fill="#FFFFFF" opacity="0.15" stroke="#FFFFFF" strokeWidth="1" strokeDasharray="3 3" />
                <text x="50" y="145" fill="#FFFFFF" fontSize="9" textAnchor="middle" transform="rotate(-90 50 145)">ABA DE COLA</text>

                {/* Panel Labels */}
                <text x="95" y="140" fill="#A8A29E" fontSize="11" textAnchor="middle">PAINEL LATERAL</text>
                <text x="165" y="140" fill="#F5F5F4" fontSize="12" fontWeight="bold" textAnchor="middle">PAINEL FRONTAL</text>
                <text x="235" y="140" fill="#A8A29E" fontSize="11" textAnchor="middle">PAINEL LATERAL</text>
                <text x="305" y="140" fill="#A8A29E" fontSize="11" textAnchor="middle">PAINEL VERSO</text>
              </svg>

              {/* Legend */}
              <div className="flex items-center space-x-6 text-xs text-stone-300">
                <span className="flex items-center space-x-1">
                  <span className="w-3 h-0.5 bg-red-500 inline-block" />
                  <span>Corte (Red)</span>
                </span>
                <span className="flex items-center space-x-1">
                  <span className="w-3 h-0.5 bg-blue-500 border-b border-dashed inline-block" />
                  <span>Vinco (Blue)</span>
                </span>
                <span className="flex items-center space-x-1">
                  <span className="w-3 h-3 bg-white inline-block rounded-xs" />
                  <span>Marcas Registro (Tipo 1)</span>
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                onClick={() => setViewingDielineItem(null)}
                className="px-5 py-2.5 bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-bold rounded-xl"
              >
                Fechar Prévia
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
