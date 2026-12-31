import Filters from "@/components/molecules/filters.molecule";
import CreateTransactionBtn from "@/components/molecules/transaction/add-transaction-btn";
import type { Accounts } from "@/lib/types/account.type";
import type { TransactionOptionParams } from "@/lib/types/options-param";

const sortByOptions = [
  { value: "transactionAt", label: "date" },
  { value: "amount", label: "amount" },
  { value: "createdAt", label: "created at" },
  { value: "updatedAt", label: "updated at" },
];

const typeOptions = [
  { value: "all", label: "all" },
  { value: "income", label: "income" },
  { value: "expense", label: "expense" },
];

interface TransactionFiltersProps {
  optionParams: TransactionOptionParams;
  account: Accounts;
}

export default function TransactionFilters({
  optionParams,
  account,
}: TransactionFiltersProps) {
  return (
    <Filters
      search={optionParams.search}
      searchPlaceholder="search note..."
      sortBy={optionParams.sortBy}
      sortByOptions={sortByOptions}
      sortOrder={optionParams.sortOrder}
      type={optionParams.type}
      typeOptions={typeOptions}
    >
      <CreateTransactionBtn account={account} />
    </Filters>
  );
}
