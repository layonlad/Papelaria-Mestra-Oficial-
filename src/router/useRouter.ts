/**
 * router/useRouter.ts
 * Roteamento SPA leve baseado na History API do navegador.
 */

import { useState, useEffect, useCallback } from 'react';

export type AppRoute = '/' | '/embalagens' | '/encadernacao' | '/unboxing' | '/acabamentos' | '/digital' | '/portfolio' | '/drive' | '/geracao-automatica';

export function useRouter() {
  const getPath = (): AppRoute => {
    const path = window.location.pathname as AppRoute;
    if (['/', '/embalagens', '/encadernacao', '/unboxing', '/acabamentos', '/digital', '/portfolio', '/drive', '/geracao-automatica'].includes(path)) {
      return path;
    }
    return '/';
  };

  const [currentRoute, setCurrentRoute] = useState<AppRoute>(getPath);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentRoute(getPath());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((route: AppRoute) => {
    if (window.location.pathname !== route) {
      window.history.pushState({}, '', route);
      setCurrentRoute(route);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  return { currentRoute, navigate };
}
