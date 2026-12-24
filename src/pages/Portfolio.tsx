import React from 'react';
import { PortfolioShowcase } from '../components/PortfolioShowcase';
import { AppRoute } from '../router/useRouter';
import { FolderHeart, Sparkles, Scissors, Award, Layers, ArrowLeft } from 'lucide-react';

interface PortfolioPageProps {
  navigate: (route: AppRoute) => void;
}

export const PortfolioPage: React.FC<PortfolioPageProps> = ({ navigate }) => {
  return (
    <div className="min-h-screen bg-stone-900 text-stone-100 flex flex-col">
      {/* Hero Header Section */}
      <div className="relative overflow-hidden bg-gradient-to-b from-stone-950 via-stone-900 to-stone-900 pt-10 pb-12 border-b border-stone-800">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-80 bg-amber-500/5 blur-3xl rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          {/* Back to Home Navigation */}
          <div className="mb-6">
            <button
              onClick={() => navigate('/')}
              className="inline-flex items-center space-x-2 text-xs font-semibold text-stone-400 hover:text-amber-400 transition-colors bg-stone-800/80 px-3 py-1.5 rounded-xl border border-stone-700/80 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar ao Menu Principal</span>
            </button>
          </div>

          <div className="text-center max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-medium">
              <FolderHeart className="w-4 h-4" />
              <span>Portfólio & Galeria de Inspiracão de Papelaria</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-serif font-bold tracking-tight text-stone-100 leading-tight">
              Galeria de Projetos & Moldes Reais Produzidos
            </h1>

            <p className="text-sm sm:text-base text-stone-400 leading-relaxed font-sans">
              Explore exemplos visuais de projetos de embalagens, encadernação de luxo, kits de unboxing e convites digitais criados no Papelaria Mestra. Cada projeto inclui especificações técnicas reais de corte e papel para Silhouette e Cricut.
            </p>

            {/* Quick Stats Banner */}
            <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto text-center">
              <div className="bg-stone-800/60 p-3 rounded-2xl border border-stone-700/60">
                <span className="block text-xl font-bold font-serif text-amber-400">100%</span>
                <span className="text-[11px] text-stone-400">Validados em Corte Real</span>
              </div>
              <div className="bg-stone-800/60 p-3 rounded-2xl border border-stone-700/60">
                <span className="block text-xl font-bold font-serif text-amber-400">300 DPI</span>
                <span className="text-[11px] text-stone-400">Resolução de Impressão</span>
              </div>
              <div className="bg-stone-800/60 p-3 rounded-2xl border border-stone-700/60">
                <span className="block text-xl font-bold font-serif text-amber-400">SVG & DXF</span>
                <span className="text-[11px] text-stone-400">Exportação Direta</span>
              </div>
              <div className="bg-stone-800/60 p-3 rounded-2xl border border-stone-700/60">
                <span className="block text-xl font-bold font-serif text-amber-400">3D Live</span>
                <span className="text-[11px] text-stone-400">Simulação Tridimensional</span>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <PortfolioShowcase navigate={navigate} />
      </main>

      {/* Footer Banner CTA */}
      <div className="bg-stone-950 border-t border-stone-800 py-10">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-4">
          <div className="w-12 h-12 bg-amber-500/10 text-amber-400 rounded-2xl flex items-center justify-center mx-auto border border-amber-500/20">
            <Scissors className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-serif font-bold text-stone-100">
            Pronto para criar sua própria coleção de papelaria?
          </h2>
          <p className="text-xs text-stone-400 max-w-xl mx-auto">
            Escolha um dos nossos editores dedicados com gabaritos paramétricos em milímetros, suporte a inteligência artificial para estampas e exportação vetorial limpa.
          </p>
          <div className="pt-2">
            <button
              onClick={() => navigate('/')}
              className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-500/20 transition cursor-pointer"
            >
              Explorar Categorias de Moldes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
