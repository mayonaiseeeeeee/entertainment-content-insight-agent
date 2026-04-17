# K-pop Content Ops — Portfolio Demo

A portfolio demo inspired by entertainment content operations in the K-pop industry. Built with React, TypeScript, and Vite.

This project simulates the kind of internal tooling an entertainment label might use to manage fan engagement, plan content campaigns, and monitor reputational risk — using entirely local mock logic and no external API calls.

## Modules

| Module | Description |
|---|---|
| **Fan Feedback Analyzer** | Paste fan comments to get sentiment breakdown, key themes, positive highlights, audience concerns, and suggested action points |
| **Content Planner** | Select a campaign goal, platform, and audience to generate a 7-day content plan with sample captions, format specs, and a CTA library |
| **Risk Watch** | Enter an artist or entity name to generate a risk score, factor breakdown, keyword signal table, and recommended actions |

All output is generated from local mock logic — no external APIs, no backend, no auth.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

```bash
npm run build   # production build
npm run preview # preview the build locally
```

## Project Structure

```
src/
├── types/          # Shared TypeScript interfaces
├── data/           # Mock datasets and dropdown options
├── utils/          # Mock analysis logic (sentiment, planning, risk)
├── components/
│   ├── Sidebar.tsx
│   └── modules/
│       ├── FanFeedbackAnalyzer.tsx
│       ├── ContentPlanner.tsx
│       └── RiskWatch.tsx
├── App.tsx
└── index.css
```

## Tech Stack

- **React 18** + **TypeScript** — UI and type safety
- **Vite** — build tool and dev server
- **Tailwind CSS** — utility-first styling

## Notes

- Sample scenarios reference real K-pop groups (BTS, SEVENTEEN, NewJeans, etc.) for realism, but the tool is not affiliated with or representative of any actual company.
- All analysis output is rule-based mock logic, not live data.
