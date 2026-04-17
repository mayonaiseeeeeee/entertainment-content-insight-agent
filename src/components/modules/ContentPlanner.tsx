import { useState } from 'react';
import { campaignGoals, contentPlatforms, targetAudiences } from '../../data/mockData';
import { generateContentPlan } from '../../utils/mockLogic';
import type { ContentPlanResult } from '../../types';
import CopyButton from '../CopyButton';

// ─── Shared helpers ───────────────────────────────────────────────────────────

const priorityStyle = {
  high:   { dot: 'bg-amber-500',  text: 'text-amber-400',  label: 'High'   },
  medium: { dot: 'bg-blue-500',   text: 'text-blue-400',   label: 'Medium' },
  low:    { dot: 'bg-zinc-600',   text: 'text-zinc-600',   label: 'Low'    },
};

function Spinner() {
  return <div className="w-4 h-4 border-[1.5px] border-zinc-600 border-t-zinc-300 rounded-full animate-spin flex-shrink-0" />;
}

function SectionHeading({ children, copy }: { children: React.ReactNode; copy?: () => string }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <p className="text-[11px] font-medium text-zinc-500 uppercase tracking-widest">
        {children}
      </p>
      {copy && <CopyButton getText={copy} />}
    </div>
  );
}

function Rule() {
  return <div className="border-t border-zinc-800/80" />;
}

// ─── States ───────────────────────────────────────────────────────────────────

function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3">
      <Spinner />
      <p className="text-xs text-zinc-500">Generating campaign plan…</p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-2 px-12 text-center">
      <p className="text-sm text-zinc-600">
        Configure the inputs and generate a 7-day campaign plan.
      </p>
      <p className="text-xs text-zinc-700 mt-1 leading-relaxed">
        Output includes day-by-day content briefs, sample captions, format specs,
        recommended post formats, and a CTA library.
      </p>
    </div>
  );
}

// ─── Day card ─────────────────────────────────────────────────────────────────

function DayCard({ plan }: { plan: ContentPlanResult['days'][number] }) {
  const ps = priorityStyle[plan.priority];
  return (
    <div className="border border-zinc-800/80 rounded-md overflow-hidden">

      {/* Card header */}
      <div className="px-4 py-3 bg-zinc-900/60 border-b border-zinc-800/80 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-[11px] font-mono text-zinc-600 flex-shrink-0">
            {String(plan.day).padStart(2, '0')}
          </span>
          <span className="text-[13px] font-medium text-zinc-200 leading-none">{plan.dayName}</span>
          <span className="text-[11px] text-zinc-500 truncate">{plan.focus}</span>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${ps.dot}`} />
          <span className={`text-[10px] font-semibold uppercase tracking-wide ${ps.text}`}>
            {ps.label}
          </span>
        </div>
      </div>

      <div className="p-4 space-y-3">

        {/* Format line */}
        <div>
          <p className="text-xs font-medium text-zinc-300 leading-none">{plan.format}</p>
          <p className="text-[11px] text-zinc-600 mt-1 leading-snug">{plan.formatSpecs}</p>
        </div>

        {/* Content idea */}
        <p className="text-xs text-zinc-500 leading-relaxed">{plan.contentIdea}</p>

        {/* Caption block */}
        <div className="bg-zinc-900/60 border border-zinc-800 rounded px-3 py-2.5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[11px] font-mono text-zinc-500 uppercase tracking-widest select-none">
              Sample Caption
            </p>
            <CopyButton getText={() =>
              `${plan.caption}\n\n${plan.hashtags.map(t => `#${t}`).join(' ')}\n\nCTA: ${plan.cta}`
            } />
          </div>
          <pre className="text-xs text-zinc-300 font-mono leading-relaxed whitespace-pre-wrap break-words">
            {plan.caption}
          </pre>
        </div>

        {/* Hashtags */}
        {plan.hashtags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {plan.hashtags.map(tag => (
              <span
                key={tag}
                className="text-[11px] text-zinc-500 bg-zinc-900 border border-zinc-800/80 px-2 py-0.5 rounded-full"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* CTA */}
        <div className="flex items-start gap-2 pt-0.5">
          <span className="text-[10px] font-medium text-zinc-700 uppercase tracking-widest flex-shrink-0 mt-px">
            CTA
          </span>
          <p className="text-[11px] text-zinc-500 leading-snug">{plan.cta}</p>
        </div>

      </div>
    </div>
  );
}

// ─── Result view ──────────────────────────────────────────────────────────────

function ResultView({ result }: { result: ContentPlanResult }) {
  const copyFormats = () =>
    `Format Recommendations\n${result.formatSuggestions.map(fs =>
      `${fs.format} — ${fs.frequency}\n${fs.rationale}\nBest for: ${fs.bestFor}`
    ).join('\n\n')}`;

  const copyCtas = () =>
    `CTA Library\n${result.ctaSuggestions.map((cta, i) =>
      `${String(i + 1).padStart(2, '0')}. ${cta}`
    ).join('\n')}`;

  return (
    <div className="p-6 space-y-7 animate-fade-in">

      {/* Campaign header */}
      <div>
        <p className="text-[11px] font-medium text-zinc-500 uppercase tracking-widest mb-1.5">
          Campaign Brief
        </p>
        <p className="text-sm font-medium text-zinc-200 leading-snug capitalize">
          {result.campaignLine}
        </p>
        <p className="text-xs text-zinc-600 mt-2 leading-relaxed">{result.weekSummary}</p>
        <p className="text-[11px] text-zinc-700 mt-2">
          Target audience: {result.audience} · Generated {result.generatedAt}
        </p>
      </div>

      <Rule />

      {/* 7-day plan */}
      <div>
        <SectionHeading>7-Day Content Plan</SectionHeading>
        <div className="space-y-3">
          {result.days.map(day => (
            <DayCard key={day.day} plan={day} />
          ))}
        </div>
      </div>

      <Rule />

      {/* Format recommendations */}
      <div>
        <SectionHeading copy={copyFormats}>Format Recommendations</SectionHeading>
        <div className="space-y-0 divide-y divide-zinc-800/60">
          {result.formatSuggestions.map((fs, i) => (
            <div key={i} className="py-3 first:pt-0">
              <div className="flex items-baseline justify-between gap-3 mb-1">
                <span className="text-xs font-medium text-zinc-200">{fs.format}</span>
                <span className="text-[11px] font-mono text-zinc-600 flex-shrink-0">{fs.frequency}</span>
              </div>
              <p className="text-[11px] text-zinc-600 leading-snug mb-1">{fs.rationale}</p>
              <p className="text-[11px] text-zinc-700 leading-snug">
                <span className="text-zinc-600">Best for:</span> {fs.bestFor}
              </p>
            </div>
          ))}
        </div>
      </div>

      <Rule />

      {/* CTA library */}
      <div>
        <SectionHeading copy={copyCtas}>CTA Library</SectionHeading>
        <ul className="space-y-2">
          {result.ctaSuggestions.map((cta, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex-shrink-0 text-[11px] font-mono text-zinc-700 mt-px select-none">
                {String(i + 1).padStart(2, '0')}
              </span>
              <p className="text-xs text-zinc-400 leading-relaxed">{cta}</p>
            </li>
          ))}
        </ul>
      </div>

    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function ContentPlanner() {
  const [artist,       setArtist]       = useState('');
  const [goal,         setGoal]         = useState('');
  const [platform,     setPlatform]     = useState('');
  const [audience,     setAudience]     = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [result,       setResult]       = useState<ContentPlanResult | null>(null);

  const canGenerate = artist.trim().length >= 2 && !!goal && !!platform && !!audience;

  function handleGenerate() {
    if (!canGenerate) return;
    setIsGenerating(true);
    setResult(null);
    setTimeout(() => {
      setResult(generateContentPlan(artist.trim(), goal, platform, audience));
      setIsGenerating(false);
    }, 1500);
  }

  return (
    <div className="flex flex-1 min-h-0">

      {/* ── Input panel ───────────────────────────────────────────────── */}
      <div className="w-[400px] flex-shrink-0 border-r border-zinc-800/80 flex flex-col">
        <div className="h-14 px-5 border-b border-zinc-800/80 flex items-center">
          <p className="text-xs text-zinc-500">Campaign configuration</p>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">

          {/* Artist */}
          <div>
            <label className="field-label">Artist Name</label>
            <input
              type="text"
              className="input-field"
              placeholder="Type artist name…"
              value={artist}
              onChange={e => { setArtist(e.target.value); setResult(null); }}
            />
          </div>

          {/* Campaign Goal */}
          <div>
            <label className="field-label">Campaign Goal</label>
            <div className="grid grid-cols-2 gap-1.5">
              {campaignGoals.map(g => (
                <button
                  key={g.id}
                  onClick={() => { setGoal(g.id); setResult(null); }}
                  className={`
                    text-left px-3 py-2.5 rounded border text-xs font-medium transition-colors duration-100
                    ${goal === g.id
                      ? 'bg-zinc-100 border-zinc-100 text-zinc-900'
                      : 'bg-transparent border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300'}
                  `}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          {/* Platform */}
          <div>
            <label className="field-label">Primary Platform</label>
            <div className="flex flex-col gap-1.5">
              {contentPlatforms.map(p => (
                <button
                  key={p.id}
                  onClick={() => { setPlatform(p.id); setResult(null); }}
                  className={`
                    text-left px-3 py-2 rounded border text-xs font-medium transition-colors duration-100
                    ${platform === p.id
                      ? 'bg-zinc-100 border-zinc-100 text-zinc-900'
                      : 'bg-transparent border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300'}
                  `}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Audience */}
          <div>
            <label className="field-label">Target Audience</label>
            <div className="grid grid-cols-2 gap-1.5">
              {targetAudiences.map(a => (
                <button
                  key={a.id}
                  onClick={() => { setAudience(a.id); setResult(null); }}
                  className={`
                    text-left px-3 py-2.5 rounded border text-xs font-medium transition-colors duration-100
                    ${audience === a.id
                      ? 'bg-zinc-100 border-zinc-100 text-zinc-900'
                      : 'bg-transparent border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300'}
                  `}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>

        </div>

        <div className="p-5 border-t border-zinc-800/80">
          <button
            className="btn-primary w-full justify-center"
            onClick={handleGenerate}
            disabled={!canGenerate || isGenerating}
          >
            {isGenerating ? <><Spinner />Generating…</> : 'Generate Plan'}
          </button>
        </div>
      </div>

      {/* ── Output panel ──────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="h-14 px-6 border-b border-zinc-800/80 flex items-center justify-between flex-shrink-0">
          <p className="text-xs text-zinc-500">
            {result
              ? `${result.artist} · ${result.days.length} days · ${result.formatSuggestions.length} format tips`
              : 'Campaign output'}
          </p>
          {result && (
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="text-xs text-zinc-600">Complete</span>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto">
          {isGenerating
            ? <LoadingState />
            : result
            ? <ResultView result={result} />
            : <EmptyState />}
        </div>
      </div>

    </div>
  );
}
