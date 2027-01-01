import {
  ChartContainer,
  ChartTooltip,
  type ChartConfig,
} from "@/components/ui/chart";
import type { CurrencyCode } from "@/lib/types/account.type";
import type { BreakdownItem } from "@/lib/utils/chart-data.utils";
import {
  formatCompactCurrency,
  formatCurrency,
} from "@/lib/utils/currency-format.utils";
import { Pie, PieChart } from "recharts";

// nama dan warna tiap potongan sudah ada di data, jadi config nya kosong
const chartConfig = {} satisfies ChartConfig;

interface BreakdownChartProps {
  data: BreakdownItem[];
  // total sebenarnya. jumlah semua tag bisa lebih besar dari ini
  total: number;
  currencyCode: CurrencyCode;
}

// grafik donat per category atau tag, beserta daftarnya
export default function BreakdownChart({
  data,
  total,
  currencyCode,
}: BreakdownChartProps) {
  return (
    // daftarnya di samping donat kalau kartunya cukup lebar, kalau tidak di bawahnya
    <div className="flex flex-col items-center gap-6 @md:flex-row @md:gap-10 one-screen:h-full one-screen:flex-row one-screen:gap-4">
      <div className="relative shrink-0">
        {/* total di tengah donat, ditaruh sebelum grafik supaya tooltip di atasnya */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-xs text-muted-foreground">Total</p>
          <p className="text-lg font-semibold one-screen:text-xs">
            {formatCompactCurrency(total, currencyCode)}
          </p>
        </div>

        <ChartContainer config={chartConfig} 
          className="aspect-square h-52 one-screen:h-[min(100cqh,38cqw)]"
        >
          <PieChart>
            <ChartTooltip
              content={({ active, payload }) => {
                const item = payload?.[0]?.payload as
                  | BreakdownItem
                  | undefined;
                if (!active || !item) return null;

                return (
                  <div className="rounded-lg border bg-background px-2.5 py-1.5 shadow-xl">
                    <p className="font-medium">{item.name}</p>
                    <p className="text-muted-foreground tabular-nums">
                      {formatCurrency(item.amount, currencyCode)} (
                      {formatPercent(item.amount, total)})
                    </p>
                  </div>
                );
              }}
            />
            {/* mulai dari atas lalu searah jarum jam */}
            <Pie
              data={data}
              dataKey="amount"
              nameKey="name"
              innerRadius="66%"
              outerRadius="100%"
              startAngle={90}
              endAngle={-270}
              stroke="var(--card)"
              // celah antar potongan, tidak perlu kalau potongannya hanya satu
              strokeWidth={data.length > 1 ? 2 : 0}
            />
          </PieChart>
        </ChartContainer>
      </div>

      <ul className="flex w-full min-w-0 flex-col gap-3 text-sm one-screen:max-h-full one-screen:gap-1.5 one-screen:overflow-y-auto one-screen:text-xs">
        {data.map((item) => (
          <li key={item.id} className="flex items-center gap-2">
            <span
              className="size-2.5 shrink-0 rounded-[2px]"
              style={{ backgroundColor: item.fill }}
            />
            <span className="truncate">{item.name}</span>
            <span className="ms-auto text-muted-foreground tabular-nums">
              {formatPercent(item.amount, total)}
            </span>
            {/* di kartu yang sempit cukup persennya, jumlahnya ada di tooltip */}
            <span className="min-w-24 text-right one-screen:hidden one-screen:min-w-20 one-screen:@sm:inline font-medium tabular-nums">
              {formatCurrency(item.amount, currencyCode)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const formatPercent = (amount: number, total: number): string => {
  const percent = (amount / total) * 100;
  return percent < 1 ? "<1%" : `${Math.round(percent)}%`;
};
