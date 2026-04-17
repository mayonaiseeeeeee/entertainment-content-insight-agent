import type { Module } from '../types';

interface SidebarProps {
  activeModule: Module;
  onModuleChange: (module: Module) => void;
  onBrandClick?: () => void;
}

const navItems: { id: Module; label: string; sub: string }[] = [
  { id: 'fan-feedback',    label: 'Fan Feedback',    sub: 'Sentiment & topics' },
  { id: 'content-planner', label: 'Content Planner', sub: 'Release strategy'   },
  { id: 'risk-watch',      label: 'Risk Watch',      sub: 'Reputation signals' },
];

export default function Sidebar({ activeModule, onModuleChange, onBrandClick }: SidebarProps) {
  return (
    <aside className="w-[200px] flex-shrink-0 border-r border-zinc-800/80 flex flex-col bg-zinc-950">
      {/* Brand */}
      <button
        onClick={onBrandClick}
        disabled={!onBrandClick}
        className={`
          h-14 px-5 flex items-center border-b border-zinc-800/80 text-left w-full
          ${onBrandClick ? 'hover:bg-zinc-900/40 transition-colors duration-100 cursor-pointer' : 'cursor-default'}
        `}
      >
        <div>
          <p className="text-sm font-semibold text-zinc-100 tracking-tight">K-pop Ops</p>
          <p className="text-[11px] text-zinc-600 mt-0.5">Portfolio demo</p>
        </div>
      </button>

      {/* Nav */}
      <nav className="flex-1 py-3">
        <p className="px-5 mb-1 text-[10px] font-medium text-zinc-700 uppercase tracking-widest">
          Modules
        </p>
        {navItems.map(item => {
          const active = activeModule === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onModuleChange(item.id)}
              className={`
                w-full text-left px-5 py-2.5 flex flex-col gap-0.5
                border-l-2 transition-colors duration-100
                ${active
                  ? 'border-zinc-100 bg-zinc-900/60 text-zinc-100'
                  : 'border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/30'}
              `}
            >
              <span className={`text-[13px] font-medium leading-none ${active ? 'text-zinc-100' : ''}`}>
                {item.label}
              </span>
              <span className={`text-[11px] leading-none ${active ? 'text-zinc-400' : 'text-zinc-700'}`}>
                {item.sub}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-zinc-800/80">
        <p className="text-[11px] text-zinc-700">Portfolio demo</p>
        <p className="text-[10px] text-zinc-800 mt-0.5">v0.1.0</p>
      </div>
    </aside>
  );
}
