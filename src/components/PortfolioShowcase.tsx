import React, { useState } from 'react';
import {
  Scissors,
  Eye,
  ExternalLink,
  Layers,
  Sparkles,
  Tag,
  CheckCircle2,
  FileText,
  Filter,
  Maximize2,
  X,
  Palette,
  Info,
  Ruler,
  Clock
} from 'lucide-react';
import { AppRoute } from '../router/useRouter';

export interface PortfolioProject {
  id: string;
  title: string;
  subtitle: string;
  category: 'embalagens' | 'encadernacao' | 'unboxing' | 'acabamentos' | 'digital';
  categoryLabel: string;
  badgeColor: string;
  imageUrl: string;
  galleryUrls: string[];
  description: string;
  clientStory: string;
  specifications: {
    paperType: string;
    paperGsm: string;
    bladeSetting: string;
    cutForce: string;
    cutSpeed: string;
    dimensionsMm: string;
    creaseType: string;
    assemblyTimeMinutes: number;
    colorPalette: string[];
  };
  tags: string[];
  targetRoute: AppRoute;
}

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'caixa-milk-jardim',
    title: 'Caixa Milk "Jardim Encantado 3D"',
    subtitle: 'Embalagem de Festa com Camadas e Aplique em Relevo',
    category: 'embalagens',
    categoryLabel: 'Embalagens & Festas',
    badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    imageUrl: 'https://picsum.photos/seed/milkbox-jardim/800/600',
    galleryUrls: [
      'https://picsum.photos/seed/milkbox-jardim/800/600',
      'https://picsum.photos/seed/jardim-detail1/800/600',
      'https://picsum.photos/seed/jardim-detail2/800/600'
    ],
    description:
      'Caixa Milk personalizada com fechamento superior por canudo decorativo de papel e fita de cetim. Possui apliques em 3D de borboletas em 3 camadas de relevo com fita banana e estampa aquarelada suave.',
    clientStory:
      'Desenvolvido para uma festa de 1 ano com tema Jardim Encantado. O grande diferencial foi o encaixe fácil sem necessidade de fita dupla face no fundo, otimizando o tempo de montagem do ateliê.',
    specifications: {
      paperType: 'Papel Offset Fosco',
      paperGsm: '240g/m²',
      bladeSetting: 'Lâmina Roçadeira Nível 3 (Silhouette)',
      cutForce: '28 (Velocidade 8)',
      cutSpeed: '8 cm/s',
      dimensionsMm: '65 x 65 x 140 mm',
      creaseType: 'Vinco tracejado pontilhado (0.8mm)',
      assemblyTimeMinutes: 3,
      colorPalette: ['#fbcfe8', '#fef08a', '#bbf7d0', '#e0e7ff']
    },
    tags: ['Caixa Milk', 'Corte Silhouette', 'Aplique 3D', 'Papel Offset 240g', 'Festa Infantil'],
    targetRoute: '/embalagens'
  },
  {
    id: 'planner-botanico',
    title: 'Planner Anual Capa Dura "Botânico Gold"',
    subtitle: 'Encadernação de Luxo com Margem de Vira & Wire-O',
    category: 'encadernacao',
    categoryLabel: 'Encadernação & Papelaria',
    badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    imageUrl: 'https://picsum.photos/seed/planner-botanico/800/600',
    galleryUrls: [
      'https://picsum.photos/seed/planner-botanico/800/600',
      'https://picsum.photos/seed/planner-inside/800/600',
      'https://picsum.photos/seed/planner-close/800/600'
    ],
    description:
      'Planner A5 de capa dura revestido com papel fotográfico adesivo laminado a fosco. Apresenta aplicação de Hot Stamping dourado nos elementos florais da capa e lombada reforçada.',
    clientStory:
      'Gabarito calculado com vira de 1.5cm e margem de furação Wire-O de 18mm para evitar perfurar elementos importantes do layout interno. Sucesso de vendas para papelaria executiva.',
    specifications: {
      paperType: 'Papelão Cinza Hórus + Papel Foto Adesivo',
      paperGsm: '2.0mm (Capa) / 130g (Laminado)',
      bladeSetting: 'Estilete de Precisão / Cortador de Garra',
      cutForce: 'N/A (Recorte manual de cantos 45°)',
      cutSpeed: 'N/A',
      dimensionsMm: '155 x 215 mm (Capa A5)',
      creaseType: 'Lombada quadrada com vinco duplo de 2.0mm',
      assemblyTimeMinutes: 12,
      colorPalette: ['#166534', '#ca8a04', '#fef3c7', '#1f2937']
    },
    tags: ['Planner A5', 'Capa Dura', 'Hot Stamping', 'Wire-O', 'Papelaria Fina'],
    targetRoute: '/encadernacao'
  },
  {
    id: 'unboxing-kraft-eco',
    title: 'Kit Unboxing E-commerce "Kraft Eco Premium"',
    subtitle: 'Experiência de Marca Sustentável para Ateliês',
    category: 'unboxing',
    categoryLabel: 'Unboxing & Marca',
    badgeColor: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
    imageUrl: 'https://picsum.photos/seed/unboxing-kraft/800/600',
    galleryUrls: [
      'https://picsum.photos/seed/unboxing-kraft/800/600',
      'https://picsum.photos/seed/unboxing-tags/800/600',
      'https://picsum.photos/seed/unboxing-seal/800/600'
    ],
    description:
      'Conjunto completo para unboxing composto por Caixa Postal Kraft 300g, Tags com furo de 10mm para cordão de sisal, Cartão de Agradecimento A6 e Lacre de Segurança Adesivo.',
    clientStory:
      'Projetado para marcas de cosméticos artesanais que buscam posicionamento ecológico sem abrir mão do requinte visual. Todas as tags possuem margem de segurança para o furo.',
    specifications: {
      paperType: 'Papel Kraft Natural Rústico',
      paperGsm: '300g/m² (Caixa e Tag)',
      bladeSetting: 'Lâmina Roçadeira Nível 4 (Silhouette)',
      cutForce: '33 (Velocidade 5)',
      cutSpeed: '5 cm/s',
      dimensionsMm: 'Caixa: 200 x 150 x 60 mm',
      creaseType: 'Vinco cego reforçado',
      assemblyTimeMinutes: 5,
      colorPalette: ['#78350f', '#d97706', '#fef3c7', '#334155']
    },
    tags: ['Kraft 300g', 'Unboxing', 'Tags de Produto', 'E-commerce', 'Sustentável'],
    targetRoute: '/unboxing'
  },
  {
    id: 'cartao-hotstamping-rose',
    title: 'Cartão de Visita com Foil Rose Gold',
    subtitle: 'Máscara Técnica de Alta Precisão (K100%)',
    category: 'acabamentos',
    categoryLabel: 'Acabamentos Especiais',
    badgeColor: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
    imageUrl: 'https://picsum.photos/seed/luxury-card/800/600',
    galleryUrls: [
      'https://picsum.photos/seed/luxury-card/800/600',
      'https://picsum.photos/seed/luxury-card-detail/800/600'
    ],
    description:
      'Cartão institucional premium com acabamento em Hot Stamping metálico Rose Gold e bordas com pintura lateral. Acompanha matriz técnica em P&B 100% vetor em registro absoluto.',
    clientStory:
      'A máscara gerada pelo Papelaria Mestra garantiu registro perfeito de 0.1mm entre o impresso offset e o clichê metálico de termo-impressão.',
    specifications: {
      paperType: 'Papel Algodão / Cotton Touch',
      paperGsm: '350g/m²',
      bladeSetting: 'Guilhotina Gráfica Industrial',
      cutForce: 'N/A',
      cutSpeed: 'N/A',
      dimensionsMm: '90 x 50 mm',
      creaseType: 'Nenhum',
      assemblyTimeMinutes: 1,
      colorPalette: ['#be123c', '#fb7185', '#fff1f2', '#0f172a']
    },
    tags: ['Hot Stamping', 'Máscara K100', 'Verniz Localizado', 'Papel Algodão', 'Luxo'],
    targetRoute: '/acabamentos'
  },
  {
    id: 'convite-casamento-digital',
    title: 'Convite Digital Interativo "Casamento Botânico"',
    subtitle: 'Layout 9:16 para WhatsApp com RSVP e GPS',
    category: 'digital',
    categoryLabel: 'Convites Digitais',
    badgeColor: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
    imageUrl: 'https://picsum.photos/seed/convite-digital/800/600',
    galleryUrls: [
      'https://picsum.photos/seed/convite-digital/800/600',
      'https://picsum.photos/seed/convite-phone/800/600'
    ],
    description:
      'Convite interativo otimizado para telas de smartphones (1080x1920px). Inclui 3 botões estilizados de alta sensibilidade ao toque para Confirmação no WhatsApp, Localização no Waze e Lista de Presentes.',
    clientStory:
      'Enviado para mais de 200 convidados. A taxa de confirmação automática por WhatsApp superou 85% nos primeiros 3 dias devido à facilidade de navegação nos botões.',
    specifications: {
      paperType: 'Mídia Digital (Mobile PDF/PNG)',
      paperGsm: 'N/A (Digital 72-300 DPI)',
      bladeSetting: 'N/A',
      cutForce: 'N/A',
      cutSpeed: 'N/A',
      dimensionsMm: '1080 x 1920 px (Proporção 9:16)',
      creaseType: 'Nenhum',
      assemblyTimeMinutes: 0,
      colorPalette: ['#064e3b', '#a7f3d0', '#ecfdf5', '#d97706']
    },
    tags: ['Convite Digital', 'WhatsApp RSVP', 'Layout 9:16', 'Botões Interativos'],
    targetRoute: '/digital'
  },
  {
    id: 'caixa-piramide-cosmos',
    title: 'Caixa Pirâmide "Universo Prateado"',
    subtitle: 'Caixa Cone com Topo Recortado em Lamicote',
    category: 'embalagens',
    categoryLabel: 'Embalagens & Festas',
    badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    imageUrl: 'https://picsum.photos/seed/piramide-cosmos/800/600',
    galleryUrls: [
      'https://picsum.photos/seed/piramide-cosmos/800/600',
      'https://picsum.photos/seed/piramide-detail/800/600'
    ],
    description:
      'Caixa formato pirâmide / cone de 4 lados com topo recortado em formato de constelação e acabamento reflexivo em papel Lamicote Prata 250g.',
    clientStory:
      'Utilizada para lembrancinhas de formatura de astronomia. O molde paramétrico permitiu ajustar a base em segundos mantendo o encaixe da trava do fundo.',
    specifications: {
      paperType: 'Papel Lamicote Metalizado Prata',
      paperGsm: '250g/m²',
      bladeSetting: 'Lâmina Silhouette Nível 4',
      cutForce: '30 (Velocidade 6)',
      cutSpeed: '6 cm/s',
      dimensionsMm: '70 x 70 x 160 mm',
      creaseType: 'Vinco vincado contínuo',
      assemblyTimeMinutes: 4,
      colorPalette: ['#1e1b4b', '#6366f1', '#e0e7ff', '#94a3b8']
    },
    tags: ['Caixa Pirâmide', 'Lamicote', 'Festa Formatura', 'Recorte de Precisão'],
    targetRoute: '/embalagens'
  },
  {
    id: 'calendario-tenda-a5',
    title: 'Calendário de Mesa "Mantra Semanal"',
    subtitle: 'Papelaria de Organização com Base Tenda Rígida',
    category: 'encadernacao',
    categoryLabel: 'Encadernação & Papelaria',
    badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    imageUrl: 'https://picsum.photos/seed/calendario-tenda/800/600',
    galleryUrls: [
      'https://picsum.photos/seed/calendario-tenda/800/600',
      'https://picsum.photos/seed/calendario-pages/800/600'
    ],
    description:
      'Calendário de mesa articulado em formato de tenda com base triangular rígida. Miolo de 12 meses em papel couché com frases motivacionais de caligrafia.',
    clientStory:
      'O template garante que os vincos da base triangular fiquem perfeitamente firmes, impedindo que o calendário escorregue ou abra na mesa do cliente.',
    specifications: {
      paperType: 'Papelão Duplex (Base) + Couché (Miolo)',
      paperGsm: '300g/m² (Base) / 170g (Miolo)',
      bladeSetting: 'Lâmina Silhouette Nível 3',
      cutForce: '32 (Velocidade 7)',
      cutSpeed: '7 cm/s',
      dimensionsMm: '210 x 150 x 80 mm',
      creaseType: 'Triplo vinco de base',
      assemblyTimeMinutes: 6,
      colorPalette: ['#78350f', '#fef3c7', '#451a03', '#d97706']
    },
    tags: ['Calendário de Mesa', 'Papelaria Corporativa', 'Wire-O 5/8', 'Couché 170g'],
    targetRoute: '/encadernacao'
  },
  {
    id: 'caixa-sushi-festas',
    title: 'Caixa Sushi com Trava Superior Antiqueda',
    subtitle: 'Encaixe Inteligente sem Cola para Doces Finos',
    category: 'embalagens',
    categoryLabel: 'Embalagens & Festas',
    badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    imageUrl: 'https://picsum.photos/seed/caixa-sushi/800/600',
    galleryUrls: [
      'https://picsum.photos/seed/caixa-sushi/800/600',
      'https://picsum.photos/seed/sushi-detail/800/600'
    ],
    description:
      'Caixa inspirada na tradicional embalagem japonesa de sushi, com quatro abas curvadas no topo que se trancam mutuamente sem precisar de cola.',
    clientStory:
      'Ideal para produzir em grande quantidade para eventos corporativos e casamentos, pois a dobragem rápida economiza até 60% do tempo de produção.',
    specifications: {
      paperType: 'Papel Matte Fotográfico',
      paperGsm: '230g/m²',
      bladeSetting: 'Lâmina Nível 3 (Silhouette)',
      cutForce: '26 (Velocidade 9)',
      cutSpeed: '9 cm/s',
      dimensionsMm: '70 x 70 x 85 mm',
      creaseType: 'Vinco suave',
      assemblyTimeMinutes: 2,
      colorPalette: ['#991b1b', '#fef2f2', '#f87171', '#1f2937']
    },
    tags: ['Caixa Sushi', 'Sem Cola', 'Montagem Rápida', 'Doces Finos'],
    targetRoute: '/embalagens'
  }
];

interface PortfolioShowcaseProps {
  navigate: (route: AppRoute) => void;
}

export const PortfolioShowcase: React.FC<PortfolioShowcaseProps> = ({ navigate }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);
  const [activeGalleryIndex, setActiveGalleryIndex] = useState<number>(0);

  const categories = [
    { id: 'all', label: 'Todos os Projetos' },
    { id: 'embalagens', label: 'Embalagens & Festas' },
    { id: 'encadernacao', label: 'Encadernação & Papelaria' },
    { id: 'unboxing', label: 'Unboxing & Marca' },
    { id: 'acabamentos', label: 'Acabamentos Especiais' },
    { id: 'digital', label: 'Convites Digitais' }
  ];

  const filteredProjects =
    selectedCategory === 'all'
      ? PORTFOLIO_PROJECTS
      : PORTFOLIO_PROJECTS.filter((p) => p.category === selectedCategory);

  return (
    <div className="w-full space-y-8">
      {/* Category Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-stone-900/90 p-4 rounded-2xl border border-stone-800 backdrop-blur-md">
        <div className="flex items-center space-x-2 text-stone-300 text-xs font-semibold uppercase tracking-wider">
          <Filter className="w-4 h-4 text-amber-400" />
          <span>Filtrar por Categoria:</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-xl border transition-all cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-amber-500 text-stone-950 font-semibold border-amber-400 shadow-lg shadow-amber-500/20'
                  : 'bg-stone-800 text-stone-300 border-stone-700 hover:bg-stone-750 hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map((project) => (
          <div
            key={project.id}
            className="group bg-stone-800/80 border border-stone-700/80 rounded-2xl overflow-hidden hover:border-amber-500/50 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 flex flex-col justify-between"
          >
            {/* Card Image Area */}
            <div>
              <div className="relative aspect-4/3 overflow-hidden bg-stone-950">
                <img
                  src={project.imageUrl}
                  alt={project.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-transparent to-transparent opacity-80" />

                {/* Top Badge */}
                <div className="absolute top-3 left-3">
                  <span
                    className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg border backdrop-blur-md ${project.badgeColor}`}
                  >
                    {project.categoryLabel}
                  </span>
                </div>

                {/* Quick View Button */}
                <button
                  onClick={() => {
                    setSelectedProject(project);
                    setActiveGalleryIndex(0);
                  }}
                  className="absolute bottom-3 right-3 px-3 py-1.5 bg-stone-900/90 hover:bg-amber-500 text-stone-200 hover:text-stone-950 text-xs font-semibold rounded-lg border border-stone-700 hover:border-amber-400 transition-all flex items-center space-x-1.5 cursor-pointer backdrop-blur-sm"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Ver Detalhes</span>
                </button>
              </div>

              {/* Card Content */}
              <div className="p-5 space-y-3">
                <h3 className="font-serif text-lg font-bold text-stone-100 group-hover:text-amber-300 transition-colors">
                  {project.title}
                </h3>
                <p className="text-xs text-stone-400 font-medium">
                  {project.subtitle}
                </p>
                <p className="text-xs text-stone-300 leading-relaxed line-clamp-3">
                  {project.description}
                </p>

                {/* Spec Badges Snippet */}
                <div className="pt-2 flex flex-wrap gap-1.5">
                  <span className="text-[10px] bg-stone-900 text-stone-300 px-2 py-0.5 rounded border border-stone-800 flex items-center gap-1">
                    <FileText className="w-3 h-3 text-amber-400" />
                    {project.specifications.paperType} ({project.specifications.paperGsm})
                  </span>
                  <span className="text-[10px] bg-stone-900 text-stone-300 px-2 py-0.5 rounded border border-stone-800 flex items-center gap-1">
                    <Ruler className="w-3 h-3 text-amber-400" />
                    {project.specifications.dimensionsMm}
                  </span>
                </div>
              </div>
            </div>

            {/* Card Footer Actions */}
            <div className="p-4 bg-stone-900/60 border-t border-stone-700/60 flex items-center justify-between gap-2">
              <button
                onClick={() => {
                  setSelectedProject(project);
                  setActiveGalleryIndex(0);
                }}
                className="text-xs text-stone-400 hover:text-stone-200 font-medium flex items-center space-x-1 cursor-pointer"
              >
                <Info className="w-3.5 h-3.5 text-amber-400" />
                <span>Ficha Técnica</span>
              </button>

              <button
                onClick={() => navigate(project.targetRoute)}
                className="px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500 text-amber-400 hover:text-stone-950 border border-amber-500/30 hover:border-amber-400 text-xs font-semibold rounded-xl transition-all flex items-center space-x-1.5 cursor-pointer"
              >
                <span>Abrir no Editor</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Project Detail Modal */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-stone-900 border border-stone-700 rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl text-stone-100 relative">
            
            {/* Modal Header */}
            <div className="sticky top-0 z-10 bg-stone-900/95 backdrop-blur-md px-6 py-4 border-b border-stone-800 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Scissors className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-serif font-bold text-xl text-stone-100">
                    {selectedProject.title}
                  </h2>
                  <p className="text-xs text-stone-400">
                    {selectedProject.categoryLabel} • Projeto Real
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedProject(null)}
                className="p-2 text-stone-400 hover:text-white rounded-xl hover:bg-stone-800 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-8">
              
              {/* Image Gallery Showcase */}
              <div className="space-y-3">
                <div className="relative aspect-16/9 bg-stone-950 rounded-2xl overflow-hidden border border-stone-800">
                  <img
                    src={selectedProject.galleryUrls[activeGalleryIndex] || selectedProject.imageUrl}
                    alt={selectedProject.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 right-3 bg-stone-900/80 px-2.5 py-1 rounded-lg text-[11px] text-stone-300 backdrop-blur-md border border-stone-700">
                    Exemplo Físico Produzido
                  </div>
                </div>

                {/* Thumbnails */}
                {selectedProject.galleryUrls.length > 1 && (
                  <div className="flex items-center space-x-3">
                    {selectedProject.galleryUrls.map((url, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveGalleryIndex(idx)}
                        className={`relative w-20 h-14 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                          activeGalleryIndex === idx
                            ? 'border-amber-400 scale-105 shadow-md'
                            : 'border-stone-700 opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={url}
                          alt="Galeria"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Description & Story */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-stone-800/50 p-5 rounded-2xl border border-stone-700/60 space-y-3">
                  <h4 className="text-xs font-semibold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Info className="w-4 h-4" />
                    <span>Conceito & Detalhes do Projeto</span>
                  </h4>
                  <p className="text-xs text-stone-300 leading-relaxed">
                    {selectedProject.description}
                  </p>
                  <div className="pt-2 border-t border-stone-700/40">
                    <p className="text-[11px] text-stone-400 italic">
                      "{selectedProject.clientStory}"
                    </p>
                  </div>
                </div>

                {/* Color Palette & Tags */}
                <div className="bg-stone-800/50 p-5 rounded-2xl border border-stone-700/60 space-y-4">
                  <div>
                    <h4 className="text-xs font-semibold text-amber-400 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                      <Palette className="w-4 h-4" />
                      <span>Paleta de Cores do Projeto</span>
                    </h4>
                    <div className="flex items-center space-x-2">
                      {selectedProject.specifications.colorPalette.map((color, i) => (
                        <div key={i} className="flex flex-col items-center space-y-1">
                          <div
                            className="w-8 h-8 rounded-lg border border-stone-600 shadow"
                            style={{ backgroundColor: color }}
                          />
                          <span className="text-[9px] font-mono text-stone-400">{color}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold text-amber-400 uppercase tracking-wider mb-2">
                      Tags & Recursos
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedProject.tags.map((tag, idx) => (
                        <span key={idx} className="text-[11px] bg-stone-900 text-stone-300 px-2.5 py-1 rounded-lg border border-stone-800">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Technical Specifications Table */}
              <div className="bg-stone-950 p-6 rounded-2xl border border-stone-800 space-y-4">
                <div className="flex items-center justify-between border-b border-stone-800 pb-3">
                  <h3 className="font-serif font-bold text-base text-stone-100 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-amber-400" />
                    <span>Ficha Técnica para Corte na Silhouette / Cricut</span>
                  </h3>
                  <span className="text-xs text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-md border border-amber-500/20">
                    Configuração Recomendada
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                  <div className="bg-stone-900 p-3 rounded-xl border border-stone-800">
                    <span className="text-stone-400 block text-[10px] uppercase">Tipo de Papel</span>
                    <span className="text-stone-100 font-semibold">{selectedProject.specifications.paperType}</span>
                  </div>

                  <div className="bg-stone-900 p-3 rounded-xl border border-stone-800">
                    <span className="text-stone-400 block text-[10px] uppercase">Gramatura Recomendada</span>
                    <span className="text-stone-100 font-semibold">{selectedProject.specifications.paperGsm}</span>
                  </div>

                  <div className="bg-stone-900 p-3 rounded-xl border border-stone-800">
                    <span className="text-stone-400 block text-[10px] uppercase">Dimensões Finais</span>
                    <span className="text-stone-100 font-semibold">{selectedProject.specifications.dimensionsMm}</span>
                  </div>

                  <div className="bg-stone-900 p-3 rounded-xl border border-stone-800">
                    <span className="text-stone-400 block text-[10px] uppercase">Configuração de Lâmina</span>
                    <span className="text-stone-100 font-semibold">{selectedProject.specifications.bladeSetting}</span>
                  </div>

                  <div className="bg-stone-900 p-3 rounded-xl border border-stone-800">
                    <span className="text-stone-400 block text-[10px] uppercase">Força de Corte</span>
                    <span className="text-stone-100 font-semibold">{selectedProject.specifications.cutForce}</span>
                  </div>

                  <div className="bg-stone-900 p-3 rounded-xl border border-stone-800">
                    <span className="text-stone-400 block text-[10px] uppercase">Tempo Médio de Montagem</span>
                    <span className="text-stone-100 font-semibold flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      {selectedProject.specifications.assemblyTimeMinutes} minutos por unidade
                    </span>
                  </div>
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-stone-900/95 backdrop-blur-md px-6 py-4 border-t border-stone-800 flex items-center justify-between">
              <button
                onClick={() => setSelectedProject(null)}
                className="px-4 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-semibold rounded-xl transition cursor-pointer"
              >
                Fechar Ficha
              </button>

              <button
                onClick={() => {
                  const target = selectedProject.targetRoute;
                  setSelectedProject(null);
                  navigate(target);
                }}
                className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold rounded-xl shadow-lg shadow-amber-500/20 transition flex items-center space-x-2 cursor-pointer"
              >
                <span>Carregar Molde no Editor</span>
                <ExternalLink className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
