import { useState } from 'react';
import Sidebar from './components/Sidebar';
import LandingSection from './components/LandingSection';
import FanFeedbackAnalyzer from './components/modules/FanFeedbackAnalyzer';
import ContentPlanner from './components/modules/ContentPlanner';
import RiskWatch from './components/modules/RiskWatch';
import type { Module } from './types';

const moduleHeaders: Record<Module, { title: string; subtitle: string }> = {
  'fan-feedback': {
    title: 'Fan Feedback Analyzer',
    subtitle: 'Sentiment analysis, topic extraction, and community engagement scoring',
  },
  'content-planner': {
    title: 'Content Planner',
    subtitle: '7-day campaign generation, platform format guide, and CTA recommendations',
  },
  'risk-watch': {
    title: 'Risk Watch',
    subtitle: 'Reputation monitoring, keyword velocity tracking, and threat classification',
  },
};

export default function App() {
  const [activeModule, setActiveModule] = useState<Module>('fan-feedback');
  const [showLanding, setShowLanding]   = useState(true);

  const header = moduleHeaders[activeModule];

  function handleModuleChange(mod: Module) {
    setActiveModule(mod);
    setShowLanding(false);
  }

  return (
    <div className="flex h-screen bg-zinc-950 overflow-hidden">
      <Sidebar
        activeModule={activeModule}
        onModuleChange={handleModuleChange}
        onBrandClick={() => setShowLanding(true)}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {showLanding ? (
          /* ── Landing ─────────────────────────────────────────── */
          <LandingSection onExplore={() => setShowLanding(false)} />
        ) : (
          <>
            {/* Top bar */}
            <header className="flex-shrink-0 h-14 px-6 flex items-center justify-between border-b border-zinc-800/80">
              <div className="flex items-baseline gap-3 min-w-0">
                <h1 className="text-sm font-semibold text-zinc-100 whitespace-nowrap">{header.title}</h1>
                <span className="text-zinc-700 text-xs hidden lg:block">—</span>
                <p className="text-xs text-zinc-500 truncate hidden lg:block">{header.subtitle}</p>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0 ml-4">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span className="text-xs text-zinc-600">Live</span>
              </div>
            </header>

            {/* Module content */}
            <main className="flex-1 flex min-h-0 overflow-hidden">
              {activeModule === 'fan-feedback' && <FanFeedbackAnalyzer />}
              {activeModule === 'content-planner' && <ContentPlanner />}
              {activeModule === 'risk-watch' && <RiskWatch />}
            </main>
          </>
        )}
      </div>
    </div>
  );
}
