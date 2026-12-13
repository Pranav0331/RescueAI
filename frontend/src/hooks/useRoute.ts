import { useCallback, useEffect, useState } from 'react';
import type { EmergencyCategory } from '../types/emergency';
import type { AppRoute } from '../types/navigation';

const VALID_ROUTES: readonly AppRoute[] = [
  '/',
  '/analyze',
  '/resources',
  '/reports',
  '/about',
];

const ROUTE_TITLES: Record<AppRoute, string> = {
  '/': 'RescueAI — Turning Information Into Life-Saving Action',
  '/analyze': 'Analyze Emergency | RescueAI',
  '/resources': 'Emergency Resources | RescueAI',
  '/reports': 'Incident Reports | RescueAI',
  '/about': 'About RescueAI | RescueAI',
};

function isAppRoute(pathname: string): pathname is AppRoute {
  return (VALID_ROUTES as readonly string[]).includes(pathname);
}

function parseRoute(pathname: string): AppRoute {
  const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  return isAppRoute(normalized) ? normalized : '/';
}

export interface UseRouteResult {
  currentRoute: AppRoute;
  selectedCategoryHint?: EmergencyCategory;
  navigate: (route: AppRoute, options?: { categoryHint?: EmergencyCategory }) => void;
}

export function useRoute(): UseRouteResult {
  const [currentRoute, setCurrentRoute] = useState<AppRoute>(() =>
    parseRoute(window.location.pathname),
  );
  const [selectedCategoryHint, setSelectedCategoryHint] = useState<
    EmergencyCategory | undefined
  >(undefined);

  useEffect(() => {
    document.title = ROUTE_TITLES[currentRoute];
  }, [currentRoute]);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentRoute(parseRoute(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const navigate = useCallback(
    (route: AppRoute, options?: { categoryHint?: EmergencyCategory }) => {
      if (options?.categoryHint !== undefined) {
        setSelectedCategoryHint(options.categoryHint);
      } else if (route !== '/analyze') {
        setSelectedCategoryHint(undefined);
      }

      if (window.location.pathname !== route) {
        window.history.pushState({}, '', route);
      }
      setCurrentRoute(route);
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [],
  );

  return {
    currentRoute,
    selectedCategoryHint,
    navigate,
  };
}
