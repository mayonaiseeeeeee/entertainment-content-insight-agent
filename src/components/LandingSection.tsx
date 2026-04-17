interface LandingSectionProps {
  onExplore: () => void;
}

const modules = [
  {
    name: 'Fan Feedback Analyzer',
    desc: 'Paste fan comments to get a sentiment breakdown, key themes, positive highlights, audience concerns, and suggested action points.',
  },
  {
    name: 'Content Planner',
    desc: 'Select a campaign goal, platform, and audience to generate a 7-day content calendar with sample captions, format specs, and a CTA library.',
  },
  {
    name: 'Risk Watch',
    desc: 'Enter an artist or entity name to generate a risk score, factor breakdown, keyword velocity signals, and recommended response actions.',
  },
];

const valueProps = [
  {
    label: 'Signal to Action',
    desc: 'Compress the loop between fan feedback and a structured team response.',
  },
  {
    label: 'Structured Planning',
    desc: 'Convert a campaign goal into a day-by-day platform brief with ready-to-use copy.',
  },
  {
    label: 'Early Risk Detection',
    desc: 'Surface reputational signals and keyword velocity before issues escalate.',
  },
];

export default function LandingSection({ onExplore }: LandingSectionProps) {
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-[580px] mx-auto px-8 py-12 space-y-10">

        {/* Header */}
        <div>
          <p className="text-[10px] font-medium text-zinc-600 uppercase tracking-widest mb-3">
            Portfolio Demo
          </p>
          <h2 className="text-2xl font-semibold text-zinc-100 leading-tight mb-4">
            K-pop Content Operations
          </h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            A simulated internal toolset for entertainment content operations — built to show
            how a label's digital team might centralize fan analytics, campaign planning,
            and reputation monitoring in a single interface.
          </p>
        </div>

        {/* Problem */}
        <div>
          <p className="text-[10px] font-medium text-zinc-600 uppercase tracking-widest mb-2">
            The Problem
          </p>
          <p className="text-sm text-zinc-500 leading-relaxed">
            Labels managing active artists face a fragmentation problem: fan signals are spread
            across dozens of platforms, campaign planning happens in disconnected spreadsheets,
            and reputational risks surface too late for a measured response. Teams need a single,
            structured view of what fans are saying, what content is scheduled, and where risk
            is building.
          </p>
        </div>

        {/* Target Users */}
        <div>
          <p className="text-[10px] font-medium text-zinc-600 uppercase tracking-widest mb-3">
            Target Users
          </p>
          <ul className="space-y-2">
            {[
              'Content strategists planning multi-platform release campaigns',
              'Fan engagement managers tracking community sentiment at scale',
              'A&R and communications teams monitoring reputational signals',
            ].map((item, i) => (
              <li key={i} className="flex gap-3 items-start">
                <span className="w-1 h-1 rounded-full bg-zinc-700 flex-shrink-0 mt-[7px]" />
                <p className="text-sm text-zinc-500 leading-relaxed">{item}</p>
              </li>
            ))}
          </ul>
        </div>

        {/* Business Value */}
        <div>
          <p className="text-[10px] font-medium text-zinc-600 uppercase tracking-widest mb-3">
            Business Value
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            {valueProps.map((item, i) => (
              <div key={i} className="border border-zinc-800/80 rounded-md p-3.5">
                <p className="text-xs font-medium text-zinc-300 leading-snug mb-1.5">
                  {item.label}
                </p>
                <p className="text-[11px] text-zinc-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Modules */}
        <div>
          <p className="text-[10px] font-medium text-zinc-600 uppercase tracking-widest mb-3">
            Modules
          </p>
          <div className="divide-y divide-zinc-800/60">
            {modules.map((m, i) => (
              <div key={i} className="flex gap-4 items-start py-3 first:pt-0 last:pb-0">
                <span className="text-[11px] font-mono text-zinc-700 flex-shrink-0 mt-0.5">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <p className="text-xs font-medium text-zinc-300 leading-none mb-1">
                    {m.name}
                  </p>
                  <p className="text-[11px] text-zinc-600 leading-relaxed">{m.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div>
          <button className="btn-primary" onClick={onExplore}>
            Explore Modules
          </button>
        </div>

      </div>
    </div>
  );
}
