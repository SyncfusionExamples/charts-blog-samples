import { useState } from 'react';
import { createSamplePortfolio } from './data/prices';
import { formatPct, periodReturn, portfolioReturn } from './data/portfolio';
import { readViewState } from './data/viewState';
import type { ViewMode } from './data/viewState';
import { PortfolioStockChart } from './components/PortfolioStockChart';
import './App.css';
 
// Sample data, created once at module scope so the arrays keep their identity.
const holdings = createSamplePortfolio();
const days = holdings[0].candles;
const initial = readViewState(
  window.location.search,
  holdings.map((h) => h.symbol),
  days[0].date,
  days[days.length - 1].date,
);
const fmt = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });
 
export default function App() {
  const [selected, setSelected] = useState(initial.holding);
  const [mode, setMode] = useState<ViewMode>(initial.mode);
  const [range, setRange] = useState<[Date, Date]>(initial.range);
  const period = { start: range[0], end: range[1] };
 
  return (
    <main className="portfolio">
      <header className="portfolio-header">
        <h1>
          Portfolio tracker <small>(sample data, not investment advice)</small>
        </h1>
        <p id="period-summary" className="portfolio-summary">
          {fmt.format(range[0])} to {fmt.format(range[1])}: portfolio{' '}
          {formatPct(portfolioReturn(holdings, period))}
        </p>
      </header>
 
      <nav className="portfolio-controls">
        <div className="portfolio-group" role="group" aria-label="Holding shown as candles">
          <span className="portfolio-group-label">Holding</span>
          {holdings.map((h) => (
            <button
              key={h.symbol}
              type="button"
              aria-pressed={h.symbol === selected}
              onClick={() => setSelected(h.symbol)}
            >
              {h.symbol} {formatPct(periodReturn(h.candles, period))}
            </button>
          ))}
        </div>
        <div className="portfolio-group" role="group" aria-label="View">
          <span className="portfolio-group-label">View</span>
          <button
            type="button"
            aria-pressed={mode === 'compare'}
            onClick={() => setMode('compare')}
          >
            Compare returns
          </button>
          <button
            type="button"
            aria-pressed={mode === 'analyze'}
            onClick={() => setMode('analyze')}
          >
            Price and 50-day SMA
          </button>
        </div>
      </nav>
 
      <PortfolioStockChart
        holdings={holdings}
        selected={selected}
        mode={mode}
        range={range}
        gaps={initial.gaps}
        onRangeChange={setRange}
      />
    </main>
  );
}
