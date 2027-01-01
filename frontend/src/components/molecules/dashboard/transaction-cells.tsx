import { DynamicIcon } from "@/components/dynamic-icon";
import TagBadge from "@/components/molecules/tag/tag-badge";
import { Button } from "@/components/ui/button";
import type { Transactions } from "@/lib/types/transaction.type";
import { cn } from "@/lib/utils";
import { getCategoryIcon } from "@/lib/utils/category-icon.utils";
import { getColorClass } from "@/lib/utils/color.utils";
import { formatCurrency } from "@/lib/utils/currency-format.utils";
import type { Column } from "@tanstack/react-table";
import { format } from "date-fns";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import type { TransactionTableFeatures } from "./transaction-columns";

// isi setiap kolom di tabel transaction dashboard

export const DateText = ({ date }: { date: number }) =>
  format(new Date(date), "d MMM yyyy");

interface SortHeaderProps {
  column: Column<TransactionTableFeatures, Transactions>;
  label: string;
}

// klik pertama dari yang terbesar atau terbaru, klik lagi untuk sebaliknya
export const SortHeader = ({ column, label }: SortHeaderProps) => {
  const sorted = column.getIsSorted();
  const Icon = !sorted ? ArrowUpDown : sorted === "asc" ? ArrowUp : ArrowDown;

  return (
    <Button
      type="button"
      variant={"ghost"}
      size={"sm"}
      className="-mx-2"
      onClick={() => column.toggleSorting(sorted !== "desc")}
    >
      {label}
      <Icon className={cn(!sorted && "text-muted-foreground")} />
    </Button>
  );
};

interface CellProps {
  data: Transactions;
}

export const CategoryCell = ({ data }: CellProps) => {
  const { category, note, transactionAt } = data;

  return (
    <div className="flex items-center gap-2">
      <DynamicIcon
        name={getCategoryIcon(category?.iconName ?? "")}
        className={cn(
          "min-w-7 min-h-7 text-white p-1.5 rounded-lg",
          getColorClass(category?.colorName ?? "gray"),
        )}
      />
      <div className="min-w-0">
        <p className="truncate">
          <span className="font-bold">{category?.name ?? "No category"}</span>
          {note && <span className="text-muted-foreground"> · {note}</span>}
        </p>
        {/* di mobile kolom date disembunyikan */}
        <p className="text-muted-foreground sm:hidden">
          <DateText date={transactionAt} />
        </p>
      </div>
    </div>
  );
};

// cukup satu tag, sisanya ada di popup detail
export const TagsCell = ({ data }: CellProps) => {
  const [first, ...others] = data.transactionTags;
  if (!first) return null;

  return (
    <div className="flex items-center gap-1">
      <TagBadge name={first.tag.name} colorName={first.tag.colorName} />
      {others.length > 0 && (
        <span className="text-muted-foreground">+{others.length}</span>
      )}
    </div>
  );
};

export const AmountCell = ({ data }: CellProps) => {
  const isIncome = data.type === "income";

  return (
    <span
      className={cn(
        "font-bold tabular-nums",
        isIncome && "text-green-700 dark:text-green-400",
      )}
    >
      {isIncome ? "+" : "-"}
      {formatCurrency(data.amount, data.currencyCode)}
    </span>
  );
};
