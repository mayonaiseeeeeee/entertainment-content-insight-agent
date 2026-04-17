import { useState } from 'react';
import { knownEntities } from '../../data/mockData';
import { runRiskWatch } from '../../utils/mockLogic';
import type { RiskWatchResult, RiskLevel } from '../../types';
import CopyButton from '../CopyButton';

const timeRanges = ['24 Hours', '7 Days', '30 Days', '90 Days'];

const riskStyle: Record<RiskLevel, { label: string; text: string; bar: string; border: string; bg: string }> = {
  low:      { label: 'Low',      text: 'text-emerald-400', bar: 'bg-emerald-500', border: 'border-emerald-500/20', bg: 'bg-emerald-500/5'  },
  medium:   { label: 'Medium',   text: 'text-amber-400',   bar: 'bg-amber-500',   border: 'border-amber-500/20',  bg: 'bg-amber-500/5'    },
  high:     { label: 'High',     text: 'text-rose-400',    bar: 'bg-rose-500',    border: 'border-rose-500/20',   bg: 'bg-rose-500/5'     },
  critical: { label: 'Critical', text: 'text-red-400',     bar: 'bg-red-500',     border: 'border-red-600/30',    bg: 'bg-red-500/5'      },
};

const trendMark = {
  rising:  { icon: '↑', cls: 'text-rose-400'    },
  stable:  { icon: '→', cls: 'text-zinc-500'     },
  falling: { icon: '↓', cls: 'text-emerald-400'  },
};

const sentimentColor = {
  positive: 'bg-emerald-500',
  negative: 'bg-rose-500',
  neutral:  'bg-zinc-500',
};

function Spinner() {
  return <div className="w-4 h-4 border-[1.5px] border-zinc-600 border-t-zinc-300 rounded-full animate-spin" />;
}

function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3">
      <Spinner />
      <p className="text-xs text-zinc-500">Scanning risk signals…</p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex items-center justify-center h-full px-10">
      <p className="text-sm text-zinc-600 text-center">
        Enter an entity name and select a scan window to generate a risk report.
      </p>
    </div>
  );
}

function SectionHeadingRow({ label, copy }: { label: string; copy: () => string }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <p className="section-heading" style={{ marginBottom: 0 }}>{label}</p>
      <CopyButton getText={copy} />
    </div>
  );
}

function ResultView({ result }: { result: RiskWatchResult }) {
  const rs = riskStyle[result.overallRisk];

  const copyAssessment = () =>
    `Risk Assessment — ${result.subject}\nScore: ${result.riskScore}/100 (${riskStyle[result.overallRisk].label} Risk)\nWindow: ${result.timeRange}\nScanned: ${result.scannedAt}`;

  const copyFactors = () =>
    `Risk Factors\n${result.factors.map(f =>
      `${f.category} (${riskStyle[f.severity].label}) — ${f.trend}\n${f.description}\nScore: ${f.score}`
    ).join('\n\n')}`;

  const copyKeywords = () =>
    `Keyword Signals\n${['Keyword', 'Volume', '24h Change', 'Sentiment'].join('\t')}\n${result.trendingKeywords.map(kw =>
      [`#${kw.word}`, kw.volume.toLocaleString(), `${kw.velocityChange > 0 ? '+' : ''}${kw.velocityChange}%`, kw.sentiment].join('\t')
    ).join('\n')}`;

  const copyRecommendations = () =>
    `Recommended Actions\n${result.recommendations.map((r, i) =>
      `${String(i + 1).padStart(2, '0')}. ${r}`
    ).join('\n')}`;

  const copyHistorical = () =>
    `Historical Context\n${result.historicalNote}`;

  return (
    <div className="p-6 space-y-6 animate-fade-in">

      {/* Risk Score */}
      <div className={`rounded-lg border ${rs.border} ${rs.bg} px-5 py-4`}>
        <div className="flex items-center justify-between mb-2">
          <p className="text-[11px] font-medium text-zinc-500 uppercase tracking-widest">
            Risk Assessment — {result.subject}
          </p>
          <CopyButton getText={copyAssessment} />
        </div>
        <div className="flex items-end gap-3 mb-3">
          <span className={`text-5xl font-semibold font-mono leading-none ${rs.text}`}>
            {result.riskScore}
          </span>
          <div className="pb-1">
            <p className={`text-sm font-semibold ${rs.text}`}>{rs.label} Risk</p>
            <p className="text-[11px] text-zinc-600">
              {result.timeRange} window · {result.scannedAt}
            </p>
          </div>
        </div>
        <div className="h-[3px] bg-zinc-800/60 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full ${rs.bar}`}
            style={{ width: `${result.riskScore}%` }}
          />
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-[10px] text-zinc-700">0</span>
          <span className="text-[10px] text-zinc-700">100</span>
        </div>
      </div>

      {/* Risk Factors */}
      <div>
        <SectionHeadingRow label="Risk Factors" copy={copyFactors} />
        <div className="space-y-4">
          {result.factors.map((f, i) => {
            const fs = riskStyle[f.severity];
            const tm = trendMark[f.trend];
            return (
              <div key={i} className="pb-4 border-b border-zinc-800/80 last:border-0 last:pb-0">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-medium ${fs.text}`}>{f.category}</span>
                    <span className={`text-[11px] font-semibold ${fs.text} opacity-60`}>{fs.label}</span>
                  </div>
                  <span className={`text-xs font-medium ${tm.cls}`}>
                    {tm.icon} {f.trend}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 leading-relaxed mb-2">{f.description}</p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-[2px] bg-zinc-800 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${fs.bar}`} style={{ width: `${f.score}%` }} />
                  </div>
                  <span className={`text-[11px] font-mono ${fs.text}`}>{f.score}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rule" />

      {/* Keyword Signals — table layout */}
      <div>
        <SectionHeadingRow label="Keyword Signals" copy={copyKeywords} />
        <table className="w-full text-xs">
          <thead>
            <tr className="text-[10px] font-medium text-zinc-700 uppercase tracking-widest border-b border-zinc-800">
              <th className="text-left pb-2 font-medium">Keyword</th>
              <th className="text-right pb-2 font-medium">Volume</th>
              <th className="text-right pb-2 font-medium">24h Δ</th>
              <th className="text-right pb-2 font-medium">Signal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
            {result.trendingKeywords.map((kw, i) => (
              <tr key={i} className="text-zinc-400">
                <td className="py-2.5 text-zinc-300 font-medium">#{kw.word}</td>
                <td className="py-2.5 text-right font-mono text-zinc-500">{kw.volume.toLocaleString()}</td>
                <td className={`py-2.5 text-right font-mono ${kw.velocityChange > 20 ? 'text-amber-400' : kw.velocityChange < 0 ? 'text-zinc-600' : 'text-zinc-500'}`}>
                  {kw.velocityChange > 0 ? '+' : ''}{kw.velocityChange}%
                </td>
                <td className="py-2.5 text-right">
                  <span className="inline-flex items-center justify-end gap-1.5">
                    <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${sentimentColor[kw.sentiment]}`} />
                    <span className="text-zinc-600 capitalize">{kw.sentiment}</span>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rule" />

      {/* Recommendations */}
      <div>
        <SectionHeadingRow label="Recommended Actions" copy={copyRecommendations} />
        <ul className="space-y-3">
          {result.recommendations.map((rec, i) => (
            <li key={i} className="flex gap-4">
              <span className="flex-shrink-0 text-[11px] font-mono text-zinc-700 mt-px">
                {String(i + 1).padStart(2, '0')}
              </span>
              <p className="text-xs text-zinc-400 leading-relaxed">{rec}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* Historical note */}
      <div className="border-t border-zinc-800/80 pt-4">
        <div className="flex items-center justify-between mb-1.5">
          <p className="text-[11px] font-medium text-zinc-700 uppercase tracking-widest">
            Historical Context
          </p>
          <CopyButton getText={copyHistorical} />
        </div>
        <p className="text-xs text-zinc-600 leading-relaxed">{result.historicalNote}</p>
      </div>

    </div>
  );
}

export default function RiskWatch() {
  const [subjectInput, setSubjectInput]     = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [timeRange, setTimeRange]           = useState('7 Days');
  const [isScanning, setIsScanning]         = useState(false);
  const [result, setResult]                 = useState<RiskWatchResult | null>(null);

  const subject = selectedSubject || subjectInput.trim();
  const canScan = subject.length >= 2;

  function handleScan() {
    if (!canScan) return;
    setIsScanning(true);
    setResult(null);
    setTimeout(() => {
      setResult(runRiskWatch(subject, timeRange));
      setIsScanning(false);
    }, 1800);
  }

  function selectEntity(name: string) {
    setSelectedSubject(name);
    setSubjectInput('');
    setResult(null);
  }

  return (
    <div className="flex flex-1 min-h-0">

      {/* ── Input panel ────────────────────────────────────────── */}
      <div className="w-[400px] flex-shrink-0 border-r border-zinc-800/80 flex flex-col">
        <div className="h-14 px-5 border-b border-zinc-800/80 flex items-center">
          <p className="text-xs text-zinc-500">Scan configuration</p>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">

          {/* Entity input */}
          <div>
            <label className="field-label">Artist or Entity</label>
            <input
              type="text"
              className="input-field"
              placeholder="Type a name…"
              value={selectedSubject || subjectInput}
              onChange={e => {
                setSubjectInput(e.target.value);
                setSelectedSubject('');
                setResult(null);
              }}
            />
          </div>

          {/* Quick select */}
          <div>
            <label className="field-label">Quick Select</label>
            <div className="flex flex-wrap gap-1.5">
              {knownEntities.map(name => (
                <button
                  key={name}
                  onClick={() => selectEntity(name)}
                  className={`
                    text-xs px-2.5 py-1 rounded border transition-colors duration-100
                    ${selectedSubject === name
                      ? 'bg-zinc-100 border-zinc-100 text-zinc-900 font-medium'
                      : 'bg-transparent border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300'}
                  `}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          {/* Time range */}
          <div>
            <label className="field-label">Scan Window</label>
            <div className="grid grid-cols-2 gap-2">
              {timeRanges.map(tr => (
                <button
                  key={tr}
                  onClick={() => { setTimeRange(tr); setResult(null); }}
                  className={`
                    py-2.5 text-xs font-medium rounded border transition-colors duration-100
                    ${timeRange === tr
                      ? 'bg-zinc-800 border-zinc-700 text-zinc-200'
                      : 'bg-transparent border-zinc-800 text-zinc-600 hover:text-zinc-400 hover:border-zinc-700'}
                  `}
                >
                  {tr}
                </button>
              ))}
            </div>
          </div>

          {/* Risk scale reference */}
          <div className="border border-zinc-800/80 rounded-md p-4">
            <p className="field-label">Risk Scale</p>
            <div className="space-y-2">
              {(['low', 'medium', 'high', 'critical'] as RiskLevel[]).map(level => {
                const rs = riskStyle[level];
                const ranges: Record<RiskLevel, string> = {
                  low: '0 – 30', medium: '31 – 55', high: '56 – 75', critical: '76 – 100',
                };
                return (
                  <div key={level} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${rs.bar}`} />
                      <span className={`text-xs ${rs.text}`}>{rs.label}</span>
                    </div>
                    <span className="text-[11px] font-mono text-zinc-700">{ranges[level]}</span>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        <div className="p-5 border-t border-zinc-800/80">
          <button
            className="btn-primary w-full justify-center"
            onClick={handleScan}
            disabled={!canScan || isScanning}
          >
            {isScanning ? <><Spinner />Scanning…</> : 'Run Scan'}
          </button>
        </div>
      </div>

      {/* ── Output panel ───────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="h-14 px-6 border-b border-zinc-800/80 flex items-center justify-between">
          <p className="text-xs text-zinc-500">
            {result
              ? `${result.subject} · ${result.timeRange} · ${result.factors.length} factors`
              : 'Risk report'}
          </p>
          {result && (
            <span className={`text-xs font-medium ${riskStyle[result.overallRisk].text}`}>
              {riskStyle[result.overallRisk].label}
            </span>
          )}
        </div>
        <div className="flex-1 overflow-y-auto">
          {isScanning
            ? <LoadingState />
            : result
            ? <ResultView result={result} />
            : <EmptyState />}
        </div>
      </div>

    </div>
  );
}
