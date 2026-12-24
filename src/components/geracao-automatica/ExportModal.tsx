import React, { useState } from 'react';
import JSZip from 'jszip';
import { X, Download, FileArchive, Printer, Scissors, FileText, CheckCircle2, Sparkles, Folder } from 'lucide-react';
import { CollectionItem, CollectionIdentity } from '../../types/geracaoAutomatica';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CollectionItem[];
  identity: CollectionIdentity;
  childName: string;
  childAge: string;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  items,
  identity,
  childName,
  childAge,
}) => {
  const [isZipping, setIsZipping] = useState(false);
  const [zipProgress, setZipProgress] = useState(0);
  const [selectedFormat, setSelectedFormat] = useState<'ZIP' | 'PDF' | 'SVG' | 'DXF' | 'STUDIO'>('ZIP');

  if (!isOpen) return null;

  const handleGenerateAndDownloadZip = async () => {
    setIsZipping(true);
    setZipProgress(10);

    try {
      const zip = new JSZip();

      // Folders
      const folderCaixas = zip.folder('01_Caixas_Personalizadas');
      const folderTopos = zip.folder('02_Topos_e_Toppers');
      const folderAdesivos = zip.folder('03_Adesivos_e_Rotulos');
      const folderPapelaria = zip.folder('04_Papelaria_e_Decoracao');
      const folderEncadernacao = zip.folder('05_Encadernacao_e_Memorias');

      setZipProgress(30);

      // Add readme file with Silhouette & Cricut cutting parameters
      const guideText = `=====================================================
PAPELARIA MESTRA • GUIA TÉCNICO DE CORTE & IMPRESSÃO
Coleção: ${identity.themeTitle}
Aniversariante: ${childName} (${childAge})
Data de Geração: ${new Date().toLocaleDateString('pt-BR')}
=====================================================

1. CONFIGURAÇÕES RECOMENDADAS PARA SILHOUETTE (CAMEO / PORTRAIT):
   - Marcas de Registro: Ativar 'Tipo 1' (Quadrado superior esquerdo + cantoneiras L).
   - Margem das Marcas: 10mm.
   - Offset Papel 180g: Lâmina 3 | Força 20 | Velocidade 8 | Passadas 1
   - Fotográfico Matte 230g: Lâmina 4 | Força 28 | Velocidade 6 | Passadas 1
   - Lamicote / Color Plus 250g: Lâmina 5 | Força 33 | Velocidade 4 | Passadas 2

2. CONVENÇÃO DE CORES DE LINHA NAS FACAS:
   - Linha Vermelha (#EF4444): CORTE CONTINUO
   - Linha Azul (#3B82F6): VINCO / DOBRA (PONTILHADO)
   - Linha Branca/Cinza: ABA DE COLA (SEM TINTA PARA ADERÊNCIA)

3. ARQUIVOS INCLUÍDOS NESTE PACOTE (${items.length} ITENS):
${items.map((it) => `   - [${it.category.toUpperCase()}] ${it.name} (${it.dimensionsMm}) - Papel: ${it.recommendedPaper}`).join('\n')}

Dúvidas ou suporte: Ateliê Papelaria Mestra
=====================================================`;

      zip.file('GUIA_TECNICO_DE_CORTE.txt', guideText);

      // Generate SVG / Vector file content for each item
      let processed = 0;
      for (const item of items) {
        processed++;
        setZipProgress(30 + Math.floor((processed / items.length) * 60));

        const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
  <defs>
    <style>
      .cut-line { stroke: #EF4444; stroke-width: 2; fill: none; }
      .crease-line { stroke: #3B82F6; stroke-width: 1.5; stroke-dasharray: 4 3; fill: none; }
      .title-text { font-family: 'Georgia', serif; font-size: 24px; font-weight: bold; fill: #1C1917; }
      .sub-text { font-family: 'sans-serif'; font-size: 14px; fill: #78716C; }
    </style>
  </defs>
  
  <!-- Fundo com a cor da paleta -->
  <rect width="800" height="600" fill="${identity.palette[0] || '#FAF6F0'}" />
  
  <!-- Silhouette Type 1 Registration Marks -->
  <rect x="20" y="20" width="16" height="16" fill="#000000" />
  <path d="M 780 20 L 780 40 M 780 20 L 760 20" stroke="#000000" stroke-width="3" fill="none" />
  <path d="M 20 580 L 20 560 M 20 580 L 40 580" stroke="#000000" stroke-width="3" fill="none" />
  
  <!-- Dieline Outline for ${item.name} -->
  <g transform="translate(100, 80)">
    <rect x="0" y="0" width="600" height="400" rx="16" fill="#FFFFFF" opacity="0.9" class="cut-line" />
    <line x1="150" y1="0" x2="150" y2="400" class="crease-line" />
    <line x1="300" y1="0" x2="300" y2="400" class="crease-line" />
    <line x1="450" y1="0" x2="450" y2="400" class="crease-line" />
    <line x1="0" y1="120" x2="600" y2="120" class="crease-line" />
    <line x1="0" y1="280" x2="600" y2="280" class="crease-line" />
    
    <text x="300" y="190" text-anchor="middle" class="title-text">${childName} - ${childAge}</text>
    <text x="300" y="220" text-anchor="middle" class="sub-text">${item.name} (${identity.themeTitle})</text>
  </g>
</svg>`;

        const safeFileName = item.name.toLowerCase().replace(/[^a-z0-9]/g, '_');

        if (item.category === 'Caixas') {
          folderCaixas?.file(`${safeFileName}_corte.svg`, svgContent);
        } else if (item.category === 'Topos') {
          folderTopos?.file(`${safeFileName}_corte.svg`, svgContent);
        } else if (item.category === 'Adesivos') {
          folderAdesivos?.file(`${safeFileName}_rotulo.svg`, svgContent);
        } else if (item.category === 'Papelaria') {
          folderPapelaria?.file(`${safeFileName}_papelaria.svg`, svgContent);
        } else if (item.category === 'Encadernacao') {
          folderEncadernacao?.file(`${safeFileName}_capa.svg`, svgContent);
        }
      }

      setZipProgress(95);

      // Generate Zip Blob and trigger download
      const content = await zip.generateAsync({ type: 'blob' });
      setZipProgress(100);

      const url = URL.createObjectURL(content);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Colecao_Festas_${childName.replace(/\s+/g, '_')}_${identity.themeTitle.replace(/\s+/g, '_')}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setIsZipping(false);
      onClose();
    } catch (err) {
      console.error('Erro ao gerar pacote ZIP:', err);
      setIsZipping(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-stone-900 border border-stone-800 rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl space-y-6 animate-scaleIn">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-stone-800 pb-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold mb-1">
              <Sparkles className="w-3 h-3" />
              <span>Exportar Pacote Pronto de Produção</span>
            </div>
            <h3 className="text-xl font-bold font-serif text-stone-100">
              Exportar Coleção da Festa
            </h3>
          </div>
          <button onClick={onClose} disabled={isZipping} className="text-stone-400 hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Format Selector */}
        <div className="space-y-3">
          <label className="block text-xs font-bold uppercase text-stone-300">Formato Principal do Download:</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <button
              onClick={() => setSelectedFormat('ZIP')}
              className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                selectedFormat === 'ZIP'
                  ? 'bg-amber-500/20 border-amber-400 ring-1 ring-amber-400 text-amber-300'
                  : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-white'
              }`}
            >
              <FileArchive className="w-5 h-5 mb-1 text-amber-400" />
              <div className="font-bold text-xs">Pacote Completo ZIP</div>
              <div className="text-[10px] text-stone-500">Organizado em pastas</div>
            </button>

            <button
              onClick={() => setSelectedFormat('PDF')}
              className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                selectedFormat === 'PDF'
                  ? 'bg-amber-500/20 border-amber-400 ring-1 ring-amber-400 text-amber-300'
                  : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-white'
              }`}
            >
              <Printer className="w-5 h-5 mb-1 text-sky-400" />
              <div className="font-bold text-xs">PDF para Impressão</div>
              <div className="text-[10px] text-stone-500">Com marcas de registro</div>
            </button>

            <button
              onClick={() => setSelectedFormat('STUDIO')}
              className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                selectedFormat === 'STUDIO'
                  ? 'bg-amber-500/20 border-amber-400 ring-1 ring-amber-400 text-amber-300'
                  : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-white'
              }`}
            >
              <Scissors className="w-5 h-5 mb-1 text-rose-400" />
              <div className="font-bold text-xs">Silhouette Studio</div>
              <div className="text-[10px] text-stone-500">Veto com camadas</div>
            </button>
          </div>
        </div>

        {/* Contents Summary */}
        <div className="bg-stone-950 border border-stone-800 p-4 rounded-2xl space-y-2">
          <div className="text-xs font-bold text-stone-300 flex items-center space-x-2">
            <Folder className="w-4 h-4 text-amber-400" />
            <span>Resumo dos Arquivos Inclusos ({items.length} itens):</span>
          </div>
          <div className="grid grid-cols-2 text-[11px] text-stone-400 gap-1 pt-1">
            <span>• Caixas Personalizadas: {items.filter((i) => i.category === 'Caixas').length} moldes</span>
            <span>• Topos de Bolo e Doces: {items.filter((i) => i.category === 'Topos').length} arquivos</span>
            <span>• Adesivos e Rótulos: {items.filter((i) => i.category === 'Adesivos').length} cartelas</span>
            <span>• Papelaria e Decoração: {items.filter((i) => i.category === 'Papelaria').length} artes</span>
            <span>• Encadernação e Cadernos: {items.filter((i) => i.category === 'Encadernacao').length} capas</span>
            <span>• Guia de Configuração de Lâmina/Papel</span>
          </div>
        </div>

        {/* Zipping Progress Bar */}
        {isZipping && (
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between text-xs text-amber-300 font-medium">
              <span>Compactando vetor e artes da festa...</span>
              <span>{zipProgress}%</span>
            </div>
            <div className="w-full h-2 bg-stone-950 rounded-full overflow-hidden border border-stone-800">
              <div className="h-full bg-gradient-to-r from-amber-500 to-rose-500 transition-all duration-200" style={{ width: `${zipProgress}%` }} />
            </div>
          </div>
        )}

        {/* Action Button */}
        <div className="pt-2">
          <button
            onClick={handleGenerateAndDownloadZip}
            disabled={isZipping}
            className={`w-full py-4 px-6 rounded-2xl font-bold text-sm flex items-center justify-center space-x-2 shadow-lg transition-all cursor-pointer ${
              isZipping
                ? 'bg-stone-800 text-stone-500 cursor-wait'
                : 'bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-stone-950 shadow-amber-500/20'
            }`}
          >
            <Download className="w-4 h-4 text-stone-950" />
            <span>{isZipping ? 'Gerando Pacote ZIP...' : 'Baixar Pacote de Produção Prontinho'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
