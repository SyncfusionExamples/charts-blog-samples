import { Chart, ScatterSeries, Legend, Zoom, Boost, Crosshair } from '@syncfusion/ej2-charts'; 
import type { SeriesModel, ILoadedEventArgs } from '@syncfusion/ej2-charts'; 
import './style.css'; 
Chart.Inject(ScatterSeries, Legend, Zoom, Boost, Crosshair); 
  
let chart: Chart | null = null; 
let cache: SignalSet | null = null; 
let pointsPerSeries: number = 1000000; 
let spikes: Spike[] = []; 
let currentSpike: number = -1; 
let renderStart: number = 0; 
let boosted: { [name: string]: boolean } = {}; 
const progressElement = document.getElementById('progress') as HTMLElement; 
const totalPointsElement = document.getElementById('total-points') as HTMLElement; 
const renderTimeElement = document.getElementById('render-time') as HTMLElement; 
const rendererStatusElement = document.getElementById('renderer-status') as HTMLElement; 
const spikeInfoElement = document.getElementById('spike-info') as HTMLElement; 
const SAMPLE_RATE: number = 25600; 
const CHUNK: number = 250000; 
const CHANNELS = [ 
  { name: 'Motor DE bearing', offset: 0, shaftHz: 29.5, meshHz: 0, burstEvery: 0 }, 
  { name: 'Motor NDE bearing', offset: 5, shaftHz: 29.5, meshHz: 0, burstEvery: 0 }, 
  { name: 'Gearbox input', offset: 10, shaftHz: 29.5, meshHz: 678.5, burstEvery: 0 }, 
  { name: 'Gearbox output', offset: 15, shaftHz: 9.8, meshHz: 225.4, burstEvery: 37 }, 
  { name: 'Pump bearing', offset: 20, shaftHz: 9.8, meshHz: 0, burstEvery: 0 } 
]; 
interface SignalSet { points: number; x: Float64Array; y: Float64Array[]; generatedMs: number; } 
let job = 0; 
function random(seed: number): () => number { 
  return () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; 
} 
function fillChannel(y: Float64Array, start: number, end: number, 
                     index: number, rand: () => number): void { 
  const c = CHANNELS[index]; 
  const twoPi = Math.PI * 2; 
  for (let i = start; i < end; i++) { 
    const t = i / SAMPLE_RATE; 
    const load = 1 + 0.35 * Math.sin(twoPi * t / 90 + index) 
      + 0.15 * Math.sin(twoPi * t / 23); 
    const noise = (rand() + rand() + rand() - 1.5) * 0.5; 
    let value = c.offset + load * (0.5 * Math.sin(twoPi * c.shaftHz * t) 
      + 0.35 * Math.sin(twoPi * c.meshHz * t)) + noise; 
    if (c.burstEvery) { 
      const since = t % c.burstEvery; 
      if (since < 0.5) value += 2.4 * Math.exp(-since * 9) 
        * Math.sin(twoPi * 180 * since); 
    } 
    y[i] = value; 
  } 
} 
function generateSignals(points: number, run: number): Promise<SignalSet> { 
  return new Promise((resolve, reject) => { 
    const started = performance.now(); 
    const x = new Float64Array(points); 
    for (let i = 0; i < points; i++) x[i] = i / SAMPLE_RATE; 
    const y: Float64Array[] = []; 
    let channelIndex = 0, offset = 0; 
    let channelData = new Float64Array(points); 
    let rand = random(1000 + channelIndex); 
    const step = (): void => { 
      if (run !== job) { reject(new Error('Generation cancelled')); return; } 
      if (channelIndex >= CHANNELS.length) { 
        resolve({ points, x, y, generatedMs: performance.now() - started }); 
        return; 
      } 
      const end = Math.min(points, offset + CHUNK);
fillChannel(channelData, offset, end, channelIndex, rand); 
      offset = end; 
      progressElement.textContent = 'Generating vibration data: ' 
        + Math.round((channelIndex * points + offset) / 
          (CHANNELS.length * points) * 100) + '%'; 
      if (offset >= points) { 
        y.push(channelData); channelIndex++; offset = 0; 
        if (channelIndex < CHANNELS.length) { 
          channelData = new Float64Array(points); 
          rand = random(1000 + channelIndex); 
        } 
      } 
      window.setTimeout(step, 0); 
    }; 
    step(); 
  }); 
}
interface Spike { index: number; time: number; value: number; channel: string; } 
function detectSpikes(signals: SignalSet): Spike[] { 
  const result: Spike[] = []; 
  const channelIndex = 3; 
  const values = signals.y[channelIndex]; 
  const threshold = 1.8; 
  const deadTimeSamples = Math.floor(SAMPLE_RATE * 0.5); 
  const offset = CHANNELS[channelIndex].offset; 
  let i = 0; 
  while (i < values.length) { 
    if (Math.abs(values[i] - offset) < threshold) { i++; continue; } 
    let peakIndex = i; 
    const end = Math.min(values.length, i + deadTimeSamples); 
    for (let j = i + 1; j < end; j++) { 
      if (Math.abs(values[j] - offset) > Math.abs(values[peakIndex] - offset)) 
        peakIndex = j; 
    } 
    result.push({ index: peakIndex, time: signals.x[peakIndex], 
      value: values[peakIndex] - offset, channel: CHANNELS[channelIndex].name }); 
    i = end; 
  } 
  return result; 
}
function createChart(signals: SignalSet): void { 
  if (chart && !chart.isDestroyed) chart.destroy(); 
  boosted = {}; 
  const series: SeriesModel[] = signals.y.map((values, index): SeriesModel => ({ 
    type: 'Scatter', name: CHANNELS[index].name, width: 1, 
    marker: { width: 2, height: 2 }, animation: { enable: false }, 
    boostThreshold: 5000, 
    dataSource: { x: signals.x, y: values }, xName: 'x', yName: 'y' 
  })); 
  chart = new Chart({ 
    title: 'Drivetrain Vibration Analysis', 
    subTitle: 'Acceleration per sensor, offset by 5 g for readability', 
    boostSettings: { enable: true, useGPUTranslation: true, 
      seriesThreshold: 50, chunkSize: 3000 }, 
    crosshair: { enable: true, lineType: 'Vertical' }, 
      primaryXAxis: { valueType: 'Double', title: 'Time (s)', 
      labelFormat: '{value}s', minimum: 0, 
      maximum: pointsPerSeries / SAMPLE_RATE, 
      majorGridLines: { width: 0 } }, 
      primaryYAxis: { title: 'Acceleration (g)', minimum: -5, 
      maximum: 25, interval: 5, 
      majorGridLines: { dashArray: '3,3' } }, 
     chartArea: { border: { width: 0 } }, 
    series, 
    legendSettings: { visible: true, position: 'Top' }, 
    zoomSettings: { enableSelectionZooming: true, 
      enableMouseWheelZooming: true, enablePan: true, mode: 'X' }, 
    height: '500px', 
    load: (_args: ILoadedEventArgs) => { renderStart = performance.now(); }, 
    loaded: () => { 
      window.requestAnimationFrame(() => { 
        if (renderStart) { 
          renderTimeElement.textContent = 'Chart rendering time: ' 
            + (performance.now() - renderStart).toFixed(2) + ' ms'; 
          renderStart = 0; 
        } 
        progressElement.textContent = ''; 
      }); 
    }, 
    boostStateChanged: (args: { series: SeriesModel, 
      isBoosted: boolean, reason: string }) => { 
      if (args.series.name) { boosted[args.series.name] = args.isBoosted; }
      const names = Object.keys(boosted); 
      const gpuCount = names.filter(name => boosted[name]).length; 
      rendererStatusElement.textContent = 'WebGL: ' + gpuCount 
        + ' of ' + CHANNELS.length + ' series on GPU'; 
    }, 
    boostFallback: (args: { reason: string, message: string }) => { 
      rendererStatusElement.textContent = 'WebGL fallback: ' + args.message; 
    } 
  }); 
  chart.appendTo('#container'); 
}
function zoomToSpike(spike: Spike): void { 
  if (!chart) return; 
  const duration = pointsPerSeries / SAMPLE_RATE; 
  const windowSeconds = 0.04; 
  const zoomFactor = Math.min(1, windowSeconds / duration); 
  const startTime = Math.max(0, spike.time - windowSeconds / 2); 
  const zoomPosition = Math.min(1 - zoomFactor, startTime / duration); 
  chart.primaryXAxis.zoomFactor = zoomFactor; 
  chart.primaryXAxis.zoomPosition = zoomPosition; 
  chart.dataBind(); 
  spikeInfoElement.textContent = 'Spike ' + (currentSpike + 1) 
    + ' of ' + spikes.length + ' | Sensor: ' + spike.channel 
    + ' | Time: ' + spike.time.toFixed(4) + ' s' 
    + ' | Relative acceleration: ' + spike.value.toFixed(2) + ' g'; 
} 
function showSpike(step: number): void { 
  if (!spikes.length) return; 
  currentSpike = (currentSpike + step + spikes.length) % spikes.length; 
  zoomToSpike(spikes[currentSpike]); 
} 
function resetZoom(): void { 
  if (!chart) return; 
  chart.primaryXAxis.zoomFactor = 1; 
  chart.primaryXAxis.zoomPosition = 0; 
  chart.dataBind(); 
  currentSpike = -1; 
  spikeInfoElement.textContent = 'Showing full vibration recording'; 
} 
document.getElementById('previous')!.addEventListener('click', () => showSpike(-1)); 
document.getElementById('next')!.addEventListener('click', () => showSpike(1)); 
document.getElementById('reset')!.addEventListener('click', resetZoom); 
  async function render(): Promise<void> {
    const run: number = ++job;
    if (chart && !chart.isDestroyed) {
        chart.destroy();
        chart = null;
    }
    // Release cached data when the dataset size changes.
    if (cache && cache.points !== pointsPerSeries) {
        cache = null;
    }
    progressElement.textContent = 'Preparing vibration data...';
    rendererStatusElement.textContent = 'Waiting for WebGL rendering...';
    renderTimeElement.textContent = '';
    spikeInfoElement.textContent = '';
    currentSpike = -1;
    try {
        // Generate or reuse the vibration recording.
        const signals: SignalSet =
            cache || await generateSignals(pointsPerSeries, run);
        if (run !== job) {
            return;
        }
        cache = signals;
        progressElement.textContent = 'Detecting vibration spikes...';
        await new Promise<void>((resolve) =>
            window.setTimeout(resolve, 0)
        );
        if (run !== job) {
            return;
        }
        // Detect candidate vibration events.
        spikes = detectSpikes(signals);
        // Update the dataset information.
        totalPointsElement.textContent =
            'Total data points: ' +
            (pointsPerSeries * CHANNELS.length).toLocaleString() +
            ' | Data generation: ' +
            signals.generatedMs.toFixed(2) +
            ' ms | Detected spikes: ' +
            spikes.length;
        progressElement.textContent = 'Rendering chart...';
        // Create the WebGL Chart.
        createChart(signals);
    } catch (error) {
        if (run !== job) {
            return;
        }
        progressElement.textContent =
            'Unable to generate the selected dataset.';
        console.error(error);
    }
}
// Handle dataset selection.
const pointsSelect =
    document.getElementById('points') as HTMLSelectElement;
pointsSelect.addEventListener('change', () => {
    pointsPerSeries = Number(pointsSelect.value);
    render();
});
// Initialize the chart when the page loads.
render();
