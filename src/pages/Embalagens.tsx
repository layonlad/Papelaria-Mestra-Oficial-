import React, { useState } from 'react';
import { DesignState } from '../types';
import { DIELINE_TEMPLATES } from '../data/dielineTemplates';
import { createInitialStateForCategory } from '../core/state/projectState';
import { generateSilhouetteSheetApi } from '../core/designer-ai/geminiClient';
import { MasterEditorLayout } from '../components/MasterEditorLayout';
import { Box3DViewerModal } from '../components/Box3DViewerModal';
import { SilhouetteGeneratorModal } from '../components/SilhouetteGeneratorModal';
import { AiAnalysisPanel } from '../components/AiAnalysisPanel';
import { ChatAssistantModal } from '../components/ChatAssistantModal';
import { PlotterSettingsGuide } from '../components/PlotterSettingsGuide';
import { Gift } from 'lucide-react';

export const EmbalagensPage: React.FC = () => {
  const [design, setDesign] = useState<DesignState>(() => createInitialStateForCategory('embalagens-festas'));
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Modals state
  const [is3dOpen, setIs3dOpen] = useState(false);
  const [isGeneratorOpen, setIsGeneratorOpen] = useState(false);
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isPlotterOpen, setIsPlotterOpen] = useState(false);

  // Filter templates for Festa category
  const festaTemplates = DIELINE_TEMPLATES.filter((t) => t.categoryId === 'embalagens-festas');
  const currentTemplate = DIELINE_TEMPLATES.find((t) => t.id === design.boxType) || festaTemplates[0];

  const handleGenerateAiPattern = async () => {
    if (!design.geminiPrompt.trim()) return;
    setIsGeneratingAi(true);
    setAiError(null);

    try {
      const data = await generateSilhouetteSheetApi({
        theme: design.geminiPrompt,
        boxTypeName: currentTemplate.name,
        customPrompt: design.geminiPrompt,
        stylePreset: 'aquarela',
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
        setAiError(data.error || 'Não foi possível gerar a estampa com a IA.');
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
        categoryTemplates={festaTemplates}
        categoryTitle="Embalagens & Festas"
        categorySubtitle="Caixas 3D, toppers e lembrancinhas de evento com montagem tridimensional"
        categoryIcon={<Gift className="w-5 h-5 text-[#5A5A40]" />}
        badgeText="Festa & Eventos"
        badgeColorClass="bg-amber-100 text-amber-800 border-amber-300"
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
      {isChatOpen && <ChatAssistantModal isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} design={design} />}
      {isPlotterOpen && <PlotterSettingsGuide isOpen={isPlotterOpen} onClose={() => setIsPlotterOpen(false)} />}
    </>
  );
};
