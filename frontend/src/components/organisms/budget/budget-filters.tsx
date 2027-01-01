import Filters from "@/components/molecules/filters.molecule";
import CreateBudgetBtn from "@/components/molecules/budget/add-budget-btn";
import type { BaseOptionParams } from "@/lib/types/options-param";

const sortByOptions = [
  { value: "createdAt", label: "created at" },
  { value: "updatedAt", label: "updated at" },
];

interface BudgetFiltersProps {
  optionParams: BaseOptionParams;
}

export default function BudgetFilters({ optionParams }: BudgetFiltersProps) {
  return (
    <Filters
      search={optionParams.search}
      searchPlaceholder="search budget or category..."
      sortBy={optionParams.sortBy}
      sortByOptions={sortByOptions}
      sortOrder={optionParams.sortOrder}
    >
      <CreateBudgetBtn />
    </Filters>
  );
}
