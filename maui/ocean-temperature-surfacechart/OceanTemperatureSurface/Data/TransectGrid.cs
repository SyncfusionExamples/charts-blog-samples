
namespace OceanTemperatureSurface;

public sealed record TransectGrid(
    IReadOnlyList<TemperaturePoint> Points,
    int LatitudeCount,           // number of latitudes (X values)
    int DepthCount,              // number of depth levels (Z values)
    int ExactCells,              // grid cells that matched a source depth level
    int InterpolatedCells,       // grid cells filled by linear interpolation in depth
    int ExtendedCells,           // grid cells filled from the nearest level at the top or bottom
    IReadOnlyList<double> DroppedLatitudes);

public static class TransectGridBuilder
{
    // Regular depth levels, for example 0, 20, 40, ... 1000 m.
    public static double[] RegularDepths(double top, double bottom, double step)
    {
        int count = (int)Math.Round((bottom - top) / step) + 1;
        return Enumerable.Range(0, count).Select(i => top + i * step).ToArray();
    }

    // Turns scattered (latitude, depth, value) samples into a complete rectangular grid.
    // Rows are latitudes in ascending order; inside each row, depths run from the surface down.
    // Every latitude gets the same depth levels, so the chart receives a complete X-by-Z grid.
    public static TransectGrid Build(
        IEnumerable<TransectSample> samples,
        IReadOnlyList<double> targetDepths,
        double maxExtensionMeters = 10)
    {
        var points = new List<TemperaturePoint>();
        var dropped = new List<double>();
        int exact = 0, interpolated = 0, extended = 0;

        var profiles = samples
            .GroupBy(s => Math.Round(s.Latitude, 4))
            .OrderBy(g => g.Key);

        foreach (var profile in profiles)
        {
            // Sort by depth and average duplicates, so interpolation always sees one value per level.
            var levels = profile
                .GroupBy(s => s.Depth)
                .Select(g => (Depth: g.Key, Value: g.Average(s => s.Value)))
                .OrderBy(l => l.Depth)
                .ToArray();

            var row = new List<TemperaturePoint>(targetDepths.Count);
            int rowExact = 0, rowInterpolated = 0, rowExtended = 0;
            foreach (double depth in targetDepths)
            {
                var (value, kind) = ValueAt(levels, depth, maxExtensionMeters);
                if (kind == CellKind.Missing) break;
                if (kind == CellKind.Exact) rowExact++;
                else if (kind == CellKind.Interpolated) rowInterpolated++;
                else rowExtended++;
                row.Add(new TemperaturePoint(profile.Key, value, depth));
            }

            // A row with a hole would break the rectangular grid, so the whole latitude is left out.
            if (row.Count != targetDepths.Count)
            {
                dropped.Add(profile.Key);
                continue;
            }
            points.AddRange(row);
            exact += rowExact;
            interpolated += rowInterpolated;
            extended += rowExtended;
        }

        int rows = points.Count / targetDepths.Count;
        return new TransectGrid(points, rows, targetDepths.Count, exact, interpolated, extended, dropped);
    }

    private enum CellKind { Exact, Interpolated, Extended, Missing }

    private static (double Value, CellKind Kind) ValueAt(
        (double Depth, double Value)[] levels, double depth, double maxExtension)
    {
        if (levels.Length == 0) return (double.NaN, CellKind.Missing);

        var first = levels[0];
        var last = levels[^1];
        if (depth < first.Depth)
            return first.Depth - depth <= maxExtension ? (first.Value, CellKind.Extended) : (double.NaN, CellKind.Missing);
        if (depth > last.Depth)
            return depth - last.Depth <= maxExtension ? (last.Value, CellKind.Extended) : (double.NaN, CellKind.Missing);

        for (int i = 0; i < levels.Length; i++)
        {
            if (levels[i].Depth == depth) return (levels[i].Value, CellKind.Exact);
            if (levels[i].Depth > depth)
            {
                var above = levels[i - 1];
                var below = levels[i];
                double t = (depth - above.Depth) / (below.Depth - above.Depth);
                return (above.Value + t * (below.Value - above.Value), CellKind.Interpolated);
            }
        }
        return (double.NaN, CellKind.Missing);
    }
}
