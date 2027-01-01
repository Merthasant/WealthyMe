import CategoryChart from "@/components/molecules/dashboard/category-chart";
import ChartTable from "@/components/molecules/dashboard/chart-table";
import StatCard from "@/components/molecules/dashboard/stat-card";
import TransactionChart from "@/components/molecules/dashboard/transaction-chart";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { CurrencyCode } from "@/lib/types/account.type";
import type { ChartTransaction } from "@/lib/types/transaction.type";
import {
  getCategoryExpenses,
  getChartCurrency,
  getChartData,
} from "@/lib/utils/chart-data.utils";
import { formatCurrency } from "@/lib/utils/currency-format.utils";
import { Link } from "react-router-dom";

interface TransactionOverviewProps {
  transactions: ChartTransaction[];
  // kosong artinya semua account
  accountId?: string;
  // currency account, atau currency total balance kalau semua account
  baseCurrency: CurrencyCode;
  from: string;
  to: string;
}

// ringkasan dan grafik satu atau semua account, sesuai rentang tanggalnya
export default function TransactionOverview({
  transactions,
  accountId,
  baseCurrency,
  from,
  to,
}: TransactionOverviewProps) {
  const currencyCode = getChartCurrency(transactions, baseCurrency);
  const data = getChartData(transactions, currencyCode, from, to);
  const categoryExpenses = getCategoryExpenses(transactions, currencyCode);

  const income = data.reduce((total, item) => total + item.income, 0);
  const expense = data.reduce((total, item) => total + item.expense, 0);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Income" value={formatCurrency(income, currencyCode)} />
        <StatCard
          label="Expense"
          value={formatCurrency(expense, currencyCode)}
        />
        <StatCard
          label="Balance"
          value={formatCurrency(income - expense, currencyCode)}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Income and expense</CardTitle>
          {/* halaman transactions hanya bisa menampilkan satu account */}
          {accountId && (
            <CardAction>
              <Button variant={"outline"} asChild>
                <Link
                  to={`/dashboard/transactions?accountId=${accountId}&from=${from}&to=${to}`}
                >
                  See transactions
                </Link>
              </Button>
            </CardAction>
          )}
        </CardHeader>
        <CardContent>
          {data.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted-foreground">
              No transactions in these dates.
            </p>
          ) : (
            <>
              <TransactionChart data={data} currencyCode={currencyCode} />
              <ChartTable data={data} currencyCode={currencyCode} />
            </>
          )}
          {currencyCode !== baseCurrency && (
            <p className="mt-3 text-xs text-muted-foreground">
              Amounts are shown in {currencyCode}, because not all transactions
              use {baseCurrency}.
            </p>
          )}
        </CardContent>
      </Card>

      {categoryExpenses.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Expense by category</CardTitle>
          </CardHeader>
          <CardContent>
            <CategoryChart
              data={categoryExpenses}
              currencyCode={currencyCode}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
