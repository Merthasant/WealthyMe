import { DynamicIcon } from "@/components/dynamic-icon";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import type { TransactionIds, Transactions } from "@/lib/types/transaction.type";
import { cn } from "@/lib/utils";
import { getCategoryIcon } from "@/lib/utils/category-icon.utils";
import { getColorClass } from "@/lib/utils/color.utils";
import { formatCurrency } from "@/lib/utils/currency-format.utils";
import { format } from "date-fns";
import { ReceiptText } from "lucide-react";
import TagBadge from "../tag/tag-badge";
import DeleteTransactionBtn from "./delete-transaction-btn";
import EditTransactionBtn from "./edit-transaction-btn";

interface TransactionRowProps {
  data: Transactions;
  accountId: string;
  onDeleted: (ids: TransactionIds) => void;
}

export default function TransactionRow({
  data,
  accountId,
  onDeleted,
}: TransactionRowProps) {
  const { category } = data;
  const isIncome = data.type === "income";
  const amount = `${isIncome ? "+" : "-"}${formatCurrency(data.amount, data.currencyCode)}`;
  const amountColor = isIncome && "text-green-700 dark:text-green-400";
  const date = format(new Date(data.transactionAt), "d MMM yyyy, HH:mm");

  return (
    <TableRow>
      <TableCell className="w-full max-w-0">
        <div className="flex items-center gap-3">
          <DynamicIcon
            name={getCategoryIcon(category?.iconName ?? "")}
            className={cn(
              "min-w-9 min-h-9 text-white p-2 rounded-xl",
              category ? getColorClass(category.colorName) : "bg-gray-600",
            )}
          />
          <div className="min-w-0">
            <p className="text-sm font-bold truncate">
              {category?.name ?? "No category"}
            </p>
            {data.note && (
              <p className="text-muted-foreground truncate">{data.note}</p>
            )}
            {data.transactionTags.length > 0 && (
              <div className="flex flex-wrap gap-1 py-1">
                {data.transactionTags.map(({ tag }) => (
                  <TagBadge
                    key={tag.id}
                    name={tag.name}
                    colorName={tag.colorName}
                  />
                ))}
              </div>
            )}
            {/* di mobile kolom date disembunyikan */}
            <p className="text-muted-foreground truncate sm:hidden">{date}</p>
          </div>
        </div>
      </TableCell>
      <TableCell className="hidden sm:table-cell text-muted-foreground">
        {date}
      </TableCell>
      <TableCell
        className={cn(
          "hidden sm:table-cell text-right text-sm font-bold tabular-nums",
          amountColor,
        )}
      >
        {amount}
      </TableCell>
      <TableCell>
        {/* di mobile kolom amount disembunyikan, angkanya di atas tombol */}
        <p
          className={cn(
            "text-right text-sm font-bold tabular-nums sm:hidden",
            amountColor,
          )}
        >
          {amount}
        </p>
        <div className="flex justify-end">
          {data.receiptUrl && (
            <Button variant={"ghost"} size={"icon-lg"} asChild>
              <a
                href={data.receiptUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="View receipt"
              >
                <ReceiptText />
              </a>
            </Button>
          )}
          <EditTransactionBtn data={data} accountId={accountId} />
          <DeleteTransactionBtn
            ids={{ transactionId: data.id, accountId }}
            onDeleted={onDeleted}
          />
        </div>
      </TableCell>
    </TableRow>
  );
}
