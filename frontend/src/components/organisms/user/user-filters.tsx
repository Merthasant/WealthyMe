import Filters from "@/components/molecules/filters.molecule";
import CreateUserBtn from "@/components/molecules/user/add-user-btn";
import type { BaseOptionParams } from "@/lib/types/options-param";

const sortByOptions = [
  { value: "createdAt", label: "created at" },
  { value: "updatedAt", label: "updated at" },
];

interface UserFiltersProps {
  optionParams: BaseOptionParams;
}

export default function UserFilters({ optionParams }: UserFiltersProps) {
  return (
    <Filters
      search={optionParams.search}
      searchPlaceholder="search name or email..."
      sortBy={optionParams.sortBy}
      sortByOptions={sortByOptions}
      sortOrder={optionParams.sortOrder}
    >
      <CreateUserBtn />
    </Filters>
  );
}
