// SAMPLE DATA ONLY: prices come from a seeded random walk.
// The SYN-* holdings are fictional and do not describe any real security.
 
export interface Candle {
  date: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}
 
export interface Holding {
  symbol: string;
  name: string;
  shares: number;
  candles: Candle[];
}
 
// [symbol, name, shares, start price, yearly drift, yearly volatility, seed]
type Spec = [string, string, number, number, number, number, number];
 
const SPECS: Spec[] = [
  ['SYN-ENR', 'Energy (sample)', 120, 42, 0.06, 0.3, 11],
  ['SYN-RTL', 'Retail (sample)', 60, 88, 0.04, 0.22, 23],
  ['SYN-RBT', 'Robotics (sample)', 150, 31, 0.18, 0.45, 37],
  ['SYN-HLT', 'Healthcare (sample)', 40, 120, 0.07, 0.18, 41],
  ['SYN-UTL', 'Utilities (sample)', 90, 55, 0.03, 0.14, 53],
];
 
// A short sample holiday list (month-day). Not an exchange calendar.
const SAMPLE_HOLIDAYS = new Set(['01-01', '07-04', '12-25']);
 
/** Weekdays from start to end, minus the sample holidays, at local midnight. */
export function tradingDays(start: Date, end: Date): Date[] {
  const days: Date[] = [];
  const d = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  while (d <= end) {
    const pad = (n: number) => String(n).padStart(2, '0');
    const key = `${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const weekend = d.getDay() === 0 || d.getDay() === 6;
    if (!weekend && !SAMPLE_HOLIDAYS.has(key)) days.push(new Date(d));
    d.setDate(d.getDate() + 1);
  }
  return days;
}
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return (): number => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateCandles(spec: Spec, days: Date[]): Candle[] {
  const startPrice = spec[3];
  const annualDrift = spec[4];
  const annualVolatility = spec[5];
  const random = mulberry32(spec[6]);
  const dailyDrift = Math.pow(1 + annualDrift, 1 / 252) - 1;
  const dailyVolatility = annualVolatility / Math.sqrt(252);
  let previousClose = startPrice;

  return days.map((date) => {
    const open = previousClose * (1 + (random() - 0.5) * dailyVolatility * 0.2);
    const close = Math.max(0.01, open * Math.exp(dailyDrift + (random() - 0.5) * dailyVolatility * 2));
    const wick = random() * dailyVolatility * 0.2;
    const high = Math.max(open, close) * (1 + wick);
    const low = Math.max(0.01, Math.min(open, close) * (1 - wick));
    previousClose = close;
    return {
      date: new Date(date.getTime()),
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume: Math.round(1000000 + random() * 4000000),
    };
  });
}
/** Five sample holdings with daily candles from 2021-01-04 to 2025-12-31. */
export function createSamplePortfolio(): Holding[] {
  const days = tradingDays(new Date(2021, 0, 4), new Date(2025, 11, 31));
  return SPECS.map((spec) => ({
    symbol: spec[0],
    name: spec[1],
    shares: spec[2],
    candles: generateCandles(spec, days),
  }));
}
