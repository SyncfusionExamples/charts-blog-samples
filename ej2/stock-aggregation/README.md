# Stock Chart Data Aggregation

A vanilla TypeScript application built with Vite and the Syncfusion JavaScript Stock Chart. It explores **982,800 synthetic one-minute OHLCV records** using built-in `DataGrouping`, an aggregation-interval dropdown, and interactive period and range selection.

## Features

- Candlestick visualization of approximately ten years of synthetic minute-level prices
- Built-in OHLC data grouping at 1, 5, 15, and 30 minutes; 1 hour; 1 day; 1 week; or 1 month
- Period presets: 1H, 1D, 1W, 1M, 3M, 1Y, 5Y, and All
- Aggregation dropdown with available intervals restricted according to the selected period
- Interactive range navigator, tooltip, crosshair, zooming, and panning
- Status display for total source records, selected period, and grouping interval
- Deterministic synthetic data generation with a fixed random seed

## Tech Stack

- TypeScript
- Vite
- Syncfusion EJ2 JavaScript Stock Chart (`@syncfusion/ej2-charts`)
- Syncfusion Fluent 2 theme (`@syncfusion/ej2-fluent2-theme`)

## Getting Started

### Prerequisites

- Node.js compatible with the installed Vite version (check `package.json`)
- npm

### Install and Run

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, commonly `http://localhost:5173`.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the application for production using the project's configured build script |
| `npm run preview` | Preview the production build locally |

Script availability and any additional type-checking or linting commands depend on `package.json`.

## Using the Stock Chart

1. Open the application. The initial period is **All** and the initial aggregation interval is **1 Month**.
2. Use the period buttons or range navigator to select the time range to explore.
3. Use **Aggregation interval** to select the desired OHLC grouping resolution.
4. Hover over candles to inspect their values with the tooltip and crosshair.
5. Use the enabled zoom and pan interactions to navigate the time series.

The sample restricts the dropdown to intervals considered suitable for each period:

| Period | Available aggregation intervals | Preferred interval |
| --- | --- | --- |
| 1H | 1m, 5m, 15m, 30m | 1m |
| 1D | 1m, 5m, 15m, 30m, 1h | 5m |
| 1W | 1h, 1d | 1h |
| 1M | 1h, 1d, 1w | 1d |
| 3M | 1d, 1w, 1mo | 1w |
| 1Y | 1w, 1mo | 1mo |
| 5Y | 1mo | 1mo |
| All | 1mo | 1mo |

If the selected grouping interval is no longer allowed after a period change, the application chooses that period's preferred interval. These are application-level restrictions, not limitations of the Syncfusion component.

**Period detection note:** The sample's `getPeriodFromRange()` estimates a period from the selected range duration. A manually dragged range can therefore be classified as the closest preset; it does not necessarily indicate which period button was clicked.

## Sample Data

The generator creates:

| Setting | Value |
| --- | --- |
| Trading sessions | 2,520 |
| Minutes per session | 390 |
| Total minute-level records | 982,800 |
| Candle fields | `x`, `open`, `high`, `low`, `close`, `volume` |
| Randomness | Fixed-seed synthetic generator |

The simplified calendar skips weekends but does not model exchange holidays, early closes, or trading halts. Session timestamps use the browser's local time zone. The generated data is not a historical market feed.

The data-generation implementation is in `src/minute-candles.ts`. To use another data source, supply time-ordered records with the same `Candle` fields and valid OHLC values.

## How Data Grouping Works

The source minute records are bound to a Candle series. The built-in `DataGrouping` module combines them into OHLC buckets based on the chosen interval:

- **Open:** First opening price in the bucket
- **High:** Maximum high in the bucket
- **Low:** Minimum low in the bucket
- **Close:** Last closing price in the bucket

The series uses `enabled: true`, `forced: true`, `approximation: 'Ohlc'`, and an explicit interval in `units`. The grouping interval is separate from the selected time range.

The status shows the **total source records**, not the exact number of rendered candles. The sample does not implement a rendered-candle counter.

## Syncfusion License

Syncfusion components require an appropriate license for non-trial use. Follow the licensing and registration instructions for your installed EJ2 package and deployment environment. Do not commit private credentials or license material to source control.

## Project Structure

```text
stock-aggregation/
├── src/
│   ├── main.ts              # Stock Chart setup, grouping, and controls
│   ├── minute-candles.ts    # Synthetic OHLCV data generator
│   └── style.css            # Page and chart layout styles
├── index.html               # Aggregation dropdown and chart container
├── package.json
└── tsconfig.json
```

This illustrates the Vite TypeScript layout; adjust paths if your local project uses different filenames.

## Development Notes

- Generate the 982,800 records once and reuse the array when changing aggregation settings.
- The aggregation dropdown and period selector are distinct controls. If a change to the interval requires a chart refresh, verify that the selected date range remains intact.
- A duration-based period heuristic can classify manually selected ranges as presets.
- Calendar-week and calendar-month buckets have boundary timestamps that may differ from the last raw record timestamp. Verify the final bucket and range-picker maximum with the target Syncfusion build before claiming that the **All** view renders every final-session record.
