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
import { PackageCheck } from 'lucide-react';

export const UnboxingPage: React.FC = () => {
  const [design, setDesign] = useState<DesignState>(() => createInitialStateForCategory('unboxing-marca'));
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Modals state
  const [is3dOpen, setIs3dOpen] = useState(false);
  const [isGeneratorOpen, setIsGeneratorOpen] = useState(false);
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);
  const [isPlotterOpen, setIsPlotterOpen] = useState(false);

  // Filter templates for Unboxing category
  const unboxingTemplates = DIELINE_TEMPLATES.filter((t) => t.categoryId === 'unboxing-marca');
  const currentTemplate = DIELINE_TEMPLATES.find((t) => t.id === design.boxType) || unboxingTemplates[0] || DIELINE_TEMPLATES[0];

  const handleGenerateAiPattern = async () => {
    if (!design.geminiPrompt.trim()) return;
    setIsGeneratingAi(true);
    setAiError(null);

    try {
      const data = await generateSilhouetteSheetApi({
        theme: design.geminiPrompt,
        boxTypeName: currentTemplate?.name || 'Unboxing',
        customPrompt: design.geminiPrompt,
        stylePreset: 'corporativo_minimalista',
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
        setAiError(data.error || 'Não foi possível gerar a arte corporativa.');
      }
    } catch (err: any) {
      console.error('Erro ao chamar API Gemini:', err);
      setAiError('Erro de conexão com o serviço de IA.');
    } finally {
      setIsGeneratingAi(false);
    }
  };

  return (
    <>
      <MasterEditorLayout
        design={design}
        setDesign={setDesign}
        categoryTemplates={unboxingTemplates}
        categoryTitle="Unboxing & Identidade de Marca"
        categorySubtitle="Tags de produto, cartões de agradecimento, lacres e adesivos com área de segurança"
        categoryIcon={<PackageCheck className="w-5 h-5 text-[#5A5A40]" />}
        badgeText="Unboxing"
        badgeColorClass="bg-blue-100 text-blue-800 border-blue-300"
        onGenerateAiPattern={handleGenerateAiPattern}
        isGeneratingAi={isGeneratingAi}
        aiError={aiError}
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
