# WebGL Drivetrain Vibration Analysis

A vanilla TypeScript application built with Vite and Syncfusion EJ2 Charts. It visualizes **up to 100 million simulated vibration measurements** across five accelerometer channels using the **Boost/WebGL rendering path** and `Float64Array` data sources. It also detects candidate vibration spikes and provides controls to navigate them.

## Features

- Five simulated drivetrain sensors: Motor DE bearing, Motor NDE bearing, Gearbox input, Gearbox output, and Pump bearing
- Dataset sizes of **500,000**, **5 million** (default), **25 million**, and **100 million** total points
- GPU-accelerated Scatter series using `Boost`, `boostSettings`, and `boostThreshold`
- Shared `Float64Array` timestamps and separate `Float64Array` acceleration values for each channel
- Deterministic synthetic signals with shaft and gear-mesh frequencies, noise, load variation, and periodic gearbox-output impacts
- Chunked data generation with progress feedback
- Custom candidate-spike detection and **Previous Spike**, **Next Spike**, and **Show Full Recording** buttons
- Selection zooming, mouse-wheel zooming, X-axis panning, and a vertical crosshair
- Data-generation duration, chart rendering duration, and GPU/Boost status display

## Tech Stack

- TypeScript
- Vite
- Syncfusion EJ2 JavaScript Charts (`@syncfusion/ej2-charts`)

**Compatibility:** Use an EJ2 Charts package version that exports `Boost` and supports `boostSettings`, `boostThreshold`, `boostStateChanged`, and `boostFallback`. These APIs must be available in your installed build.

## Getting Started

### Prerequisites

- Node.js compatible with the installed Vite version (see `package.json`)
- npm
- A modern browser with WebGL support and sufficient memory for the selected dataset

### Install and Run

From the project root:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, commonly `http://localhost:5173`.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Run the project's configured production build |
| `npm run preview` | Preview the production build locally |

Available scripts and type-checking commands depend on `package.json`.

## Using the Vibration Chart

1. Open the application. The default selection renders **5 million total points** (1 million per sensor).
2. Choose **500,000**, **5 Million**, **25 Million**, or **100 Million** from the **Data points** dropdown. Wait for generation, spike detection, and chart rendering to finish.
3. Check the information panel for the total point count, generation duration, rendering duration, detected spikes, and GPU rendering status.
4. Click **Next Spike** or **Previous Spike** to zoom to a detected Gearbox output event. Each navigation action targets a **40 ms** window around the selected event.
5. Click **Show Full Recording** to reset the X-axis zoom.
6. Drag to select a time interval, use the mouse wheel to zoom, pan horizontally, or move the pointer to inspect the vertical crosshair.

The navigation wraps around: Next Spike after the last candidate returns to the first, and Previous Spike before the first returns to the last.

## Sample Data

| Setting | Value |
| --- | --- |
| Sensors | 5 |
| Sample rate per sensor | 25,600 samples/second (25.6 kHz) |
| Default points per sensor | 1,000,000 |
| Maximum points per sensor | 20,000,000 |
| Maximum total points | 100,000,000 |
| Maximum recording duration | 781.25 seconds (approximately 13 minutes) |
| Generation chunk size | 250,000 samples |
| Timestamp storage | One shared `Float64Array` |
| Acceleration storage | Five `Float64Array` instances |
| Randomness | Deterministic seeded generator |

The synthetic values combine shaft-frequency and gear-mesh sine waves, slow load variation, noise, and decaying periodic impacts on the **Gearbox output** channel. The signals have offsets of **0, 5, 10, 15, and 20 g** to separate them visually. These offsets are **not physical baseline acceleration measurements**.

For 100 million total points, the shared X array and five Y arrays contain **120 million 64-bit values**, requiring **960 MB (approximately 916 MiB)** for typed-array storage alone. Browser, chart, and GPU buffers require additional memory. Start with the default dataset before selecting the largest option.

## How WebGL Rendering Works

Each Scatter series receives typed arrays directly:

```typescript
dataSource: { x: signals.x, y: values },
xName: 'x',
yName: 'y',
boostThreshold: 5000
```

The Chart registers `Boost` and enables it using:

```typescript
Chart.Inject(ScatterSeries, Legend, Zoom, Boost, Crosshair);

boostSettings: {
    enable: true,
    useGPUTranslation: true,
    seriesThreshold: 50,
    chunkSize: 3000
}
```

The `boostStateChanged` event reports which series are using the GPU rendering path. The `boostFallback` event reports fallback information. **A successful chart load or WebGL context check alone does not prove every series is GPU-rendered.**

The chart's Boost `chunkSize: 3000` is separate from the `CHUNK = 250000` constant used for generating data.

## How Spike Detection Works

The custom `detectSpikes()` function analyzes only the **Gearbox output** channel (`signals.y[3]`):

1. Subtract the channel's **15 g visual offset**.
2. Look for an absolute acceleration deviation of **at least 1.8 g**.
3. Once the threshold is crossed, search the next **12,800 samples**, equivalent to **0.5 seconds**, for the largest absolute deviation.
4. Save the peak index, timestamp, signed deviation, and sensor name, then skip to the end of that window.

The resulting list is used by `zoomToSpike()` and `showSpike()`. This is a simple threshold-based detector for demonstration, **not a validated machine-fault diagnosis algorithm**. A detected count is not necessarily equal to the number of deliberately generated impacts.

## Performance Information

The sample displays two separate timings:

- **Data generation:** Elapsed time spent creating the synthetic recording, including chunk scheduling.
- **Chart rendering:** Elapsed time from the Chart `load` event to a `requestAnimationFrame` callback after `loaded`.

The second value is an **application-level timing**, not isolated GPU execution time. Results vary with browser, CPU, GPU, memory, and dataset size. The sample does not implement an SVG-versus-WebGL benchmark.

## WebGL Availability and Fallback

The application reports GPU status using Boost events. It does **not** automatically switch to a smaller SVG dataset when WebGL is unavailable. For production use, check WebGL availability and memory capacity before allocating very large arrays, and provide a deliberate fallback or error message if required.

## Syncfusion License

Syncfusion components require an appropriate license for non-trial use. Follow the licensing and registration instructions for your installed EJ2 package and deployment environment. Do not commit private credentials or license material to source control.

## Project Structure

```text
vibration-webgl/
├── src/
│   ├── main.ts       # Data generation, spike detection, WebGL chart, controls
│   └── style.css     # Page and chart styling
├── index.html        # Dataset dropdown, buttons, chart and status elements
├── package.json
└── tsconfig.json
```

This shows the relevant files in a typical Vite TypeScript project; other Vite-generated files may also be present.

## Development Notes

- Generated arrays are cached for the selected point count and reused until the dataset size changes.
- Generation is chunked with `setTimeout`, but the sample still generates data on the main thread. Spike detection also runs synchronously and can temporarily block the UI on large datasets.
- The sample uses a **vertical crosshair**, but does not configure a tooltip.
- The **Previous Spike**, **Next Spike**, and **Show Full Recording** controls are custom application behavior, not built-in WebGL features.
- When changing the selected dataset, the sample destroys the previous chart and releases its cached recording reference. Actual memory reclamation depends on the browser's garbage collector.
- Test the **100 Million** option on representative hardware before publishing performance claims.
