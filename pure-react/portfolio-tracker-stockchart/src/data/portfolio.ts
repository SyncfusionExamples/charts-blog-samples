import type { Candle, Holding } from './prices';
 
export interface Period {
  start: Date;
  end: Date;
}
 
/** First candle on or after period.start, last candle on or before period.end. */
export function indexRange(candles: Candle[], period: Period): [number, number] {
  const firstOnOrAfter = (t: number) => {
    let lo = 0;
    let hi = candles.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (candles[mid].date.getTime() < t) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };
  const i0 = Math.min(firstOnOrAfter(period.start.getTime()), candles.length - 1);
  const i1 = Math.max(firstOnOrAfter(period.end.getTime() + 1) - 1, i0);
  return [i0, i1];
}
 
/** Close-to-close return over the period, for example 0.124 for +12.4%. */
export function periodReturn(candles: Candle[], period: Period): number {
  const [i0, i1] = indexRange(candles, period);
  return candles[i1].close / candles[i0].close - 1;
}
 
/** Value-weighted return of the whole portfolio (shares x close) over the period. */
export function portfolioReturn(holdings: Holding[], period: Period): number {
  const [i0, i1] = indexRange(holdings[0].candles, period);
  const valueAt = (i: number) =>
    holdings.reduce((sum, h) => sum + h.shares * h.candles[i].close, 0);
  return valueAt(i1) / valueAt(i0) - 1;
}
 
export const formatPct = (r: number) =>
  `${r >= 0 ? '+' : ''}${(r * 100).toFixed(1)}%`;
 
/** Returns a readable tick size for an axis range. */
export function niceStep(span: number, count: number): number {
  const raw = span / Math.max(count, 1);
  if (!(raw > 0) || !Number.isFinite(raw)) return 1;
  const magnitude = Math.pow(10, Math.floor(Math.log10(raw)));
  const residual = raw / magnitude;
  const nice = residual <= 1 ? 1 : residual <= 2 ? 2 : residual <= 2.5 ? 2.5 : residual <= 5 ? 5 : 10;
  return nice * magnitude;
}
