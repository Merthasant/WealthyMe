import BudgetCard from "@/components/molecules/budget/budget-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetAllBudget } from "@/lib/queries/budget.query";
import type { Budgets } from "@/lib/types/budget.type";
import { getSpentPercent } from "@/lib/utils/budget-health.utils";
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
    <section className="flex flex-col gap-4 pt-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-medium">Budgets this month</h2>
        <Button variant={"outline"} asChild>
          <Link to="/dashboard/budgets">See budgets</Link>
        </Button>
      </div>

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

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {budgets.map((budget) => (
          <BudgetCard key={budget.id} data={budget} hideActions />
        ))}
      </div>
    </section>
  );
}
