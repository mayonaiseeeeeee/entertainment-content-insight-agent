export type Module = 'fan-feedback' | 'content-planner' | 'risk-watch';

// ─── Fan Feedback Analyzer ───────────────────────────────────────────────────

export interface FanFeedbackResult {
  analyzedAt: string;
  segmentCount: number;

  sentiment: {
    positive: number;   // integer percentage 0–100
    neutral: number;
    negative: number;
    tone: string;       // e.g. "Predominantly Positive"
  };

  themes: {
    name: string;
    mentions: number;
    sentiment: 'positive' | 'neutral' | 'negative' | 'mixed';
    description: string;
  }[];

  highlights: {
    quote: string;
    theme: string;
  }[];

  concerns: {
    title: string;
    severity: 'high' | 'medium' | 'low';
    detail: string;   // actual extracted quote from the input
  }[];

  actions: string[];
}

// ─── Content Planner ─────────────────────────────────────────────────────────

export interface ContentDayPlan {
  day: number;
  dayName: string;       // "Monday"
  focus: string;         // "First Signal"
  contentIdea: string;   // 1–2 sentence brief
  format: string;        // "Short Video (15s)"
  formatSpecs: string;   // "9:16 · auto-caption on · first 3s decisive"
  caption: string;       // Full sample caption text (platform-adapted)
  hashtags: string[];
  cta: string;
  priority: 'high' | 'medium' | 'low';
}

export interface FormatSuggestion {
  format: string;
  frequency: string;  // "3× per week"
  rationale: string;
  bestFor: string;
}

export interface ContentPlanResult {
  artist: string;
  goal: string;
  platform: string;
  audience: string;
  generatedAt: string;
  campaignLine: string;   // "7-day album launch campaign for BTS across TikTok"
  weekSummary: string;    // 2-sentence strategy overview
  days: ContentDayPlan[];
  formatSuggestions: FormatSuggestion[];
  ctaSuggestions: string[];
}

// ─── Risk Watch ───────────────────────────────────────────────────────────────

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

export interface RiskFactor {
  category: string;
  severity: RiskLevel;
  score: number; // 0-100
  description: string;
  trend: 'rising' | 'stable' | 'falling';
}

export interface TrendingKeyword {
  word: string;
  volume: number;
  sentiment: 'positive' | 'negative' | 'neutral';
  velocityChange: number; // % spike in 24h
}

export interface RiskWatchResult {
  subject: string;
  timeRange: string;
  scannedAt: string;
  overallRisk: RiskLevel;
  riskScore: number; // 0-100
  factors: RiskFactor[];
  trendingKeywords: TrendingKeyword[];
  recommendations: string[];
  historicalNote: string;
}
