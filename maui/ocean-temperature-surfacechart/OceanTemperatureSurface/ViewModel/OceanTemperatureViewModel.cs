using System.Collections.ObjectModel;
using System.ComponentModel;
using System.Diagnostics;
using System.Runtime.CompilerServices;
using Syncfusion.Maui.SurfaceChart;

namespace OceanTemperatureSurface;

// Basic MVVM: the page creates this view model in XAML (ContentPage.BindingContext).
// Nothing is registered in dependency injection and nothing is static or shared.
public sealed class OceanTemperatureViewModel : INotifyPropertyChanged
{
    private ObservableCollection<TemperaturePoint> points = [];
    private TransectSource selectedTransect;
    private SurfaceModeOption selectedMode;

    // One palette for both transects: 17 brushes sampled every 2 °C from -2 to 30 °C.
    public OceanTemperatureViewModel()
    {
        PaletteBrushes = TemperatureColorMap.ColdToWarm.Sample(17)
            .Select(hex => (Brush)new SolidColorBrush(Color.FromArgb(hex)))
            .ToList();

        selectedTransect = Transects[0];
        selectedMode = Modes[0];
        _ = LoadTransectAsync();
    }

    public event PropertyChangedEventHandler? PropertyChanged;

    // Arrays, because Picker.ItemsSource takes a non-generic IList.
    public TransectSource[] Transects { get; } =
    [
        new("February (sample data)", "transect-feb-sample.csv"),
        new("August (sample data)", "transect-aug-sample.csv"),
    ];

    public SurfaceModeOption[] Modes { get; } =
    [
        new("Surface", SurfaceType.Surface),
        new("Wireframe Surface", SurfaceType.WireframeSurface),
        new("Contour", SurfaceType.Contour),
        new("Wireframe Contour", SurfaceType.WireframeContour),
    ];

    // The common depth levels every latitude is resampled onto: 0 to 1,000 m every 20 m.
    private double[] Depths { get; } = TransectGridBuilder.RegularDepths(0, 1000, 20);

    public IList<Brush> PaletteBrushes { get; }

    // Fixed color range, so a color means the same temperature in both transects.
    public double ColorMinimum => TemperatureColorMap.ColdToWarm.Minimum;

    public double ColorMaximum => TemperatureColorMap.ColdToWarm.Maximum;

    public ObservableCollection<TemperaturePoint> Points
    {
        get => points;
        set
        {
            points = value;
            OnPropertyChanged();
        }
    }

    public SurfaceModeOption SelectedMode
    {
        get => selectedMode;
        set
        {
            if (selectedMode == value) return;
            selectedMode = value;
            OnPropertyChanged();
        }
    }

    public TransectSource SelectedTransect
    {
        get => selectedTransect;
        set
        {
            if (selectedTransect == value) return;
            selectedTransect = value;
            OnPropertyChanged();
            _ = LoadTransectAsync();
        }
    }

    // Reads the CSV from Resources/Raw, resamples it into a regular grid and replaces the points.
    private async Task LoadTransectAsync()
    {
        var source = SelectedTransect;
        try
        {
            using var stream = await FileSystem.OpenAppPackageFileAsync(source.FileName);
            using var reader = new StreamReader(stream);
            var read = TransectCsvReader.Read(reader);
            var grid = TransectGridBuilder.Build(read.Samples, Depths);

            if (source != SelectedTransect) return;   // the user picked another transect meanwhile

            Points = new ObservableCollection<TemperaturePoint>(grid.Points);
        }
        catch (Exception ex) when (ex is IOException or InvalidDataException)
        {
            Debug.WriteLine($"Could not load {source.FileName}: {ex.Message}");
        }
    }

    private void OnPropertyChanged([CallerMemberName] string? name = null) =>
        PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(name));
}
