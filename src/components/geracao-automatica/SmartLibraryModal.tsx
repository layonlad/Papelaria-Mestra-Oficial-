import React, { useEffect, useState } from 'react';
import { getBibliotecaItemsWithState, SmartLibraryItemDoc } from '../../services/dbService';
import { Library, Search, Tag, X, Loader2, Sparkles, Filter, AlertTriangle, WifiOff } from 'lucide-react';

interface SmartLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SmartLibraryModal: React.FC<SmartLibraryModalProps> = ({ isOpen, onClose }) => {
  const [items, setItems] = useState<SmartLibraryItemDoc[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isFallback, setIsFallback] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const loadItems = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await getBibliotecaItemsWithState();
      setItems(res.data);
      setErrorMsg(res.error);
      setIsFallback(res.isFallback);
    } catch (err) {
      console.error('Erro ao buscar itens da Biblioteca Inteligente:', err);
      setErrorMsg('Falha inesperada ao conectar com a Biblioteca Inteligente.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadItems();
    }
  }, [isOpen]);

  const categories = Array.from(new Set(items.map((item) => item.category))).filter(Boolean);

  const filteredItems = items.filter((item) => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch =
      !searchQuery ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.theme.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.tags && item.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())));
    return matchesCategory && matchesSearch;
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-stone-900 border border-stone-800 rounded-3xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-stone-800 flex items-center justify-between bg-stone-900/50">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-pink-500/10 border border-pink-500/20 rounded-2xl text-pink-400">
              <Library className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-xl font-serif font-bold text-stone-100">
                  Biblioteca Inteligente (Módulo 3 - Firestore)
                </h2>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-pink-500/20 text-pink-300 rounded-md border border-pink-500/30">
                  {items.length} elementos
                </span>
              </div>
              <p className="text-xs text-stone-400">
                Acervo evolutivo de elementos gráficos isolados reutilizáveis pelo motor de composição.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-stone-100 hover:bg-stone-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Visual Error / Offline Fallback Banner */}
        {(errorMsg || isFallback) && (
          <div className="px-6 py-2.5 bg-amber-500/10 border-b border-amber-500/20 flex items-center justify-between text-xs text-amber-300">
            <div className="flex items-center space-x-2">
              <WifiOff className="w-4 h-4 shrink-0 text-amber-400" />
              <span>
                {errorMsg ? errorMsg : 'Aviso do Firestore: Exibindo catálogo local de fallback offline.'}
              </span>
            </div>
            <button
              onClick={loadItems}
              disabled={loading}
              className="px-2.5 py-1 text-[11px] font-semibold bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40 rounded-lg transition"
            >
              Reconectar
            </button>
          </div>
        )}

        {/* Filter Controls */}
        <div className="p-4 border-b border-stone-800 bg-stone-950/50 flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar elemento por nome, tema ou tag..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-stone-900 border border-stone-800 rounded-xl pl-9 pr-3 py-2 text-xs text-stone-200 placeholder-stone-500 focus:outline-none focus:border-pink-500"
            />
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
            <Filter className="w-3.5 h-3.5 text-stone-500 shrink-0" />
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-pink-500 text-stone-950 font-bold'
                  : 'bg-stone-800 text-stone-400 hover:text-stone-200'
              }`}
            >
              Todos ({items.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer capitalize ${
                  selectedCategory === cat
                    ? 'bg-pink-500 text-stone-950 font-bold'
                    : 'bg-stone-800 text-stone-400 hover:text-stone-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Assets Grid */}
        <div className="p-6 overflow-y-auto flex-1">
          {loading ? (
            <div className="py-20 text-center space-y-3">
              <Loader2 className="w-8 h-8 text-pink-400 animate-spin mx-auto" />
              <p className="text-xs text-stone-400">Carregando acervo da Biblioteca Inteligente...</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="py-16 text-center space-y-3 border-2 border-dashed border-stone-800 rounded-2xl">
              <Library className="w-12 h-12 text-stone-600 mx-auto" />
              <p className="text-sm font-semibold text-stone-300">Nenhum elemento encontrado</p>
              <p className="text-xs text-stone-500 max-w-md mx-auto">
                Quando você gerar novas coleções com o Módulo 3, os elementos recortados e isolados serão gravados no Firestore automaticamente.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-stone-800/80 border border-stone-700/80 rounded-2xl p-3 flex flex-col justify-between hover:border-pink-500/50 transition-all duration-200 group"
                >
                  <div className="w-full h-28 bg-stone-950/60 rounded-xl flex items-center justify-center p-2 mb-2 overflow-hidden relative">
                    {item.url ? (
                      <img
                        src={item.url}
                        alt={item.name}
                        className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <Sparkles className="w-8 h-8 text-stone-600" />
                    )}
                    <span className="absolute top-1 right-1 px-1.5 py-0.5 text-[9px] font-bold bg-stone-900/90 text-stone-300 rounded border border-stone-700 capitalize">
                      {item.category}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-stone-200 line-clamp-1 group-hover:text-pink-300 transition-colors">
                      {item.name}
                    </h4>
                    <p className="text-[10px] text-stone-400">Tema: {item.theme}</p>

                    {item.tags && item.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {item.tags.slice(0, 2).map((tag, idx) => (
                          <span
                            key={idx}
                            className="text-[9px] bg-stone-900 text-stone-400 px-1.5 py-0.5 rounded flex items-center gap-0.5"
                          >
                            <Tag className="w-2.5 h-2.5 text-pink-400" />
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
