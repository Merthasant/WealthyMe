import AccountCard from "@/components/molecules/account/account-card";
import AccountsDataBox from "@/components/molecules/account/accounts-data-box";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Accounts } from "@/lib/types/account.type";
import type { ChildrenProps } from "@/lib/types/components.type";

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
  if (isLoading)
    return (
      <DataContainer>
        <AccountsDataBox>
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-44" />
          ))}
        </AccountsDataBox>
      </DataContainer>
    );

  if (isError)
    return (
      <DataContainer>
        <div className="flex flex-col items-center gap-3 py-16 text-sm">
          <p>Your accounts couldn't be loaded.</p>
          <Button type="button" variant={"outline"} onClick={onRetry}>
            Try again
          </Button>
        </div>
      </DataContainer>
    );

  if (accountsData.length === 0)
    return (
      <DataContainer>
        <p className="py-16 text-center text-sm text-muted-foreground">
          No accounts found. Create one or change the filters.
        </p>
      </DataContainer>
    );

  return (
    <DataContainer>
      <AccountsDataBox>
        {accountsData.map((item) => (
          <AccountCard key={item.id} data={item} />
        ))}
      </AccountsDataBox>
    </DataContainer>
  );
}

const DataContainer = ({ children }: ChildrenProps) => {
  return (
    <section className="group-has-data-[collapsible=icon]/sidebar-wrapper:min-h-[79vh] min-h-[76vh] px-4 py-6 overflow-y-auto scrollbar-thin scrollbar-thumb-rounded scrollbar-thumb-primary/20 scrollbar-track-transparent">
      {children}
    </section>
  );
};
