namespace OceanTemperatureSurface;

// One cell of the transect grid. The Surface Chart reads these three properties
// through XBindingPath, YBindingPath and ZBindingPath.
public sealed class TemperaturePoint
{
    public TemperaturePoint(double latitude, double temperature, double depth)
    {
        Latitude = latitude;
        Temperature = temperature;
        Depth = depth;
    }

    public double Latitude { get; }     // X: degrees north
    public double Temperature { get; }  // Y: degrees Celsius (surface height and color)
    public double Depth { get; }        // Z: meters below the sea surface
}
