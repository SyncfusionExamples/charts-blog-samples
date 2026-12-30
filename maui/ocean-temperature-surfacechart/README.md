# Ocean Temperature Surface Chart (.NET MAUI)

This sample plots ocean temperature across latitude and depth using the Syncfusion .NET MAUI Surface Chart (`SfSurfaceChart`). It compares February and August ocean transects and lets you switch between four 3D surface rendering modes.

## Features

- **3D Surface Visualization**: Plots Latitude (°N) on the X-axis, Temperature (°C) on the Y-axis, and Depth (m) on the Z-axis.
- **Transect Switcher**: Switches between February (`transect-feb-sample.csv`) and August (`transect-aug-sample.csv`) sample datasets.
- **Rendering Modes**: Supports `Surface`, `WireframeSurface`, `Contour`, and `WireframeContour` modes.
- **Shared Color Scale**: Uses a fixed -2 °C to 30 °C color palette with a color bar so colors represent the same temperature across both transects.
- **Interactive Rotation**: Enables 3D rotation and tilt (`EnableRotation="True"`).

## Project Structure

- `OceanTemperatureSurface/MainPage.xaml` — Defines the `SfSurfaceChart`, axis ranges, color bar settings, and transect/mode pickers.
- `OceanTemperatureSurface/ViewModel/OceanTemperatureViewModel.cs` — Loads transect CSV data, builds the color palette, and exposes bindings for the chart and pickers.
- `OceanTemperatureSurface/Data/` — Contains CSV reading (`TransectCsvReader.cs`), depth-grid resampling (`TransectGrid.cs`), and color mapping (`TemperatureColorMap.cs`).
- `OceanTemperatureSurface/Model/` — Defines `TemperaturePoint`, `TransectSource`, and `SurfaceModeOption`.
- `OceanTemperatureSurface/Resources/Raw/` — Stores the February and August sample CSV files.

## Prerequisites

- [.NET 11 SDK](https://dotnet.microsoft.com/download) with the .NET MAUI workload installed (`dotnet workload install maui`).
- Visual Studio 2022/2026 or VS Code with .NET MAUI support.

## Getting Started

1. Clone the repository and open `ocean-temperature-surfacechart/OceanTemperatureSurface.slnx` in Visual Studio, or navigate to the project folder in a terminal:

   ```sh
   cd ocean-temperature-surfacechart/OceanTemperatureSurface
   ```

2. Restore dependencies and run on your target platform (for example, Windows):

   ```sh
   dotnet build -t:Run -f net11.0-windows10.0.19041.0
   ```
