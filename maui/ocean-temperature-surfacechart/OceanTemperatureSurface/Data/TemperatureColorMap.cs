using System.Globalization;

namespace OceanTemperatureSurface;

public readonly record struct ColorStop(double Temperature, string Hex);

// A cold-to-warm color map tied to temperatures, not to the min and max of one dataset.
// The first and last stops also fix the value range of the chart.
// ColdToWarm builds a new, immutable map on each call: no shared instance is stored.
public sealed class TemperatureColorMap
{
    public static TemperatureColorMap ColdToWarm => new(new ColorStop[]
        {
        new(-2, "#1B2A6B"),   // near-freezing polar water
        new(6, "#2B6CB0"),
        new(14, "#2CA6A4"),
        new(22, "#F2C14E"),
        new(30, "#C8243C"),   // warm tropical surface water
    });

    public TemperatureColorMap(IReadOnlyList<ColorStop> stops)
    {
        if (stops.Count < 2) throw new ArgumentException("At least two color stops are needed.", nameof(stops));
        Stops = stops.OrderBy(s => s.Temperature).ToArray();
    }

    public IReadOnlyList<ColorStop> Stops { get; }
    public double Minimum => Stops[0].Temperature;
    public double Maximum => Stops[^1].Temperature;

    // Color for one temperature; values outside the range use the end colors.
    public string ColorAt(double temperature)
    {
        if (temperature <= Minimum) return Stops[0].Hex;
        if (temperature >= Maximum) return Stops[^1].Hex;

        int i = 1;
        while (Stops[i].Temperature < temperature) i++;
        var a = Stops[i - 1];
        var b = Stops[i];
        double t = (temperature - a.Temperature) / (b.Temperature - a.Temperature);
        return Mix(a.Hex, b.Hex, t);
    }

    // Evenly spaced colors from Minimum to Maximum, for charts that take a list of brushes.
    public IReadOnlyList<string> Sample(int count) =>
        Enumerable.Range(0, count)
            .Select(i => ColorAt(Minimum + (Maximum - Minimum) * i / (count - 1)))
            .ToArray();

    private static string Mix(string from, string to, double t)
    {
        var (r1, g1, b1) = Parse(from);
        var (r2, g2, b2) = Parse(to);
        int Lerp(int x, int y) => (int)Math.Round(x + (y - x) * t);
        return $"#{Lerp(r1, r2):X2}{Lerp(g1, g2):X2}{Lerp(b1, b2):X2}";
    }

    private static (int R, int G, int B) Parse(string hex) => (
        int.Parse(hex.AsSpan(1, 2), NumberStyles.HexNumber),
        int.Parse(hex.AsSpan(3, 2), NumberStyles.HexNumber),
        int.Parse(hex.AsSpan(5, 2), NumberStyles.HexNumber));
}
