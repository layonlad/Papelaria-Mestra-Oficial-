import React, { useEffect, useState } from 'react';
import { listUsuarioColecoesWithState, removeUsuarioColecaoWithState, UserCollectionDoc } from '../../services/dbService';
import { FolderHeart, Trash2, Calendar, Sparkles, X, ArrowRight, Loader2, WifiOff, AlertTriangle } from 'lucide-react';

interface SavedCollectionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCollection: (coll: UserCollectionDoc) => void;
}

export const SavedCollectionsModal: React.FC<SavedCollectionsModalProps> = ({
  isOpen,
  onClose,
  onSelectCollection,
}) => {
  const [collections, setCollections] = useState<UserCollectionDoc[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isFallback, setIsFallback] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const loadCollections = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await listUsuarioColecoesWithState();
      setCollections(res.data);
      setErrorMsg(res.error);
      setIsFallback(res.isFallback);
    } catch (err) {
      console.error('Erro ao buscar coleções do Firestore:', err);
      setErrorMsg('Erro inesperado ao consultar o banco de dados Firestore.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadCollections();
    }
  }, [isOpen]);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!confirm('Tem certeza que deseja excluir esta coleção salva no Firestore?')) return;

    setDeletingId(id);
    setActionFeedback(null);
    try {
      const result = await removeUsuarioColecaoWithState(id);
      if (result.success) {
        setCollections((prev) => prev.filter((c) => c.id !== id));
        setActionFeedback({ message: 'Coleção removida com sucesso.', type: 'success' });
      } else {
        setActionFeedback({
          message: result.error || 'Falha ao remover a coleção do banco de dados.',
          type: 'error',
        });
      }
    } catch (err) {
      console.error('Erro ao excluir coleção:', err);
      setActionFeedback({ message: 'Erro inesperado ao comunicar remoção ao Firestore.', type: 'error' });
    } finally {
      setDeletingId(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-stone-900 border border-stone-800 rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-stone-800 flex items-center justify-between bg-stone-900/50">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-amber-400">
              <FolderHeart className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-serif font-bold text-stone-100">
                Coleções Salvas no Firestore
              </h2>
              <p className="text-xs text-stone-400">
                Acesse o histórico e os projetos completos salvos na nuvem do seu ateliê.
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

        {/* Action Feedback Notification */}
        {actionFeedback && (
          <div
            className={`px-6 py-2 border-b flex items-center justify-between text-xs ${
              actionFeedback.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/20 text-rose-300'
            }`}
          >
            <span>{actionFeedback.message}</span>
            <button
              onClick={() => setActionFeedback(null)}
              className="text-xs underline hover:opacity-80"
            >
              Fechar
            </button>
          </div>
        )}

        {/* Visual Error / Offline Fallback Banner */}
        {(errorMsg || isFallback) && (
          <div className="px-6 py-2.5 bg-amber-500/10 border-b border-amber-500/20 flex items-center justify-between text-xs text-amber-300">
            <div className="flex items-center space-x-2">
              <WifiOff className="w-4 h-4 shrink-0 text-amber-400" />
              <span>
                {errorMsg ? errorMsg : 'Aviso do Firestore: Exibindo coleção local de fallback offline.'}
              </span>
            </div>
            <button
              onClick={loadCollections}
              disabled={loading}
              className="px-2.5 py-1 text-[11px] font-semibold bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40 rounded-lg transition"
            >
              Reconectar
            </button>
          </div>
        )}

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {loading ? (
            <div className="py-20 text-center space-y-3">
              <Loader2 className="w-8 h-8 text-amber-400 animate-spin mx-auto" />
              <p className="text-xs text-stone-400">Carregando dados sincronizados do Firestore...</p>
            </div>
          ) : collections.length === 0 ? (
            <div className="py-16 text-center space-y-3 border-2 border-dashed border-stone-800 rounded-2xl">
              <FolderHeart className="w-12 h-12 text-stone-600 mx-auto" />
              <p className="text-sm font-semibold text-stone-300">Nenhuma coleção salva encontrada</p>
              <p className="text-xs text-stone-500 max-w-md mx-auto">
                Gere uma nova coleção completa e ela será automaticamente salva no banco de dados Firestore para persistência.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {collections.map((coll) => (
                <div
                  key={coll.id}
                  onClick={() => {
                    onSelectCollection(coll);
                    onClose();
                  }}
                  className="group cursor-pointer bg-stone-800/80 border border-stone-700/80 hover:border-amber-500/50 rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-md bg-amber-500/10 text-amber-300 border border-amber-500/20">
                        {coll.theme || 'Tema Personalizado'}
                      </span>
                      <button
                        onClick={(e) => handleDelete(e, coll.id)}
                        disabled={deletingId === coll.id}
                        className="p-1.5 text-stone-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition cursor-pointer"
                        title="Excluir do Firestore"
                      >
                        {deletingId === coll.id ? (
                          <Loader2 className="w-4 h-4 animate-spin text-rose-400" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    <h3 className="text-lg font-serif font-bold text-stone-100 group-hover:text-amber-300 transition-colors">
                      {coll.childName ? `${coll.theme} - ${coll.childName}` : coll.theme}
                    </h3>
                    {coll.childAge && (
                      <p className="text-xs text-stone-400 mt-0.5">Aniversariante: {coll.childName} ({coll.childAge})</p>
                    )}

                    {/* Color Palette Preview */}
                    {coll.palette && coll.palette.length > 0 && (
                      <div className="flex items-center space-x-1.5 mt-3">
                        <span className="text-[10px] text-stone-400 mr-1">Paleta:</span>
                        {coll.palette.map((hex, idx) => (
                          <span
                            key={idx}
                            className="w-4 h-4 rounded-full border border-stone-700 shadow-sm"
                            style={{ backgroundColor: hex }}
                            title={hex}
                          />
                        ))}
                      </div>
                    )}

                    <div className="flex items-center justify-between text-[11px] text-stone-500 mt-4 pt-3 border-t border-stone-700/50">
                      <div className="flex items-center space-x-1">
                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                        <span>{coll.items?.length || 0} itens salvos</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{new Date(coll.createdAt).toLocaleDateString('pt-BR')}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-xs font-semibold text-amber-400 group-hover:text-amber-300">
                    <span>Abrir e Editar Coleção</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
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
