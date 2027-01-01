import { chartSeriesList, type ChartSeries } from "@/hooks/use-chart-series";
import { cn } from "@/lib/utils";

interface ChartSeriesToggleProps {
  visibleSeries: ChartSeries[];
  onToggle: (name: ChartSeries) => void;
}

// legend grafik, klik untuk menampilkan atau menyembunyikan
export default function ChartSeriesToggle({
  visibleSeries,
  onToggle,
}: ChartSeriesToggleProps) {
  return (
    <div
      role="group"
      aria-label="Shown in chart"
      className="mb-2 flex flex-wrap gap-1 one-screen:mb-1"
    >
      {chartSeriesList.map((name) => {
        const isVisible = visibleSeries.includes(name);
        // yang terakhir tampil tidak bisa dimatikan
        const isLast = isVisible && visibleSeries.length === 1;

        return (
          <button
            key={name}
            type="button"
            aria-pressed={isVisible}
            disabled={isLast}
            title={isLast ? "At least one must be shown" : undefined}
            onClick={() => onToggle(name)}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-1.5 py-1 text-xs capitalize outline-none enabled:cursor-pointer enabled:hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
              !isVisible && "text-muted-foreground line-through opacity-60",
            )}
          >
            <span
              className="size-2 rounded-[2px]"
              style={{
                backgroundColor: isVisible
                  ? `var(--${name})`
                  : "var(--muted-foreground)",
              }}
            />
            {name}
          </button>
        );
      })}
    </div>
  );
}
