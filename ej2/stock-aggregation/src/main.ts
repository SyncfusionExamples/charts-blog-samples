import {
    StockChart, DateTime, CandleSeries, Tooltip, Crosshair,
    RangeTooltip, Zoom, DataGrouping
} from '@syncfusion/ej2-charts';
import type { PeriodsModel } from '@syncfusion/ej2-charts';
import type { Candle } from './minute-candles';
import { generateMinuteCandles } from './minute-candles';
import './style.css'; 

StockChart.Inject(
    DateTime, CandleSeries, Tooltip, Crosshair,
    RangeTooltip, Zoom, DataGrouping
);

type IntervalType = 'Minutes' | 'Hours' | 'Days' | 'Weeks' | 'Months';

type PeriodType = '1H' | '1D' | '1W' | '1M' | '3M' | '1Y' | '5Y' | 'All';

interface IntervalOption {
    text: string;
    type: IntervalType;
    multiple: number;
}

const intervals: IntervalOption[] = [
    { text: '1m', type: 'Minutes', multiple: 1 },
    { text: '5m', type: 'Minutes', multiple: 5 },
    { text: '15m', type: 'Minutes', multiple: 15 },
    { text: '30m', type: 'Minutes', multiple: 30 },
    { text: '1h', type: 'Hours', multiple: 1 },
    { text: '1d', type: 'Days', multiple: 1 },
    { text: '1w', type: 'Weeks', multiple: 1 },
    { text: '1mo', type: 'Months', multiple: 1 }
];

// Allowed aggregation intervals for each period.
const allowedIntervals: Record<PeriodType, string[]> = {
    '1H': ['1m', '5m', '15m', '30m'],
    '1D': ['1m', '5m', '15m', '30m', '1h'],
    '1W': ['1h', '1d'],
    '1M': ['1h', '1d', '1w'],
    '3M': ['1d', '1w', '1mo'],
    '1Y': ['1w', '1mo'],
    '5Y': ['1mo'],
    'All': ['1mo']
};

// Preferred aggregation when the current interval becomes invalid.
const defaultIntervals: Record<PeriodType, string> = {
    '1H': '1m',
    '1D': '5m',
    '1W': '1h',
    '1M': '1d',
    '3M': '1w',
    '1Y': '1mo',
    '5Y': '1mo',
    'All': '1mo'
};

let selectedPeriod: PeriodType = 'All';
let selectedInterval: IntervalOption = intervals[7];

const minuteData: Candle[] = generateMinuteCandles();

console.log('Total generated candles:', minuteData.length);

const intervalSelector = document.getElementById(
    'groupInterval'
) as HTMLSelectElement | null;

// Prevent programmatic refreshes from triggering another update.
let isUpdating: boolean = false;

function groupingSettings() {
    return {
        enabled: true,
        forced: true,
        groupPixelWidth: 0.001,
        approximation: 'Ohlc' as const,
        units: [{
            intervalType: selectedInterval.type,
            intervals: [selectedInterval.multiple]
        }]
    };
}

function updateStatus(): void {
    const status = document.getElementById('status');

    if (!status) {
        return;
    }

    status.textContent =
        'Total source candles: ' +
        minuteData.length.toLocaleString('en-US') +
        ' | Selected period: ' +
        selectedPeriod +
        ' | Aggregation interval: ' +
        selectedInterval.text;
}

// Enable or disable dropdown options based on the period.
function updateIntervalOptions(): void {
    if (!intervalSelector) {
        return;
    }
    const allowed = allowedIntervals[selectedPeriod];
    // Select a valid aggregation interval.
    if (!allowed.includes(selectedInterval.text)) {
        const defaultText = defaultIntervals[selectedPeriod];
        const matchingInterval = intervals.find(
            interval => interval.text === defaultText
        );
        if (matchingInterval) {
            selectedInterval = matchingInterval;
        }
    }
    // Preserve the original option labels.
    const labels: Record<string, string> = {
        '1m': '1 Minute',
        '5m': '5 Minutes',
        '15m': '15 Minutes',
        '30m': '30 Minutes',
        '1h': '1 Hour',
        '1d': '1 Day',
        '1w': '1 Week',
        '1mo': '1 Month'
    };
    // Remove existing options.
    intervalSelector.innerHTML = '';
    // Add only the allowed options.
    intervals
        .filter(interval => allowed.includes(interval.text))
        .forEach(interval => {
            const option = document.createElement('option');
            option.value = interval.text;
            option.textContent = labels[interval.text];
            intervalSelector.appendChild(option);
        });
    // Restore the selected aggregation interval.
    intervalSelector.value = selectedInterval.text;
    updateStatus();
}

// Detect which configured period most closely matches the selected range.
function getPeriodFromRange(
    start: number,
    end: number
): PeriodType {
    const duration = Math.abs(end - start);
    const hour = 60 * 60 * 1000;
    const day = 24 * hour;

    // Approximate calendar durations are sufficient for matching
    // the predefined period buttons.
    const periodDurations: Array<{
        period: PeriodType;
        duration: number;
    }> = [
        { period: '1H', duration: hour },
        { period: '1D', duration: day },
        { period: '1W', duration: 7 * day },
        { period: '1M', duration: 30.44 * day },
        { period: '3M', duration: 91.31 * day },
        { period: '1Y', duration: 365.25 * day },
        { period: '5Y', duration: 5 * 365.25 * day }
    ];

    // The generated dataset covers approximately ten years.
    if (duration > 7 * 365.25 * day) {
        return 'All';
    }

    let closest: PeriodType = '1H';
    let smallestDifference = Number.MAX_VALUE;

    for (const item of periodDurations) {
        const difference = Math.abs(
            Math.log(Math.max(duration, 1) / item.duration)
        );

        if (difference < smallestDifference) {
            smallestDifference = difference;
            closest = item.period;
        }
    }

    return closest;
}

// Keep the configured period selection after chart refresh.
function updatePeriodSelection(): void {
    const periods: PeriodsModel[] = [
        { text: '1H', intervalType: 'Hours', interval: 1 },
        { text: '1D', intervalType: 'Days', interval: 1 },
        { text: '1W', intervalType: 'Weeks', interval: 1 },
        { text: '1M', intervalType: 'Months', interval: 1 },
        { text: '3M', intervalType: 'Months', interval: 3 },
        { text: '1Y', intervalType: 'Years', interval: 1 },
        { text: '5Y', intervalType: 'Years', interval: 5 },
        { text: 'All' }
    ];

    stockChart.periods = periods.map(
        (period: PeriodsModel): PeriodsModel => ({
            ...period,
            selected: period.text === selectedPeriod
        })
    );
}

function refreshGrouping(): void {
    if (isUpdating) {
        return;
    }

    isUpdating = true;

    try {
        stockChart.series[0].dataGrouping = groupingSettings();

        updatePeriodSelection();

        updateStatus();
    } finally {
        isUpdating = false;
    }
}

const stockChart: StockChart = new StockChart({
    title: 'Synthetic Minute-Level Stock Prices',
    height: '600px',
    theme: 'Fluent2',

    primaryXAxis: {
        valueType: 'DateTime',
        majorGridLines: { width: 0 },
        crosshairTooltip: { enable: true },
        edgeLabelPlacement: 'Shift'
    },

    primaryYAxis: {
        title: 'Price (USD)',
        labelFormat: '${value}',
        opposedPosition: true,
        labelPosition: 'Outside',
        lineStyle: { width: 0 },
        majorTickLines: { height: 0 },
        crosshairTooltip: { enable: true }
    },

    series: [{
        type: 'Candle',
        name: 'SAMPLE',
        dataSource: minuteData,
        xName: 'x',
        open: 'open',
        high: 'high',
        low: 'low',
        close: 'close',
        volume: 'volume',
        yName: 'close',
        enableSolidCandles: true,
        animation: { enable: false },
        dataGrouping: groupingSettings()
    }],

    enablePeriodSelector: true,
    enableSelector: true,

    periods: [
        { text: '1H', intervalType: 'Hours', interval: 1 },
        { text: '1D', intervalType: 'Days', interval: 1 },
        { text: '1W', intervalType: 'Weeks', interval: 1 },
        { text: '1M', intervalType: 'Months', interval: 1 },
        { text: '3M', intervalType: 'Months', interval: 3 },
        { text: '1Y', intervalType: 'Years', interval: 1 },
        { text: '5Y', intervalType: 'Years', interval: 5 },
        { text: 'All', selected: true }
    ],

    seriesType: [],
    indicatorType: [],
    trendlineType: [],
    exportType: [],

    tooltip: { enable: true },

    crosshair: {
        enable: true,
        lineType: 'Both'
    },

    zoomSettings: {
        enableSelectionZooming: true,
        enableMouseWheelZooming: true,
        enablePinchZooming: true,
        enablePan: true,
        mode: 'X'
    },

    // Detect changes to the selected date range.
    rangeChange: (args: any): void => {
        if (isUpdating) {
            return;
        }

        const start = Number(args.start);
        const end = Number(args.end);

        if (!Number.isFinite(start) || !Number.isFinite(end)) {
            return;
        }

        const newPeriod = getPeriodFromRange(start, end);

        if (newPeriod === selectedPeriod) {
            return;
        }

        selectedPeriod = newPeriod;

        const previousInterval = selectedInterval.text;

        updateIntervalOptions();

        // Refresh only if the aggregation interval has changed.
        if (previousInterval !== selectedInterval.text) {
                refreshGrouping();
        
        }
    }
});

stockChart.appendTo('#container');

// Apply initial restrictions for "All".
updateIntervalOptions();
updateStatus();

// Handle manual aggregation interval changes.
if (intervalSelector) {
    intervalSelector.addEventListener('change', (): void => {
        const selected = intervals.find(
            interval => interval.text === intervalSelector.value
        );

        if (!selected) {
            return;
        }

        // Reject unsuitable values, including programmatic changes.
        if (!allowedIntervals[selectedPeriod].includes(selected.text)) {
            intervalSelector.value = selectedInterval.text;
            return;
        }

        selectedInterval = selected;

        refreshGrouping();
    });
}