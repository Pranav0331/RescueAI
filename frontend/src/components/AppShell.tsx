import {
  Activity,
  FileText,
  Home,
  Info,
  LifeBuoy,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react';
import { type ReactNode, useEffect, useRef } from 'react';
import type { AppRoute, NavItem } from '../types/navigation';
import { RescueLogo } from './RescueLogo';

const NAV_ITEMS: readonly NavItem[] = [
  { route: '/', label: 'Overview', shortDescription: 'Platform overview & mission' },
  { route: '/analyze', label: 'Analyze', shortDescription: 'Emergency triage workspace' },
  { route: '/resources', label: 'Resources', shortDescription: 'Emergency response guidance' },
  { route: '/reports', label: 'Reports', shortDescription: 'Structured incident briefs' },
  { route: '/about', label: 'About', shortDescription: 'Architecture & safety model' },
];

const NAV_ICONS: Record<AppRoute, typeof Home> = {
  '/': Home,
  '/analyze': Activity,
  '/resources': LifeBuoy,
  '/reports': FileText,
  '/about': Info,
};

interface AppShellProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  showSidebar?: boolean;
  children: ReactNode;
}

export function AppShell({
  currentRoute,
  onNavigate,
  showSidebar = false,
  children,
}: AppShellProps) {
  const drawerRef = useRef<HTMLDialogElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const openDrawer = () => {
    const dialog = drawerRef.current;
    if (dialog && typeof dialog.showModal === 'function' && !dialog.open) {
      dialog.showModal();
      closeButtonRef.current?.focus();
    }
  };

  const closeDrawer = () => {
    const dialog = drawerRef.current;
    if (dialog && typeof dialog.close === 'function' && dialog.open) {
      dialog.close();
      menuButtonRef.current?.focus();
    }
  };

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;

    const handleBackdropClick = (event: MouseEvent) => {
      if (event.target === dialog) {
        dialog.close();
      }
    };

    dialog.addEventListener('click', handleBackdropClick);
    return () => {
      dialog.removeEventListener('click', handleBackdropClick);
    };
  }, []);

  const handleLinkClick = (route: AppRoute) => {
    closeDrawer();
    onNavigate(route);
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-red-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#0B1528] text-slate-100">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <a
            href="/"
            onClick={(event) => {
              event.preventDefault();
              handleLinkClick('/');
            }}
            className="flex items-center gap-3 rounded-lg py-1 pr-2 text-left transition hover:opacity-95"
          >
            <RescueLogo className="h-9 w-9 shrink-0" />
            <div>
              <span className="block text-base font-bold tracking-tight text-white">RescueAI</span>
              <span className="block text-xs text-slate-300">
                Intelligent Emergency Response
              </span>
            </div>
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => {
              const isCurrent = currentRoute === item.route;
              const Icon = NAV_ICONS[item.route];
              return (
                <a
                  key={item.route}
                  href={item.route}
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    handleLinkClick(item.route);
                  }}
                  className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                    isCurrent
                      ? 'bg-slate-800 text-white ring-1 ring-slate-600'
                      : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href="/analyze"
              onClick={(event) => {
                event.preventDefault();
                handleLinkClick('/analyze');
              }}
              className="hidden min-h-10 items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 sm:inline-flex"
            >
              <Activity className="h-4 w-4" aria-hidden="true" />
              <span>Analyze Emergency</span>
            </a>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={openDrawer}
              aria-label="Open navigation menu"
              aria-controls="mobile-navigation-drawer"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-100 transition hover:bg-slate-800 md:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <dialog
        ref={drawerRef}
        id="mobile-navigation-drawer"
        aria-label="Navigation menu"
        className="nav-drawer-dialog"
      >
        <div className="flex h-full flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <RescueLogo className="h-8 w-8" />
                <span className="text-base font-bold text-white">RescueAI</span>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeDrawer}
                aria-label="Close navigation menu"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-slate-700 text-slate-200 hover:bg-slate-800"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile" className="mt-5">
              <ul className="space-y-1.5">
                {NAV_ITEMS.map((item) => {
                  const isCurrent = currentRoute === item.route;
                  const Icon = NAV_ICONS[item.route];
                  return (
                    <li key={item.route}>
                      <a
                        href={item.route}
                        aria-current={isCurrent ? 'page' : undefined}
                        onClick={(event) => {
                          event.preventDefault();
                          handleLinkClick(item.route);
                        }}
                        className={`flex min-h-11 items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                          isCurrent
                            ? 'bg-red-600/20 text-white ring-1 ring-red-500/40'
                            : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{item.label}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-3.5 text-xs text-slate-300">
            <p className="font-semibold text-white">Emergency Notice</p>
            <p className="mt-1 leading-relaxed">
              In immediate danger, contact your official local emergency services first.
            </p>
          </div>
        </div>
      </dialog>

      <div className="mx-auto flex w-full max-w-7xl flex-1">
        {showSidebar && (
          <aside
            aria-label="Workspace navigation"
            className="hidden w-64 shrink-0 border-r border-slate-200 bg-white px-4 py-6 lg:block"
          >
            <div className="space-y-6">
              <div>
                <p className="px-3 text-xs font-semibold tracking-wider text-slate-600 uppercase">
                  Operations Workspace
                </p>
                <nav aria-label="Workspace" className="mt-3 space-y-1">
                  {NAV_ITEMS.map((item) => {
                    const isCurrent = currentRoute === item.route;
                    const Icon = NAV_ICONS[item.route];
                    return (
                      <a
                        key={item.route}
                        href={item.route}
                        aria-current={isCurrent ? 'page' : undefined}
                        onClick={(event) => {
                          event.preventDefault();
                          handleLinkClick(item.route);
                        }}
                        className={`flex items-start gap-3 rounded-xl px-3 py-2.5 transition ${
                          isCurrent
                            ? 'bg-[#0B1528] text-white shadow-sm'
                            : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                        }`}
                      >
                        <Icon
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            isCurrent ? 'text-red-400' : 'text-slate-600'
                          }`}
                          aria-hidden="true"
                        />
                        <span>
                          <span className="block text-sm font-semibold">{item.label}</span>
                          <span
                            className={`block text-xs ${
                              isCurrent ? 'text-slate-300' : 'text-slate-600'
                            }`}
                          >
                            {item.shortDescription}
                          </span>
                        </span>
                      </a>
                    );
                  })}
                </nav>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-800">
                <div className="flex items-center gap-2 font-semibold text-slate-950">
                  <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  <span>Actionable Triage Ready</span>
                </div>
                <p className="mt-1.5 leading-relaxed text-slate-600">
                  Gemini multimodal triage, curated verified India emergency contacts, and
                  exportable PDF/JSON briefs active.
                </p>
              </div>
            </div>
          </aside>
        )}

        <main id="main-content" tabIndex={-1} className="min-w-0 flex-1">
          {children}
        </main>
      </div>

      <footer className="border-t border-slate-200 bg-white py-8 text-sm text-slate-600">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 font-semibold text-slate-900">
              <RescueLogo className="h-6 w-6" />
              <span>RescueAI — Intelligent Emergency Response System</span>
            </div>
            <p className="max-w-2xl text-xs leading-relaxed text-slate-600">
              Safety Disclaimer: RescueAI is an AI-assisted triage and reporting tool. It does not
              diagnose medical conditions, guarantee safety, or replace official emergency
              dispatchers (such as 112, 911, or local ambulance/fire services). In immediate danger,
              seek professional emergency help without waiting for AI analysis.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
            <a
              href="/resources"
              onClick={(event) => {
                event.preventDefault();
                handleLinkClick('/resources');
              }}
              className="hover:text-slate-950 hover:underline"
            >
              Emergency Resources
            </a>
            <a
              href="/reports"
              onClick={(event) => {
                event.preventDefault();
                handleLinkClick('/reports');
              }}
              className="hover:text-slate-950 hover:underline"
            >
              Incident Reports
            </a>
            <a
              href="/about"
              onClick={(event) => {
                event.preventDefault();
                handleLinkClick('/about');
              }}
              className="hover:text-slate-950 hover:underline"
            >
              About &amp; System Health
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
