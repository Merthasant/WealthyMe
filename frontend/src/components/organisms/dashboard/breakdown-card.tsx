import BreakdownChart from "@/components/molecules/dashboard/breakdown-chart";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { CurrencyCode } from "@/lib/types/account.type";
import type {
  ChartTransaction,
  TransactionType,
} from "@/lib/types/transaction.type";
import { getBreakdown, type BreakdownGroup } from "@/lib/utils/chart-data.utils";
import { useState } from "react";

interface BreakdownCardProps {
  transactions: ChartTransaction[];
  // total sebenarnya di rentang tanggal yang dipilih
  income: number;
  expense: number;
  currencyCode: CurrencyCode;
  className?: string;
}

// donat income atau expense, dikelompokkan per category atau tag
export default function BreakdownCard({
  transactions,
  income,
  expense,
  currencyCode,
  className,
}: BreakdownCardProps) {
  const [type, setType] = useState<TransactionType>("expense");
  const [group, setGroup] = useState<BreakdownGroup>("category");

  const data = getBreakdown(transactions, currencyCode, type, group);
  const total = type === "income" ? income : expense;

  // transaksi dengan beberapa tag dihitung di setiap tag nya
  const sum = data.reduce((result, item) => result + item.amount, 0);
  const isCountedTwice = sum > total;

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Breakdown</CardTitle>
        {isCountedTwice && (
          <CardAction className="text-xs text-muted-foreground">
            Counted in each tag, so over 100%
          </CardAction>
        )}
        <div className="col-span-full flex flex-wrap gap-2">
          <Tabs
            value={type}
            onValueChange={(value) => setType(value as TransactionType)}
          >
            <TabsList aria-label="Transaction type">
              <TabsTrigger value="expense">Expense</TabsTrigger>
              <TabsTrigger value="income">Income</TabsTrigger>
            </TabsList>
          </Tabs>
          <Tabs
            value={group}
            onValueChange={(value) => setGroup(value as BreakdownGroup)}
          >
            <TabsList aria-label="Group by">
              <TabsTrigger value="category">Category</TabsTrigger>
              <TabsTrigger value="tag">Tag</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </CardHeader>
      {/* satu layar: ukuran donat mengikuti tinggi kartunya */}
      <CardContent className="@container min-h-0 flex-1 one-screen:[container-type:size]">
        {data.length === 0 ? (
          <p className="py-16 text-center text-sm text-muted-foreground one-screen:py-6">
            No {type} in these dates.
          </p>
        ) : (
          <BreakdownChart
            data={data}
            total={total}
            currencyCode={currencyCode}
          />
        )}
      </CardContent>
    </Card>
  );
}
