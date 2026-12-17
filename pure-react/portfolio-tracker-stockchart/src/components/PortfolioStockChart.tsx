import { useMemo, type ReactNode } from 'react';
import {
  StockChart,
  StockChartCrosshair,
  StockChartDrawingToolSettings,
  StockChartIndicator,
  StockChartIndicators,
  StockChartLegendSettings,
  StockChartPeriod,
  StockChartPeriods,
  StockChartPrimaryXAxis,
  StockChartPrimaryYAxis,
  StockChartRangeNavigatorSettings,
  StockChartSeries,
  StockChartSeriesCollection,
  StockChartToolbarSettings,
  StockChartTooltipSettings,
} from '@syncfusion/react-stockchart';
import type {
  StockChartLegendData,
  StockChartRangeChangeEvent,
} from '@syncfusion/react-stockchart';
import type { Holding } from '../data/prices';
import type { ViewMode } from '../data/viewState';
import { formatPct, indexRange, niceStep, periodReturn } from '../data/portfolio';
 
const LINE_COLORS = ['#2563eb', '#d97706', '#0891b2', '#be185d'];
 
interface Props {
  holdings: Holding[];
  selected: string;
  mode: ViewMode;
  range: [Date, Date];
  gaps: boolean;
  onRangeChange: (range: [Date, Date]) => void;
}
 
export function PortfolioStockChart(props: Props) {
  const { holdings, selected, mode, range, gaps, onRangeChange } = props;
  // The first series is the primary series: the candles, the SMA and the
  // Range Navigator overview all work from it.
  const primary = holdings.find((h) => h.symbol === selected) ?? holdings[0];
  const others = holdings.filter((h) => h !== primary);
  const compare = mode === 'compare';
 
  const priceAxisRange = useMemo(() => {
    if (compare) return null;
    const [first, last] = indexRange(primary.candles, { start: range[0], end: range[1] });
    const visible = primary.candles.slice(first, last + 1);
    const low = Math.min(...visible.map((candle) => candle.low));
    const high = Math.max(...visible.map((candle) => candle.high));
    const span = Math.max(high - low, Math.abs(low) * 0.1, 1);
    const padding = span * 0.06;
    const interval = niceStep(span + padding * 2, 6);
    return {
      minimum: Math.floor((low - padding) / interval) * interval,
      maximum: Math.ceil((high + padding) / interval) * interval,
      interval,
    };
  }, [compare, primary.candles, range]);
  const change = periodReturn(primary.candles, { start: range[0], end: range[1] });
 
  // Replaces the legend's price row; comparison entries stay below it.
  const legendRow = (d: StockChartLegendData): ReactNode => (
    <span>
      {primary.symbol} {formatPct(change)} in the selected period
      {d.pinned ? ' (pinned bar)' : ''}, close {d.close.toFixed(2)}
    </span>
  );
 
  const handleRangeChange = (args: StockChartRangeChangeEvent): void =>
    onRangeChange([args.start, args.end]);
 
  return (
    <StockChart
      key={primary.symbol}
      id="portfolio-stock-chart"
      width="100%"
      height="640px"
      symbol={primary.symbol}
      accessibility={{ ariaLabel: `${primary.symbol} daily prices, sample data` }}
      rangeChange={handleRangeChange}
    >
      <StockChartSeriesCollection>
        <StockChartSeries
          name={primary.symbol}
          type="Candle"
          dataSource={primary.candles}
          xField="date"
          open="open"
          high="high"
          low="low"
          close="close"
          volume="volume"
        />
        {others.map((h, i) => (
          <StockChartSeries
            key={h.symbol}
            name={h.symbol}
            type="Line"
            dataSource={h.candles}
            xField="date"
            close="close"
            fill={LINE_COLORS[i]}
            width={1.5}
            visible={compare}
          />
        ))}
      </StockChartSeriesCollection>
      <StockChartPrimaryXAxis showInactivityGaps={gaps} />
      <StockChartPrimaryYAxis
        scaleMode={compare ? 'Percentage' : 'Regular'}
        minimum={priceAxisRange?.minimum}
        maximum={priceAxisRange?.maximum}
        interval={priceAxisRange?.interval}
      />
      <StockChartLegendSettings
        mode="Detailed"
        position="TopLeft"
        showComparisons={compare}
        template={legendRow}
      />
      <StockChartTooltipSettings enable={true} shared={true} />
      <StockChartCrosshair enable={true} lineType="Both" />
      <StockChartIndicators>
        {!compare && (
          <StockChartIndicator
            type="Sma"
            period={50}
            field="Close"
            fill="#7a3db8"
            width={2}
          />
        )}
      </StockChartIndicators>
      <StockChartRangeNavigatorSettings
        selectedRange={range}
        seriesType="Area"
        height="90px"
        enableDeferredUpdate={true}
        tooltip={{ enable: true, displayMode: 'OnDemand', format: 'MMM dd, yyyy' }}
      />
      <StockChartPeriods>
        <StockChartPeriod text="3M" intervalType="Months" interval={3} />
        <StockChartPeriod text="6M" intervalType="Months" interval={6} />
        <StockChartPeriod text="YTD" intervalType="YTD" />
        <StockChartPeriod text="1Y" intervalType="Years" interval={1} />
        <StockChartPeriod text="3Y" intervalType="Years" interval={3} />
        <StockChartPeriod text="All" intervalType="All" />
      </StockChartPeriods>
<StockChartToolbarSettings />
<StockChartDrawingToolSettings />
    </StockChart>
  );
}
