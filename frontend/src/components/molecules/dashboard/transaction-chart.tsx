import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { CurrencyCode } from "@/lib/types/account.type";
import { getChartTicks, type ChartItem } from "@/lib/utils/chart-data.utils";
import {
  formatCompactCurrency,
  formatCurrency,
} from "@/lib/utils/currency-format.utils";

const MAX_LABELS = 6; // tulisan di bawah grafik, supaya tidak bertumpuk

interface TransactionChartProps {
  data: ChartItem[];
  currencyCode: CurrencyCode;
}

// grafik batang income dan expense, dibuat dari div biasa tanpa library
export default function TransactionChart({
  data,
  currencyCode,
}: TransactionChartProps) {
  const ticks = getChartTicks(
    Math.max(...data.flatMap((item) => [item.income, item.expense])),
  );
  const top = ticks[ticks.length - 1];
  const labelEvery = Math.ceil(data.length / MAX_LABELS);

  const toPercent = (amount: number) => `${(amount / top) * 100}%`;

  return (
    <TooltipProvider>
      {/* keterangan warna */}
      <div className="flex gap-4 text-xs text-muted-foreground">
        <Legend colorClass="bg-income" label="Income" />
        <Legend colorClass="bg-expense" label="Expense" />
      </div>

      <div className="mt-5 mb-7 flex gap-2">
        {/* angka di kiri, yang terpanjang menentukan lebarnya */}
        <div className="flex h-64 flex-col-reverse justify-between text-right text-xs text-muted-foreground tabular-nums">
          {ticks.map((tick) => (
            <span key={tick} className="flex h-0 items-center justify-end">
              {formatCompactCurrency(tick, currencyCode)}
            </span>
          ))}
        </div>

        <div className="relative h-64 min-w-0 flex-1">
          {/* garis mendatar */}
          {ticks.map((tick) => (
            <div
              key={tick}
              className="absolute inset-x-0 border-t"
              style={{ bottom: toPercent(tick) }}
            />
          ))}

          <div className="absolute inset-0 flex">
            {data.map((item, index) => (
              <Tooltip key={item.key}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-label={`${item.title}: income ${formatCurrency(item.income, currencyCode)}, expense ${formatCurrency(item.expense, currencyCode)}`}
                    className="relative flex h-full min-w-0 flex-1 items-end justify-center gap-0.5 rounded-sm outline-none hover:bg-foreground/5 focus-visible:bg-foreground/10"
                  >
                    <span
                      className="w-2/5 max-w-6 rounded-t-[4px] bg-income"
                      style={{ height: toPercent(item.income) }}
                    />
                    <span
                      className="w-2/5 max-w-6 rounded-t-[4px] bg-expense"
                      style={{ height: toPercent(item.expense) }}
                    />
                    {index % labelEvery === 0 && (
                      <span className="absolute top-full left-1/2 mt-2 -translate-x-1/2 text-xs whitespace-nowrap text-muted-foreground">
                        {item.label}
                      </span>
                    )}
                  </button>
                </TooltipTrigger>
                <TooltipContent className="flex-col items-start">
                  <p>{item.title}</p>
                  <TooltipRow
                    colorClass="bg-income"
                    label="Income"
                    value={formatCurrency(item.income, currencyCode)}
                  />
                  <TooltipRow
                    colorClass="bg-expense"
                    label="Expense"
                    value={formatCurrency(item.expense, currencyCode)}
                  />
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}

interface LegendProps {
  colorClass: string;
  label: string;
}

const Legend = ({ colorClass, label }: LegendProps) => {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`size-2.5 rounded-[3px] ${colorClass}`} />
      {label}
    </span>
  );
};

const TooltipRow = ({
  colorClass,
  label,
  value,
}: LegendProps & { value: string }) => {
  return (
    <p className="flex items-center gap-1.5">
      <span className={`h-0.5 w-3 ${colorClass}`} />
      <span className="font-bold">{value}</span>
      {label}
    </p>
  );
};
