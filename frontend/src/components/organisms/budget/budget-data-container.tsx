import BudgetCard from "@/components/molecules/budget/budget-card";
import DataContainer from "@/components/molecules/data-container.molecule";
import type { Budgets } from "@/lib/types/budget.type";

interface BudgetDataContainerProps {
  isLoading: boolean;
  isError: boolean;
  budgetsData: Budgets[];
  onRetry: () => void;
}

export default function BudgetDataContainer({
  isLoading,
  isError,
  budgetsData,
  onRetry,
}: BudgetDataContainerProps) {
  return (
    <DataContainer
      isLoading={isLoading}
      isError={isError}
      isEmpty={budgetsData.length === 0}
      errorMessage="Your budgets couldn't be loaded."
      emptyMessage="No budgets found. Create one or change the filters."
      onRetry={onRetry}
    >
      {budgetsData.map((item) => (
        <BudgetCard key={item.id} data={item} />
      ))}
    </DataContainer>
  );
}
