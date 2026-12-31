import AccountCard from "@/components/molecules/account/account-card";
import DataContainer from "@/components/molecules/data-container.molecule";
import type { Accounts } from "@/lib/types/account.type";

interface AccountDataContainerProps {
  isLoading: boolean;
  isError: boolean;
  accountsData: Accounts[];
  onRetry: () => void;
}

export default function AccountDataContainer({
  isLoading,
  isError,
  accountsData,
  onRetry,
}: AccountDataContainerProps) {
  return (
    <DataContainer
      isLoading={isLoading}
      isError={isError}
      isEmpty={accountsData.length === 0}
      errorMessage="Your accounts couldn't be loaded."
      emptyMessage="No accounts found. Create one or change the filters."
      onRetry={onRetry}
    >
      {accountsData.map((item) => (
        <AccountCard key={item.id} data={item} />
      ))}
    </DataContainer>
  );
}
