import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import type { CurrencyCode } from "@/lib/types/account.type";
import { getChartTicks, type ChartItem } from "@/lib/utils/chart-data.utils";
import {
  formatCompactCurrency,
  formatCurrency,
} from "@/lib/utils/currency-format.utils";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

// nama dan warna setiap batang, dipakai juga oleh legend dan tooltip
const chartConfig = {
  income: { label: "Income", color: "var(--income)" },
  expense: { label: "Expense", color: "var(--expense)" },
} satisfies ChartConfig;

interface TransactionChartProps {
  data: ChartItem[];
  currencyCode: CurrencyCode;
}

// grafik batang income dan expense
export default function TransactionChart({
  data,
  currencyCode,
}: TransactionChartProps) {
  const ticks = getChartTicks(
    Math.max(...data.flatMap((item) => [item.income, item.expense])),
  );

  return (
    <ChartContainer config={chartConfig} className="mb-3 aspect-auto h-72 w-full xl:h-96">
      <BarChart data={data} barGap={2}>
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
                  name={name as keyof typeof chartConfig}
                  value={formatCurrency(Number(amount), currencyCode)}
                />
              )}
            />
          }
        />
        {/* itemSorter null: urutannya sama dengan Bar di bawah, bukan abjad */}
        <ChartLegend
          verticalAlign="top"
          itemSorter={null}
          content={<ChartLegendContent className="justify-start" />}
        />
        <Bar
          dataKey="income"
          fill="var(--color-income)"
          radius={[4, 4, 0, 0]}
          maxBarSize={24}
        />
        <Bar
          dataKey="expense"
          fill="var(--color-expense)"
          radius={[4, 4, 0, 0]}
          maxBarSize={24}
        />
      </BarChart>
    </ChartContainer>
  );
}

interface TooltipRowProps {
  name: keyof typeof chartConfig;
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
