using System.Globalization;

namespace OceanTemperatureSurface;

public readonly record struct TransectSample(double Latitude, double Depth, double Value);

public sealed record TransectReadResult(IReadOnlyList<TransectSample> Samples, int MissingValues);

// Reads a long-format CSV with one row per (depth, latitude) cell, such as an
// ERDDAP griddap .csv export: a header row, an optional units row, then data.
// Columns are found by name, so extra columns (time, longitude) are ignored.
public static class TransectCsvReader
{
    public static TransectReadResult Read(
        TextReader reader,
        string latitudeColumn = "latitude",
        string depthColumn = "depth",
        string valueColumn = "t_an")
    {
        var header = reader.ReadLine()?.Split(',')
            ?? throw new InvalidDataException("The CSV file is empty.");
        int lat = IndexOf(header, latitudeColumn);
        int depth = IndexOf(header, depthColumn);
        int value = IndexOf(header, valueColumn);

        var samples = new List<TransectSample>();
        int missing = 0;
        string? line;
        while ((line = reader.ReadLine()) is not null)
        {
            if (line.Length == 0) continue;
            var cells = line.Split(',');

            // ERDDAP writes units in the second row ("degrees_north", "m", ...).
            if (!TryParse(cells[lat], out double latitude) || !TryParse(cells[depth], out double meters))
                continue;

            if (!TryParse(cells[value], out double temperature) || double.IsNaN(temperature))
            {
                missing++;
                continue;
            }
            samples.Add(new TransectSample(latitude, meters, temperature));
        }
        return new TransectReadResult(samples, missing);
    }

    private static int IndexOf(string[] header, string name)
    {
        int i = Array.FindIndex(header, h => h.Trim().Equals(name, StringComparison.OrdinalIgnoreCase));
        return i >= 0 ? i : throw new InvalidDataException($"Column '{name}' not found.");
    }

    private static bool TryParse(string text, out double result) =>
        double.TryParse(text, NumberStyles.Float, CultureInfo.InvariantCulture, out result);
}
