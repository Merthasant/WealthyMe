import { DynamicIcon } from "@/components/dynamic-icon";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ChartTransaction } from "@/lib/types/transaction.type";
import { cn } from "@/lib/utils";
import { getCategoryIcon } from "@/lib/utils/category-icon.utils";
import { getColorClass } from "@/lib/utils/color.utils";
import { formatCurrency } from "@/lib/utils/currency-format.utils";
import { format } from "date-fns";
import { Link } from "react-router-dom";

const MAX_ITEMS = 5;

interface RecentTransactionsProps {
  // urut dari yang paling lama
  transactions: ChartTransaction[];
  // kosong artinya semua account
  accountId?: string;
  from: string;
  to: string;
}

// transaksi terakhir sesuai account dan tanggal yang dipilih
export default function RecentTransactions({
  transactions,
  accountId,
  from,
  to,
}: RecentTransactionsProps) {
  const recent = transactions.slice(-MAX_ITEMS).reverse();
  if (recent.length === 0) return null;

  // halaman transactions hanya bisa menampilkan satu account
  const getTransactionsUrl = (id: string) =>
    `/dashboard/transactions?accountId=${id}&from=${from}&to=${to}`;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent transactions</CardTitle>
        {accountId && (
          <CardAction>
            <Button variant={"outline"} asChild>
              <Link to={getTransactionsUrl(accountId)}>See transactions</Link>
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        <ul className="divide-y">
          {recent.map(({ category, account, ...item }) => (
            <li key={item.id}>
              <Link
                to={getTransactionsUrl(account.id)}
                className="flex items-center gap-3 rounded-lg py-3 outline-none hover:bg-muted/50 focus-visible:bg-muted"
              >
                <DynamicIcon
                  name={getCategoryIcon(category?.iconName ?? "")}
                  className={cn(
                    "min-w-9 min-h-9 text-white p-2 rounded-xl",
                    getColorClass(category?.colorName ?? "gray"),
                  )}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold truncate">
                    {category?.name ?? "No category"}
                  </p>
                  <p className="text-muted-foreground truncate">
                    {format(new Date(item.transactionAt), "d MMM yyyy")} ·{" "}
                    {account.name}
                    {item.note && ` · ${item.note}`}
                  </p>
                </div>
                <p
                  className={cn(
                    "text-sm font-bold tabular-nums",
                    item.type === "income" &&
                      "text-green-700 dark:text-green-400",
                  )}
                >
                  {item.type === "income" ? "+" : "-"}
                  {formatCurrency(item.amount, item.currencyCode)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
