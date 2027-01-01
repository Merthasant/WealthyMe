import { DynamicIcon } from "@/components/dynamic-icon";
import HealthBar from "@/components/molecules/budget/health-bar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetAllBudget } from "@/lib/queries/budget.query";
import type { Budgets } from "@/lib/types/budget.type";
import { cn } from "@/lib/utils";
import { getSpentPercent } from "@/lib/utils/budget-health.utils";
import { getCategoryIcon } from "@/lib/utils/category-icon.utils";
import { getColorClass } from "@/lib/utils/color.utils";
import { Link } from "react-router-dom";

const getPercent = (budget: Budgets) =>
  getSpentPercent(budget.spentAmount, budget.limitAmount);

// semua budget bulan ini, tidak mengikuti pilihan account dan tanggal di dashboard
export default function BudgetOverview() {
  const { data, isLoading, isError, refetch } = useGetAllBudget({
    optionParams: {
      page: 1,
      limit: 100,
      search: "",
      sortBy: "createdAt",
      sortOrder: "asc",
    },
  });

  // yang paling hampir habis ditampilkan duluan
  const budgets = [...(data?.data ?? [])].sort(
    (a, b) => getPercent(b) - getPercent(a),
  );

  return (
    <Card>
      <CardHeader className="items-center">
        <CardTitle>Budgets this month</CardTitle>
        <CardAction>
          <Button variant={"outline"} size={"sm"} asChild>
            <Link to="/dashboard/budgets">See budgets</Link>
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent className="min-h-0 flex-1 overflow-y-auto">
        {isLoading && <Skeleton className="h-36" />}

        {isError && (
          <div className="flex flex-col items-center gap-3 py-8 text-sm">
            <p>Your budgets couldn't be loaded.</p>
            <Button type="button" variant={"outline"} onClick={() => refetch()}>
              Try again
            </Button>
          </div>
        )}

        {data && budgets.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">
            You have no budget yet.
          </p>
        )}

        <ul className="flex flex-col gap-4">
          {budgets.map((budget) => (
            <li key={budget.id} className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <DynamicIcon
                  name={getCategoryIcon(budget.category.iconName)}
                  className={cn(
                    "min-w-6 min-h-6 text-white p-1 rounded-md",
                    getColorClass(budget.colorName),
                  )}
                />
                <p className="truncate text-sm font-bold">{budget.name}</p>
              </div>
              <HealthBar data={budget} />
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
