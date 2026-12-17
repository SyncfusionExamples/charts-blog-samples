# Customer Journey Sankey

A React and TypeScript dashboard that maps fictional users from signup through activation and purchase with the Syncfusion React Sankey component. The included event counts are synthetic sample data for a fictional SaaS product; they do not represent real customer activity.

## Features

- Sankey flow from acquisition source through signup, trial activation, and plan outcomes
- Loss paths for abandoned signup, users who never activate, and trial users who do not purchase
- Loss-rate report showing the five largest funnel losses, or step-by-step details for a selected source
- Toggle link colors by where users came from or where they go
- Select a source from the controls or Sankey to focus its journey
- Tooltips with user counts for nodes and links
- Validation that rejects negative, fractional, or increasing funnel counts

## Tech Stack

- React 19
- TypeScript
- Vite
- Syncfusion React Sankey
- ESLint

## Getting Started

### Prerequisites

- Node.js 22.12 or newer
- npm

### Install and Run

```bash
npm install
npm install @syncfusion/react-sankey@1.0.0
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check the application and create a production build |
| `npm run lint` | Run ESLint across the project |
| `npm run preview` | Preview the production build locally |

## Using the Dashboard

1. Choose **Where users end up** or **Where users came from** to change link colors.
2. Select **All sources** or a traffic source to focus the chart and loss report.
3. Click a source node in the Sankey to focus it; click it again to return to all sources.
4. Hover over nodes or links to see user counts.

With all sources selected, the report shows the five funnel steps with the highest loss rates. Selecting one source shows its signup, activation, and purchase steps.

## Sample Data

The sample covers three acquisition sources and the following funnel events:

| Source | Signups started | Signups completed | Trials activated | Monthly plans | Annual plans |
| --- | ---: | ---: | ---: | ---: | ---: |
| Organic search | 2,400 | 1,680 | 1,010 | 240 | 130 |
| Paid ads | 3,100 | 1,550 | 560 | 120 | 35 |
| Referrals | 900 | 720 | 500 | 150 | 95 |

The data is defined in `src/data/journeyEvents.ts`. `src/data/buildJourney.ts` validates counts, derives the flow links and nodes, and calculates loss rates for the report. Replace the sample rows there to use a different dataset.

## Project Structure

```text
customer-journey/
├── public/                 # Static assets
├── src/
│   ├── data/
│   │   ├── buildJourney.ts # Validation, Sankey flows, and loss metrics
│   │   ├── buildJourney.test.ts
│   │   └── journeyEvents.ts # Synthetic sample funnel counts
│   ├── App.tsx             # Dashboard state and controls
│   ├── JourneySankey.tsx   # Sankey chart and interactions
│   ├── LeakReport.tsx      # Funnel loss table
│   └── main.tsx            # React entry point and theme styles
├── eslint.config.js
├── package.json
├── vite.config.ts
└── index.html
```
