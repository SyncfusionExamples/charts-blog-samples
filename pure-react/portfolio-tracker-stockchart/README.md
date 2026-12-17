# Portfolio Tracker

A React and TypeScript portfolio dashboard built with Vite and the Syncfusion React StockChart. The application displays five fictional holdings using deterministic, locally generated OHLCV sample data.

The included data is for demonstration and testing only. It does not represent real securities or investment advice.

## Features

- Candlestick and line-chart views for a five-holding sample portfolio
- Value-weighted portfolio return for the selected date range
- Per-holding period returns
- Compare mode for normalized percentage returns
- Analyze mode with price, volume, and a 50-day simple moving average
- Interactive range selection, period presets, crosshair, tooltip, zoom, pan, print, export, and drawing tools
- Optional inactivity-gap rendering
- Shareable view state through URL query parameters

## Tech Stack

- React 19
- TypeScript
- Vite
- Syncfusion React StockChart
- ESLint

## Getting Started

### Prerequisites

- Node.js 20 or newer
- npm

### Install and Run

```bash
npm install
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

1. Select a holding to make it the primary candlestick series.
2. Choose **Compare returns** to compare the holdings on a percentage-return scale.
3. Choose **Price and 50-day SMA** to view the selected holding's regular price scale and 50-day SMA.
4. Use the range navigator or period buttons to change the date range.
5. Use the chart toolbar for supported export and drawing actions.

The default range is the final year in the sample dataset. The application starts with **Price and 50-day SMA** mode unless the URL specifies a different mode.

## URL State

The selected holding, date range, view mode, and inactivity-gap setting can be encoded in the URL:

```text
http://localhost:5173/?holding=SYN-RBT&mode=compare&start=2023-01-01&end=2025-12-31&gaps=1
```

| Parameter | Accepted values | Description |
| --- | --- | --- |
| `holding` | Any symbol in the portfolio | Sets the primary holding |
| `mode` | `analyze` or `compare` | Sets the chart view |
| `start` | `YYYY-MM-DD` | Sets the inclusive range start |
| `end` | `YYYY-MM-DD` | Sets the inclusive range end |
| `gaps` | `1` | Shows inactivity gaps on the primary axis |

Invalid parameters or parameters outside the sample date range fall back to the default values.

## Sample Data

The sample portfolio contains:

| Symbol | Description | Shares |
| --- | --- | --- |
| `SYN-ENR` | Energy | 120 |
| `SYN-RTL` | Retail | 60 |
| `SYN-RBT` | Robotics | 150 |
| `SYN-HLT` | Healthcare | 40 |
| `SYN-UTL` | Utilities | 90 |

Data is generated deterministically for weekdays from January 4, 2021 through December 31, 2025. A seeded random walk creates daily open, high, low, close, and volume values. The generator uses a short, illustrative holiday list and is not a real exchange calendar.

The implementation is in `src/data/prices.ts`. To replace the sample portfolio, provide real or fetched candle data in the same `Holding` and `Candle` shapes.

## Syncfusion License

The application imports the Syncfusion React StockChart and Material themes. A license is required for non-trial use.

For local development or deployment, set a valid license key in a Vite environment variable:

```bash
VITE_SYNCFUSION_LICENSE=your-license-key
```

Create a `.env.local` file in the project root for local configuration:

```dotenv
VITE_SYNCFUSION_LICENSE=your-license-key
```

The key is registered before the React application renders. Vite exposes `VITE_` variables in the client bundle, so use a public-facing license key only through the supported deployment configuration and never commit secrets or credentials.

## Project Structure

```text
portfolio-tracker/
├── public/                 # Static assets
├── src/
│   ├── components/
│   │   └── PortfolioStockChart.tsx
│   ├── data/
│   │   ├── portfolio.ts    # Date ranges and portfolio calculations
│   │   ├── prices.ts       # Deterministic sample data generation
│   │   └── viewState.ts    # URL query parameter parsing
│   ├── App.tsx             # Dashboard state and controls
│   ├── App.css
│   └── main.tsx            # React bootstrap and license registration
├── eslint.config.js
├── package.json
├── vite.config.ts
└── index.html
```

## Development Notes

- Candle data uses local `Date` values for the sample date range.
- Portfolio returns are weighted by each holding's configured share count.
- Period returns use the first and last candle whose dates fall within the selected range.
- Compare mode normalizes visible series as close-to-start percentage changes.
- The chart key is changed when the primary holding changes so the selected series is remounted consistently.
