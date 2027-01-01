import ChartSeriesToggle from "@/components/molecules/dashboard/chart-series-toggle";
import ChartTypeTabs from "@/components/molecules/dashboard/chart-type-tabs";
import StatCard from "@/components/molecules/dashboard/stat-card";
import TransactionChart from "@/components/molecules/dashboard/transaction-chart";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useChartSeries } from "@/hooks/use-chart-series";
import { useChartType } from "@/hooks/use-chart-type";
import type { CurrencyCode } from "@/lib/types/account.type";
import type { TransactionChartData } from "@/lib/types/transaction.type";
import { cn } from "@/lib/utils";
import { getChartCurrency, getChartData } from "@/lib/utils/chart-data.utils";
import { formatCurrency } from "@/lib/utils/currency-format.utils";
import BreakdownCard from "./breakdown-card";

interface TransactionOverviewProps {
  chartData: TransactionChartData;
  // kosong artinya semua account
  accountId?: string;
  // saldo sebenarnya, tidak mengikuti tanggal yang dipilih
  balance: number;
  // currency account, atau currency total balance kalau semua account
  baseCurrency: CurrencyCode;
  from: string;
  to: string;
  // data yang baru sedang diambil, yang lama tampil redup
  isUpdating: boolean;
}

// ringkasan dan grafik satu atau semua account, sesuai rentang tanggalnya
// isinya langsung menempati grid 3 kolom di halaman dashboard
export default function TransactionOverview({
  chartData,
  accountId,
  balance,
  baseCurrency,
  from,
  to,
  isUpdating,
}: TransactionOverviewProps) {
  const [chartType, setChartType] = useChartType();
  const [visibleSeries, toggleSeries] = useChartSeries();
  const { transactions, endBalance, endBalanceInIdr } = chartData;

  const currencyCode = getChartCurrency(transactions, baseCurrency);
  const data = getChartData(
    transactions,
    currencyCode,
    currencyCode === baseCurrency ? endBalance : endBalanceInIdr,
    from,
    to,
  );

  const income = data.reduce((total, item) => total + item.income, 0);
  const expense = data.reduce((total, item) => total + item.expense, 0);

  const fadeClass = cn("transition-opacity", isUpdating && "opacity-50");

  return (
    <>
      <div
        className={cn(
          "grid grid-cols-2 gap-4 xl:col-span-3 xl:grid-cols-4 one-screen:gap-3",
          fadeClass,
        )}
      >
        <StatCard
          label={accountId ? "Balance" : "Total balance"}
          value={formatCurrency(balance, baseCurrency)}
        />
        <StatCard label="Income" value={formatCurrency(income, currencyCode)} />
        <StatCard
          label="Expense"
          value={formatCurrency(expense, currencyCode)}
        />
        <StatCard
          label="Net"
          value={formatCurrency(income - expense, currencyCode)}
        />
      </div>

      <Card className={cn("xl:col-span-2", fadeClass)}>
        <CardHeader>
          <CardTitle>Cash flow</CardTitle>
          <CardAction>
            <ChartTypeTabs value={chartType} onChange={setChartType} />
          </CardAction>
        </CardHeader>
        <CardContent className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          {data.length === 0 ? (
            <EmptyText>No transactions in these dates.</EmptyText>
          ) : (
            <>
              <ChartSeriesToggle
                visibleSeries={visibleSeries}
                onToggle={toggleSeries}
              />
              <TransactionChart
                type={chartType}
                visibleSeries={visibleSeries}
                data={data}
                currencyCode={currencyCode}
              />
            </>
          )}
          {currencyCode !== baseCurrency && (
            <p className="mt-1 text-xs text-muted-foreground">
              Amounts are shown in {currencyCode}, because not all transactions
              use {baseCurrency}.
            </p>
          )}
        </CardContent>
      </Card>

      <BreakdownCard
        transactions={transactions}
        income={income}
        expense={expense}
        currencyCode={currencyCode}
        className={fadeClass}
      />
    </>
  );
}

const EmptyText = ({ children }: { children: string }) => {
  return (
    <p className="py-16 text-center text-sm text-muted-foreground one-screen:py-8">
      {children}
    </p>
  );
};
