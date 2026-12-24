import React, { useState, useRef, useEffect } from 'react';
import { Home, ChevronDown, Gift, BookOpen, PackageCheck, Sparkles, Smartphone, FolderHeart, HardDrive } from 'lucide-react';
import { AppRoute } from '../router/useRouter';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  currentRoute: AppRoute;
  navigate: (route: AppRoute) => void;
}

export const CATEGORIES_NAV = [
  {
    id: 'embalagens',
    route: '/embalagens' as AppRoute,
    title: 'Embalagens & Festas',
    shortName: 'Embalagens',
    icon: Gift,
    color: 'text-amber-700 bg-amber-50 border-amber-200'
  },
  {
    id: 'encadernacao',
    route: '/encadernacao' as AppRoute,
    title: 'Encadernação & Papelaria',
    shortName: 'Encadernação',
    icon: BookOpen,
    color: 'text-emerald-700 bg-emerald-50 border-emerald-200'
  },
  {
    id: 'unboxing',
    route: '/unboxing' as AppRoute,
    title: 'Unboxing & Marca',
    shortName: 'Unboxing',
    icon: PackageCheck,
    color: 'text-blue-700 bg-blue-50 border-blue-200'
  },
  {
    id: 'acabamentos',
    route: '/acabamentos' as AppRoute,
    title: 'Acabamentos Especiais',
    shortName: 'Acabamentos',
    icon: Sparkles,
    color: 'text-purple-700 bg-purple-50 border-purple-200'
  },
  {
    id: 'digital',
    route: '/digital' as AppRoute,
    title: 'Convites Digitais',
    shortName: 'Digital 9:16',
    icon: Smartphone,
    color: 'text-rose-700 bg-rose-50 border-rose-200'
  }
];

export const Header: React.FC<HeaderProps> = ({ currentRoute, navigate }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentCategory = CATEGORIES_NAV.find((c) => c.route === currentRoute);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-stone-900 border-b border-stone-800 text-stone-100 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand / Home Button */}
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate('/')}
            className="flex items-center transition-opacity hover:opacity-90 focus:outline-none cursor-pointer"
            title="Ir para a página inicial - Papelaria Mestra"
          >
            <BrandLogo size="md" showSubtitle={true} />
          </button>
        </div>

        {/* Center / Right Navigation Controls */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          
          {/* Geração Automática IA Button */}
          <button
            onClick={() => navigate('/geracao-automatica')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
              currentRoute === '/geracao-automatica'
                ? 'bg-gradient-to-r from-amber-500/30 to-rose-500/30 text-amber-200 border-amber-400 shadow-md shadow-amber-500/20 ring-1 ring-amber-400/50'
                : 'bg-gradient-to-r from-amber-500/10 to-rose-500/10 text-amber-300 hover:text-white hover:border-amber-400/80 border-amber-500/30'
            }`}
            title="Gerar Coleção Completa de Festas em 2 minutos por IA"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse shrink-0" />
            <span className="inline">Geração Automática</span>
            <span className="hidden md:inline-block px-1.5 py-0.2 text-[9px] font-black bg-amber-400 text-stone-900 rounded uppercase tracking-wider">
              Coleção IA
            </span>
          </button>

          {/* Google Drive Tab */}
          <button
            onClick={() => navigate('/drive')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
              currentRoute === '/drive'
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-sm shadow-amber-500/20'
                : 'bg-stone-800/90 text-stone-300 hover:text-white hover:bg-stone-800 border-stone-700'
            }`}
            title="Artes no Google Drive (pasta: artes papelaria)"
          >
            <HardDrive className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="inline">Google Drive</span>
            <span className="hidden md:inline-block px-1.5 py-0.2 text-[9px] font-bold bg-amber-500/20 text-amber-300 rounded uppercase">
              Artes
            </span>
          </button>

          {/* Portfolio Link */}
          <button
            onClick={() => navigate('/portfolio')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
              currentRoute === '/portfolio'
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                : 'bg-stone-800/80 text-stone-300 hover:text-white hover:bg-stone-800 border-stone-700'
            }`}
          >
            <FolderHeart className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Portfólio</span>
          </button>

          {/* Home Link */}
          {currentRoute !== '/' && (
            <button
              onClick={() => navigate('/')}
              className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium text-stone-300 hover:text-white bg-stone-800/80 hover:bg-stone-800 rounded-lg border border-stone-700 transition-colors"
            >
              <Home className="w-3.5 h-3.5 text-stone-400" />
              <span className="hidden sm:inline">Início</span>
            </button>
          )}

          {/* Discrete Category Switcher Dropdown */}
          {currentRoute !== '/' && (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center space-x-2 px-3 py-1.5 text-xs font-medium text-stone-200 bg-stone-800 hover:bg-stone-750 rounded-lg border border-stone-700 transition-all focus:outline-none"
              >
                {currentCategory && (
                  <>
                    <currentCategory.icon className="w-3.5 h-3.5 text-amber-400" />
                    <span>{currentCategory.shortName}</span>
                  </>
                )}
                <ChevronDown className={`w-3.5 h-3.5 text-stone-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-stone-900 border border-stone-700 rounded-xl shadow-xl py-1.5 z-50 text-stone-200 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-3 py-1.5 text-[11px] font-semibold text-stone-400 uppercase tracking-wider border-b border-stone-800">
                    Alternar Categoria
                  </div>
                  {CATEGORIES_NAV.map((cat) => {
                    const Icon = cat.icon;
                    const isActive = cat.route === currentRoute;
                    return (
                      <button
                        key={cat.id}
                        onClick={() => {
                          navigate(cat.route);
                          setDropdownOpen(false);
                        }}
                        className={`w-full flex items-center space-x-3 px-3 py-2 text-xs text-left hover:bg-stone-800 transition-colors ${
                          isActive ? 'bg-amber-500/10 text-amber-300 font-semibold border-l-2 border-amber-400' : 'text-stone-300'
                        }`}
                      >
                        <Icon className={`w-4 h-4 ${isActive ? 'text-amber-400' : 'text-stone-400'}`} />
                        <span className="flex-1">{cat.title}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </header>
  );
};
