import React, { useState, useEffect } from 'react';
import { DesignState, BoxType, PaperSizeId, DielineTemplate, TextLayer, ArtLayer } from '../types';
import { PAPER_SIZES, getFrontPanelCenter } from '../data/silhouetteGeometry';
import { export300DpiPng, exportSvg, exportDxf } from '../core/export';
import { PrintSheetCanvas } from './PrintSheetCanvas';
import { ArtLayersPanel } from './ArtLayersPanel';
import { generateSilhouetteSheetApi } from '../core/designer-ai/geminiClient';
import {
  Box,
  Sparkles,
  Download,
  Layers,
  Type,
  FileText,
  RotateCcw,
  Plus,
  Trash2,
  Maximize2,
  Printer,
  ChevronDown,
  ChevronUp,
  Move,
  Bold,
  Italic,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Palette,
  Eye,
  Scissors,
  Check,
  X,
  Upload,
  Copy,
  Sliders,
  HelpCircle,
  LayoutGrid,
  Wand2,
  Layers3
} from 'lucide-react';

interface MasterEditorLayoutProps {
  design: DesignState;
  setDesign: React.Dispatch<React.SetStateAction<DesignState>>;
  categoryTemplates: DielineTemplate[];
  categoryTitle: string;
  categorySubtitle: string;
  categoryIcon: React.ReactNode;
  badgeText?: string;
  badgeColorClass?: string;
  stylePresetDefault?: string;
  onGenerateAiPattern: () => Promise<void>;
  isGeneratingAi: boolean;
  aiError: string | null;
  onOpen3dModal?: () => void;
  onOpenGeneratorModal?: () => void;
  onOpenAnalysisModal?: () => void;
  onOpenPlotterGuide?: () => void;
  noticeBanner?: React.ReactNode;
}

export const MasterEditorLayout: React.FC<MasterEditorLayoutProps> = ({
  design,
  setDesign,
  categoryTemplates,
  categoryTitle,
  categorySubtitle,
  categoryIcon,
  badgeText = 'Editor Mestre',
  badgeColorClass = 'bg-[#89A47E]/10 text-[#89A47E] border-[#89A47E]/30',
  stylePresetDefault = 'aquarela',
  onGenerateAiPattern,
  isGeneratingAi,
  aiError,
  onOpen3dModal,
  onOpenGeneratorModal,
  onOpenAnalysisModal,
  onOpenPlotterGuide,
  noticeBanner
}) => {
  // Accordion state
  const [openSection, setOpenSection] = useState<'molde' | 'ia' | 'texto' | 'camadas' | 'exportar'>('molde');
  const [newText, setNewText] = useState('');

  // Variations state
  interface PatternVariation {
    id: string;
    title: string;
    stylePreset: string;
    styleLabel: string;
    badge: string;
    imageUrl: string;
  }

  const [variations, setVariations] = useState<PatternVariation[]>([]);
  const [isGeneratingVariations, setIsGeneratingVariations] = useState(false);
  const [variationsError, setVariationsError] = useState<string | null>(null);
  const [activeVariationId, setActiveVariationId] = useState<string | null>(null);

  const handleGenerateVariations = async () => {
    if (!design.geminiPrompt.trim()) return;
    setIsGeneratingVariations(true);
    setVariationsError(null);

    const currentTmpl = categoryTemplates.find((t) => t.id === design.boxType) || categoryTemplates[0];

    const variantConfigs = [
      {
        id: 'var_aquarela',
        title: 'Variação 1: Soft Aquarela',
        stylePreset: 'aquarela',
        styleLabel: 'Estilo Aquarela Delicada em Tons Suaves',
        badge: 'Aquarela',
      },
      {
        id: 'var_flat',
        title: 'Variação 2: Vetor Moderno',
        stylePreset: 'flat',
        styleLabel: 'Estilo Vetor Mínimo e Moderno com Formas Limpas',
        badge: 'Vetor Moderno',
      },
      {
        id: 'var_fofo',
        title: 'Variação 3: 3D Infantil / Fofo',
        stylePreset: 'fofo-3d',
        styleLabel: 'Estilo 3D Render Fofo e Ilustrativo Kawaii',
        badge: '3D Fofo',
      }
    ];

    try {
      const promises = variantConfigs.map((cfg) =>
        generateSilhouetteSheetApi({
          theme: design.geminiPrompt,
          boxTypeName: currentTmpl?.name || 'Caixa Personalizada',
          customPrompt: `${design.geminiPrompt} (${cfg.styleLabel})`,
          stylePreset: cfg.stylePreset,
          colors: {
            primary: design.primaryColor,
            secondary: design.secondaryColor,
            accent: design.accentColor,
            bg: design.bgColor
          }
        })
      );

      const results = await Promise.allSettled(promises);
      const newVariations: PatternVariation[] = [];

      results.forEach((res, index) => {
        const cfg = variantConfigs[index];
        if (res.status === 'fulfilled' && res.value.success && res.value.imageUrl) {
          newVariations.push({
            id: cfg.id,
            title: cfg.title,
            stylePreset: cfg.stylePreset,
            styleLabel: cfg.styleLabel,
            badge: cfg.badge,
            imageUrl: res.value.imageUrl
          });
        }
      });

      if (newVariations.length > 0) {
        setVariations(newVariations);
      } else {
        setVariationsError('Não foi possível gerar as variações no momento.');
      }
    } catch (err: any) {
      console.error('Erro ao gerar variações:', err);
      setVariationsError('Erro de comunicação ao gerar variações.');
    } finally {
      setIsGeneratingVariations(false);
    }
  };

  const handleSelectVariation = (variation: PatternVariation) => {
    setActiveVariationId(variation.id);
    setDesign((prev) => ({
      ...prev,
      customPatternImageUrl: variation.imageUrl,
      selectedLayerId: 'pattern',
      imgOffsetX: 0,
      imgOffsetY: 0,
      imgScale: 100,
      imgRotation: 0,
      imgFlipH: false
    }));
  };

  // Undo / Redo history state
  const [history, setHistory] = useState<DesignState[]>([design]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);

  // Sync history stack when design changes
  const recordHistory = (nextState: DesignState) => {
    setHistory((prevHistory) => {
      const sliced = prevHistory.slice(0, historyIndex + 1);
      if (sliced[sliced.length - 1] === nextState) return prevHistory;
      return [...sliced, nextState].slice(-25);
    });
    setHistoryIndex((prev) => Math.min(prev + 1, 24));
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const prevIdx = historyIndex - 1;
      setHistoryIndex(prevIdx);
      setDesign(history[prevIdx]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const nextIdx = historyIndex + 1;
      setHistoryIndex(nextIdx);
      setDesign(history[nextIdx]);
    }
  };

  const handleResetDesign = () => {
    const center = getFrontPanelCenter(design.boxType, design.paperSize, design.userScale);
    const resetState: DesignState = {
      ...design,
      imgOffsetX: 0,
      imgOffsetY: 0,
      imgScale: 100,
      imgRotation: 0,
      textLayers: design.textLayers.map((l, idx) => ({
        ...l,
        x: center.x,
        y: center.y + (idx === 0 ? -8 : idx === 1 ? 8 : (idx - 1) * 14)
      })),
      selectedLayerId: null
    };
    recordHistory(resetState);
    setDesign(resetState);
  };

  // Selection Listener: Automatically switch sidebar accordion to display only relevant properties when an element is selected
  useEffect(() => {
    if (!design.selectedLayerId) return;

    if (design.selectedLayerId === 'mold') {
      setOpenSection('molde');
    } else if (design.selectedLayerId === 'pattern') {
      setOpenSection('ia');
    } else if (
      design.selectedLayerId.startsWith('art_') ||
      (design.artLayers && design.artLayers.some((l) => l.id === design.selectedLayerId))
    ) {
      setOpenSection('camadas');
    } else if (
      design.selectedLayerId.startsWith('text_') ||
      design.textLayers.some((l) => l.id === design.selectedLayerId)
    ) {
      setOpenSection('texto');
    }
  }, [design.selectedLayerId, design.selectedArtLayerId, design.textLayers, design.artLayers]);

  const currentTemplate =
    categoryTemplates.find((t) => t.id === design.boxType) || categoryTemplates[0];

  const selectedTextLayer = design.textLayers.find((l) => l.id === design.selectedLayerId);
  const isPatternSelected = design.selectedLayerId === 'pattern';

  const handleSelectBoxType = (newBoxType: BoxType) => {
    const center = getFrontPanelCenter(newBoxType, design.paperSize, design.userScale);
    setDesign((prev) => ({
      ...prev,
      boxType: newBoxType,
      textLayers: prev.textLayers.map((layer, idx) => ({
        ...layer,
        x: center.x,
        y: center.y + (idx === 0 ? -8 : idx === 1 ? 8 : (idx - 1) * 14)
      }))
    }));
  };

  const handleAddTextLayer = () => {
    if (!newText.trim()) return;
    const center = getFrontPanelCenter(design.boxType, design.paperSize, design.userScale);
    const newLayer: TextLayer = {
      id: `text_${Date.now()}`,
      type: 'text',
      text: newText.trim(),
      fontFamily: "'Playfair Display', Georgia, serif",
      fontSize: 16,
      fill: design.primaryColor || '#3d3d3d',
      rotation: 0,
      bold: true,
      italic: false,
      stroke: true,
      strokeWidth: 1.5,
      x: center.x,
      y: center.y + (design.textLayers.length * 12)
    };

    setDesign((prev) => ({
      ...prev,
      textLayers: [...prev.textLayers, newLayer],
      selectedLayerId: newLayer.id
    }));
    setNewText('');
  };

  const handleUpdateSelectedText = (updates: Partial<TextLayer>) => {
    if (!design.selectedLayerId) return;
    setDesign((prev) => ({
      ...prev,
      textLayers: prev.textLayers.map((l) =>
        l.id === prev.selectedLayerId ? { ...l, ...updates } : l
      )
    }));
  };

  const handleDeleteSelectedText = () => {
    if (!design.selectedLayerId) return;
    setDesign((prev) => ({
      ...prev,
      textLayers: prev.textLayers.filter((l) => l.id !== prev.selectedLayerId),
      selectedLayerId: null
    }));
  };

  const handleDuplicateSelectedText = () => {
    if (!selectedTextLayer) return;
    const dupLayer: TextLayer = {
      ...selectedTextLayer,
      id: `text_${Date.now()}`,
      x: selectedTextLayer.x + 5,
      y: selectedTextLayer.y + 5
    };
    setDesign((prev) => ({
      ...prev,
      textLayers: [...prev.textLayers, dupLayer],
      selectedLayerId: dupLayer.id
    }));
  };

  const handleCenterSelectedText = (type: 'paper' | 'panel') => {
    if (!selectedTextLayer) return;
    if (type === 'paper') {
      const { w, h } = PAPER_SIZES[design.paperSize];
      handleUpdateSelectedText({ x: Math.round(w / 2), y: Math.round(h / 2) });
    } else {
      const center = getFrontPanelCenter(design.boxType, design.paperSize, design.userScale);
      handleUpdateSelectedText({ x: center.x, y: center.y });
    }
  };

  const handleNudgeSelectedText = (dx: number, dy: number) => {
    if (!selectedTextLayer) return;
    handleUpdateSelectedText({
      x: Math.round((selectedTextLayer.x + dx) * 10) / 10,
      y: Math.round((selectedTextLayer.y + dy) * 10) / 10
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setDesign((prev) => ({
            ...prev,
            customPatternImageUrl: event.target!.result as string,
            selectedLayerId: 'pattern'
          }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f2eb] text-[#3d3d3d] flex flex-col">
      {/* Category Sub-Header */}
      <div className="bg-[#fffdf9] border-b border-[#e5e1d8] px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xl bg-[#5A5A40]/10 text-[#5A5A40] border border-[#5A5A40]/20">
            {categoryIcon}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-serif font-bold text-[#3d3d3d]">
                {categoryTitle}
              </h1>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badgeColorClass}`}>
                {badgeText}
              </span>
            </div>
            <p className="text-xs text-[#8a8578]">
              {categorySubtitle}
            </p>
          </div>
        </div>

        {/* Quick Top Actions */}
        <div className="flex items-center gap-2">
          {onOpenPlotterGuide && (
            <button
              onClick={onOpenPlotterGuide}
              className="px-3 py-1.5 bg-white hover:bg-[#f5f2eb] text-[#5a564d] border border-[#e5e1d8] text-xs font-semibold rounded-xl shadow-2xs transition flex items-center gap-1.5"
            >
              <Scissors size={14} className="text-[#89A47E]" />
              <span className="hidden sm:inline">Guia Plotter</span>
            </button>
          )}

          {onOpenAnalysisModal && (
            <button
              onClick={onOpenAnalysisModal}
              className="px-3 py-1.5 bg-white hover:bg-[#f5f2eb] text-[#5a564d] border border-[#e5e1d8] text-xs font-semibold rounded-xl shadow-2xs transition flex items-center gap-1.5"
            >
              <FileText size={14} className="text-[#5A5A40]" />
              <span className="hidden sm:inline">Análise IA</span>
            </button>
          )}

          {onOpenGeneratorModal && (
            <button
              onClick={onOpenGeneratorModal}
              className="px-3.5 py-1.5 bg-[#89A47E] hover:bg-[#78936d] text-white text-xs font-bold rounded-xl shadow-xs transition flex items-center gap-1.5"
            >
              <Printer size={14} />
              <span>Exportar Silhouette</span>
            </button>
          )}
        </div>
      </div>

      {/* Notice Banner if provided */}
      {noticeBanner}

      {/* Main Workspace Layout (2 Columns: Canvas Left, Tools Right) */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-3 lg:p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">

        {/* LEFT COLUMN: Canvas Preview (Sticky, ~60-65% width) */}
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col space-y-3 lg:sticky lg:top-4 lg:h-[calc(100vh-80px)]">
          <PrintSheetCanvas
            design={design}
            setDesign={setDesign}
            onOpen3dModal={onOpen3dModal}
            canUndo={historyIndex > 0}
            canRedo={historyIndex < history.length - 1}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onResetDesign={handleResetDesign}
          />
        </div>

        {/* RIGHT COLUMN: Accordion Tool Panel (~35-40% width, internally scrollable) */}
        <div className="lg:col-span-5 xl:col-span-4 lg:h-[calc(100vh-80px)] lg:overflow-y-auto space-y-3 pr-1">

          {/* ACTIVE ELEMENT SELECTION HEADER */}
          <div className="bg-white border border-[#e5e1d8] rounded-2xl p-3 shadow-2xs flex items-center justify-between text-xs transition">
            <div className="flex items-center gap-2 overflow-hidden">
              <span className="w-2.5 h-2.5 rounded-full bg-[#89A47E] animate-pulse shrink-0" />
              <span className="font-semibold text-[#8a8578] shrink-0">Selecionado:</span>
              <span className="font-bold text-[#3d3d3d] bg-[#f5f2eb] px-2.5 py-0.5 rounded-lg border border-[#e5e1d8] truncate">
                {selectedTextLayer
                  ? `Texto: "${selectedTextLayer.text}"`
                  : isPatternSelected
                  ? 'Estampa / Fundo'
                  : `Molde: ${currentTemplate.name}`}
              </span>
            </div>

            {design.selectedLayerId && (
              <button
                type="button"
                onClick={() => setDesign((prev) => ({ ...prev, selectedLayerId: null }))}
                className="text-[11px] font-bold text-[#5A5A40] hover:text-[#3d3d3d] hover:underline shrink-0 ml-2"
              >
                Ver Molde
              </button>
            )}
          </div>

          {/* ACCORDION SECTION 1: MOLDE & PAPEL */}
          <div className={`bg-white border rounded-2xl overflow-hidden shadow-2xs transition-all ${
            openSection === 'molde' ? 'border-[#5A5A40] ring-1 ring-[#5A5A40]/20' : 'border-[#e5e1d8]'
          }`}>
            <button
              type="button"
              onClick={() => setOpenSection(openSection === 'molde' ? ('' as any) : 'molde')}
              className="w-full px-4 py-3 bg-[#fdfcf9] hover:bg-[#f8f6f2] flex items-center justify-between text-xs font-bold text-[#3d3d3d] border-b border-[#e5e1d8] transition"
            >
              <div className="flex items-center gap-2">
                <Box size={16} className="text-[#5A5A40]" />
                <span>1. Escolha do Molde & Papel</span>
              </div>
              {openSection === 'molde' ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>

            {openSection === 'molde' && (
              <div className="p-4 space-y-4 bg-white animate-fadeIn">
                {/* Miniature Grid of Box Types */}
                <div>
                  <label className="block text-xs font-semibold text-[#5a564d] mb-2">
                    Selecione o Molde ({categoryTemplates.length} disponíveis)
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {categoryTemplates.map((t) => {
                      const isSelected = t.id === design.boxType;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => handleSelectBoxType(t.id)}
                          className={`p-2.5 rounded-xl border text-left transition flex flex-col justify-between h-24 ${
                            isSelected
                              ? 'border-[#5A5A40] bg-[#5A5A40]/10 ring-2 ring-[#5A5A40]/30 font-bold'
                              : 'border-[#e5e1d8] bg-[#f8f6f2] hover:bg-[#ece8df]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <Box size={16} className={isSelected ? 'text-[#5A5A40]' : 'text-[#8a8578]'} />
                            {isSelected && <Check size={14} className="text-[#5A5A40]" />}
                          </div>
                          <div>
                            <p className="text-[11px] font-bold text-[#3d3d3d] line-clamp-1">{t.name}</p>
                            <p className="text-[9px] text-[#8a8578] line-clamp-1">{t.dimensions}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Paper Size Selector */}
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#e5e1d8]">
                  {(['A4', 'Carta', 'A3'] as PaperSizeId[]).map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setDesign({ ...design, paperSize: size })}
                      className={`py-2 px-1 text-center rounded-xl border text-xs font-bold transition ${
                        design.paperSize === size
                          ? 'bg-[#5A5A40] text-white border-[#5A5A40]'
                          : 'bg-[#f8f6f2] border-[#e5e1d8] text-[#5a564d] hover:bg-[#ece8df]'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ACCORDION SECTION 2: ESTAMPA & IA */}
          <div className={`bg-white border rounded-2xl overflow-hidden shadow-2xs transition-all ${
            openSection === 'ia' ? 'border-[#89A47E] ring-1 ring-[#89A47E]/20' : 'border-[#e5e1d8]'
          }`}>
            <button
              type="button"
              onClick={() => setOpenSection(openSection === 'ia' ? ('' as any) : 'ia')}
              className="w-full px-4 py-3 bg-[#fdfcf9] hover:bg-[#f8f6f2] flex items-center justify-between text-xs font-bold text-[#3d3d3d] border-b border-[#e5e1d8] transition"
            >
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-[#89A47E]" />
                <span>2. Designer IA & Estampa</span>
              </div>
              {openSection === 'ia' ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>

            {openSection === 'ia' && (
              <div className="p-4 space-y-3 bg-white animate-fadeIn">

                {/* DYNAMICALLY FOCUSED PATTERN ADJUSTMENT PANEL */}
                {isPatternSelected && (
                  <div className="bg-[#FAF6F0] border border-[#D97724]/40 rounded-xl p-3 space-y-2.5 mb-2 shadow-2xs">
                    <div className="flex items-center justify-between border-b border-[#e5e1d8] pb-1.5">
                      <span className="text-[11px] font-bold text-[#D97724] uppercase tracking-wider flex items-center gap-1">
                        <Sliders size={13} /> Propriedades da Estampa
                      </span>
                      <button
                        type="button"
                        onClick={() => setDesign((prev) => ({ ...prev, selectedLayerId: null }))}
                        className="text-[10px] font-bold text-[#8a8578] hover:text-[#3d3d3d]"
                      >
                        Concluir
                      </button>
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-[#5a564d] mb-1">
                        Escala da Estampa ({design.imgScale}%)
                      </label>
                      <input
                        type="range"
                        min="20"
                        max="250"
                        value={design.imgScale}
                        onChange={(e) => setDesign({ ...design, imgScale: Number(e.target.value) })}
                        className="w-full accent-[#D97724]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-semibold text-[#5a564d] mb-1">
                          Posição X ({design.imgOffsetX}mm)
                        </label>
                        <input
                          type="range"
                          min="-100"
                          max="100"
                          value={design.imgOffsetX}
                          onChange={(e) => setDesign({ ...design, imgOffsetX: Number(e.target.value) })}
                          className="w-full accent-[#D97724]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-[#5a564d] mb-1">
                          Posição Y ({design.imgOffsetY}mm)
                        </label>
                        <input
                          type="range"
                          min="-100"
                          max="100"
                          value={design.imgOffsetY}
                          onChange={(e) => setDesign({ ...design, imgOffsetY: Number(e.target.value) })}
                          className="w-full accent-[#D97724]"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setDesign({ ...design, imgOffsetX: 0, imgOffsetY: 0, imgScale: 100 })}
                      className="w-full py-1 bg-white hover:bg-[#f8f6f2] border border-[#e5e1d8] text-[10px] font-semibold rounded-lg text-[#5a564d] flex items-center justify-center gap-1"
                    >
                      <RotateCcw size={11} />
                      <span>Resetar Estampa</span>
                    </button>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#5a564d] mb-1">
                    Descreva o Tema / Estampa Desejada
                  </label>
                  <textarea
                    value={design.geminiPrompt}
                    onChange={(e) => setDesign({ ...design, geminiPrompt: e.target.value })}
                    placeholder="Ex: Padrão delicado de margaridas aquarelas em tons pastel com folhagens verdes"
                    rows={3}
                    className="w-full bg-[#f8f6f2] border border-[#e5e1d8] rounded-xl p-2.5 text-xs text-[#3d3d3d] placeholder-[#a09a8c] focus:border-[#5A5A40] outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={onGenerateAiPattern}
                    disabled={isGeneratingAi || isGeneratingVariations || !design.geminiPrompt.trim()}
                    className="py-2.5 bg-[#89A47E] hover:bg-[#78936d] disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-2xs transition flex items-center justify-center gap-1.5"
                  >
                    <Sparkles size={14} className={isGeneratingAi ? 'animate-spin' : ''} />
                    <span>{isGeneratingAi ? 'Gerando...' : 'Gerar Estampa'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleGenerateVariations}
                    disabled={isGeneratingAi || isGeneratingVariations || !design.geminiPrompt.trim()}
                    className="py-2.5 bg-[#5A5A40] hover:bg-[#4a4a34] disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-2xs transition flex items-center justify-center gap-1.5"
                    title="Gerar 3 variações estéticas diferentes deste mesmo layout"
                  >
                    <LayoutGrid size={14} className={isGeneratingVariations ? 'animate-spin' : ''} />
                    <span>{isGeneratingVariations ? 'Criando 3...' : 'Gerar Variações'}</span>
                  </button>
                </div>

                {(aiError || variationsError) && (
                  <p className="text-[11px] text-rose-600 bg-rose-50 p-2 rounded-lg border border-rose-200 font-medium">
                    {aiError || variationsError}
                  </p>
                )}

                {/* Loading state for variations */}
                {isGeneratingVariations && (
                  <div className="p-3 bg-[#FAF6F0] border border-[#5A5A40]/20 rounded-xl space-y-2 text-center animate-pulse">
                    <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#5A5A40]">
                      <LayoutGrid className="w-4 h-4 animate-spin text-[#D97724]" />
                      <span>Gerando 3 Variações Estéticas do Design...</span>
                    </div>
                    <p className="text-[10px] text-[#8a8578]">
                      A IA está processando propostas em estilo Aquarela, Vetor Moderno e 3D Fofo.
                    </p>
                  </div>
                )}

                {/* Variations Gallery Grid */}
                {variations.length > 0 && !isGeneratingVariations && (
                  <div className="pt-3 border-t border-[#e5e1d8] space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-[11px] font-bold text-[#3d3d3d] flex items-center gap-1.5">
                        <Wand2 size={13} className="text-[#D97724]" />
                        <span>Variações Geradas ({variations.length})</span>
                      </label>
                      <span className="text-[9px] font-semibold text-[#8a8578]">Clique para aplicar</span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {variations.map((v) => {
                        const isSelected = activeVariationId === v.id || design.customPatternImageUrl === v.imageUrl;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => handleSelectVariation(v)}
                            className={`group relative rounded-xl overflow-hidden border-2 transition text-left flex flex-col bg-white ${
                              isSelected
                                ? 'border-[#89A47E] ring-2 ring-[#89A47E]/30 shadow-xs'
                                : 'border-[#e5e1d8] hover:border-[#5A5A40]'
                            }`}
                          >
                            <div className="aspect-square w-full relative overflow-hidden bg-[#f8f6f2]">
                              <img
                                src={v.imageUrl}
                                alt={v.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                              <span className="absolute top-1 left-1 bg-black/60 backdrop-blur-xs text-white text-[8px] font-bold px-1.5 py-0.5 rounded-md">
                                {v.badge}
                              </span>
                              {isSelected && (
                                <div className="absolute inset-0 bg-[#89A47E]/25 backdrop-blur-[1px] flex items-center justify-center">
                                  <div className="bg-[#89A47E] text-white p-1 rounded-full shadow-xs">
                                    <Check size={12} />
                                  </div>
                                </div>
                              )}
                            </div>
                            <div className="p-1 text-center">
                              <span className="block text-[9px] font-bold text-[#3d3d3d] truncate">{v.badge}</span>
                              <span className={`block text-[8px] font-semibold ${isSelected ? 'text-[#89A47E]' : 'text-[#8a8578]'}`}>
                                {isSelected ? 'Ativa' : 'Aplicar'}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Palette Colors */}
                <div className="pt-2 border-t border-[#e5e1d8] space-y-2">
                  <label className="block text-[11px] font-semibold text-[#5a564d]">
                    Cores Base do Projeto
                  </label>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="text-[10px] text-[#8a8578]">Fundo:</span>
                      <input
                        type="color"
                        value={design.bgColor}
                        onChange={(e) => setDesign({ ...design, bgColor: e.target.value })}
                        className="w-6 h-6 rounded-md border border-[#e5e1d8] cursor-pointer"
                      />
                    </div>
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="text-[10px] text-[#8a8578]">Texto:</span>
                      <input
                        type="color"
                        value={design.primaryColor}
                        onChange={(e) => setDesign({ ...design, primaryColor: e.target.value })}
                        className="w-6 h-6 rounded-md border border-[#e5e1d8] cursor-pointer"
                      />
                    </div>
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="text-[10px] text-[#8a8578]">Destaque:</span>
                      <input
                        type="color"
                        value={design.accentColor}
                        onChange={(e) => setDesign({ ...design, accentColor: e.target.value })}
                        className="w-6 h-6 rounded-md border border-[#e5e1d8] cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                {/* Upload Image Pattern */}
                <div className="pt-2 border-t border-[#e5e1d8]">
                  <label className="w-full py-2 bg-[#f8f6f2] hover:bg-[#ece8df] border border-dashed border-[#a09a8c] rounded-xl text-xs font-semibold text-[#5a564d] flex items-center justify-center gap-2 cursor-pointer transition">
                    <Upload size={14} />
                    <span>Upload de Imagem Própria</span>
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* ACCORDION SECTION 3: TEXTOS & TIPOGRAFIA */}
          <div className={`bg-white border rounded-2xl overflow-hidden shadow-2xs transition-all ${
            openSection === 'texto' ? 'border-[#5A5A40] ring-1 ring-[#5A5A40]/20' : 'border-[#e5e1d8]'
          }`}>
            <button
              type="button"
              onClick={() => setOpenSection(openSection === 'texto' ? ('' as any) : 'texto')}
              className="w-full px-4 py-3 bg-[#fdfcf9] hover:bg-[#f8f6f2] flex items-center justify-between text-xs font-bold text-[#3d3d3d] border-b border-[#e5e1d8] transition"
            >
              <div className="flex items-center gap-2">
                <Type size={16} className="text-[#5A5A40]" />
                <span>3. Textos & Tipografia ({design.textLayers.length})</span>
              </div>
              {openSection === 'texto' ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>

            {openSection === 'texto' && (
              <div className="p-4 space-y-3 bg-white animate-fadeIn">

                {/* DYNAMICALLY FOCUSED TEXT PROPERTIES PANEL */}
                {selectedTextLayer && (
                  <div className="bg-[#FAF6F0] border-2 border-[#5A5A40] rounded-xl p-3.5 space-y-3 shadow-2xs">
                    <div className="flex items-center justify-between border-b border-[#e5e1d8] pb-1.5">
                      <span className="text-[11px] font-bold text-[#5A5A40] uppercase tracking-wider flex items-center gap-1">
                        <Type size={14} /> Propriedades do Texto Selecionado
                      </span>
                      <button
                        type="button"
                        onClick={() => setDesign((prev) => ({ ...prev, selectedLayerId: null }))}
                        className="text-[10px] font-bold text-[#8a8578] hover:text-[#3d3d3d]"
                      >
                        Concluir
                      </button>
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-[#5a564d] mb-1">
                        Conteúdo do Texto
                      </label>
                      <input
                        type="text"
                        value={selectedTextLayer.text}
                        onChange={(e) => handleUpdateSelectedText({ text: e.target.value })}
                        className="w-full bg-white border border-[#e5e1d8] rounded-xl px-3 py-1.5 text-xs font-medium focus:border-[#5A5A40] outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-semibold text-[#5a564d] mb-1">
                          Fonte
                        </label>
                        <select
                          value={selectedTextLayer.fontFamily}
                          onChange={(e) => handleUpdateSelectedText({ fontFamily: e.target.value })}
                          className="w-full bg-white border border-[#e5e1d8] rounded-xl px-2 py-1 text-xs font-medium outline-none"
                        >
                          <option value="'Playfair Display', Georgia, serif">Playfair Display (Serif)</option>
                          <option value="'Montserrat', sans-serif">Montserrat (Moderna)</option>
                          <option value="'Fredoka', cursive">Fredoka (Infantil/Fofa)</option>
                          <option value="'Dancing Script', cursive">Dancing Script (Cursiva)</option>
                          <option value="'Plus Jakarta Sans', sans-serif">Plus Jakarta Sans</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold text-[#5a564d] mb-1">
                          Tamanho ({selectedTextLayer.fontSize}pt)
                        </label>
                        <input
                          type="range"
                          min="8"
                          max="48"
                          value={selectedTextLayer.fontSize}
                          onChange={(e) => handleUpdateSelectedText({ fontSize: Number(e.target.value) })}
                          className="w-full accent-[#5A5A40]"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleUpdateSelectedText({ bold: !selectedTextLayer.bold })}
                          className={`p-1.5 rounded-lg border text-xs font-bold transition ${
                            selectedTextLayer.bold
                              ? 'bg-[#5A5A40] text-white border-[#5A5A40]'
                              : 'bg-white border-[#e5e1d8] text-[#5a564d]'
                          }`}
                          title="Negrito"
                        >
                          <Bold size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateSelectedText({ italic: !selectedTextLayer.italic })}
                          className={`p-1.5 rounded-lg border text-xs font-bold transition ${
                            selectedTextLayer.italic
                              ? 'bg-[#5A5A40] text-white border-[#5A5A40]'
                              : 'bg-white border-[#e5e1d8] text-[#5a564d]'
                          }`}
                          title="Itálico"
                        >
                          <Italic size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateSelectedText({ stroke: !selectedTextLayer.stroke })}
                          className={`px-2 py-1 rounded-lg border text-[10px] font-semibold transition ${
                            selectedTextLayer.stroke
                              ? 'bg-[#89A47E] text-white border-[#89A47E]'
                              : 'bg-white border-[#e5e1d8] text-[#5a564d]'
                          }`}
                        >
                          Contorno
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-semibold text-[#5a564d]">Cor:</span>
                        <input
                          type="color"
                          value={selectedTextLayer.fill}
                          onChange={(e) => handleUpdateSelectedText({ fill: e.target.value })}
                          className="w-6 h-6 rounded-lg border border-[#e5e1d8] cursor-pointer"
                        />
                      </div>
                    </div>

                    <div className="border-t border-[#e5e1d8] pt-2 space-y-1.5">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-semibold text-[#5a564d]">Alinhamento:</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleCenterSelectedText('paper')}
                            className="px-2 py-0.5 bg-white border border-[#e5e1d8] rounded text-[9px] font-medium hover:bg-[#ece8df]"
                          >
                            Centro Folha
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCenterSelectedText('panel')}
                            className="px-2 py-0.5 bg-white border border-[#e5e1d8] rounded text-[9px] font-medium hover:bg-[#ece8df]"
                          >
                            Painel Frontal
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-semibold text-[#5a564d]">Mover:</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleNudgeSelectedText(-2, 0)}
                            className="px-1.5 py-0.5 bg-white border border-[#e5e1d8] rounded hover:bg-[#ece8df]"
                          >
                            ←
                          </button>
                          <button
                            type="button"
                            onClick={() => handleNudgeSelectedText(0, -2)}
                            className="px-1.5 py-0.5 bg-white border border-[#e5e1d8] rounded hover:bg-[#ece8df]"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            onClick={() => handleNudgeSelectedText(0, 2)}
                            className="px-1.5 py-0.5 bg-white border border-[#e5e1d8] rounded hover:bg-[#ece8df]"
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            onClick={() => handleNudgeSelectedText(2, 0)}
                            className="px-1.5 py-0.5 bg-white border border-[#e5e1d8] rounded hover:bg-[#ece8df]"
                          >
                            →
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-[#e5e1d8] pt-2">
                      <button
                        type="button"
                        onClick={handleDuplicateSelectedText}
                        className="px-2.5 py-1 bg-white hover:bg-[#f8f6f2] border border-[#e5e1d8] text-[10px] font-semibold rounded-lg text-[#5a564d] flex items-center gap-1"
                      >
                        <Copy size={12} />
                        <span>Duplicar</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleDeleteSelectedText}
                        className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[10px] font-semibold rounded-lg flex items-center gap-1"
                      >
                        <Trash2 size={12} />
                        <span>Excluir</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Add new text */}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newText}
                    onChange={(e) => setNewText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddTextLayer()}
                    placeholder="Novo texto (ex: Nome)"
                    className="flex-1 bg-[#f8f6f2] border border-[#e5e1d8] rounded-xl px-3 py-2 text-xs font-medium focus:border-[#5A5A40] outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddTextLayer}
                    className="px-3 py-2 bg-[#5A5A40] hover:bg-[#4a4a35] text-white text-xs font-bold rounded-xl shadow-2xs transition flex items-center gap-1"
                  >
                    <Plus size={14} />
                    <span>Adicionar</span>
                  </button>
                </div>

                {/* List of existing text layers */}
                <div className="space-y-1.5 pt-2">
                  {design.textLayers.map((layer) => {
                    const isSelected = layer.id === design.selectedLayerId;
                    return (
                      <button
                        key={layer.id}
                        type="button"
                        onClick={() => setDesign((prev) => ({ ...prev, selectedLayerId: layer.id }))}
                        className={`w-full p-2.5 rounded-xl border text-left transition flex items-center justify-between text-xs ${
                          isSelected
                            ? 'border-[#5A5A40] bg-[#5A5A40]/10 font-bold text-[#3d3d3d]'
                            : 'border-[#e5e1d8] bg-[#f8f6f2] text-[#5a564d] hover:bg-[#ece8df]'
                        }`}
                      >
                        <span className="truncate">{layer.text}</span>
                        <span className="text-[10px] text-[#8a8578] font-mono">{layer.fontSize}pt</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* ACCORDION SECTION 4: CAMADAS DE ARTE */}
          <div className={`bg-white border rounded-2xl overflow-hidden shadow-2xs transition-all ${
            openSection === 'camadas' ? 'border-[#5A5A40] ring-1 ring-[#5A5A40]/20' : 'border-[#e5e1d8]'
          }`}>
            <button
              type="button"
              onClick={() => setOpenSection(openSection === 'camadas' ? ('' as any) : 'camadas')}
              className="w-full px-4 py-3 bg-[#fdfcf9] hover:bg-[#f8f6f2] flex items-center justify-between text-xs font-bold text-[#3d3d3d] border-b border-[#e5e1d8] transition"
            >
              <div className="flex items-center gap-2">
                <Layers size={16} className="text-[#5A5A40]" />
                <span>4. Gerenciador de Camadas ({design.artLayers?.length || 0})</span>
              </div>
              {openSection === 'camadas' ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>

            {openSection === 'camadas' && (
              <div className="p-4 bg-white animate-fadeIn">
                <ArtLayersPanel design={design} setDesign={setDesign} />
              </div>
            )}
          </div>

          {/* ACCORDION SECTION 5: EXPORTAÇÃO */}
          <div className={`bg-white border rounded-2xl overflow-hidden shadow-2xs transition-all ${
            openSection === 'exportar' ? 'border-[#5A5A40] ring-1 ring-[#5A5A40]/20' : 'border-[#e5e1d8]'
          }`}>
            <button
              type="button"
              onClick={() => setOpenSection(openSection === 'exportar' ? ('' as any) : 'exportar')}
              className="w-full px-4 py-3 bg-[#fdfcf9] hover:bg-[#f8f6f2] flex items-center justify-between text-xs font-bold text-[#3d3d3d] border-b border-[#e5e1d8] transition"
            >
              <div className="flex items-center gap-2">
                <Download size={16} className="text-[#5A5A40]" />
                <span>5. Exportação Vetorial & Impressão</span>
              </div>
              {openSection === 'exportar' ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>

            {openSection === 'exportar' && (
              <div className="p-4 space-y-2 bg-white animate-fadeIn">
                <button
                  type="button"
                  onClick={() => export300DpiPng(design, design.customPatternImageUrl)}
                  className="w-full py-2.5 bg-[#5A5A40] hover:bg-[#4a4a35] text-white text-xs font-bold rounded-xl shadow-2xs transition flex items-center justify-center gap-2"
                >
                  <Download size={14} />
                  <span>Exportar PNG (300 DPI Profissional)</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => exportSvg(design)}
                    className="py-2 bg-[#f8f6f2] hover:bg-[#ece8df] border border-[#e5e1d8] text-xs font-semibold text-[#3d3d3d] rounded-xl transition flex items-center justify-center gap-1.5"
                  >
                    <FileText size={13} />
                    <span>SVG Vetorial</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => exportDxf(design)}
                    className="py-2 bg-[#f8f6f2] hover:bg-[#ece8df] border border-[#e5e1d8] text-xs font-semibold text-[#3d3d3d] rounded-xl transition flex items-center justify-center gap-1.5"
                  >
                    <Scissors size={13} />
                    <span>DXF Plotter</span>
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
