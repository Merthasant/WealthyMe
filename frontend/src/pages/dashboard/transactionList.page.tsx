import NoAccount from "@/components/molecules/account/no-account";
import Pagination from "@/components/molecules/pagination.molecule";
import TagFilter from "@/components/molecules/tag/tag-filter";
import UndoDelete from "@/components/molecules/transaction/undo-delete";
import TransactionDataContainer from "@/components/organisms/transaction/transaction-data-container";
import TransactionFilters from "@/components/organisms/transaction/transaction-filters";
import TransactionScope from "@/components/organisms/transaction/transaction-scope";
import { useTransactionScope } from "@/hooks/use-transaction-scope";
import { useGetAllTransaction } from "@/lib/queries/transaction.query";
import type { TransactionIds } from "@/lib/types/transaction.type";
import { formatCurrency } from "@/lib/utils/currency-format.utils";
import { toEndOfDay, toStartOfDay } from "@/lib/utils/date-input.utils";
import {
  getCategoryTypeParam,
  getNumberParam,
  getSortOrderParam,
  getTransactionSortByParam,
} from "@/lib/utils/get-params.utils";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";

export default function TransactionListPage() {
  const [searchParams] = useSearchParams();

  // transaction terakhir yang dihapus, untuk tombol undo
  const [deletedIds, setDeletedIds] = useState<TransactionIds | null>(null);

  // query params
  const page = getNumberParam(searchParams, "page", 1);
  const limit = getNumberParam(searchParams, "limit", 25);
  const search = searchParams.get("search") ?? "";
  const sortBy = getTransactionSortByParam(searchParams, "transactionAt");
  const sortOrder = getSortOrderParam(searchParams, "desc");
  const type = getCategoryTypeParam(searchParams, "all");
  const tagId = searchParams.get("tagId") ?? undefined;

  // account dan rentang tanggal
  const { accountQuery, accounts, selectedAccount, from, to } =
    useTransactionScope();
  // belum ada yang dipilih, pakai account pertama
  const account = selectedAccount ?? accounts[0];
  const accountId = account?.id ?? "";

  const optionParams = {
    page,
    limit,
    search,
    sortBy,
    sortOrder,
    type,
    from_date: toStartOfDay(from),
    to_date: toEndOfDay(to),
    tagId,
  };

  // get all transactions data, menunggu account nya ada dulu
  const transactionQuery = useGetAllTransaction({
    optionParams: { ...optionParams, accountId },
    queryConfig: { enabled: !!account },
  });

  if (accountQuery.isSuccess && !account) return <NoAccount />;

  return (
    <section className="flex flex-col px-4 divide-y divide-accent group-has-data-[collapsible=icon]/sidebar-wrapper:py-4">
      {account && (
        <>
          <TransactionScope
            accounts={accounts}
            accountId={account.id}
            balance={formatCurrency(account.balance, account.currencyCode)}
            from={from}
            to={to}
          >
            <TagFilter tagId={tagId} />
          </TransactionScope>
          <TransactionFilters optionParams={optionParams} account={account} />
        </>
      )}

      <TransactionDataContainer
        transactionsData={transactionQuery.data?.data ?? []}
        accountId={accountId}
        isLoading={accountQuery.isLoading || transactionQuery.isLoading}
        isError={accountQuery.isError || transactionQuery.isError}
        onRetry={() =>
          accountQuery.isError
            ? accountQuery.refetch()
            : transactionQuery.refetch()
        }
        onDeleted={setDeletedIds}
      />

      <Pagination
        page={page}
        limit={limit}
        totalPages={transactionQuery.data?.meta?.totalPages ?? 1}
      />

      {deletedIds && (
        <UndoDelete
          key={deletedIds.transactionId}
          ids={deletedIds}
          onClose={() => setDeletedIds(null)}
        />
      )}
    </section>
  );
}
