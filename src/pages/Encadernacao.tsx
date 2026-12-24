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
import { BookOpen, Info } from 'lucide-react';

export const EncadernacaoPage: React.FC = () => {
  const [design, setDesign] = useState<DesignState>(() => createInitialStateForCategory('encadernacao-papelaria'));
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Modals state
  const [is3dOpen, setIs3dOpen] = useState(false);
  const [isGeneratorOpen, setIsGeneratorOpen] = useState(false);
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);
  const [isPlotterOpen, setIsPlotterOpen] = useState(false);

  // Filter templates for Encadernação category
  const encadernacaoTemplates = DIELINE_TEMPLATES.filter((t) => t.categoryId === 'encadernacao-papelaria');
  const currentTemplate = DIELINE_TEMPLATES.find((t) => t.id === design.boxType) || encadernacaoTemplates[0] || DIELINE_TEMPLATES[0];

  const handleGenerateAiPattern = async () => {
    if (!design.geminiPrompt.trim()) return;
    setIsGeneratingAi(true);
    setAiError(null);

    try {
      const data = await generateSilhouetteSheetApi({
        theme: design.geminiPrompt,
        boxTypeName: currentTemplate?.name || 'Encadernação',
        customPrompt: design.geminiPrompt,
        stylePreset: 'elegante_botanico',
        colors: {
          primary: design.primaryColor,
          secondary: design.secondaryColor,
          accent: design.accentColor,
          bg: design.bgColor
        }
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
        setAiError(data.error || 'Não foi possível gerar a estampa de encadernação.');
      }
    } catch (err: any) {
      console.error('Erro ao chamar API Gemini:', err);
      setAiError('Erro de conexão com o serviço de IA.');
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const technicalNotice = (
    <div className="bg-[#89A47E]/10 border-b border-[#89A47E]/30 px-4 py-2 text-xs text-[#3d3d3d] flex items-center justify-center gap-2">
      <Info className="w-4 h-4 text-[#89A47E] flex-shrink-0" />
      <span>
        <strong>Guias Técnicas de Encadernação:</strong> Vira de 1.5cm e margem de Wire-O de 2.0cm aplicadas para gabarito de capa dura A5/A6.
      </span>
    </div>
  );

  return (
    <>
      <MasterEditorLayout
        design={design}
        setDesign={setDesign}
        categoryTemplates={encadernacaoTemplates}
        categoryTitle="Encadernação & Papelaria"
        categorySubtitle="Capa dura A5, planners e calendários de mesa com vira de 1.5cm e margem de Wire-O"
        categoryIcon={<BookOpen className="w-5 h-5 text-[#89A47E]" />}
        badgeText="Encadernação"
        badgeColorClass="bg-emerald-100 text-emerald-800 border-emerald-300"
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
