import { Suspense, lazy } from 'react';
import { AppShell } from './components/AppShell';
import { useIncidentReports } from './hooks/useIncidentReports';
import { useRoute } from './hooks/useRoute';
import { LandingPage } from './pages/LandingPage';

const AnalyzePage = lazy(() =>
  import('./pages/AnalyzePage').then((mod) => ({ default: mod.AnalyzePage })),
);
const ResourcesPage = lazy(() =>
  import('./pages/ResourcesPage').then((mod) => ({ default: mod.ResourcesPage })),
);
const ReportsPage = lazy(() =>
  import('./pages/ReportsPage').then((mod) => ({ default: mod.ReportsPage })),
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((mod) => ({ default: mod.AboutPage })),
);

function RouteLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-64 items-center justify-center px-4 py-12 text-sm font-medium text-slate-600"
    >
      Loading workspace view...
    </div>
  );
}

export function App() {
  const { currentRoute, selectedCategoryHint, navigate } = useRoute();
  const { reports, addReport, deleteReport, clearAllReports } = useIncidentReports();

  const showSidebar = currentRoute !== '/';

  return (
    <AppShell
      currentRoute={currentRoute}
      onNavigate={(route) => navigate(route)}
      showSidebar={showSidebar}
    >
      <Suspense fallback={<RouteLoadingFallback />}>
        {currentRoute === '/' && <LandingPage onNavigate={navigate} />}
        {currentRoute === '/analyze' && (
          <AnalyzePage
            initialCategoryHint={selectedCategoryHint}
            onReportGenerated={addReport}
            onNavigate={(route) => navigate(route)}
          />
        )}
        {currentRoute === '/resources' && <ResourcesPage onNavigate={navigate} />}
        {currentRoute === '/reports' && (
          <ReportsPage
            reports={reports}
            onDeleteReport={deleteReport}
            onClearAll={clearAllReports}
            onNavigate={(route) => navigate(route)}
          />
        )}
        {currentRoute === '/about' && <AboutPage onNavigate={navigate} />}
      </Suspense>
    </AppShell>
  );
}

export default App;
