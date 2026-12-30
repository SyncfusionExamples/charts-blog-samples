using Syncfusion.Maui.SurfaceChart;

namespace OceanTemperatureSurface;

// One entry of the rendering-mode picker: a label and the chart's own SurfaceType value.
public sealed record SurfaceModeOption(string Label, SurfaceType Type)
{
    public override string ToString() => Label;   // what the Picker shows
}
