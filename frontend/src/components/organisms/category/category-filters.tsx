import CreateCategoryBtn from "@/components/molecules/category/add-category-btn";
import Filters from "@/components/molecules/filters.molecule";
import type { CategoryOptionParams } from "@/lib/types/options-param";

const sortByOptions = [
  { value: "createdAt", label: "created at" },
  { value: "updatedAt", label: "updated at" },
];

const typeOptions = [
  { value: "all", label: "all" },
  { value: "income", label: "income" },
  { value: "expense", label: "expense" },
];

interface CategoryFiltersProps {
  optionParams: CategoryOptionParams;
}

export default function CategoryFilters({
  optionParams,
}: CategoryFiltersProps) {
  return (
    <Filters
      search={optionParams.search}
      searchPlaceholder="search category..."
      sortBy={optionParams.sortBy}
      sortByOptions={sortByOptions}
      sortOrder={optionParams.sortOrder}
      type={optionParams.type}
      typeOptions={typeOptions}
    >
      <CreateCategoryBtn />
    </Filters>
  );
}
