import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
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
  XAxis,
  YAxis,
} from "recharts";

// nama dan warna income dan expense, dipakai juga oleh legend dan tooltip
const chartConfig = {
  income: { label: "Income", color: "var(--income)" },
  expense: { label: "Expense", color: "var(--expense)" },
} satisfies ChartConfig;

// urutan di grafik, legend dan tooltip
const seriesList = ["income", "expense"] as const;
type SeriesName = (typeof seriesList)[number];

interface TransactionChartProps {
  type: ChartType;
  data: ChartItem[];
  currencyCode: CurrencyCode;
}

// grafik income dan expense, modelnya batang, garis atau area
export default function TransactionChart({
  type,
  data,
  currencyCode,
}: TransactionChartProps) {
  const ticks = getChartTicks(
    Math.max(...data.flatMap((item) => [item.income, item.expense])),
  );

  return (
    <ChartContainer
      config={chartConfig}
      // satu layar: tingginya mengisi sisa kartu
      className="mb-3 aspect-auto h-72 w-full one-screen:mb-1 one-screen:h-auto one-screen:min-h-32 one-screen:flex-1"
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
          domain={[0, ticks[ticks.length - 1]]}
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
                  name={name as SeriesName}
                  value={formatCurrency(Number(amount), currencyCode)}
                />
              )}
            />
          }
        />
        {/* itemSorter null: urutannya sama dengan seriesList, bukan abjad */}
        <ChartLegend
          verticalAlign="top"
          itemSorter={null}
          content={<ChartLegendContent className="justify-start" />}
        />
        {seriesList.map((name) => renderSeries(type, name, data.length === 1))}
      </ComposedChart>
    </ChartContainer>
  );
}

// isOnePoint: garis butuh minimal 2 titik, jadi 1 titik digambar sebagai bulatan
const renderSeries = (
  type: ChartType,
  name: SeriesName,
  isOnePoint: boolean,
) => {
  const color = `var(--color-${name})`;

  if (type === "bar")
    return (
      <Bar
        key={name}
        dataKey={name}
        fill={color}
        radius={[4, 4, 0, 0]}
        maxBarSize={24}
      />
    );

  if (type === "line")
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
  name: SeriesName;
  value: string;
}

const TooltipRow = ({ name, value }: TooltipRowProps) => {
  return (
    <div className="flex flex-1 items-center gap-2">
      <span
        className="size-2.5 rounded-[2px]"
        style={{ backgroundColor: chartConfig[name].color }}
      />
      <span className="text-muted-foreground">{chartConfig[name].label}</span>
      <span className="ms-auto font-medium tabular-nums">{value}</span>
    </div>
  );
};
