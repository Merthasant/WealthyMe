import NoAccount from "@/components/molecules/account/no-account";
import BudgetOverview from "@/components/organisms/dashboard/budget-overview";
import TransactionOverview from "@/components/organisms/dashboard/transaction-overview";
import TransactionTable from "@/components/organisms/dashboard/transaction-table";
import TransactionScope from "@/components/organisms/transaction/transaction-scope";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTransactionScope } from "@/hooks/use-transaction-scope";
import { useGetAccountSummary } from "@/lib/queries/account.query";
import { useGetTransactionChart } from "@/lib/queries/transaction.query";
import { toEndOfDay, toStartOfDay } from "@/lib/utils/date-input.utils";
import { keepPreviousData } from "@tanstack/react-query";

export default function DashboardPage() {
  // belum ada account yang dipilih, yang ditampilkan semua account
  const { accountQuery, accounts, selectedAccount, from, to } =
    useTransactionScope();
  const hasAccount = accounts.length > 0;

  // get total balance semua account
  const summaryQuery = useGetAccountSummary();
  const summary = summaryQuery.data?.data;

  // balance account yang dipilih, atau total semua account
  const balance = selectedAccount?.balance ?? summary?.totalBalance;
  const baseCurrency = selectedAccount?.currencyCode ?? summary?.currencyCode;

  // get data grafik, menunggu account nya ada dulu
  const chartQuery = useGetTransactionChart({
    optionParams: {
      accountId: selectedAccount?.id,
      type: "all",
      from_date: toStartOfDay(from),
      to_date: toEndOfDay(to),
    },
    // grafik lama tetap tampil selama data yang baru diambil
    queryConfig: { enabled: hasAccount, placeholderData: keepPreviousData },
  });

  if (accountQuery.isSuccess && !hasAccount) return <NoAccount />;

  const failedQuery = [accountQuery, summaryQuery, chartQuery].find(
    (query) => query.isError,
  );

  if (failedQuery)
    return (
      <section className="flex flex-col items-center gap-3 py-16 text-sm">
        <p>Your dashboard couldn't be loaded.</p>
        <Button
          type="button"
          variant={"outline"}
          onClick={() => failedQuery.refetch()}
        >
          Try again
        </Button>
      </section>
    );

  return (
    // satu layar: tingginya sisa layar setelah header (4rem, atau 3rem kalau sidebar ditutup)
    <section className="flex flex-col px-4 pb-6 one-screen:h-[calc(100svh-4rem)] one-screen:pb-3 one-screen:group-has-data-[collapsible=icon]/sidebar-wrapper:h-[calc(100svh-3rem)]">
      {hasAccount && (
        <TransactionScope
          accounts={accounts}
          accountId={selectedAccount?.id}
          allowAll
          from={from}
          to={to}
        />
      )}

      {balance !== undefined && baseCurrency && chartQuery.data ? (
        // satu layar: isi yang panjang di scroll di dalam kartunya sendiri
        <div className="grid gap-4 xl:grid-cols-3 one-screen:min-h-0 one-screen:flex-1 one-screen:grid-rows-[auto_minmax(0,5fr)_minmax(0,6fr)] one-screen:gap-3 one-screen:*:data-[slot=card]:gap-2 one-screen:*:data-[slot=card]:[--card-spacing:--spacing(3)]">
          <TransactionOverview
            transactions={chartQuery.data.data ?? []}
            accountId={selectedAccount?.id}
            balance={balance}
            baseCurrency={baseCurrency}
            from={from}
            to={to}
            isUpdating={chartQuery.isPlaceholderData}
          />

          <TransactionTable
            accountId={selectedAccount?.id}
            from={from}
            to={to}
            className="min-w-0 xl:col-span-2"
          />

          <BudgetOverview />
        </div>
      ) : (
        <Skeleton className="h-96" />
      )}
    </section>
  );
}
