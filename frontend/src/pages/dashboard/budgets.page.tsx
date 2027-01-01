import Pagination from "@/components/molecules/pagination.molecule";
import BudgetDataContainer from "@/components/organisms/budget/budget-data-container";
import BudgetFilters from "@/components/organisms/budget/budget-filters";
import { useGetAllBudget } from "@/lib/queries/budget.query";
import {
  getNumberParam,
  getSortByParam,
  getSortOrderParam,
} from "@/lib/utils/get-params.utils";
import { useSearchParams } from "react-router-dom";

export default function BudgetsPage() {
  const [searchParams] = useSearchParams();

  // query params
  const page = getNumberParam(searchParams, "page", 1);
  const limit = getNumberParam(searchParams, "limit", 25);
  const search = searchParams.get("search") ?? "";
  const sortBy = getSortByParam(searchParams, "updatedAt");
  const sortOrder = getSortOrderParam(searchParams, "desc");

  const optionParams = { page, limit, search, sortBy, sortOrder };

  // get all budgets data
  const { data, isLoading, isError, refetch } = useGetAllBudget({
    optionParams,
  });

  return (
    <section className="flex flex-col px-4 divide-y divide-accent group-has-data-[collapsible=icon]/sidebar-wrapper:py-4">
      <BudgetFilters optionParams={optionParams} />

      <BudgetDataContainer
        budgetsData={data?.data ?? []}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
      />

      <Pagination
        page={page}
        limit={limit}
        totalPages={data?.meta?.totalPages ?? 1}
      />
    </section>
  );
}
