import type { StepRow } from './data/buildJourney';
import { formatCount, formatPercent } from './data/buildJourney';

interface LeakReportProps {
  title: string;
  rows: StepRow[];
}

// Plain table next to the diagram: the same numbers as the link widths, in a form
// that screen readers and spreadsheets can use.
export function LeakReport({ title, rows }: LeakReportProps) {
  return (
    <section className="leak-report" aria-label={title}>
      <h2>{title}</h2>
      <table>
        <thead>
          <tr>
            <th>Source</th>
            <th>Step</th>
            <th>Entered</th>
            <th>Lost</th>
            <th>Loss rate</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={`${r.sourceLabel}-${r.step}`} className={r.lossRate >= 0.5 ? 'severe' : undefined}>
              <td>{r.sourceLabel}</td>
              <td>{r.step}</td>
              <td>{formatCount(r.entered)}</td>
              <td>{formatCount(r.lost)}</td>
              <td>{formatPercent(r.lossRate)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
