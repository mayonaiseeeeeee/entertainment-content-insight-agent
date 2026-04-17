import type {
  FanFeedbackResult,
  ContentPlanResult,
  ContentDayPlan,
  FormatSuggestion,
  RiskWatchResult,
  RiskLevel,
} from '../types';

// ─── Utilities ────────────────────────────────────────────────────────────────

function seededRandom(seed: string): () => number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash + seed.charCodeAt(i)) | 0;
  }
  return () => {
    hash = ((hash << 5) - hash + 1) | 0;
    return (hash >>> 0) / 0xffffffff;
  };
}

function now(): string {
  return new Date().toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// ─── Fan Feedback Analyzer ────────────────────────────────────────────────────

const POS_WORDS = [
  'amazing', 'incredible', 'perfect', 'love', 'loved', 'great', 'excellent',
  'outstanding', 'fantastic', 'beautiful', 'wonderful', 'masterpiece', 'brilliant',
  'talented', 'proud', 'inspiring', 'authentic', 'genuine', 'stunning',
  'impressive', 'flawless', 'phenomenal', 'elite', 'extraordinary', 'captivating',
  'worth', 'best', 'exceptional', 'remarkable', 'memorable', 'timeless',
  'unforgettable', 'breathtaking', 'delighted', 'thrilled', 'appreciated',
  'consistent', 'cohesive', 'creative', 'powerful', 'emotional',
];

const NEG_WORDS = [
  'disappointed', 'disappointing', 'frustrating', 'frustration', 'terrible',
  'worst', 'bad', 'poor', 'overpriced', 'expensive', 'too expensive',
  'crashed', 'crash', 'failed', 'boring', 'repetitive', 'lazy', 'rushed',
  'unfair', 'inaccessible', 'confusing', 'annoying', 'stressful', 'chaotic',
  'broken', 'problem', 'issue', 'concern', 'worried', 'anxious', 'upset',
  'waste', 'not worth', 'complaint', 'hard to get', 'sold out',
  'couldn\'t get', 'not enough', 'muddy', 'vague', 'exhausting', 'disrespect',
  'underplanned', 'gatekeep', 'toxic', 'negativity', 'deeply unfair',
];

interface ThemePattern {
  name: string;
  keywords: string[];
  description: string;
  concernTitle: string;
}

const THEME_PATTERNS: ThemePattern[] = [
  {
    name: 'Music & Production',
    keywords: ['album', 'track', 'song', 'music', 'sound', 'production', 'mixing', 'mix', 'vocal', 'voice', 'lyric', 'beat', 'title track', 'b-side', 'record', 'release', 'bop'],
    description: 'Musical quality, production value, vocal performance, and track composition.',
    concernTitle: 'Music & Production Quality',
  },
  {
    name: 'Live Performance',
    keywords: ['concert', 'tour', 'stage', 'perform', 'choreography', 'choreo', 'setlist', 'set list', 'venue', 'live', 'show', 'arena', 'dome', 'encore'],
    description: 'Live shows, stage presence, tour execution, and in-person experience.',
    concernTitle: 'Live Experience Issues',
  },
  {
    name: 'Ticketing & Access',
    keywords: ['ticket', 'queue', 'allocation', 'crash', 'server', 'seat', 'standing', 'fan meet', 'inaccessible', 'sold out', 'section', 'general admission'],
    description: 'Ticketing infrastructure, allocation fairness, and fan meet access.',
    concernTitle: 'Ticketing & Access Barriers',
  },
  {
    name: 'Pricing & Value',
    keywords: ['price', 'expensive', 'cost', 'cheap', 'overpriced', 'afford', 'worth', 'value', 'fee', 'charge'],
    description: 'Perceived value across tickets, merchandise, and premium fan products.',
    concernTitle: 'Pricing & Value Perception',
  },
  {
    name: 'Merch & Physical Products',
    keywords: ['merch', 'merchandise', 'packaging', 'photocard', 'photo card', 'physical album', 'limited edition', 'bundle', 'shipping', 'quality'],
    description: 'Merchandise quality, physical product availability, and packaging.',
    concernTitle: 'Merch Quality & Availability',
  },
  {
    name: 'Digital Content',
    keywords: ['mv', 'music video', 'youtube', 'streaming', 'content', 'vlive', 'weverse', 'documentary', 'behind', 'tiktok', 'instagram', 'social', 'platform'],
    description: 'Music videos, social media content, platform engagement, and digital access.',
    concernTitle: 'Platform & Content Access',
  },
  {
    name: 'Artist Growth',
    keywords: ['growth', 'grew', 'improved', 'improve', 'mature', 'develop', 'better', 'talent', 'skill', 'potential', 'artistic', 'creative', 'direction', 'evolution'],
    description: 'Artistic growth, creative evolution, and long-term development.',
    concernTitle: 'Creative Direction Concerns',
  },
  {
    name: 'Fan Community',
    keywords: ['fandom', 'fan', 'community', 'support', 'stream', 'chart', 'stan', 'gatekeep', 'toxic', 'welcoming', 'discourse', 'negativity'],
    description: 'Fan community dynamics, fandom culture, and internal relationships.',
    concernTitle: 'Community & Fandom Dynamics',
  },
  {
    name: 'Management & Scheduling',
    keywords: ['management', 'label', 'company', 'schedule', 'comeback', 'hiatus', 'contract', 'overworked', 'break', 'welfare', 'health', 'rest', 'rushed'],
    description: 'Artist management, label decisions, scheduling, and welfare concerns.',
    concernTitle: 'Management & Scheduling',
  },
];

interface Segment {
  text: string;
  posScore: number;
  negScore: number;
  sentiment: 'positive' | 'neutral' | 'negative';
  primaryTheme: string | null;
}

function scoreSegment(text: string): Segment {
  const lower = text.toLowerCase();
  const posScore = POS_WORDS.filter(w => lower.includes(w)).length;
  const negScore = NEG_WORDS.filter(w => lower.includes(w)).length;

  const sentiment: Segment['sentiment'] =
    posScore > negScore ? 'positive' :
    negScore > 0 ? 'negative' : 'neutral';

  // Detect primary theme by keyword match count
  let bestTheme: string | null = null;
  let bestCount = 0;
  for (const tp of THEME_PATTERNS) {
    const count = tp.keywords.filter(k => lower.includes(k)).length;
    if (count > bestCount) { bestCount = count; bestTheme = tp.name; }
  }

  return { text: text.trim(), posScore, negScore, sentiment, primaryTheme: bestTheme };
}

function deriveTone(pos: number, neg: number): string {
  if (pos >= 70) return 'Strongly Positive';
  if (pos >= 50) return 'Predominantly Positive';
  if (neg >= 55) return 'Strongly Negative';
  if (neg >= 35) return 'Predominantly Negative';
  return 'Mixed';
}

function extractThemes(segments: Segment[]): FanFeedbackResult['themes'] {
  const map: Record<string, { pos: number; neg: number; neu: number }> = {};

  for (const seg of segments) {
    if (!seg.primaryTheme) continue;
    if (!map[seg.primaryTheme]) map[seg.primaryTheme] = { pos: 0, neg: 0, neu: 0 };
    if (seg.sentiment === 'positive') map[seg.primaryTheme].pos++;
    else if (seg.sentiment === 'negative') map[seg.primaryTheme].neg++;
    else map[seg.primaryTheme].neu++;
  }

  return Object.entries(map)
    .map(([name, counts]) => {
      const mentions = counts.pos + counts.neg + counts.neu;
      const tp = THEME_PATTERNS.find(p => p.name === name)!;
      const thSentiment: FanFeedbackResult['themes'][number]['sentiment'] =
        counts.pos >= counts.neg * 2 ? 'positive' :
        counts.neg >= counts.pos * 2 ? 'negative' :
        counts.pos > 0 && counts.neg > 0 ? 'mixed' : 'neutral';
      return { name, mentions, sentiment: thSentiment, description: tp.description };
    })
    .sort((a, b) => b.mentions - a.mentions)
    .slice(0, 6);
}

function buildConcerns(negSegs: Segment[], allSegs: Segment[]): FanFeedbackResult['concerns'] {
  // Group negative segments by theme; if unthemed, group under a fallback
  const byTheme: Record<string, Segment[]> = {};
  for (const seg of negSegs) {
    const key = seg.primaryTheme ?? 'General';
    if (!byTheme[key]) byTheme[key] = [];
    byTheme[key].push(seg);
  }

  // Also pick up neutral segments that contain high-frequency negative words
  for (const seg of allSegs.filter(s => s.sentiment === 'neutral' && s.negScore > 0)) {
    const key = seg.primaryTheme ?? 'General';
    if (!byTheme[key]) byTheme[key] = [];
    byTheme[key].push(seg);
  }

  return Object.entries(byTheme)
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 3)
    .map(([themeName, segs]) => {
      const tp = THEME_PATTERNS.find(p => p.name === themeName);
      const title = tp?.concernTitle ?? 'General Concerns';
      const worstSeg = segs.sort((a, b) => b.negScore - a.negScore)[0];
      const totalNeg = segs.reduce((s, seg) => s + seg.negScore, 0);
      const severity: FanFeedbackResult['concerns'][number]['severity'] =
        totalNeg >= 4 ? 'high' : totalNeg >= 2 ? 'medium' : 'low';
      return { title, severity, detail: worstSeg.text };
    });
}

function buildActionPoints(
  pct: { positive: number; negative: number },
  themes: FanFeedbackResult['themes'],
  concerns: FanFeedbackResult['concerns'],
): string[] {
  const actions: string[] = [];
  const concernTitles = concerns.map(c => c.title);
  const hasHighConcern = concerns.some(c => c.severity === 'high');

  if (hasHighConcern) {
    actions.push('Address high-severity concerns directly in the next fan communication cycle. Specific friction points have been identified — direct acknowledgment is more effective than generic messaging.');
  }

  if (concernTitles.some(t => t.includes('Ticketing'))) {
    actions.push('Audit the ticket allocation and queuing system before the next on-sale event. Fan-facing infrastructure failures carry outsized reputational risk during high-demand windows.');
  }

  if (concernTitles.some(t => t.includes('Pricing') || t.includes('Merch'))) {
    actions.push('Review merchandise pricing and perceived value. Fan cost-sensitivity is elevated — consider bundling or tiered options before the next physical release.');
  }

  if (concernTitles.some(t => t.includes('Management') || t.includes('Scheduling'))) {
    actions.push('Issue a proactive communication update on artist scheduling and welfare. Fandom anxiety around management decisions tends to escalate without a direct signal from the team.');
  }

  if (concernTitles.some(t => t.includes('Community') || t.includes('Fandom'))) {
    actions.push('Reinforce positive community behavior on owned platforms. A short moderated campaign or pinned message from the artist can shift internal fandom tone significantly.');
  }

  if (pct.positive >= 55) {
    const topPosTheme = themes.find(t => t.sentiment === 'positive');
    if (topPosTheme) {
      actions.push(`Leverage strong positive momentum around "${topPosTheme.name}" — this is an active signal worth amplifying through social and editorial channels.`);
    } else {
      actions.push('Current positive sentiment is strong. Activate campaign content now to maximize organic reach while fan energy is high.');
    }
  }

  if (pct.negative >= 30) {
    actions.push('Elevated negative sentiment warrants a qualitative follow-up session. A structured fan survey or focus group would help prioritize which issues to address first.');
  }

  actions.push('Cross-reference this sample with full quantitative data before escalating any action items to leadership.');

  return actions.slice(0, 5);
}

export function analyzeFeedback(rawText: string): FanFeedbackResult {
  // Parse: prefer newline-separated lines; fall back to sentence splitting
  let lines = rawText
    .split('\n')
    .map(l => l.trim())
    .filter(l => l.length >= 12);

  if (lines.length < 3) {
    // Try splitting by sentence-ending punctuation
    lines = rawText
      .split(/[.!?]+/)
      .map(l => l.trim())
      .filter(l => l.length >= 12);
  }

  if (lines.length === 0) {
    return {
      analyzedAt: now(),
      segmentCount: 0,
      sentiment: { positive: 0, neutral: 100, negative: 0, tone: 'Insufficient data' },
      themes: [],
      highlights: [],
      concerns: [],
      actions: ['Add more text (at least 3 comments or sentences) to generate a meaningful analysis.'],
    };
  }

  const segments = lines.map(scoreSegment);
  const total = segments.length;

  const posSegs = segments.filter(s => s.sentiment === 'positive');
  const negSegs = segments.filter(s => s.sentiment === 'negative');
  const neuSegs = segments.filter(s => s.sentiment === 'neutral');

  const pct = {
    positive: Math.round((posSegs.length / total) * 100),
    neutral:  Math.round((neuSegs.length / total) * 100),
    negative: Math.round((negSegs.length / total) * 100),
  };

  const themes   = extractThemes(segments);
  const concerns = buildConcerns(negSegs, segments);

  // Highlights: top positive segments by posScore, deduplicated
  const highlights = posSegs
    .sort((a, b) => b.posScore - a.posScore)
    .slice(0, 3)
    .map(s => ({ quote: s.text, theme: s.primaryTheme ?? 'General' }));

  const actions = buildActionPoints(pct, themes, concerns);

  return {
    analyzedAt: now(),
    segmentCount: total,
    sentiment: { ...pct, tone: deriveTone(pct.positive, pct.negative) },
    themes,
    highlights,
    concerns,
    actions,
  };
}

// ─── Content Planner ─────────────────────────────────────────────────────────

type GoalKey = 'album' | 'concert' | 'comeback' | 'fan';
type PlatformKey = 'tiktok' | 'instagram' | 'twitter' | 'youtube' | 'weverse';
type FormatType = 'video-short' | 'image' | 'carousel' | 'text' | 'long-video';

interface DayTemplate {
  dayName: string;
  focus: string;
  contentIdea: string;
  baseCaption: string;
  hashtags: string[];
  cta: string;
  priority: 'high' | 'medium' | 'low';
  formatType: FormatType;
}

const PLATFORM_FORMAT: Record<PlatformKey, Record<FormatType, { format: string; specs: string }>> = {
  tiktok: {
    'video-short': { format: 'Short Video (15–30s)',      specs: '9:16 · auto-caption on · first 3s hook decisive' },
    'image':       { format: 'Photo + VO (15s)',           specs: '9:16 · text overlay · hook in first 3s' },
    'carousel':    { format: 'Slideshow Video (30s)',      specs: '9:16 · swipe-cue on frame 2 · auto-caption on' },
    'text':        { format: 'Text-forward Video (15s)',   specs: '9:16 · large-cap font · trending audio underlay' },
    'long-video':  { format: 'Video (60s)',                specs: '9:16 · chapter-style cuts · CTA at 45s mark' },
  },
  instagram: {
    'video-short': { format: 'Reel (15–30s)',              specs: '9:16 · alt-text required · 3-frame hook rule' },
    'image':       { format: 'Feed Photo',                 specs: '1:1 or 4:5 · alt-text on · Stories crosspost' },
    'carousel':    { format: 'Carousel (4–8 frames)',      specs: '1:1 · frame 1 is hook · swipe CTA on frame 2' },
    'text':        { format: 'Stories (text card)',        specs: '9:16 · bold font · link sticker if available' },
    'long-video':  { format: 'Reel (60s)',                 specs: '9:16 · chapter markers · pinned comment CTA' },
  },
  twitter: {
    'video-short': { format: 'Native Video (30–60s)',      specs: '16:9 · SRT captions · first 6s auto-plays in feed' },
    'image':       { format: 'Image Tweet',                specs: '2:1 · 4-image grid if multi-shot · alt-text on' },
    'carousel':    { format: 'Thread with images',         specs: '4-tweet thread · hook in tweet 1 · QRT-ready' },
    'text':        { format: 'Text Thread',                specs: 'Hook in tweet 1 · 3–5 replies · QRT asset ready' },
    'long-video':  { format: 'Native Video (2 min)',       specs: '16:9 · SRT captions · pinned reply with link' },
  },
  youtube: {
    'video-short': { format: 'YouTube Short (60s)',        specs: '9:16 or 16:9 · end screen CTA · chapter markers' },
    'image':       { format: 'Community Post',             specs: 'Image + text · poll option · pin reply' },
    'carousel':    { format: 'Community Carousel',         specs: 'Multi-image post · caption hook required' },
    'text':        { format: 'Community Text Post',        specs: 'Short-form · question or poll · emoji-light' },
    'long-video':  { format: 'Long-form Video (3–7 min)', specs: '16:9 · chapter markers · end screen at -20s' },
  },
  weverse: {
    'video-short': { format: 'Weverse Video',              specs: 'Fan-native tone · direct address · no hard sell' },
    'image':       { format: 'Weverse Photo Post',         specs: 'Warm tone · artist name in copy · replies encouraged' },
    'carousel':    { format: 'Weverse Multi-photo',        specs: 'Behind-the-scenes feel · conversational caption' },
    'text':        { format: 'Weverse Text Post',          specs: 'Personal voice · short · fan reply expected' },
    'long-video':  { format: 'Weverse Live',               specs: 'Schedule 24h in advance · fan Q&A · post recap after' },
  },
};

const GOAL_TEMPLATES: Record<GoalKey, DayTemplate[]> = {
  album: [
    {
      dayName: 'Monday', focus: 'First Signal', priority: 'medium', formatType: 'image',
      contentIdea: 'Drop a single distorted or cropped image with the release date. No context. Let speculation build organically in the comments.',
      baseCaption: `{A}\n\nSomething is coming.\n\n[Release Date]`,
      hashtags: ['{A}', '{A}NewEra'],
      cta: 'Save this post. More drops this week.',
    },
    {
      dayName: 'Tuesday', focus: 'Concept Reveal', priority: 'high', formatType: 'image',
      contentIdea: 'Full concept photo reveal — clean, high art direction. Let the visual identity of the era establish itself before any audio drops.',
      baseCaption: `The era begins.\n\n{A} — [Album Title]\n[Release Date]\n\nEvery frame was considered. Every detail intentional.`,
      hashtags: ['{A}', '{A}Album', '{A}ConceptPhoto'],
      cta: 'Pre-save link in bio',
    },
    {
      dayName: 'Wednesday', focus: 'Track Preview', priority: 'medium', formatType: 'video-short',
      contentIdea: '15-second production snippet or B-side tease. Build tracklist anticipation without revealing the title track hook.',
      baseCaption: `You heard a few seconds.\nImagine 10 tracks.\n\n{A} — full album [Date].\n\nEvery track is different. Every track is necessary.`,
      hashtags: ['{A}', '{A}Album', '{A}Tracklist'],
      cta: 'Comment your first impression',
    },
    {
      dayName: 'Thursday', focus: 'Title Track Tease', priority: 'high', formatType: 'video-short',
      contentIdea: 'Official 30-second title track snippet. Prioritize the hook. This is the highest-shareability moment of the pre-release campaign.',
      baseCaption: `30 seconds. That is all we are giving you right now.\n\n{A} — [Title Track]\nDrops [Date].\n\nThe wait is almost over.`,
      hashtags: ['{A}', '{A}TitleTrack', '{A}ComingSoon'],
      cta: 'Pre-save now — link in bio',
    },
    {
      dayName: 'Friday', focus: 'Pre-Order', priority: 'high', formatType: 'image',
      contentIdea: 'Physical album pre-order opens. Show all versions. Drive Weverse Shop traffic and DSP pre-saves simultaneously.',
      baseCaption: `Pre-order is live.\n\n{A} — [Album Title]\nPhysical · Digital · Limited Edition\n\nOrder now via link in bio.\nShips [Date].`,
      hashtags: ['{A}', '{A}Album', '{A}Preorder'],
      cta: 'Pre-order now — link in bio',
    },
    {
      dayName: 'Saturday', focus: 'Behind the Record', priority: 'low', formatType: 'video-short',
      contentIdea: 'Short BTS clip from recording or art direction process. Humanize the creative work and deepen fan investment before release day.',
      baseCaption: `This is what [Album Title] felt like from the inside.\n\n{A} · Behind the Record\n\nTomorrow it is yours.`,
      hashtags: ['{A}', '{A}BehindTheRecord'],
      cta: 'Tomorrow. Set your alarm.',
    },
    {
      dayName: 'Sunday', focus: 'Release Day', priority: 'high', formatType: 'long-video',
      contentIdea: 'Title track MV drops midnight KST. Post on all platforms simultaneously. Pin first fan reactions. Drive chart performance in the critical first 24 hours.',
      baseCaption: `IT IS OUT.\n\n{A} — [Album Title] is here.\n\nStream. Share. Chart.\n\nThis one is for everyone who waited.`,
      hashtags: ['{A}', '{A}Album', '{A}OutNow', '{A}1stWin'],
      cta: 'Stream now — all platforms in bio',
    },
  ],

  concert: [
    {
      dayName: 'Monday', focus: 'Something Is Coming', priority: 'medium', formatType: 'text',
      contentIdea: 'Cryptic countdown with a date and nothing else. No venue, no city, no artist name in the copy. Let the fandom build the theory cycle.',
      baseCaption: `{A}\n\n[DATE]\n\nSee you there.`,
      hashtags: ['{A}', '{A}Tour'],
      cta: 'Save the date',
    },
    {
      dayName: 'Tuesday', focus: 'First Cities', priority: 'high', formatType: 'image',
      contentIdea: 'Announce the first two or three cities and venues. Fan anticipation peaks at the moment venue names are confirmed.',
      baseCaption: `The first stops are confirmed.\n\n{A} — [Tour Name]\n\n[City 1] · [City 2] · [City 3]\n\nMore cities coming this week.`,
      hashtags: ['{A}', '{A}TourName', '{A}LiveTour'],
      cta: 'Turn on notifications for city updates',
    },
    {
      dayName: 'Wednesday', focus: 'Full Tour Map', priority: 'high', formatType: 'image',
      contentIdea: 'Drop the complete tour schedule. All cities, all venues. Make it shareable — fans will tag the people they are going with.',
      baseCaption: `All dates. All cities. All yours.\n\n{A} — [Tour Name] World Tour\n\nFull schedule below. Find your show.`,
      hashtags: ['{A}', '{A}TourName', '{A}WorldTour'],
      cta: 'Full dates in bio — find your city',
    },
    {
      dayName: 'Thursday', focus: 'Fan Club Pre-Sale', priority: 'high', formatType: 'text',
      contentIdea: 'Fan club exclusive pre-sale access. Create genuine urgency and reward existing fans before the general public gets access.',
      baseCaption: `Fan club members go first.\n\n{A} — [Tour Name]\nPre-sale begins [Date / Time]\n\nYour loyalty gets rewarded.\nCode drops via Weverse.`,
      hashtags: ['{A}', '{A}Presale', '{A}TourName'],
      cta: 'Check your Weverse inbox for the access code',
    },
    {
      dayName: 'Friday', focus: 'General On-Sale', priority: 'high', formatType: 'image',
      contentIdea: 'General ticket sales open. Drive traffic hard. Post at the exact sale time with direct links. Monitor for queue stability.',
      baseCaption: `Tickets are live — for everyone.\n\n{A} — [Tour Name]\nGeneral on-sale is open.\n\nLink in bio. Get yours.`,
      hashtags: ['{A}', '{A}TourName', '{A}Tickets'],
      cta: 'Get your tickets — link in bio',
    },
    {
      dayName: 'Saturday', focus: 'Stage Tease', priority: 'medium', formatType: 'video-short',
      contentIdea: 'Short clip from rehearsal or stage construction. Build excitement for the live experience without spoiling the full production reveal.',
      baseCaption: `A glimpse at what is being built.\n\n{A} — [Tour Name]\n\nThis stage does not look like anything we have done before.`,
      hashtags: ['{A}', '{A}TourName', '{A}LiveShow'],
      cta: 'Tickets secured? Good.',
    },
    {
      dayName: 'Sunday', focus: 'See You There', priority: 'medium', formatType: 'image',
      contentIdea: 'Final campaign post before transitioning to show-week content. Direct, warm, personal. Address those who already have tickets.',
      baseCaption: `We are going to see a lot of you very soon.\n\n{A} — [Tour Name]\n\nFor everyone already ticketed:\nwe are preparing something worth the wait.`,
      hashtags: ['{A}', '{A}TourName'],
      cta: 'Share this with whoever is coming with you',
    },
  ],

  comeback: [
    {
      dayName: 'Monday', focus: 'Return Announcement', priority: 'high', formatType: 'text',
      contentIdea: 'The comeback is confirmed. One post, one statement. High emotional charge. Let fans react before giving further details.',
      baseCaption: `{A} is back.\n\nOfficial comeback: [Date]\n\nMore details this week. Stay close.`,
      hashtags: ['{A}', '{A}Comeback', '{A}IsBack'],
      cta: 'Turn on post notifications',
    },
    {
      dayName: 'Tuesday', focus: 'New Era Visual', priority: 'high', formatType: 'image',
      contentIdea: 'First visual of the new era. New look, new color palette, new identity. The shift should feel intentional and complete.',
      baseCaption: `A new era begins.\n\n{A} — [Era Name]\n\nThis is not what you expected.\nThat is the point.`,
      hashtags: ['{A}', '{A}NewEra', '{A}Comeback'],
      cta: 'Save this post for context later',
    },
    {
      dayName: 'Wednesday', focus: 'Evolution', priority: 'medium', formatType: 'carousel',
      contentIdea: 'Visual era progression carousel. Show artistic growth without narrating it. Let the images carry the timeline.',
      baseCaption: `Every era builds on the last.\n\n{A} · [Era 1] → [Era 2] → Now\n\nThe evolution continues.\n[Date].`,
      hashtags: ['{A}', '{A}Comeback', '{A}Evolution'],
      cta: 'Which era introduced you to {A}?',
    },
    {
      dayName: 'Thursday', focus: 'Fan Connection', priority: 'medium', formatType: 'text',
      contentIdea: 'Direct message to fans — a handwritten note photo, voice clip, or personal statement from the artist. Authentic over polished.',
      baseCaption: `To everyone who waited:\n\nWe made this for you.\nEvery decision was made with you in mind.\n\n{A} · [Date]`,
      hashtags: ['{A}', '{A}Comeback'],
      cta: 'Reply with how long you have been waiting',
    },
    {
      dayName: 'Friday', focus: 'First Listen', priority: 'high', formatType: 'video-short',
      contentIdea: '30-second lead track snippet as a vertical video with lyrics on screen. Prioritize shareability over production polish.',
      baseCaption: `30 seconds. Listen.\n\n{A} — [Track Title]\nFull comeback [Date]\n\nThis is just the beginning.`,
      hashtags: ['{A}', '{A}Comeback', '{A}TrackTitle'],
      cta: 'React to this — we want to hear it',
    },
    {
      dayName: 'Saturday', focus: 'Press & Interview', priority: 'medium', formatType: 'video-short',
      contentIdea: 'Clip from a press or editorial interview about the comeback. Personal reflections, not promotional talking points.',
      baseCaption: `What this comeback means to {A}, in their own words.\n\nFull interview: [Outlet Name]\n\n[Date] — almost there.`,
      hashtags: ['{A}', '{A}Comeback', '{A}Interview'],
      cta: 'Full interview in bio',
    },
    {
      dayName: 'Sunday', focus: 'Launch', priority: 'high', formatType: 'long-video',
      contentIdea: 'Title track MV drops. All channels active within 5 minutes. Coordinate Instagram, TikTok, YouTube, and Weverse simultaneously.',
      baseCaption: `The wait is over.\n\n{A} — [Project Title] is out now.\n\nStream it. Feel it. Share it.\n\nWelcome to the new era.`,
      hashtags: ['{A}', '{A}Comeback', '{A}OutNow', '{A}NewEra'],
      cta: 'Stream everywhere — link in bio',
    },
  ],

  fan: [
    {
      dayName: 'Monday', focus: 'Fan Week Opens', priority: 'medium', formatType: 'text',
      contentIdea: 'Announce fan appreciation week and set the weekly schedule. Give fans something to anticipate each day.',
      baseCaption: `Fan week starts now.\n\n{A} · 7 Days for Everyone Who Showed Up\n\nThis week:\n— Fan art spotlight\n— Community challenge\n— Live session\n— Something at the end\n\nStay for all of it.`,
      hashtags: ['{A}', '{A}FanWeek', '{A}Fans'],
      cta: 'Reply with your favourite {A} memory',
    },
    {
      dayName: 'Tuesday', focus: 'Fan Art Spotlight', priority: 'low', formatType: 'carousel',
      contentIdea: 'Curated fan art carousel — 6 to 8 pieces from the community. Credit every artist individually. This drives loyalty and significant engagement.',
      baseCaption: `The talent in this community is something else.\n\n{A} · Fan Art Spotlight\n\nEvery artist is credited in the slides.\nThank you for making us look like this.`,
      hashtags: ['{A}', '{A}FanArt', '{A}FanWeek'],
      cta: 'Tag your fan artist friends',
    },
    {
      dayName: 'Wednesday', focus: 'Community Challenge', priority: 'medium', formatType: 'video-short',
      contentIdea: 'Launch a creative challenge — dance, cover, edit, or photo-based. Simple participation requirement. Fun, not labor-intensive.',
      baseCaption: `The {A} fan challenge is live.\n\nHow to join:\n1. [Challenge action]\n2. Use the hashtag [{A}Challenge]\n3. Tag us\n\nBest entries featured Friday.`,
      hashtags: ['{A}', '{A}Challenge', '{A}FanWeek'],
      cta: 'Post your entry and tag us',
    },
    {
      dayName: 'Thursday', focus: 'Live Announcement', priority: 'high', formatType: 'text',
      contentIdea: 'Announce the live session scheduled for tomorrow. Tell fans the format — Q&A, performance, or open conversation.',
      baseCaption: `Tomorrow.\n\n{A} · Live Fan Session\n[Platform] · [Time / Timezone]\n\nQuestions. Reactions. Surprises.\n\nBe there.`,
      hashtags: ['{A}', '{A}FanWeek', '{A}Live'],
      cta: 'Set your reminder now',
    },
    {
      dayName: 'Friday', focus: 'Live Session', priority: 'high', formatType: 'long-video',
      contentIdea: 'The live session itself — or a post-session highlight recap. Authentic, unfiltered, fan-first. Do not over-produce.',
      baseCaption: `That was something.\n\n{A} · Fan Week Live — Highlights\n\nFor everyone who was there and everyone who missed it:\nthe recap is in the link.\n\nThank you for the energy.`,
      hashtags: ['{A}', '{A}FanWeek', '{A}LiveRecap'],
      cta: 'Watch the full replay — link in bio',
    },
    {
      dayName: 'Saturday', focus: 'Fan Stories', priority: 'medium', formatType: 'carousel',
      contentIdea: 'Feature written fan testimonials — short, real, impactful. Ask permission before posting. Personal stories outperform statistics.',
      baseCaption: `You sent us your stories.\nWe read all of them.\n\n{A} · Fan Stories\n\nA few of our favourites are in the slides.\nThank you for sharing them with us.`,
      hashtags: ['{A}', '{A}FanWeek', '{A}FanStories'],
      cta: 'Share your story — DMs are open',
    },
    {
      dayName: 'Sunday', focus: 'Thank You', priority: 'high', formatType: 'text',
      contentIdea: 'Final sincere thank-you message. Direct. Warm. Not promotional. End the week on a personal note, not a campaign note.',
      baseCaption: `Fan week ends today.\n\n{A} wants you to know:\nthis week was made for you, by you.\n\nThank you for showing up.\nThank you for everything that came before this week too.\n\nSee you again very soon.`,
      hashtags: ['{A}', '{A}FanWeek'],
      cta: 'Reply with one word that describes this week',
    },
  ],

};

const GOAL_LINES: Record<GoalKey, string> = {
  album:    '7-day album launch campaign',
  concert:  '7-day concert announcement campaign',
  comeback: '7-day artist comeback campaign',
  fan:      '7-day fan engagement campaign',
};

const GOAL_SUMMARIES: Record<GoalKey, string> = {
  album:    'Builds from a first signal to a coordinated release-day push — each day adds context without over-explaining, letting fan discovery drive organic reach.',
  concert:  'Staged city reveals and layered ticket access maximize sales velocity. Fan club priority windows drive first-hour momentum.',
  comeback: 'Balances surprise with emotional continuity, moving from announcement through era-building to full release while preserving anticipation.',
  fan:      'Built around interaction, not promotion — fan art, a challenge, and a live session create genuine community depth that carries forward.',
};

function adaptCaption(base: string, artist: string, platform: PlatformKey): string {
  const text = base.replace(/\{A\}/g, artist);
  const nonEmpty = text.split('\n').filter(l => l.trim().length > 0);

  switch (platform) {
    case 'tiktok':
      // Short and punchy: first 3 non-empty lines
      return nonEmpty.slice(0, 3).join('\n');
    case 'twitter':
      // Condensed: first 2 non-empty lines, under 240 chars
      return nonEmpty.slice(0, 2).join('\n').slice(0, 240);
    case 'weverse':
      // Fan-native: warm direct opener
      return `(to our fans)\n\n${text}`;
    default:
      // instagram, youtube: full caption
      return text;
  }
}

function buildHashtags(base: string[], artist: string, platform: PlatformKey): string[] {
  const tag = artist.replace(/\s+/g, '').replace(/[^a-zA-Z0-9]/g, '');
  const resolved = base.map(h =>
    h.replace(/\{A\}/g, tag).replace(/[^\w#]/g, '').replace(/^#?/, '')
  );

  const extras: Record<PlatformKey, string[]> = {
    tiktok:    ['fyp', 'foryoupage', 'kpopfyp', 'kpop'],
    instagram: ['kpop', 'kpopfans', 'kpopstagram'],
    twitter:   ['kpop'],
    youtube:   ['kpop'],
    weverse:   [],
  };

  const limits: Record<PlatformKey, number> = {
    tiktok: 5, instagram: 12, twitter: 3, youtube: 5, weverse: 2,
  };

  const merged = [...resolved, ...extras[platform]];
  // deduplicate
  const seen = new Set<string>();
  const unique = merged.filter(h => { if (seen.has(h)) return false; seen.add(h); return true; });
  return unique.slice(0, limits[platform]);
}

function buildFormatSuggestions(platform: PlatformKey): FormatSuggestion[] {
  const base: Record<PlatformKey, FormatSuggestion[]> = {
    tiktok: [
      { format: 'Short Video (15–30s)',   frequency: '5× per week',   rationale: 'TikTok algorithm strongly rewards consistent short-form volume. Daily posting drives discovery.', bestFor: 'Teasers, snippets, reaction bait' },
      { format: 'Duet / Stitch Prompt',   frequency: '1× per week',   rationale: 'Participation mechanics multiply reach without production cost. Works best at campaign peaks.', bestFor: 'Fan challenges, lyric call-outs' },
      { format: 'Text-over Video',        frequency: '2× per week',   rationale: 'High shareability when the message is strong enough to carry without visual spectacle.', bestFor: 'Announcements, milestone posts' },
    ],
    instagram: [
      { format: 'Reel (15–30s)',          frequency: '4× per week',   rationale: 'Reels receive significantly broader reach than static posts. Prioritize for new audience discovery.', bestFor: 'MV clips, live highlights, styled content' },
      { format: 'Carousel (4–8 frames)',  frequency: '2× per week',   rationale: 'Carousels generate repeat views as users swipe — algorithm rewards re-engagement signals.', bestFor: 'Concept reveals, tour dates, fan art' },
      { format: 'Stories (daily)',        frequency: '7× per week',   rationale: 'Stories maintain top-of-mind presence without cluttering the main feed. Use for countdowns and reminders.', bestFor: 'Countdowns, polls, casual BTS' },
    ],
    twitter: [
      { format: 'Image Tweet',            frequency: '3× per week',   rationale: 'Visual tweets generate significantly higher engagement than text-only. Always pair announcements with a graphic.', bestFor: 'Announcements, concept drops, milestones' },
      { format: 'Thread (3–6 tweets)',    frequency: '2× per week',   rationale: 'Threads drive higher retention and save rates. Well-suited for information-dense announcements.', bestFor: 'Tour schedule, tracklist reveals, campaign launch' },
      { format: 'Native Video (60s)',     frequency: '2× per week',   rationale: 'Native video auto-plays in feed — first 6 seconds critical. Outperforms embedded YouTube links significantly.', bestFor: 'Song snippets, interview clips, BTS' },
    ],
    youtube: [
      { format: 'YouTube Short (60s)',    frequency: '3× per week',   rationale: 'Shorts drive new subscriber discovery and surface existing content to non-subscribed audiences.', bestFor: 'Teasers, reaction compilations, snippets' },
      { format: 'Long-form Video (3–7 min)', frequency: '1× per week', rationale: 'Long-form builds the deepest audience connection. Use for BTS docs, artist commentary, and live recaps.', bestFor: 'Behind-the-record, commentary, live recap' },
      { format: 'Community Post',         frequency: '3× per week',   rationale: 'Community posts reach subscribers directly with high visibility and no video production requirement.', bestFor: 'Announcements, polls, fan art features' },
    ],
    weverse: [
      { format: 'Text + Image Post',      frequency: '4× per week',   rationale: 'Core fanbase on Weverse is the highest-engagement segment. Direct communication here has the highest emotional ROI.', bestFor: 'Personal updates, fan thank-yous, BTS moments' },
      { format: 'Weverse Live',           frequency: '1× per week',   rationale: 'Live sessions generate the highest real-time engagement on the platform. Announce at least 24 hours in advance.', bestFor: 'Fan interaction, Q&As, comeback announcements' },
      { format: 'Exclusive Content Drop', frequency: '2× per week',   rationale: 'Weverse exclusives reward platform loyalty and drive app installs. Content must be genuinely different from other platforms.', bestFor: 'Extended BTS footage, personal notes, alt-cuts' },
    ],
  };

  return [...base[platform]];
}

function buildCtaSuggestions(goal: GoalKey, audience: string): string[] {
  const base: Record<GoalKey, string[]> = {
    album:    ['Pre-save on all platforms — link in bio', 'Pre-order now — physical ships [Date]', 'Stream from midnight', 'Add to your library and tell one person', 'Drop your first listen reaction below'],
    concert:  ['Get tickets — link in bio', 'Fan pre-sale code in your Weverse inbox', 'Share with whoever you are going with', 'Turn on notifications for more city announcements', 'Tickets secured? Tell someone who does not know yet'],
    comeback: ['Stream everywhere — link in bio', 'Turn on post notifications this week', 'React to this in the comments', 'Tell us which track hit you first', 'Share with the person who introduced you'],
    fan:      ['Reply with your favourite memory', 'Tag your fan artist friends', 'Post your entry and tag us', 'Watch the full replay — link in bio', 'Share your story — DMs are open'],
  };

  const audienceExtras: Partial<Record<string, string>> = {
    new:    'New here? This is a good place to start.',
    genz:   'Save this — you will want to come back to it.',
    global: 'Streaming from where? Drop your flag in comments.',
  };

  const suggestions = [...base[goal]];
  if (audienceExtras[audience]) suggestions.push(audienceExtras[audience]!);
  return suggestions;
}

export function generateContentPlan(
  artist: string,
  goal: string,
  platform: string,
  audience: string,
): ContentPlanResult {
  const goalKey: GoalKey = goal in GOAL_TEMPLATES ? (goal as GoalKey) : 'album';
  const platformKey: PlatformKey = platform in PLATFORM_FORMAT ? (platform as PlatformKey) : 'instagram';

  const templates = GOAL_TEMPLATES[goalKey];

  const days: ContentDayPlan[] = templates.map((tpl, i) => {
    const { format, specs } = PLATFORM_FORMAT[platformKey][tpl.formatType];
    const caption  = adaptCaption(tpl.baseCaption, artist, platformKey);
    const hashtags = buildHashtags(tpl.hashtags, artist, platformKey);
    const cta      = tpl.cta.replace(/\{A\}/g, artist);

    return {
      day: i + 1,
      dayName: tpl.dayName,
      focus: tpl.focus,
      contentIdea: tpl.contentIdea,
      format,
      formatSpecs: specs,
      caption,
      hashtags,
      cta,
      priority: tpl.priority,
    };
  });

  return {
    artist,
    goal,
    platform,
    audience,
    generatedAt: now(),
    campaignLine: `${GOAL_LINES[goalKey]} for ${artist} on ${platform}`,
    weekSummary:  GOAL_SUMMARIES[goalKey],
    days,
    formatSuggestions: buildFormatSuggestions(platformKey),
    ctaSuggestions:    buildCtaSuggestions(goalKey, audience),
  };
}

// ─── Risk Watch ───────────────────────────────────────────────────────────────

const riskScenarios: Record<string, { baseScore: number; factors: { category: string; description: string; trend: 'rising' | 'stable' | 'falling' }[] }> = {
  NewJeans: {
    baseScore: 62,
    factors: [
      { category: 'Management Dispute', description: 'Ongoing legal and management dispute generating sustained negative press coverage.', trend: 'stable' },
      { category: 'Fan Anxiety', description: 'High fan community anxiety around artist welfare and future schedule uncertainty.', trend: 'rising' },
      { category: 'Brand Partnership Risk', description: 'Active brand partners monitoring situation. No confirmed exits but risk is elevated.', trend: 'stable' },
    ],
  },
  HYBE: {
    baseScore: 45,
    factors: [
      { category: 'Corporate Governance', description: 'Internal restructuring and leadership changes generating periodic media scrutiny.', trend: 'falling' },
      { category: 'Subsidiary Relations', description: 'Subsidiary label independence narrative continues to surface in entertainment press.', trend: 'stable' },
    ],
  },
  ADOR: {
    baseScore: 58,
    factors: [
      { category: 'Management Dispute', description: 'CEO-level dispute with parent company generated major press coverage in recent months.', trend: 'falling' },
      { category: 'Artist Welfare Narrative', description: 'Public perception around artist treatment remains a sensitive area for media monitoring.', trend: 'stable' },
    ],
  },
};

const defaultRiskFactors = [
  { category: 'Online Sentiment', description: 'Periodic negative sentiment spikes on social platforms, primarily driven by scheduling and fan meet access complaints.', trend: 'stable' as const },
  { category: 'Ticketing & Access', description: 'Recurring fan frustration around concert ticket allocation and server stability during on-sale events.', trend: 'rising' as const },
  { category: 'Competitive Landscape', description: 'Increased competition in target demographic from new group debuts and international acts entering K-pop adjacent markets.', trend: 'stable' as const },
];

export function runRiskWatch(subject: string, timeRange: string): RiskWatchResult {
  const rand = seededRandom(`${subject}-${timeRange}`);
  const scenario = riskScenarios[subject];

  const baseScore = scenario ? scenario.baseScore : Math.round(25 + rand() * 35);
  const riskScore = Math.min(95, Math.round(baseScore + rand() * 10));

  const overallRisk: RiskLevel =
    riskScore >= 70 ? 'high' :
    riskScore >= 50 ? 'medium' :
    riskScore >= 30 ? 'low' : 'low';

  const rawFactors = scenario
    ? [...scenario.factors, ...defaultRiskFactors.slice(0, 2)]
    : defaultRiskFactors;

  const factors = rawFactors.map(f => ({
    ...f,
    severity: (f.trend === 'rising' ? (riskScore > 55 ? 'high' : 'medium') : riskScore > 55 ? 'medium' : 'low') as RiskLevel,
    score: Math.min(95, Math.round(riskScore * (0.7 + rand() * 0.6))),
  }));

  const trendingKeywords = generateTrendingKeywords(subject, riskScore, rand);
  const recommendations = generateRecommendations(subject, riskScore, factors, timeRange);

  return {
    subject,
    timeRange,
    scannedAt: now(),
    overallRisk,
    riskScore,
    factors,
    trendingKeywords,
    recommendations,
    historicalNote: buildHistoricalNote(subject, riskScore, rand),
  };
}

function generateTrendingKeywords(
  subject: string,
  riskScore: number,
  rand: () => number,
): RiskWatchResult['trendingKeywords'] {
  const posWords = [subject, 'comeback', 'concert', 'album', 'performance', 'music'];
  const negWords = ['controversy', 'cancelled', 'disappointed', 'drama', 'overpriced', 'management'];
  const neuWords = ['trending', 'schedule', 'announcement', 'reaction', 'cover', 'fanart'];

  type KW = RiskWatchResult['trendingKeywords'][number];

  const keywords: KW[] = [
    ...posWords.slice(0, 3).map(word => ({
      word,
      volume: Math.round(rand() * 80000 + 20000),
      sentiment: 'positive' as const,
      velocityChange: Math.round(rand() * 150 + 10),
    })),
  ];

  if (riskScore > 40) {
    keywords.push(
      ...negWords.slice(0, riskScore > 60 ? 3 : 2).map(word => ({
        word,
        volume: Math.round(rand() * 30000 + 5000),
        sentiment: 'negative' as const,
        velocityChange: Math.round(rand() * 200 + 20),
      })),
    );
  }

  keywords.push(
    ...neuWords.slice(0, 2).map(word => ({
      word,
      volume: Math.round(rand() * 50000 + 10000),
      sentiment: 'neutral' as const,
      velocityChange: Math.round(rand() * 50 - 10),
    })),
  );

  return keywords.sort((a, b) => b.volume - a.volume).slice(0, 8);
}

function generateRecommendations(
  subject: string,
  riskScore: number,
  factors: RiskWatchResult['factors'],
  _timeRange: string,
): string[] {
  const recs: string[] = [];

  if (riskScore >= 60) {
    recs.push(`Activate enhanced monitoring cadence for ${subject} — recommend daily briefings to comms and management teams until risk score drops below 50.`);
    recs.push('Prepare a crisis communication template in advance. Do not wait for escalation to begin drafting response language.');
  } else {
    recs.push(`${subject} risk profile is within normal operating range. Maintain standard weekly monitoring cadence.`);
  }

  const risingFactors = factors.filter(f => f.trend === 'rising');
  if (risingFactors.length > 0) {
    recs.push(`Rising risk category: "${risingFactors[0].category}". Escalate visibility within fan engagement and comms team. Early acknowledgment often prevents amplification.`);
  }

  recs.push('Cross-reference flagged keywords with ongoing PR and promotional activity. Coordinate messaging to avoid adding fuel to active negative narratives.');

  if (riskScore < 40) {
    recs.push('Current environment is favorable for major content drops or announcements. Low noise-to-signal ratio means organic reach will be maximized.');
  }

  return recs;
}

function buildHistoricalNote(subject: string, riskScore: number, rand: () => number): string {
  const delta = Math.round(rand() * 15 - 5);
  const direction = delta > 0 ? 'up' : 'down';
  const abs = Math.abs(delta);
  return `30-day average risk score for ${subject}: ${Math.round(riskScore - delta)} (current: ${riskScore}, ${direction} ${abs} pts). ${
    riskScore > 55
      ? 'Score has trended above baseline for 3+ weeks — recommend strategic review.'
      : 'Score is tracking near or below historical baseline. No structural concerns.'
  }`;
}
