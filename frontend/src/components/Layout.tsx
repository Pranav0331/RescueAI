import { ShieldAlert } from 'lucide-react';
import type { ReactNode } from 'react';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800/80 bg-slate-950/90">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <span className="text-base font-semibold tracking-tight text-white">RescueAI</span>
              <p className="text-xs text-slate-400">PromptWars x Nexora Hackathon</p>
            </div>
          </div>

          <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-medium text-slate-300">
            Phase 1 Foundation
          </span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-6 py-12">
        {children}
      </main>

      <footer className="border-t border-slate-800/80 py-6">
        <div className="mx-auto flex max-w-4xl flex-col items-start justify-between gap-2 px-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>RescueAI — Intelligent Emergency Response System</p>
          <p>Prepared for Google Cloud Run deployment</p>
        </div>
      </footer>
    </div>
  );
}
