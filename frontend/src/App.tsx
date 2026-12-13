import { AppShell } from './components/AppShell';
import { useIncidentReports } from './hooks/useIncidentReports';
import { useRoute } from './hooks/useRoute';
import { AboutPage } from './pages/AboutPage';
import { AnalyzePage } from './pages/AnalyzePage';
import { LandingPage } from './pages/LandingPage';
import { ReportsPage } from './pages/ReportsPage';
import { ResourcesPage } from './pages/ResourcesPage';

export function App() {
  const { currentRoute, selectedCategoryHint, navigate } = useRoute();
  const { reports, addReport } = useIncidentReports();

  const showSidebar = currentRoute !== '/';

  return (
    <AppShell
      currentRoute={currentRoute}
      onNavigate={(route) => navigate(route)}
      showSidebar={showSidebar}
    >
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
        <ReportsPage reports={reports} onNavigate={(route) => navigate(route)} />
      )}
      {currentRoute === '/about' && <AboutPage onNavigate={(route) => navigate(route)} />}
    </AppShell>
  );
}

export default App;
