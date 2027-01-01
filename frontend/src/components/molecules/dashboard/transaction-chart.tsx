import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import type { ChartSeries } from "@/hooks/use-chart-series";
import type { ChartType } from "@/hooks/use-chart-type";
import type { CurrencyCode } from "@/lib/types/account.type";
import { getChartTicks, type ChartItem } from "@/lib/utils/chart-data.utils";
import {
  formatCompactCurrency,
  formatCurrency,
} from "@/lib/utils/currency-format.utils";
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts";

// nama dan warna setiap isi grafik, dipakai juga oleh tooltip
const chartConfig = {
  income: { label: "Income", color: "var(--income)" },
  expense: { label: "Expense", color: "var(--expense)" },
  balance: { label: "Balance", color: "var(--balance)" },
} satisfies ChartConfig;

interface TransactionChartProps {
  type: ChartType;
  // yang ditampilkan, sisanya dinonaktifkan user
  visibleSeries: ChartSeries[];
  data: ChartItem[];
  currencyCode: CurrencyCode;
}

// grafik income, expense dan balance, modelnya batang, garis atau area
export default function TransactionChart({
  type,
  visibleSeries,
  data,
  currencyCode,
}: TransactionChartProps) {
  // angka di kiri mengikuti yang tampil saja, dan selalu dimulai dari 0
  const values = data.flatMap((item) =>
    visibleSeries.map((name) => item[name]),
  );
  const ticks = getChartTicks(Math.min(0, ...values), Math.max(0, ...values));

  return (
    <ChartContainer
      config={chartConfig}
      // satu layar: tingginya mengisi sisa kartu
      className="aspect-auto h-72 w-full one-screen:h-auto one-screen:min-h-20 one-screen:flex-1"
    >
      {/* ComposedChart bisa berisi Bar, Line maupun Area */}
      <ComposedChart data={data} barGap={2}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          interval="equidistantPreserveStart"
          minTickGap={24}
        />
        {/* amount dalam satuan terkecil, jadi angkanya di format dulu */}
        <YAxis
          width="auto"
          ticks={ticks}
          domain={[ticks[0], ticks[ticks.length - 1]]}
          tickLine={false}
          axisLine={false}
          tickFormatter={(amount: number) =>
            formatCompactCurrency(amount, currencyCode)
          }
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              labelFormatter={(_, payload) => payload[0]?.payload.title}
              formatter={(amount, name) => (
                <TooltipRow
                  name={name as ChartSeries}
                  value={formatCurrency(Number(amount), currencyCode)}
                />
              )}
            />
          }
        />
        {/* garis 0, supaya terlihat kalau saldonya minus */}
        {ticks[0] < 0 && <ReferenceLine y={0} />}
        {visibleSeries.map((name) =>
          renderSeries(type, name, data.length === 1),
        )}
      </ComposedChart>
    </ChartContainer>
  );
}

// isOnePoint: garis butuh minimal 2 titik, jadi 1 titik digambar sebagai bulatan
const renderSeries = (
  type: ChartType,
  name: ChartSeries,
  isOnePoint: boolean,
) => {
  const color = `var(--color-${name})`;

  // saldo bukan jumlah per hari, jadi di model batang tetap berupa garis
  if (type === "bar" && name !== "balance")
    return (
      <Bar
        key={name}
        dataKey={name}
        fill={color}
        radius={[4, 4, 0, 0]}
        maxBarSize={24}
      />
    );

  if (type !== "area")
    return (
      <Line
        key={name}
        dataKey={name}
        type="monotone"
        stroke={color}
        strokeWidth={2}
        dot={isOnePoint}
      />
    );

  return (
    <Area
      key={name}
      dataKey={name}
      type="monotone"
      stroke={color}
      strokeWidth={2}
      fill={color}
      fillOpacity={0.15}
      dot={isOnePoint}
    />
  );
};

interface TooltipRowProps {
  name: ChartSeries;
  value: string;
}

const TooltipRow = ({ name, value }: TooltipRowProps) => {
  return (
    <div className="flex flex-1 items-center gap-2">
      <span
        className="size-2.5 rounded-xs"
        style={{ backgroundColor: chartConfig[name].color }}
      />
      <span className="text-muted-foreground">{chartConfig[name].label}</span>
      <span className="ms-auto font-medium tabular-nums">{value}</span>
    </div>
  );
};
