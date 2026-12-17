import { useMemo, useState } from 'react';
import type { SankeyLinkColorType } from '@syncfusion/react-sankey/src';
import { journeyEvents, type TrafficSource } from './data/journeyEvents';
import { buildJourney, leakReport, pathSteps } from './data/buildJourney';
import { JourneySankey } from './JourneySankey';
import { LeakReport } from './LeakReport';
import './App.css';

type Focus = 'all' | TrafficSource;

export default function App() {
  const [colorMode, setColorMode] = useState<SankeyLinkColorType>('Target');
  const [focus, setFocus] = useState<Focus>('all');

  const rows = useMemo(
    () => (focus === 'all' ? journeyEvents : journeyEvents.filter(r => r.source === focus)),
    [focus],
  );
  const journey = useMemo(() => buildJourney(rows), [rows]);
  const report = useMemo(
    () => (focus === 'all' ? leakReport(journeyEvents).slice(0, 5) : pathSteps(rows[0])),
    [focus, rows],
  );

  const focusLabel = focus === 'all' ? 'All sources' : rows[0].label;

  // Clicking a traffic source focuses its journey; clicking it again shows all sources.
  const handleNodeSelect = (nodeLabel: string) => {
    const source = journeyEvents.find(r => r.label === nodeLabel)?.source;
    if (source) setFocus(current => (current === source ? 'all' : source));
  };

  return (
    <main className="app">
      <header>
        <h1>Signup-to-purchase journey</h1>
        <p className="sample-note">Sample data: synthetic event counts for a fictional SaaS product, last 30 days.</p>
      </header>

      <div className="toolbar">
        <fieldset>
          <legend>Color links by</legend>
          {(['Target', 'Source'] as const).map(mode => (
            <button key={mode} aria-pressed={colorMode === mode} onClick={() => setColorMode(mode)}>
              {mode === 'Target' ? 'Where users end up' : 'Where users came from'}
            </button>
          ))}
        </fieldset>
        <fieldset>
          <legend>Journey</legend>
          <button aria-pressed={focus === 'all'} onClick={() => setFocus('all')}>All sources</button>
          {journeyEvents.map(r => (
            <button key={r.source} aria-pressed={focus === r.source} onClick={() => setFocus(r.source)}>
              {r.label}
            </button>
          ))}
        </fieldset>
      </div>

      <div className="layout">
        <div className="chart-card">
          <JourneySankey
            journey={journey}
            colorType={colorMode}
            subtitle="Track user flow from acquisition channels through signup, activation, and subscription outcomes."
            onNodeSelect={handleNodeSelect}
          />
        </div>
        <LeakReport
          title={focus === 'all' ? 'Five biggest leaks by loss rate' : `${focusLabel}: step by step`}
          rows={report}
        />
      </div>
    </main>
  );
}
