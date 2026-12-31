import NoAccount from "@/components/molecules/account/no-account";
import TransactionOverview from "@/components/organisms/dashboard/transaction-overview";
import TransactionScope from "@/components/organisms/transaction/transaction-scope";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTransactionScope } from "@/hooks/use-transaction-scope";
import { useGetTransactionChart } from "@/lib/queries/transaction.query";
import { cn } from "@/lib/utils";
import { toEndOfDay, toStartOfDay } from "@/lib/utils/date-input.utils";
import { keepPreviousData } from "@tanstack/react-query";

export default function DashboardPage() {
  const { accountQuery, accounts, account, from, to } = useTransactionScope();

  // get data grafik, menunggu account nya ada dulu
  const chartQuery = useGetTransactionChart({
    optionParams: {
      accountId: account?.id ?? "",
      type: "all",
      from_date: toStartOfDay(from),
      to_date: toEndOfDay(to),
    },
    // grafik lama tetap tampil selama data yang baru diambil
    queryConfig: { enabled: !!account, placeholderData: keepPreviousData },
  });

  if (accountQuery.isSuccess && !account) return <NoAccount />;

  if (accountQuery.isError || chartQuery.isError)
    return (
      <section className="flex flex-col items-center gap-3 py-16 text-sm">
        <p>Your dashboard couldn't be loaded.</p>
        <Button
          type="button"
          variant={"outline"}
          onClick={() =>
            accountQuery.isError ? accountQuery.refetch() : chartQuery.refetch()
          }
        >
          Try again
        </Button>
      </section>
    );

  return (
    <section className="flex flex-col px-4 pb-6">
      {account && (
        <TransactionScope
          accounts={accounts}
          account={account}
          from={from}
          to={to}
        />
      )}

      {account && chartQuery.data ? (
        <div
          className={cn(
            "transition-opacity",
            chartQuery.isPlaceholderData && "opacity-50",
          )}
        >
          <TransactionOverview
            transactions={chartQuery.data.data ?? []}
            account={account}
            from={from}
            to={to}
          />
        </div>
      ) : (
        <Skeleton className="h-96" />
      )}
    </section>
  );
}
