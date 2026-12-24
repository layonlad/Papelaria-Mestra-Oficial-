import React from 'react';
import { GoogleDriveGallery } from '../components/GoogleDriveGallery';
import { AppRoute } from '../router/useRouter';
import { ArrowLeft, HardDrive, Sparkles, FolderCheck, ShieldCheck } from 'lucide-react';

interface GoogleDrivePageProps {
  navigate: (route: AppRoute) => void;
}

export const GoogleDrivePage: React.FC<GoogleDrivePageProps> = ({ navigate }) => {
  const handleApplyImageToDesign = (imageUrl: string, fileName: string) => {
    // Store in localStorage so design editors (Embalagens/Encadernacao) can load it as active pattern or uploaded image
    localStorage.setItem('papelaria_drive_active_image', imageUrl);
    localStorage.setItem('papelaria_drive_active_filename', fileName);
    // Navigate to Embalagens editor as default target
    navigate('/embalagens');
  };

  return (
    <div className="min-h-screen bg-stone-900 text-stone-100 flex flex-col">
      {/* Top Bar Navigation */}
      <div className="bg-stone-950 border-b border-stone-800 py-3 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center space-x-2 text-xs font-semibold text-stone-400 hover:text-amber-400 transition-colors bg-stone-900 px-3 py-1.5 rounded-xl border border-stone-800 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar ao Inicio</span>
          </button>

          <div className="flex items-center space-x-2 text-xs text-stone-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Conexão Oficial com Google Drive API</span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <GoogleDriveGallery onApplyImageToDesign={handleApplyImageToDesign} />
      </main>

      {/* Footer Instructions */}
      <footer className="bg-stone-950 border-t border-stone-800 py-8 text-stone-400 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start space-x-3">
            <FolderCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-stone-200 block mb-1">Pasta "artes papelaria"</span>
              <span>Crie uma pasta com o nome exato <strong>artes papelaria</strong> no seu Google Drive. Todas as subpastas e artes serão organizadas automaticamente nesta aba.</span>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <HardDrive className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-stone-200 block mb-1">Busca por Nome Instantânea</span>
              <span>Digite palavras-chave (ex: "borboleta", "balão", "floral") para localizar e baixar imagens em alta definição imediatamente.</span>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <Sparkles className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-stone-200 block mb-1">Aplicação Direta nos Moldes</span>
              <span>Selecione qualquer estampa da sua biblioteca do Drive para aplicá-la como textura de fundo na sua caixa milk, planner ou papelaria.</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
