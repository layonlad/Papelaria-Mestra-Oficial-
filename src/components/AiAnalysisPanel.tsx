import React, { useState } from 'react';
import { AnalysisReport, DielineTemplate, DesignState } from '../types';
import { DIELINE_TEMPLATES } from '../data/dielineTemplates';
import { Sparkles, Upload, FileText, CheckCircle2, Copy, Check, RefreshCw, Palette, Layers, HelpCircle, FileCode, X } from 'lucide-react';

interface AiAnalysisPanelProps {
  currentTemplate?: DielineTemplate;
  design?: DesignState;
  setDesign?: React.Dispatch<React.SetStateAction<DesignState>>;
  themeName?: string;
  childName?: string;
  childAge?: string;
  onApplyReportToDesign?: (report: AnalysisReport) => void;
  onApplyGeneratedImage?: (imageUrl: string) => void;
  onOpenSilhouetteModal?: () => void;
  isOpen?: boolean;
  onClose?: () => void;
}

export const AiAnalysisPanel: React.FC<AiAnalysisPanelProps> = ({
  currentTemplate,
  design,
  setDesign,
  themeName,
  childName,
  childAge,
  onApplyReportToDesign,
  onApplyGeneratedImage,
  onOpenSilhouetteModal,
  isOpen,
  onClose
}) => {
  const activeTemplate = currentTemplate || (design ? DIELINE_TEMPLATES.find((t) => t.id === design.boxType) : undefined) || DIELINE_TEMPLATES[0];
  const effectiveTheme = themeName || design?.geminiPrompt || 'Festa Infantil';
  const effectiveChildName = childName || design?.childName || '';
  const effectiveChildAge = childAge || design?.childAge || '';

  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/png');
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [customPromptText, setCustomPromptText] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [generatingPromptImage, setGeneratingPromptImage] = useState(false);
  const [generatedPromptImageUrl, setGeneratedPromptImageUrl] = useState<string | null>(null);

  const handleGenerateImageFromPrompt = async (promptToUse: string) => {
    setGeneratingPromptImage(true);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/generate-silhouette-sheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          theme: effectiveTheme,
          childName: effectiveChildName,
          childAge: effectiveChildAge,
          boxTypeName: activeTemplate.name,
          customPrompt: promptToUse
        })
      });

      const data = await res.json();
      if (data.success && data.imageUrl) {
        setGeneratedPromptImageUrl(data.imageUrl);
        if (onApplyGeneratedImage) {
          onApplyGeneratedImage(data.imageUrl);
        }
      } else {
        setErrorMessage(data.error || 'Não foi possível gerar a imagem. Tente novamente.');
      }
    } catch (err: any) {
      setErrorMessage('Erro ao comunicar com a IA de geração de imagem: ' + err.message);
    } finally {
      setGeneratingPromptImage(false);
    }
  };

  // Handle image upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setMimeType(file.type || 'image/png');
    const reader = new FileReader();
    reader.onload = () => {
      setUploadedImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Run Real AI Analysis via /api/analyze-dieline
  const runAnalysis = async () => {
    setLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/analyze-dieline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: uploadedImage,
          mimeType,
          boxTypeName: activeTemplate.name,
          theme: effectiveTheme,
          childName: effectiveChildName,
          childAge: effectiveChildAge,
          customRequest: customPromptText
        })
      });

      const data = await res.json();
      if (data.success && data.report) {
        setReport(data.report);
        if (onApplyReportToDesign) {
          onApplyReportToDesign(data.report);
        }
      } else {
        throw new Error(data.error || 'Não foi possível gerar o diagnóstico da faca.');
      }
    } catch (err: any) {
      console.error('Erro de análise Gemini:', err);
      setErrorMessage(err.message || 'Erro ao conectar ao serviço de IA.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  const panelContent = (
    <div className={`bg-white border border-[#e5e1d8] rounded-2xl p-6 shadow-xs space-y-6 text-[#3d3d3d] ${onClose ? 'max-w-4xl w-full max-h-[90vh] overflow-y-auto' : ''}`}>
      {/* Title Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5e1d8] pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#5A5A40] text-white rounded-lg flex items-center justify-center shadow-xs shrink-0">
            <Sparkles size={20} />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#3d3d3d] font-serif-title italic flex items-center gap-2">
              Análise e Diagnóstico de Faca Estrutural (IA)
            </h2>
            <p className="text-xs text-[#8a8578]">
              Relatório em 5 etapas obrigatórias para personalização e corte.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={runAnalysis}
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#5A5A40] hover:bg-[#4a4a35] text-white font-semibold text-xs rounded-full shadow-xs transition disabled:opacity-50"
          >
            {loading ? (
              <>
                <RefreshCw size={15} className="animate-spin" />
                Analisando com Gemini...
              </>
            ) : (
              <>
                <Sparkles size={15} />
                Executar Análise IA (5 Etapas)
              </>
            )}
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 text-[#8a8578] hover:text-[#3d3d3d] hover:bg-[#f6f3ec] rounded-xl transition"
            >
              <X size={20} />
            </button>
          )}
        </div>
      </div>

      {/* Upload or Custom Prompt Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#f8f6f2] p-4 rounded-xl border border-[#e5e1d8]">
        {/* Upload Custom Dieline Image */}
        <div>
          <label className="block text-xs font-semibold text-[#5a564d] mb-2">
            Upload da Faca de Corte (Opcional)
          </label>
          <div className="relative border-2 border-dashed border-[#d1cdbf] hover:border-[#5A5A40] rounded-xl p-4 text-center cursor-pointer transition bg-white">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            {uploadedImage ? (
              <div className="flex items-center justify-center gap-3">
                <img src={uploadedImage} alt="Faca enviada" className="h-14 w-14 object-cover rounded-lg border border-[#e5e1d8]" />
                <div className="text-left">
                  <span className="text-xs text-[#5A5A40] font-bold block">Imagem de Faca Carregada!</span>
                  <span className="text-[11px] text-[#8a8578]">Clique para substituir arquivo</span>
                </div>
              </div>
            ) : (
              <div className="space-y-1">
                <Upload size={20} className="mx-auto text-[#8a8578]" />
                <span className="text-xs font-medium text-[#3d3d3d] block">Arraste ou selecione a imagem da faca</span>
                <span className="text-[10px] text-[#8a8578] block">Formato PNG, JPG ou SVG</span>
              </div>
            )}
          </div>
        </div>

        {/* Custom Request Text */}
        <div>
          <label className="block text-xs font-semibold text-[#5a564d] mb-2">
            Observações ou Pedido Especial de Tema
          </label>
          <textarea
            value={customPromptText}
            onChange={(e) => setCustomPromptText(e.target.value)}
            placeholder="Ex: Quero detalhes florais em aquarela, com fita de cetim rosa e acentos em dourado lamicote para chá de bebê..."
            className="w-full h-24 bg-white border border-[#e5e1d8] rounded-xl p-3 text-xs text-[#3d3d3d] placeholder-[#8a8578] focus:outline-none focus:border-[#5A5A40] transition resize-none"
          />
        </div>
      </div>

      {/* Error Banner */}
      {errorMessage && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center justify-between">
          <span>{errorMessage}</span>
          <button onClick={() => setErrorMessage(null)} className="text-rose-500 hover:text-rose-800">✕</button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="space-y-4 py-8 text-center animate-pulse">
          <div className="inline-flex p-4 bg-[#89A47E]/20 rounded-full text-[#5A5A40] mb-2">
            <Sparkles size={32} className="animate-spin" />
          </div>
          <h3 className="text-base font-bold text-[#3d3d3d] font-serif-title italic">Papelaria Mestra analisando a Faca Estrutural...</h3>
          <p className="text-xs text-[#8a8578] max-w-md mx-auto">
            Mapeando painéis corporais, abas de cola, furos de alça, vinco pontilhado e criando a proposta visual de 5 etapas.
          </p>
        </div>
      )}

      {/* REPORT OUTPUT - THE 5 MANDATORY SECTIONS */}
      {report && !loading && (
        <div className="space-y-6 animate-fadeIn">
          {/* SECTION 1: DIAGNÓSTICO DA FACA ESTRUTURAL */}
          <div className="bg-[#fcfaf7] p-5 rounded-xl border border-[#e5e1d8] space-y-3">
            <div className="flex items-center gap-2 text-[#5A5A40] font-bold text-xs uppercase tracking-wider border-b border-[#e5e1d8] pb-2">
              <span className="w-5 h-5 rounded-md bg-[#5A5A40] text-white flex items-center justify-center text-[10px]">1</span>
              1. Diagnóstico da Faca Estrutural
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-[#8a8578] font-semibold block mb-1">Nome do Formato:</span>
                <span className="text-[#3d3d3d] font-bold text-sm bg-white px-3 py-1.5 rounded-lg border border-[#e5e1d8] inline-block shadow-2xs">
                  {report.formatName}
                </span>
              </div>

              <div>
                <span className="text-[#8a8578] font-semibold block mb-1">Componentes Identificados:</span>
                <div className="flex flex-wrap gap-1.5">
                  {report.components.map((comp, i) => (
                    <span key={i} className="px-2.5 py-1 bg-white text-[#5a564d] rounded-lg border border-[#e5e1d8] text-[11px]">
                      • {comp}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <span className="text-[#8a8578] font-semibold block mb-1 text-xs">Notas Técnicas de Corte e Vinco:</span>
              <p className="text-[#5a564d] text-xs bg-white p-3 rounded-xl border border-[#e5e1d8] leading-relaxed">
                {report.technicalNotes}
              </p>
            </div>
          </div>

          {/* SECTION 2: CONCEITO DA ARTE E PALETA DE CORES */}
          <div className="bg-[#fcfaf7] p-5 rounded-xl border border-[#e5e1d8] space-y-3">
            <div className="flex items-center gap-2 text-[#5A5A40] font-bold text-xs uppercase tracking-wider border-b border-[#e5e1d8] pb-2">
              <span className="w-5 h-5 rounded-md bg-[#5A5A40] text-white flex items-center justify-center text-[10px]">2</span>
              2. Conceito da Arte e Paleta de Cores
            </div>

            <div className="text-xs space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-[#8a8578] font-semibold">Tema do Projeto:</span>
                <span className="text-[#5A5A40] font-bold bg-[#89A47E]/20 border border-[#89A47E]/40 px-2.5 py-0.5 rounded-full text-xs">
                  {report.theme}
                </span>
              </div>

              {/* Color Swatches with HEX & CMYK */}
              <div>
                <span className="text-[#8a8578] font-semibold block mb-2">Paleta de Cores Recomendada (HEX / CMYK):</span>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {report.colorPalette.map((color, idx) => (
                    <div key={idx} className="bg-white border border-[#e5e1d8] p-2.5 rounded-xl flex items-center gap-2.5 shadow-2xs">
                      <span
                        className="w-8 h-8 rounded-full shadow-xs border border-black/10 shrink-0"
                        style={{ backgroundColor: color.hex }}
                      />
                      <div className="overflow-hidden">
                        <span className="text-[#3d3d3d] font-bold text-[11px] block truncate">{color.name}</span>
                        <span className="text-[#8a8578] text-[10px] font-mono block">{color.hex}</span>
                        <span className="text-[#8a8578] text-[9px] block">CMYK: {color.cmyk}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Graphic Elements */}
              <div>
                <span className="text-[#8a8578] font-semibold block mb-1">Elementos Gráficos Sugeridos:</span>
                <div className="flex flex-wrap gap-1.5">
                  {report.graphicElements.map((elem, i) => (
                    <span key={i} className="px-2.5 py-1 bg-[#E2D1C3]/40 text-[#5a564d] border border-[#E2D1C3] rounded-full text-[11px]">
                      ✦ {elem}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 3: MAPA DE PAINÉIS (GUIA DE DESIGN) */}
          <div className="bg-[#fcfaf7] p-5 rounded-xl border border-[#e5e1d8] space-y-3">
            <div className="flex items-center gap-2 text-[#5A5A40] font-bold text-xs uppercase tracking-wider border-b border-[#e5e1d8] pb-2">
              <span className="w-5 h-5 rounded-md bg-[#5A5A40] text-white flex items-center justify-center text-[10px]">3</span>
              3. Mapa de Painéis (Guia de Design)
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-white rounded-xl border border-[#e5e1d8]">
                <span className="text-[#5A5A40] font-bold block mb-1 uppercase tracking-wide text-[10px]">Painel Frontal:</span>
                <p className="text-[#5a564d] leading-relaxed">{report.panelMapping.frontal}</p>
              </div>

              {report.panelMapping.traseiro && (
                <div className="p-3 bg-white rounded-xl border border-[#e5e1d8]">
                  <span className="text-[#5A5A40] font-bold block mb-1 uppercase tracking-wide text-[10px]">Painel Traseiro:</span>
                  <p className="text-[#5a564d] leading-relaxed">{report.panelMapping.traseiro}</p>
                </div>
              )}

              <div className="p-3 bg-white rounded-xl border border-[#e5e1d8]">
                <span className="text-[#5A5A40] font-bold block mb-1 uppercase tracking-wide text-[10px]">Painéis Laterais:</span>
                <p className="text-[#5a564d] leading-relaxed">{report.panelMapping.laterais}</p>
              </div>

              <div className="p-3 bg-white rounded-xl border border-[#e5e1d8]">
                <span className="text-[#5A5A40] font-bold block mb-1 uppercase tracking-wide text-[10px]">Aba Superior / Alça:</span>
                <p className="text-[#5a564d] leading-relaxed">{report.panelMapping.abaSuperior}</p>
              </div>

              <div className="p-3 bg-[#ece8df] border border-[#d1cdbf] rounded-xl">
                <span className="text-[#8a8578] font-bold block mb-1 uppercase tracking-wide text-[10px]">Aba de Cola (Invisível):</span>
                <p className="text-[#5a564d] leading-relaxed">{report.panelMapping.abaCola}</p>
              </div>

              <div className="p-3 bg-white rounded-xl border border-[#e5e1d8]">
                <span className="text-[#5A5A40] font-bold block mb-1 uppercase tracking-wide text-[10px]">Abas de Fundo:</span>
                <p className="text-[#5a564d] leading-relaxed">{report.panelMapping.fundo}</p>
              </div>
            </div>
          </div>

          {/* SECTION 4: INSTRUÇÕES DE EXECUÇÃO (O PASSO A PASSO) */}
          <div className="bg-[#fcfaf7] p-5 rounded-xl border border-[#e5e1d8] space-y-3">
            <div className="flex items-center gap-2 text-[#5A5A40] font-bold text-xs uppercase tracking-wider border-b border-[#e5e1d8] pb-2">
              <span className="w-5 h-5 rounded-md bg-[#5A5A40] text-white flex items-center justify-center text-[10px]">4</span>
              4. Instruções de Execução (Passo a Passo)
            </div>

            <div className="space-y-2 text-xs">
              {report.stepByStepInstructions.map((step, idx) => (
                <div key={idx} className="flex items-start gap-3 p-3 bg-white rounded-xl border border-[#e5e1d8]">
                  <span className="w-5 h-5 rounded-full bg-[#5A5A40] text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <p className="text-[#3d3d3d] leading-relaxed">{step}</p>
                </div>
              ))}
            </div>
          </div>

          {/* SECTION 5: PROMPT DE IA PARA GERAÇÃO DA ARTE (SEAMLESS PATTERN) */}
          <div className="bg-[#fcfaf7] p-5 rounded-xl border border-[#e5e1d8] space-y-3">
            <div className="flex items-center justify-between border-b border-[#e5e1d8] pb-2">
              <div className="flex items-center gap-2 text-[#5A5A40] font-bold text-xs uppercase tracking-wider">
                <span className="w-5 h-5 rounded-md bg-[#5A5A40] text-white flex items-center justify-center text-[10px]">5</span>
                5. Prompt IA (Pattern de Fundo)
              </div>
            </div>

            <div className="p-3 bg-white border border-[#e5e1d8] rounded-xl font-mono text-xs text-[#5a564d] leading-relaxed select-all">
              {report.aiPatternPrompt}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => copyToClipboard(report.aiPatternPrompt)}
                className="py-2.5 border border-[#5A5A40] text-[#5A5A40] rounded-xl text-[11px] font-bold uppercase tracking-wider hover:bg-[#5A5A40] hover:text-white transition-all flex items-center justify-center gap-2"
              >
                {copiedPrompt ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                {copiedPrompt ? 'PROMPT COPIADO!' : 'COPIAR PROMPT'}
              </button>

              <button
                onClick={() => handleGenerateImageFromPrompt(report.aiPatternPrompt)}
                disabled={generatingPromptImage}
                className="py-2.5 bg-[#5A5A40] hover:bg-[#4a4a35] text-white rounded-xl text-[11px] font-bold uppercase tracking-wider shadow-xs transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {generatingPromptImage ? (
                  <>
                    <RefreshCw size={14} className="animate-spin" />
                    GERANDO IMAGEM COM IA...
                  </>
                ) : (
                  <>
                    <Sparkles size={14} />
                    GERAR IMAGEM AGORA COM IA
                  </>
                )}
              </button>
            </div>

            {/* Generated Image Result Card */}
            {generatedPromptImageUrl && (
              <div className="mt-4 p-4 bg-white rounded-xl border border-[#89A47E]/40 shadow-xs space-y-3 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#5A5A40] flex items-center gap-1.5">
                    <CheckCircle2 size={16} className="text-emerald-600" />
                    Estampa Gerada com Sucesso e Aplicada na Faca 2D!
                  </span>
                  <span className="text-[10px] text-[#8a8578] font-mono">Imagen-3 / Gemini</span>
                </div>

                <div className="flex items-center gap-4">
                  <img
                    src={generatedPromptImageUrl}
                    alt="Estampa gerada por IA"
                    className="w-24 h-24 object-cover rounded-lg border border-[#e5e1d8] shadow-2xs shrink-0"
                  />
                  <div className="space-y-2 text-xs">
                    <p className="text-[#5a564d] leading-relaxed">
                      A textura gerada foi aplicada automaticamente como background do modelo de faca.
                    </p>
                    {onOpenSilhouetteModal && (
                      <button
                        onClick={onOpenSilhouetteModal}
                        className="px-4 py-2 bg-[#89A47E] hover:bg-[#78936d] text-white font-bold text-xs rounded-full shadow-xs transition flex items-center gap-1.5"
                      >
                        <Sparkles size={14} />
                        Ver na Folha de Corte Silhouette (Print & Cut)
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Initial state placeholder when no report generated yet */}
      {!report && !loading && (
        <div className="text-center py-10 bg-[#fcfaf7] rounded-xl border border-[#e5e1d8] space-y-3">
          <FileCode size={36} className="mx-auto text-[#5A5A40]/60" />
          <h3 className="text-sm font-bold text-[#3d3d3d] font-serif-title italic">Pronto para gerar o Relatório Técnico em 5 Etapas</h3>
          <p className="text-xs text-[#8a8578] max-w-md mx-auto leading-relaxed">
            Clique no botão <span className="text-[#5A5A40] font-bold">"Executar Análise IA (5 Etapas)"</span> acima para calcular o mapa de painéis, paleta de cores CMYK, vincos e instrução para corte da caixa {activeTemplate?.name || 'Caixa'}.
          </p>
        </div>
      )}
    </div>
  );

  if (onClose || isOpen !== undefined) {
    if (isOpen === false) return null;
    return (
      <div className="fixed inset-0 z-50 bg-[#3d3d3d]/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 animate-fadeIn">
        {panelContent}
      </div>
    );
  }

  return panelContent;
};
