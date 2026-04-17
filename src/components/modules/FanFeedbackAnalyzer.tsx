import { useState } from 'react';
import { sampleScenarios } from '../../data/mockData';
import { analyzeFeedback } from '../../utils/mockLogic';
import type { FanFeedbackResult } from '../../types';
import CopyButton from '../CopyButton';

// ─── Severity config ──────────────────────────────────────────────────────────

const severityStyle = {
  high:   { label: 'High',   dot: 'bg-rose-500',   text: 'text-rose-400'   },
  medium: { label: 'Medium', dot: 'bg-amber-500',  text: 'text-amber-400'  },
  low:    { label: 'Low',    dot: 'bg-zinc-500',   text: 'text-zinc-500'   },
};

const themeSentimentStyle = {
  positive: { dot: 'bg-emerald-500', text: 'text-emerald-400' },
  negative: { dot: 'bg-rose-500',    text: 'text-rose-400'    },
  neutral:  { dot: 'bg-zinc-600',    text: 'text-zinc-500'    },
  mixed:    { dot: 'bg-amber-500',   text: 'text-amber-400'   },
};

// ─── Small reusable pieces ───────────────────────────────────────────────────

function Spinner() {
  return (
    <div className="w-4 h-4 border-[1.5px] border-zinc-600 border-t-zinc-300 rounded-full animate-spin flex-shrink-0" />
  );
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

// ─── Loading ─────────────────────────────────────────────────────────────────

function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3">
      <Spinner />
      <p className="text-xs text-zinc-500">Analyzing comments…</p>
    </div>
  );
}

// ─── Empty ───────────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-2 px-12 text-center">
      <p className="text-sm text-zinc-600">
        Paste fan comments into the input panel, then run the analysis.
      </p>
      <p className="text-xs text-zinc-700 mt-1 leading-relaxed">
        Results will show sentiment, key themes, positive highlights, audience
        concerns, and suggested actions.
      </p>
    </div>
  );
}

// ─── Result ──────────────────────────────────────────────────────────────────

function ResultView({ result }: { result: FanFeedbackResult }) {
  // ── 1. Sentiment Summary ──────────────────────────────────────────────────
  const sentRows = [
    { label: 'Positive', value: result.sentiment.positive, bar: 'bg-emerald-500', text: 'text-emerald-400' },
    { label: 'Neutral',  value: result.sentiment.neutral,  bar: 'bg-zinc-600',    text: 'text-zinc-500'   },
    { label: 'Negative', value: result.sentiment.negative, bar: 'bg-rose-500',    text: 'text-rose-400'   },
  ];

  // ── Copy text helpers ─────────────────────────────────────────────────────
  const copySentiment = () =>
    `Sentiment Summary\nPositive: ${result.sentiment.positive}%  Neutral: ${result.sentiment.neutral}%  Negative: ${result.sentiment.negative}%\nTone: ${result.sentiment.tone}\nSegments analyzed: ${result.segmentCount}`;

  const copyThemes = () =>
    `Key Themes\n${result.themes.map(t =>
      `${t.name} (${t.sentiment}, ${t.mentions} mention${t.mentions !== 1 ? 's' : ''})\n${t.description}`
    ).join('\n\n')}`;

  const copyHighlights = () =>
    `Positive Highlights\n${result.highlights.map(h =>
      `"${h.quote}"\nTheme: ${h.theme}`
    ).join('\n\n')}`;

  const copyConcerns = () =>
    `Audience Concerns\n${result.concerns.length === 0
      ? 'No significant concerns detected.'
      : result.concerns.map(c =>
          `${c.title} — ${c.severity}\n"${c.detail}"`
        ).join('\n\n')}`;

  const copyActions = () =>
    `Suggested Actions\n${result.actions.map((a, i) =>
      `${String(i + 1).padStart(2, '0')}. ${a}`
    ).join('\n')}`;

  return (
    <div className="p-6 space-y-6 animate-fade-in">

      {/* Meta */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-zinc-600">
          {result.segmentCount} segments · {result.analyzedAt}
        </p>
        <p className="text-xs font-medium text-zinc-400">{result.sentiment.tone}</p>
      </div>

      {/* ── Sentiment Summary ─────────────────────────────────────────────── */}
      <div>
        <SectionHeading copy={copySentiment}>Sentiment Summary</SectionHeading>

        {/* Stacked bar */}
        <div className="flex h-2 rounded-full overflow-hidden gap-px mb-4">
          {sentRows.filter(r => r.value > 0).map(r => (
            <div
              key={r.label}
              className={`${r.bar} first:rounded-l-full last:rounded-r-full`}
              style={{ width: `${r.value}%` }}
              title={`${r.label}: ${r.value}%`}
            />
          ))}
        </div>

        <div className="grid grid-cols-3 gap-3">
          {sentRows.map(r => (
            <div key={r.label} className="text-center">
              <p className={`text-2xl font-semibold font-mono leading-none ${r.text}`}>{r.value}%</p>
              <p className="text-[11px] text-zinc-600 mt-1">{r.label}</p>
            </div>
          ))}
        </div>
      </div>

      <Rule />

      {/* ── Key Themes ────────────────────────────────────────────────────── */}
      {result.themes.length > 0 && (
        <div>
          <SectionHeading copy={copyThemes}>Key Themes</SectionHeading>
          <div className="space-y-0 divide-y divide-zinc-800/60">
            {result.themes.map(t => {
              const ss = themeSentimentStyle[t.sentiment];
              return (
                <div key={t.name} className="flex items-start gap-3 py-2.5 first:pt-0">
                  <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 mt-1.5 ${ss.dot}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[13px] font-medium text-zinc-200 leading-snug">{t.name}</span>
                      <span className="text-[11px] font-mono text-zinc-600 flex-shrink-0">
                        {t.mentions} mention{t.mentions !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-600 mt-0.5 leading-snug">{t.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {result.themes.length > 0 && <Rule />}

      {/* ── Positive Highlights ───────────────────────────────────────────── */}
      {result.highlights.length > 0 && (
        <div>
          <SectionHeading copy={copyHighlights}>Positive Highlights</SectionHeading>
          <div className="space-y-3">
            {result.highlights.map((h, i) => (
              <div key={i} className="pl-3 border-l-2 border-emerald-600/60">
                <p className="text-xs text-zinc-300 leading-relaxed">"{h.quote}"</p>
                <p className="text-[11px] text-zinc-600 mt-1.5">{h.theme}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {result.highlights.length > 0 && <Rule />}

      {/* ── Audience Concerns ─────────────────────────────────────────────── */}
      {result.concerns.length > 0 ? (
        <div>
          <SectionHeading copy={copyConcerns}>Audience Concerns</SectionHeading>
          <div className="space-y-4">
            {result.concerns.map((c, i) => {
              const ss = severityStyle[c.severity];
              return (
                <div key={i}>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${ss.dot}`} />
                    <span className="text-xs font-medium text-zinc-200">{c.title}</span>
                    <span className={`text-[10px] font-semibold uppercase tracking-wide ml-auto ${ss.text}`}>
                      {ss.label}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 leading-relaxed pl-3.5 italic">
                    "{c.detail}"
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div>
          <SectionHeading copy={copyConcerns}>Audience Concerns</SectionHeading>
          <p className="text-xs text-zinc-600">No significant concerns detected in this input.</p>
        </div>
      )}

      <Rule />

      {/* ── Suggested Actions ─────────────────────────────────────────────── */}
      <div>
        <SectionHeading copy={copyActions}>Suggested Actions</SectionHeading>
        <ul className="space-y-3">
          {result.actions.map((action, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex-shrink-0 text-[11px] font-mono text-zinc-700 mt-px select-none">
                {String(i + 1).padStart(2, '0')}
              </span>
              <p className="text-xs text-zinc-400 leading-relaxed">{action}</p>
            </li>
          ))}
        </ul>
      </div>

    </div>
  );
}

// ─── Main component ──────────────────────────────────────────────────────────

const MIN_CHARS = 40;

export default function FanFeedbackAnalyzer() {
  const [text, setText]           = useState('');
  const [isAnalyzing, setAnalyzing] = useState(false);
  const [result, setResult]       = useState<FanFeedbackResult | null>(null);

  const charCount  = text.trim().length;
  const canAnalyze = charCount >= MIN_CHARS;

  function handleAnalyze() {
    if (!canAnalyze) return;
    setAnalyzing(true);
    setResult(null);
    setTimeout(() => {
      setResult(analyzeFeedback(text));
      setAnalyzing(false);
    }, 1200);
  }

  function loadSample(id: string) {
    const scenario = sampleScenarios.find(s => s.id === id);
    if (scenario) {
      setText(scenario.text);
      setResult(null);
    }
  }

  return (
    <div className="flex flex-1 min-h-0">

      {/* ── Input panel ────────────────────────────────────────────────────── */}
      <div className="w-[400px] flex-shrink-0 border-r border-zinc-800/80 flex flex-col">

        {/* Sample buttons */}
        <div className="px-5 pt-4 pb-3 border-b border-zinc-800/80">
          <p className="field-label mb-2">Load sample scenario</p>
          <div className="flex flex-col gap-1.5">
            {sampleScenarios.map(s => (
              <button
                key={s.id}
                onClick={() => loadSample(s.id)}
                className="w-full text-left px-3 py-2 rounded border border-zinc-800 bg-zinc-900/40
                           hover:bg-zinc-900 hover:border-zinc-700 transition-colors duration-100 group"
              >
                <p className="text-xs font-medium text-zinc-300 group-hover:text-zinc-200 leading-none">
                  {s.label}
                </p>
                <p className="text-[11px] text-zinc-600 mt-0.5">{s.description}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Textarea */}
        <div className="flex-1 flex flex-col p-5 min-h-0">
          <label className="field-label">Fan comments</label>
          <textarea
            className="input-field flex-1 resize-none leading-relaxed text-[13px] min-h-0"
            placeholder={"Paste fan comments here — one per line, or as a paragraph.\n\nExamples:\nThe concert setlist was absolutely perfect this time.\nTicket allocation really needs to improve for international fans.\nThe new album production quality is outstanding.\nServer crashed again during the fan meet live."}
            value={text}
            onChange={e => { setText(e.target.value); setResult(null); }}
            spellCheck={false}
          />
          <div className="flex items-center justify-between mt-2">
            <p className="text-[11px] text-zinc-700">
              {charCount < MIN_CHARS
                ? `${charCount} / ${MIN_CHARS} characters minimum`
                : `${charCount} characters`}
            </p>
            {text.trim().length > 0 && (
              <button
                className="text-[11px] text-zinc-700 hover:text-zinc-400 transition-colors"
                onClick={() => { setText(''); setResult(null); }}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* CTA */}
        <div className="px-5 pb-5">
          <button
            className="btn-primary w-full justify-center"
            onClick={handleAnalyze}
            disabled={!canAnalyze || isAnalyzing}
          >
            {isAnalyzing
              ? <><Spinner />Analyzing…</>
              : 'Run Analysis'}
          </button>
        </div>
      </div>

      {/* ── Output panel ───────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="h-14 px-6 border-b border-zinc-800/80 flex items-center justify-between flex-shrink-0">
          <p className="text-xs text-zinc-500">
            {result
              ? `${result.segmentCount} segments · ${result.themes.length} themes · ${result.concerns.length} concern${result.concerns.length !== 1 ? 's' : ''}`
              : 'Analysis output'}
          </p>
          {result && (
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="text-xs text-zinc-600">Complete</span>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto">
          {isAnalyzing
            ? <LoadingState />
            : result
            ? <ResultView result={result} />
            : <EmptyState />}
        </div>
      </div>

    </div>
  );
}
