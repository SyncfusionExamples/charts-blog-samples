namespace OceanTemperatureSurface;

// One CSV file in Resources/Raw that the transect picker can load.
public sealed record TransectSource(string Label, string FileName)
{
    public override string ToString() => Label;   // what the Picker shows
}
