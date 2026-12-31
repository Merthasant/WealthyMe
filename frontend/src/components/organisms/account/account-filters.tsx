import CreateAccountBtn from "@/components/molecules/account/add-account-btn";
import Filters from "@/components/molecules/filters.molecule";
import type { AccountOptionParams } from "@/lib/types/options-param";

const sortByOptions = [
  { value: "balance", label: "balance" },
  { value: "createdAt", label: "created at" },
  { value: "updatedAt", label: "updated at" },
];

const typeOptions = [
  { value: "all", label: "all" },
  { value: "cash", label: "cash" },
  { value: "e_wallet", label: "e wallet" },
  { value: "bank", label: "bank" },
  { value: "investment", label: "investment" },
];

interface AccountFiltersProps {
  optionParams: AccountOptionParams;
}

export default function AccountFilters({ optionParams }: AccountFiltersProps) {
  return (
    <Filters
      search={optionParams.search}
      searchPlaceholder="search account..."
      sortBy={optionParams.sortBy}
      sortByOptions={sortByOptions}
      sortOrder={optionParams.sortOrder}
      type={optionParams.type}
      typeOptions={typeOptions}
    >
      <CreateAccountBtn />
    </Filters>
  );
}
