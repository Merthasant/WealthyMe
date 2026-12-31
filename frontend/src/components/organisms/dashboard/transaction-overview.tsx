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
import type { Accounts } from "@/lib/types/account.type";
import type { ChartTransaction } from "@/lib/types/transaction.type";
import { getChartCurrency, getChartData } from "@/lib/utils/chart-data.utils";
import { formatCurrency } from "@/lib/utils/currency-format.utils";
import { Link } from "react-router-dom";

interface TransactionOverviewProps {
  transactions: ChartTransaction[];
  account: Accounts;
  from: string;
  to: string;
}

// ringkasan dan grafik satu account, sesuai rentang tanggalnya
export default function TransactionOverview({
  transactions,
  account,
  from,
  to,
}: TransactionOverviewProps) {
  const currencyCode = getChartCurrency(transactions, account.currencyCode);
  const data = getChartData(transactions, currencyCode, from, to);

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
          label="Income minus expense"
          value={formatCurrency(income - expense, currencyCode)}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Income and expense</CardTitle>
          <CardAction>
            <Button variant={"outline"} asChild>
              <Link
                to={`/dashboard/transactions?accountId=${account.id}&from=${from}&to=${to}`}
              >
                See transactions
              </Link>
            </Button>
          </CardAction>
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
          {currencyCode !== account.currencyCode && (
            <p className="mt-3 text-xs text-muted-foreground">
              Amounts are shown in {currencyCode}, because not all transactions
              use {account.currencyCode}.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
