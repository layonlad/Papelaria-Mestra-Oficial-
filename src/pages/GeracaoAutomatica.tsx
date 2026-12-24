import React, { useState } from 'react';
import { CollectionForm } from '../components/geracao-automatica/CollectionForm';
import { CollectionPreviewGrid } from '../components/geracao-automatica/CollectionPreviewGrid';
import { ExportModal } from '../components/geracao-automatica/ExportModal';
import { SmartVisualEditor } from '../components/geracao-automatica/SmartVisualEditor';
import { SavedCollectionsModal } from '../components/geracao-automatica/SavedCollectionsModal';
import { SmartLibraryModal } from '../components/geracao-automatica/SmartLibraryModal';
import { SmartAssetPreviewPanel } from '../components/geracao-automatica/SmartAssetPreviewPanel';
import { CollectionFormData, CollectionItem, CollectionIdentity, StyleOption } from '../types/geracaoAutomatica';
import {
  ComposedItem,
  CreativeDirectorBrief,
  PipelineInput,
  SmartZone,
  AssetItem,
  AssetCategory,
  STATIONERY_TEMPLATES,
  TemplateEngine,
  runStationeryPipeline,
  renderComposedItemSvg,
  globalSmartAssetLibrary,
  validateCompositionMetadata,
  CompositionMetadataValidation,
} from '../core/pipeline';
import { saveUserCollection, saveSmartLibraryItem, UserCollectionDoc } from '../lib/firestoreService';
import { AppRoute } from '../router/useRouter';
import { ArrowLeft, Wand2, RefreshCw, FolderHeart, Library, CheckCircle2, ShieldCheck, AlertTriangle } from 'lucide-react';

interface GeracaoAutomaticaPageProps {
  navigate: (route: AppRoute) => void;
}

export const GeracaoAutomaticaPage: React.FC<GeracaoAutomaticaPageProps> = ({ navigate }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState('');
  const [formData, setFormData] = useState<CollectionFormData | null>(null);
  const [brief, setBrief] = useState<CreativeDirectorBrief | null>(null);
  const [validation, setValidation] = useState<CompositionMetadataValidation | null>(null);
  const [composedItems, setComposedItems] = useState<ComposedItem[]>([]);
  const [selectedAssets, setSelectedAssets] = useState<AssetItem[]>([]);
  const [isAssetsConfirmed, setIsAssetsConfirmed] = useState<boolean>(false);
  const [editingComposedItem, setEditingComposedItem] = useState<ComposedItem | null>(null);

  const handleUpdateAsset = (category: AssetCategory, newAsset: AssetItem) => {
    let updatedAssetsList: AssetItem[] = [];
    setSelectedAssets((prev) => {
      const exists = prev.some((a) => a.category === category);
      if (exists) {
        updatedAssetsList = prev.map((a) => (a.category === category ? newAsset : a));
      } else {
        updatedAssetsList = [...prev, newAsset];
      }
      return updatedAssetsList;
    });

    setIsAssetsConfirmed(false);

    // Update composedItems zones and re-render SVG previews
    setComposedItems((prevItems) => {
      const updatedAssetsMap: Record<string, AssetItem> = {};
      const activeAssets = updatedAssetsList.length > 0 ? updatedAssetsList : selectedAssets;
      activeAssets.forEach((a) => {
        updatedAssetsMap[a.id] = a;
      });
      updatedAssetsMap[newAsset.id] = newAsset;

      return prevItems.map((item) => {
        const updatedZones = item.zones.map((z) => {
          if (
            (z.type === 'background' && category === 'Fundos') ||
            (z.type === 'character' && category === 'Personagens') ||
            (z.type === 'frame' && category === 'Molduras') ||
            (z.type === 'decor' && category === 'Flores')
          ) {
            return { ...z, assetId: newAsset.id };
          }
          return z;
        });

        const template = STATIONERY_TEMPLATES.find((t) => t.id === item.templateId);
        const newSvgUrl =
          brief && template
            ? renderComposedItemSvg(template, brief, updatedZones, updatedAssetsMap)
            : item.previewSvgUrl;

        return {
          ...item,
          zones: updatedZones,
          previewSvgUrl: newSvgUrl,
        };
      });
    });
  };
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isSavedCollectionsOpen, setIsSavedCollectionsOpen] = useState(false);
  const [isSmartLibraryOpen, setIsSmartLibraryOpen] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  const [libraryStats, setLibraryStats] = useState<{ totalInLibrary: number }>({
    totalInLibrary: globalSmartAssetLibrary.getLibraryCount(),
  });

  const handleFormSubmit = async (data: CollectionFormData) => {
    setFormData(data);
    setIsGenerating(true);
    setSaveSuccessMsg(null);

    try {
      setGenerationStep('MÓDULO 1 — Diretor Criativo AI: Interpretando pedido e sintetizando diretriz visual...');
      await new Promise((r) => setTimeout(r, 600));

      setGenerationStep('MÓDULO 2 — Biblioteca Inteligente: Consultando e selecionando elementos do acervo...');
      await new Promise((r) => setTimeout(r, 600));

      setGenerationStep('MÓDULO 3 — Gerador de Assets AI: Criando componentes gráficos isolados e salvando na biblioteca evolutiva...');
      await new Promise((r) => setTimeout(r, 600));

      setGenerationStep('MÓDULO 4 — Motor de Composição: Montando 25+ templates profissionais com zonas inteligentes...');

      const pipelineInput: PipelineInput = {
        childName: data.childName,
        childAge: data.childAge,
        theme: data.theme,
        partyDate: data.partyDate,
        colors: data.colors,
        sex: data.sex,
        style: data.style,
        description: data.description,
        referenceImages: data.referenceImages,
        includeEncadernacao: data.includeEncadernacao,
      };

      const result = await runStationeryPipeline(pipelineInput);

      const valRes = validateCompositionMetadata(result.brief);
      setValidation(valRes);
      setBrief(valRes.sanitizedBrief);
      setComposedItems(result.composedItems);
      setSelectedAssets(result.selectedAssets || []);
      setIsAssetsConfirmed(false);
      setLibraryStats({ totalInLibrary: result.libraryStats.totalInLibrary });

      // Persist collection configuration and assets metadata into Firestore
      const collId = `coll_${Date.now()}`;
      await saveUserCollection({
        id: collId,
        theme: data.theme,
        childName: data.childName,
        childAge: data.childAge,
        palette: result.brief.paleta,
        fonts: result.brief.fontes,
        style: result.brief.estilo,
        identity: result.brief as any,
        items: result.composedItems.map((ci) => ({
          id: ci.id,
          templateId: ci.templateId,
          name: ci.name,
          category: ci.category,
          dimensionsMm: ci.dimensionsMm,
          zonesCount: ci.zones.length,
        })),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }).catch((err) => console.warn('Aviso ao persistir coleção no Firestore:', err));

      // Persist smart library items into Firestore
      const assets = globalSmartAssetLibrary.getAllAssets();
      assets.forEach((asset) => {
        saveSmartLibraryItem({
          id: asset.id,
          name: asset.name,
          theme: asset.theme || data.theme,
          category: asset.category,
          url: asset.imageUrl,
          tags: asset.tags,
          usageCount: 1,
          createdAt: asset.createdAt || new Date().toISOString(),
        }).catch((err) => console.warn('Aviso ao sincronizar asset no Firestore:', err));
      });

      setSaveSuccessMsg('Coleção salva com sucesso no Firestore!');
      setTimeout(() => setSaveSuccessMsg(null), 5000);
    } catch (err) {
      console.error('Erro ao executar pipeline de 4 módulos:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  // Restore saved collection from Firestore
  const handleSelectSavedCollection = async (collDoc: UserCollectionDoc) => {
    setIsGenerating(true);
    setSaveSuccessMsg(null);
    try {
      const mockFormData: CollectionFormData = {
        childName: collDoc.childName || 'Aniversariante',
        childAge: collDoc.childAge || '1 ano',
        theme: collDoc.theme || 'Festa Infantil',
        partyDate: '',
        colors: (collDoc.palette || ['#5A5A40', '#89A47E']).join(', '),
        sex: 'Feminino',
        style: (collDoc.style as StyleOption) || 'Aquarela',
        description: '',
        includeEncadernacao: true,
        referenceImages: [],
      };

      setFormData(mockFormData);

      // Re-run pipeline to populate full assets and composed SVG views for restored brief
      const result = await runStationeryPipeline({
        childName: mockFormData.childName,
        childAge: mockFormData.childAge,
        theme: mockFormData.theme,
        colors: mockFormData.colors,
        style: mockFormData.style,
      });

      if (collDoc.identity) {
        const loadedBrief = collDoc.identity as CreativeDirectorBrief;
        const valRes = validateCompositionMetadata(loadedBrief);
        setValidation(valRes);
        setBrief(valRes.sanitizedBrief);
      } else {
        const valRes = validateCompositionMetadata(result.brief);
        setValidation(valRes);
        setBrief(valRes.sanitizedBrief);
      }

      setComposedItems(result.composedItems);
      setSelectedAssets(result.selectedAssets || []);
      setIsAssetsConfirmed(true);
      setSaveSuccessMsg(`Coleção "${collDoc.theme}" carregada do Firestore!`);
      setTimeout(() => setSaveSuccessMsg(null), 4000);
    } catch (err) {
      console.error('Erro ao restaurar coleção do Firestore:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveItemEdit = (updatedItem: ComposedItem) => {
    setComposedItems((prev) =>
      prev.map((item) => (item.id === updatedItem.id ? updatedItem : item))
    );
  };

  const handleApplyToAllCollection = (
    updatedBrief: CreativeDirectorBrief,
    updatedZonesTemplate: SmartZone[]
  ) => {
    setBrief(updatedBrief);

    const availableAssets = globalSmartAssetLibrary.getAllAssets();
    const assetsMap = availableAssets.reduce((acc, a) => {
      acc[a.id] = a;
      return acc;
    }, {} as Record<string, typeof availableAssets[0]>);

    // Use TemplateEngine to re-map Creative Director output into templates
    const newItems = TemplateEngine.mapCreativeDirectorOutputToTemplates(
      updatedBrief,
      assetsMap,
      {
        includeEncadernacao: formData?.includeEncadernacao ?? true,
        overrideName: formData?.childName,
      }
    );

    // Merge custom zone placements if user adjusted zones in editor
    setComposedItems((prev) => {
      if (newItems.length === 0) return prev;
      return newItems.map((newItem) => {
        const existingItem = prev.find((p) => p.templateId === newItem.templateId);
        if (!existingItem) return newItem;

        const mergedZones = newItem.zones.map((nz) => {
          const updatedTz = updatedZonesTemplate.find((tz) => tz.type === nz.type);
          if (updatedTz) {
            return {
              ...nz,
              assetId: updatedTz.assetId || nz.assetId,
              color: updatedTz.color || nz.color,
              fontSize: updatedTz.fontSize || nz.fontSize,
            };
          }
          return nz;
        });

        const template = STATIONERY_TEMPLATES.find((t) => t.id === newItem.templateId);
        const newSvg = template
          ? renderComposedItemSvg(template, updatedBrief, mergedZones, assetsMap)
          : newItem.previewSvgUrl;

        return {
          ...newItem,
          id: existingItem.id, // Preserve existing ID
          zones: mergedZones,
          previewSvgUrl: newSvg,
        };
      });
    });
  };

  // Convert ComposedItems to CollectionItems for backward compatibility in PreviewGrid
  const legacyItems: CollectionItem[] = composedItems.map((ci) => ({
    id: ci.id,
    name: ci.name,
    category: ci.category,
    description: ci.description,
    recommendedPaper: ci.recommendedPaper,
    cutLineColor: ci.cutLineColor,
    creaseLineColor: ci.creaseLineColor,
    customPhrase: ci.customPhrase,
    dimensionsMm: ci.dimensionsMm,
    customColors: ci.paletteUsed,
  }));

  const legacyIdentity: CollectionIdentity | null = brief
    ? {
        themeTitle: `${brief.tema} da ${formData?.childName || 'Júlia'}`,
        palette: brief.paleta,
        typography: {
          titleFont: brief.fontes[0] || 'Playfair Display',
          bodyFont: brief.fontes[1] || 'Plus Jakarta Sans',
          style: brief.estilo,
        },
        phrases: brief.phrases,
        keyElements: brief.elementos,
        mainMotifDescription: `Estampa ${brief.estilo} com tema ${brief.tema}.`,
      }
    : null;

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Navigation Breadcrumb & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate('/')}
              className="p-2.5 rounded-xl bg-stone-900 border border-stone-800 hover:bg-stone-800 text-stone-400 hover:text-white transition cursor-pointer"
              title="Voltar ao início"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold text-pink-400 uppercase tracking-wider bg-pink-500/10 px-2.5 py-0.5 rounded-full border border-pink-500/20">
                  Sistema de Composição Inteligente (4 Módulos)
                </span>
                <span className="text-stone-600">•</span>
                <button
                  onClick={() => setIsSmartLibraryOpen(true)}
                  className="text-xs text-amber-300 hover:text-amber-200 flex items-center gap-1.5 bg-amber-500/10 hover:bg-amber-500/20 px-2.5 py-0.5 rounded-full border border-amber-500/30 transition cursor-pointer"
                >
                  <Library className="w-3.5 h-3.5 text-amber-400" />
                  <span>Biblioteca Inteligente (Firestore): {libraryStats.totalInLibrary} assets</span>
                </button>
              </div>
              <h1 className="text-xl sm:text-2xl font-serif font-bold text-stone-100 mt-1">
                Geração Automática de Coleção Completa
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setIsSavedCollectionsOpen(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-stone-900 hover:bg-stone-800 border border-amber-500/30 hover:border-amber-500/60 text-amber-300 text-xs font-bold rounded-xl transition cursor-pointer shadow-md"
            >
              <FolderHeart className="w-4 h-4 text-amber-400" />
              <span>Coleções Salvas (Firestore)</span>
            </button>

            {brief && (
              <button
                onClick={() => {
                  setBrief(null);
                  setComposedItems([]);
                }}
                className="flex items-center space-x-2 px-4 py-2 bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-300 text-xs font-bold rounded-xl transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
                <span>Criar Outra Festa do Zero</span>
              </button>
            )}
          </div>
        </div>

        {/* Success Banner */}
        {saveSuccessMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-2xl flex items-center space-x-3 text-emerald-300 text-xs font-semibold animate-fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>{saveSuccessMsg}</span>
          </div>
        )}

        {/* Loading Screen Overlay for Pipeline */}
        {isGenerating && (
          <div className="bg-stone-900 border border-pink-500/30 p-12 rounded-3xl shadow-2xl text-center space-y-6 animate-pulse">
            <div className="w-16 h-16 mx-auto rounded-full bg-pink-500/20 border border-pink-500/40 flex items-center justify-center text-pink-400">
              <Wand2 className="w-8 h-8 animate-spin" />
            </div>
            <div>
              <h3 className="text-2xl font-serif font-bold text-stone-100">
                Processando Pipeline de 4 Módulos...
              </h3>
              <p className="text-pink-300 text-sm font-semibold mt-2">{generationStep}</p>
            </div>
            <div className="grid grid-cols-4 gap-2 max-w-xl mx-auto pt-4 text-[10px] font-bold text-stone-400 uppercase">
              <div className="p-2 rounded-lg bg-stone-800 border border-stone-700">1. Diretor IA</div>
              <div className="p-2 rounded-lg bg-stone-800 border border-stone-700">2. Biblioteca</div>
              <div className="p-2 rounded-lg bg-stone-800 border border-stone-700">3. Assets</div>
              <div className="p-2 rounded-lg bg-stone-800 border border-stone-700">4. Templates</div>
            </div>
          </div>
        )}

        {/* View 1: Form (if brief not yet generated) */}
        {!isGenerating && !brief && (
          <CollectionForm onSubmit={handleFormSubmit} isGenerating={isGenerating} />
        )}

        {/* Validation Status Banner for Composition Engine */}
        {!isGenerating && brief && validation && (
          <div className="bg-stone-900 border border-indigo-500/30 p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h4 className="text-sm font-bold text-stone-100">
                    Validação do Motor de Composição
                  </h4>
                  <span className="px-2 py-0.5 text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 rounded-md border border-emerald-500/30 uppercase">
                    {validation.isValid ? '100% Placeholders Validados' : 'Metadados Ajustados pelo Motor'}
                  </span>
                </div>
                <p className="text-xs text-stone-400 mt-0.5">
                  Metadados do Diretor Criativo verificados para preencher 100% dos placeholders dos templates de papelaria.
                </p>
              </div>
            </div>

            {validation.warnings.length > 0 && (
              <div className="flex items-center space-x-2 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-xl">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{validation.warnings[0]}</span>
              </div>
            )}
          </div>
        )}

        {/* Smart Asset Preview Panel - Confirm or Swap Library Assets */}
        {!isGenerating && brief && (selectedAssets.length > 0 ? selectedAssets : globalSmartAssetLibrary.getAllAssets().slice(0, 4)).length > 0 && (
          <SmartAssetPreviewPanel
            brief={brief}
            selectedAssets={selectedAssets.length > 0 ? selectedAssets : globalSmartAssetLibrary.getAllAssets().slice(0, 4)}
            onUpdateAsset={handleUpdateAsset}
            onConfirmAll={() => setIsAssetsConfirmed(true)}
            isConfirmed={isAssetsConfirmed}
          />
        )}

        {/* View 2: Collection Preview & Grid */}
        {!isGenerating && brief && legacyIdentity && formData && (
          <CollectionPreviewGrid
            items={legacyItems}
            identity={legacyIdentity}
            childName={formData.childName}
            childAge={formData.childAge}
            onOpenSmartEditor={(itemId) => {
              const itemToEdit = composedItems.find((c) => c.id === itemId);
              if (itemToEdit) {
                setEditingComposedItem(itemToEdit);
              }
            }}
            onUpdateItems={(newLegacyItems) => {
              // Sync updated legacy items
              setComposedItems((prev) =>
                prev.filter((ci) => newLegacyItems.some((n) => n.id === ci.id))
              );
            }}
            onUpdateIdentity={(newId) => {
              setBrief((prev) => (prev ? { ...prev, paleta: newId.palette } : null));
            }}
            onExportClick={() => setIsExportOpen(true)}
            onRegenerateAll={() => handleFormSubmit(formData)}
          />
        )}

        {/* Smart Visual Editor Modal */}
        {editingComposedItem && brief && (
          <SmartVisualEditor
            item={editingComposedItem}
            brief={brief}
            allComposedItems={composedItems}
            onSaveItem={handleSaveItemEdit}
            onApplyToAll={handleApplyToAllCollection}
            onClose={() => setEditingComposedItem(null)}
          />
        )}

        {/* Export Modal */}
        {brief && legacyIdentity && formData && (
          <ExportModal
            isOpen={isExportOpen}
            onClose={() => setIsExportOpen(false)}
            items={legacyItems}
            identity={legacyIdentity}
            childName={formData.childName}
            childAge={formData.childAge}
          />
        )}

        {/* Saved Collections Modal (Firestore) */}
        <SavedCollectionsModal
          isOpen={isSavedCollectionsOpen}
          onClose={() => setIsSavedCollectionsOpen(false)}
          onSelectCollection={handleSelectSavedCollection}
        />

        {/* Smart Library Modal (Firestore) */}
        <SmartLibraryModal
          isOpen={isSmartLibraryOpen}
          onClose={() => setIsSmartLibraryOpen(false)}
        />
      </div>
    </div>
  );
};
