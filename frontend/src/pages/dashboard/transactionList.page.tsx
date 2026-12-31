import Pagination from "@/components/molecules/pagination.molecule";
import UndoDelete from "@/components/molecules/transaction/undo-delete";
import TransactionDataContainer from "@/components/organisms/transaction/transaction-data-container";
import TransactionFilters from "@/components/organisms/transaction/transaction-filters";
import TransactionScope from "@/components/organisms/transaction/transaction-scope";
import { Button } from "@/components/ui/button";
import { useGetAllAccount } from "@/lib/queries/account.query";
import { useGetAllTransaction } from "@/lib/queries/transaction.query";
import type { TransactionIds } from "@/lib/types/transaction.type";
import {
  getDaysAgo,
  toEndOfDay,
  toStartOfDay,
} from "@/lib/utils/date-input.utils";
import {
  getCategoryTypeParam,
  getDateParam,
  getNumberParam,
  getSortOrderParam,
  getTransactionSortByParam,
} from "@/lib/utils/get-params.utils";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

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
  const from = getDateParam(searchParams, "from", getDaysAgo(30));
  const to = getDateParam(searchParams, "to", getDaysAgo(0));

  // get all accounts data untuk pilihan account
  const accountQuery = useGetAllAccount({
    optionParams: {
      page: 1,
      limit: 100,
      search: "",
      sortBy: "createdAt",
      sortOrder: "asc",
      type: "all",
    },
  });
  const accounts = accountQuery.data?.data ?? [];

  // account di URL, kalau tidak ada memakai account pertama
  const accountIdParam = searchParams.get("accountId");
  const account =
    accounts.find((item) => item.id === accountIdParam) ?? accounts[0];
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
  };

  // get all transactions data, menunggu account nya ada dulu
  const transactionQuery = useGetAllTransaction({
    optionParams: { ...optionParams, accountId },
    queryConfig: { enabled: !!account },
  });

  if (accountQuery.isSuccess && !account)
    return (
      <section className="flex flex-col items-center gap-3 py-16 text-sm">
        <p>You need an account before adding transactions.</p>
        <Button asChild>
          <Link to="/dashboard/accounts">Create an account</Link>
        </Button>
      </section>
    );

  return (
    <section className="flex flex-col px-4 divide-y divide-accent group-has-data-[collapsible=icon]/sidebar-wrapper:py-4">
      {account && (
        <>
          <TransactionScope
            accounts={accounts}
            account={account}
            from={from}
            to={to}
          />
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
