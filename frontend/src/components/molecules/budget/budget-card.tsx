import { DynamicIcon } from "@/components/dynamic-icon";
import { Card, CardContent } from "@/components/ui/card";
import type { Budgets } from "@/lib/types/budget.type";
import { cn } from "@/lib/utils";
import { getCategoryIcon } from "@/lib/utils/category-icon.utils";
import { getColorClass } from "@/lib/utils/color.utils";
import DeleteBudgetBtn from "./delete-budget-btn";
import EditBudgetBtn from "./edit-budget-btn";
import HealthBar from "./health-bar";

interface BudgetCardProps {
  data: Budgets;
  // di dashboard tombol edit dan hapus tidak ditampilkan
  hideActions?: boolean;
}

export default function BudgetCard({
  data,
  hideActions = false,
}: BudgetCardProps) {
  return (
    <Card className="h-fit">
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <DynamicIcon
            name={getCategoryIcon(data.category.iconName)}
            className={cn(
              "min-w-10 min-h-10 text-white p-2 rounded-xl",
              getColorClass(data.colorName),
            )}
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold truncate">{data.name}</p>
            <p className="text-muted-foreground truncate">
              {data.category.name}
            </p>
          </div>
          {!hideActions && (
            <div className="flex">
              <EditBudgetBtn data={data} />
              <DeleteBudgetBtn data={data} />
            </div>
          )}
        </div>

        <HealthBar data={data} />

        {!hideActions && data.note && (
          <p className="text-sm text-muted-foreground wrap-break-word">
            {data.note}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
