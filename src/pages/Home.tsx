import React from 'react';
import { Gift, BookOpen, PackageCheck, Sparkles, Smartphone, ArrowRight, Scissors, ShieldCheck, Cpu, FolderHeart, HardDrive } from 'lucide-react';
import { AppRoute } from '../router/useRouter';
import { BrandLogo } from '../components/BrandLogo';

interface HomeProps {
  navigate: (route: AppRoute) => void;
}

export const Home: React.FC<HomeProps> = ({ navigate }) => {
  const categories = [
    {
      id: 'embalagens',
      route: '/embalagens' as AppRoute,
      title: 'Embalagens & Festas',
      subtitle: 'Caixas 3D, Toppers e Embalagens de Festa',
      description: 'Crie caixas personalizadas para lembrancinhas de festas infantis e eventos. Inclui protótipo 3D articulado interativo e relevo de fita banana.',
      moldCount: 12,
      moldsList: ['Caixa Alça', 'Caixa Milk', 'Caixa Pirâmide', 'Caixa Sushi', 'Caixa Bala', 'Caixa Cubo', 'Bis Duplo', 'Caixa Coração', 'Caixa Canudo', 'Maleta Redonda', 'Escalope Docinho', 'Topo 3D'],
      badge: 'Visualização 3D Real',
      badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
      cardBorder: 'hover:border-amber-400',
      icon: Gift,
      gradient: 'from-amber-50 to-orange-50/30'
    },
    {
      id: 'encadernacao',
      route: '/encadernacao' as AppRoute,
      title: 'Encadernação & Papelaria',
      subtitle: 'Planners, Cadernos A5 e Calendários de Mesa',
      description: 'Design de capas duras com margem técnica de vira de 1.5cm e gabarito de furação Wire-O / Espiral com área cega de segurança.',
      moldCount: 2,
      moldsList: ['Capa Dura Caderno/Planner A5', 'Calendário de Mesa Tenda A5'],
      badge: 'Guias de Vira & Wire-O',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      cardBorder: 'hover:border-emerald-400',
      icon: BookOpen,
      gradient: 'from-emerald-50 to-teal-50/30'
    },
    {
      id: 'unboxing',
      route: '/unboxing' as AppRoute,
      title: 'Unboxing & Marca',
      subtitle: 'Tags, Cartões de Agradecimento e Selos',
      description: 'Eleve a experiência de unboxing dos seus clientes. Moldes de tags com furos calculados, cartões de agradecimento e lacres de caixa.',
      moldCount: 3,
      moldsList: ['Tag de Produto (Furo 1cm)', 'Cartão Agradecimento A6', 'Adesivo Lacre de Vedação'],
      badge: 'Margem de Segurança',
      badgeColor: 'bg-blue-100 text-blue-800 border-blue-300',
      cardBorder: 'hover:border-blue-400',
      icon: PackageCheck,
      gradient: 'from-blue-50 to-sky-50/30'
    },
    {
      id: 'acabamentos',
      route: '/acabamentos' as AppRoute,
      title: 'Acabamentos Especiais',
      subtitle: 'Máscaras Técnicas para Foil e Verniz Localizado',
      description: 'Gere matrizes de alto contraste em preto puro 100% sobre fundo branco limpo. Ideal para aplicação de Hot Stamping, Foil e Laser.',
      moldCount: 1,
      moldsList: ['Máscara Técnica Foil / Verniz'],
      badge: 'P&B 100% de Precisão',
      badgeColor: 'bg-purple-100 text-purple-800 border-purple-300',
      cardBorder: 'hover:border-purple-400',
      icon: Sparkles,
      gradient: 'from-purple-50 to-indigo-50/30'
    },
    {
      id: 'digital',
      route: '/digital' as AppRoute,
      title: 'Convites Digitais Interativos',
      subtitle: 'Convites para Celular 9:16 com Botões Clicáveis',
      description: 'Crie convites digitais elegantes no formato 1080×1920 com zonas demarcadas para botões de RSVP (WhatsApp), Localização (GPS) e Presentes.',
      moldCount: 1,
      moldsList: ['Convite Digital Interativo 9:16'],
      badge: 'Layout 1080×1920',
      badgeColor: 'bg-rose-100 text-rose-800 border-rose-300',
      cardBorder: 'hover:border-rose-400',
      icon: Smartphone,
      gradient: 'from-rose-50 to-pink-50/30'
    }
  ];

  return (
    <div className="min-h-screen bg-stone-900 text-stone-100">
      
      {/* Hero Banner Section */}
      <div className="relative overflow-hidden bg-gradient-to-b from-stone-950 via-stone-900 to-stone-900 pt-12 pb-16 border-b border-stone-800">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-amber-500/5 blur-3xl rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-stone-900/90 border border-stone-800 rounded-3xl shadow-2xl backdrop-blur-sm hover:border-amber-500/40 transition">
              <BrandLogo size="lg" showSubtitle={true} />
            </div>
          </div>

          <h1 className="text-3xl sm:text-5xl font-serif font-bold tracking-tight text-stone-100 max-w-3xl mx-auto leading-tight">
            Selecione a Categoria do seu Projeto de Papelaria
          </h1>

          <p className="mt-4 text-sm sm:text-base text-stone-400 max-w-2xl mx-auto leading-relaxed font-sans">
            Cada seção possui um editor dedicado com gabaritos paramétricos reais em milímetros, motor de IA customizado e arquivos de exportação prontos para Silhouette e Cricut.
          </p>

          {/* Quick Feature Badges */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-xs text-stone-400">
            <div className="flex items-center space-x-1.5 bg-stone-800/80 px-3 py-1.5 rounded-full border border-stone-700">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Corte Válido para Plotters (SVG / DXF)</span>
            </div>
            <div className="flex items-center space-x-1.5 bg-stone-800/80 px-3 py-1.5 rounded-full border border-stone-700">
              <Cpu className="w-3.5 h-3.5 text-amber-400" />
              <span>Gerador de Estampas Gemini AI</span>
            </div>
            <div className="flex items-center space-x-1.5 bg-stone-800/80 px-3 py-1.5 rounded-full border border-stone-700">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Exportação 300 DPI em Alta Resolução</span>
            </div>
          </div>
        </div>
      </div>

      {/* Featured AI Full Collection Generator Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-2">
        <div
          onClick={() => navigate('/geracao-automatica')}
          className="group cursor-pointer rounded-3xl bg-gradient-to-r from-amber-500/15 via-rose-500/10 to-stone-900 border border-amber-500/40 hover:border-amber-400 p-6 sm:p-8 shadow-2xl transition-all duration-300 hover:scale-[1.005] flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex items-center space-x-5 relative z-10">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-rose-500 p-0.5 shadow-lg shrink-0 group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-stone-900 rounded-[14px] flex items-center justify-center text-amber-300">
                <Sparkles className="w-8 h-8 animate-pulse" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <span className="px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider rounded-md bg-amber-400 text-stone-950 shadow-sm">
                  NOVO • REVOLUTIONARY IA
                </span>
                <span className="text-xs text-amber-300 font-semibold">Crie em menos de 2 minutos</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-100 group-hover:text-amber-200 transition">
                Geração Automática de Coleção Completa para Festas
              </h2>
              <p className="text-xs sm:text-sm text-stone-300 mt-1 max-w-2xl leading-relaxed">
                Informe o nome, idade, tema e estilo da festa. A plataforma gera automaticamente mais de 50 itens personalizados (Caixas Milk, Pirâmide, Sushi, Topos 3D, Adesivos, Plaquinhas e Cadernos) com identidade visual consistente, facas de corte e marcas de registro prontinhas para Silhouette e Cricut!
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 px-5 py-3.5 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-stone-950 font-bold text-sm rounded-2xl shrink-0 shadow-lg shadow-amber-500/20 group-hover:translate-x-1 transition-transform relative z-10">
            <span>Criar Coleção Agora</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Google Drive Integration Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-2">
        <div
          onClick={() => navigate('/drive')}
          className="group cursor-pointer rounded-2xl bg-gradient-to-r from-stone-850 via-stone-800 to-amber-950/40 border border-stone-700 hover:border-amber-500/60 p-6 shadow-xl transition-all duration-300 hover:shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6"
        >
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0 group-hover:scale-110 transition-transform">
              <HardDrive className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Google Workspace
                </span>
                <span className="text-xs text-stone-400">Pasta: artes papelaria</span>
              </div>
              <h2 className="text-xl font-serif font-bold text-stone-100 group-hover:text-amber-300 transition-colors mt-1">
                Conectar com Google Drive & Buscar Artes por Nome
              </h2>
              <p className="text-xs text-stone-300 mt-1 max-w-2xl">
                Acesse suas estampas e elementos salvos na pasta <strong className="text-amber-300">artes papelaria</strong> do seu Google Drive. Baixe imagens em alta definição ou aplique-as direto nos seus projetos de embalagem.
              </p>
            </div>
          </div>

          <button className="shrink-0 px-5 py-2.5 bg-amber-500 group-hover:bg-amber-400 text-stone-950 text-xs font-bold rounded-xl shadow-lg shadow-amber-500/20 transition flex items-center space-x-2 cursor-pointer">
            <span>Abrir Google Drive</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Portfolio Showcase Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
        <div
          onClick={() => navigate('/portfolio')}
          className="group cursor-pointer rounded-2xl bg-gradient-to-r from-amber-500/10 via-stone-800 to-amber-500/10 border border-amber-500/30 hover:border-amber-400 p-6 shadow-xl transition-all duration-300 hover:shadow-2xl hover:-translate-y-0.5 flex flex-col md:flex-row items-center justify-between gap-6"
        >
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0 group-hover:scale-110 transition-transform">
              <FolderHeart className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Novo Recurso
                </span>
                <span className="text-xs text-stone-400">8 Projetos de Exemplo</span>
              </div>
              <h2 className="text-xl font-serif font-bold text-stone-100 group-hover:text-amber-300 transition-colors mt-1">
                Conheça o Nosso Portfólio de Papelaria & Embalagens
              </h2>
              <p className="text-xs text-stone-300 mt-1 max-w-2xl">
                Navegue por exemplos visuais reais de Caixas Milk 3D, Planners de Capa Dura A5, Kits de Unboxing Eco-Kraft e Convites Digitais com fichas técnicas de corte para Silhouette e Cricut.
              </p>
            </div>
          </div>

          <button className="shrink-0 px-5 py-2.5 bg-amber-500 group-hover:bg-amber-400 text-stone-950 text-xs font-bold rounded-xl shadow-lg shadow-amber-500/20 transition flex items-center space-x-2 cursor-pointer">
            <span>Ver Portfólio Completo</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 5 Main Category Cards Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <div
                key={cat.id}
                onClick={() => navigate(cat.route)}
                className={`group cursor-pointer rounded-2xl bg-stone-800/70 border border-stone-700/80 p-6 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:shadow-2xl hover:bg-stone-800 ${cat.cardBorder}`}
              >
                <div>
                  {/* Card Header: Icon + Badge */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-stone-900 border border-stone-700 flex items-center justify-center text-amber-400 group-hover:scale-110 group-hover:border-amber-500/50 transition-all">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className={`px-2.5 py-1 text-[11px] font-semibold rounded-md border ${cat.badgeColor}`}>
                      {cat.badge}
                    </span>
                  </div>

                  {/* Title & Subtitle */}
                  <h2 className="text-xl font-serif font-bold text-stone-100 group-hover:text-amber-300 transition-colors">
                    {cat.title}
                  </h2>
                  <p className="text-xs font-medium text-amber-400/90 mt-0.5 mb-3">
                    {cat.subtitle}
                  </p>

                  {/* Description */}
                  <p className="text-xs text-stone-300 leading-relaxed mb-6">
                    {cat.description}
                  </p>

                  {/* Mold Templates Preview List */}
                  <div className="bg-stone-900/80 rounded-xl p-3 border border-stone-800 mb-6">
                    <div className="flex items-center justify-between text-[11px] font-medium text-stone-400 mb-2">
                      <span>Moldes Disponíveis</span>
                      <span className="text-stone-200 font-bold bg-stone-800 px-2 py-0.5 rounded-full">
                        {cat.moldCount} {cat.moldCount === 1 ? 'molde' : 'moldes'}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {cat.moldsList.slice(0, 5).map((m, idx) => (
                        <span key={idx} className="text-[10px] bg-stone-800 text-stone-300 px-2 py-0.5 rounded">
                          {m}
                        </span>
                      ))}
                      {cat.moldsList.length > 5 && (
                        <span className="text-[10px] bg-stone-800 text-stone-400 px-1.5 py-0.5 rounded">
                          +{cat.moldsList.length - 5}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Card Action Button */}
                <div className="pt-2 border-t border-stone-700/60 flex items-center justify-between text-xs font-semibold text-amber-400 group-hover:text-amber-300">
                  <span>Abrir Editor da Categoria</span>
                  <div className="w-7 h-7 rounded-full bg-amber-500/10 flex items-center justify-center group-hover:bg-amber-500 group-hover:text-stone-950 transition-all">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
