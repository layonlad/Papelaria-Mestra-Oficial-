import React, { useState } from 'react';
import { DesignState } from '../types';
import { DIELINE_TEMPLATES } from '../data/dielineTemplates';
import { createInitialStateForCategory } from '../core/state/projectState';
import { generateSilhouetteSheetApi } from '../core/designer-ai/geminiClient';
import { MasterEditorLayout } from '../components/MasterEditorLayout';
import { Box3DViewerModal } from '../components/Box3DViewerModal';
import { SilhouetteGeneratorModal } from '../components/SilhouetteGeneratorModal';
import { AiAnalysisPanel } from '../components/AiAnalysisPanel';
import { PlotterSettingsGuide } from '../components/PlotterSettingsGuide';
import { Sparkles, ShieldAlert } from 'lucide-react';

export const AcabamentosPage: React.FC = () => {
  const [design, setDesign] = useState<DesignState>(() => createInitialStateForCategory('acabamentos-especiais'));
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Modals state
  const [is3dOpen, setIs3dOpen] = useState(false);
  const [isGeneratorOpen, setIsGeneratorOpen] = useState(false);
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);
  const [isPlotterOpen, setIsPlotterOpen] = useState(false);

  // Filter templates for Acabamentos category
  const acabamentosTemplates = DIELINE_TEMPLATES.filter((t) => t.categoryId === 'acabamentos-especiais');
  const currentTemplate = DIELINE_TEMPLATES.find((t) => t.id === design.boxType) || acabamentosTemplates[0] || DIELINE_TEMPLATES[0];

  const handleGenerateAiPattern = async () => {
    if (!design.geminiPrompt.trim()) return;
    setIsGeneratingAi(true);
    setAiError(null);

    try {
      const data = await generateSilhouetteSheetApi({
        theme: design.geminiPrompt,
        boxTypeName: 'Máscara Especial Foil / Verniz',
        customPrompt: `Máscara P&B contraste 100% preto sobre branco: ${design.geminiPrompt}`,
        stylePreset: 'mascara_pb',
        colors: { primary: '#000000', bg: '#FFFFFF' }
      });

      if (data.success && data.imageUrl) {
        setDesign((prev) => ({
          ...prev,
          customPatternImageUrl: data.imageUrl,
          imgOffsetX: 0,
          imgOffsetY: 0,
          imgScale: 100,
          imgRotation: 0,
          imgFlipH: false
        }));
      } else {
        setAiError(data.error || 'Não foi possível gerar a máscara P&B.');
      }
    } catch (err: any) {
      console.error('Erro ao chamar API Gemini:', err);
      setAiError('Erro de conexão com o serviço de IA.');
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const technicalNotice = (
    <div className="bg-purple-100 border-b border-purple-200 px-4 py-2 text-xs text-purple-900 flex items-center justify-center gap-2">
      <ShieldAlert className="w-4 h-4 text-purple-600 flex-shrink-0" />
      <span>
        <strong>Regra de Máscara Técnica:</strong> O arquivo final é exportado estritamente em Preto 100% (#000000) sem níveis de cinza, garantindo gravação perfeita de clichês de Foil / Hot Stamping.
      </span>
    </div>
  );

  return (
    <>
      <MasterEditorLayout
        design={design}
        setDesign={setDesign}
        categoryTemplates={acabamentosTemplates}
        categoryTitle="Acabamentos Especiais (Foil / Verniz Localizado)"
        categorySubtitle="Gerador e exportador de matrizes técnicas P&B em 100% Preto sobre Fundo Branco Puro"
        categoryIcon={<Sparkles className="w-5 h-5 text-purple-600" />}
        badgeText="Hot Stamping / Foil"
        badgeColorClass="bg-purple-100 text-purple-800 border-purple-300"
        onGenerateAiPattern={handleGenerateAiPattern}
        isGeneratingAi={isGeneratingAi}
        aiError={aiError}
        noticeBanner={technicalNotice}
        onOpen3dModal={() => setIs3dOpen(true)}
        onOpenGeneratorModal={() => setIsGeneratorOpen(true)}
        onOpenAnalysisModal={() => setIsAnalysisOpen(true)}
        onOpenPlotterGuide={() => setIsPlotterOpen(true)}
      />

      {/* Modals */}
      {is3dOpen && <Box3DViewerModal isOpen={is3dOpen} onClose={() => setIs3dOpen(false)} template={currentTemplate} design={design} />}
      {isGeneratorOpen && (
        <SilhouetteGeneratorModal
          isOpen={isGeneratorOpen}
          onClose={() => setIsGeneratorOpen(false)}
          template={currentTemplate}
          design={design}
          setDesign={setDesign}
          onUpdateDesign={(updated) => setDesign((prev) => ({ ...prev, ...updated }))}
        />
      )}
      {isAnalysisOpen && <AiAnalysisPanel isOpen={isAnalysisOpen} onClose={() => setIsAnalysisOpen(false)} currentTemplate={currentTemplate} design={design} setDesign={setDesign} />}
      {isPlotterOpen && <PlotterSettingsGuide isOpen={isPlotterOpen} onClose={() => setIsPlotterOpen(false)} />}
    </>
  );
};
