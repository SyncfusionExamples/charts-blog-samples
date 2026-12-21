export interface Candle {
    x: Date;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
}

// Generate 982,800 continuous minute-level candles.
export const MINUTES_PER_SESSION: number = 1440;
export const TOTAL_POINTS: number = 5256000;

function round(value: number): number {
    return Math.round(value * 100) / 100;
}

function mulberry32(seed: number): () => number {
    return (): number => {
        seed += 0x6D2B79F5;

        let t: number = seed;

        t = Math.imul(t ^ (t >>> 15), t | 1);

        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);

        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export function generateMinuteCandles(): Candle[] {
    const candles: Candle[] = [];

    const random: () => number = mulberry32(2026);

    // Starting date
    const startTime: number = new Date(
        2016, 0, 4, 0, 0, 0
    ).getTime();

    let price: number = 100;

    for (let i = 0; i < TOTAL_POINTS; i++) {

        // Continuous timestamps, one minute apart.
        const time: number = startTime + i * 60000;

        const open: number = round(price);

        // Simulated minute-level volatility.
        const volatility: number = 0.0008;

        const change: number =
            (random() - 0.5) * volatility * 2;

        const close: number = round(
            Math.max(1, price * (1 + change))
        );

        const high: number = round(
            Math.max(open, close) *
            (1 + random() * volatility)
        );

        const low: number = round(
            Math.min(open, close) *
            (1 - random() * volatility)
        );

        const volume: number = Math.round(
            5000 + random() * 10000
        );

        candles.push({
            x: new Date(time),
            open: open,
            high: high,
            low: low,
            close: close,
            volume: volume
        });

        price = close;
    }

    return candles;
}