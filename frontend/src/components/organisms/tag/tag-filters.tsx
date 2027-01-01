import Filters from "@/components/molecules/filters.molecule";
import CreateTagBtn from "@/components/molecules/tag/add-tag-btn";
import type { BaseOptionParams } from "@/lib/types/options-param";

const sortByOptions = [
  { value: "createdAt", label: "created at" },
  { value: "updatedAt", label: "updated at" },
];

interface TagFiltersProps {
  optionParams: BaseOptionParams;
}

export default function TagFilters({ optionParams }: TagFiltersProps) {
  return (
    <Filters
      search={optionParams.search}
      searchPlaceholder="search tag..."
      sortBy={optionParams.sortBy}
      sortByOptions={sortByOptions}
      sortOrder={optionParams.sortOrder}
    >
      <CreateTagBtn />
    </Filters>
  );
}
