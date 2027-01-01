import {
  transactionColumns,
  transactionTableFeatures,
} from "@/components/molecules/dashboard/transaction-columns";
import TransactionDetail from "@/components/molecules/dashboard/transaction-detail";
import { FilterSelect } from "@/components/molecules/filters.molecule";
import Pagination from "@/components/molecules/pagination.molecule";
import SearchInput from "@/components/molecules/search-input.molecule";
import TagFilter from "@/components/molecules/tag/tag-filter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useGetAllTransaction } from "@/lib/queries/transaction.query";
import type { Transactions } from "@/lib/types/transaction.type";
import { cn } from "@/lib/utils";
import { toEndOfDay, toStartOfDay } from "@/lib/utils/date-input.utils";
import {
  getCategoryTypeParam,
  getNumberParam,
  getSortOrderParam,
  getTransactionSortByParam,
} from "@/lib/utils/get-params.utils";
import { useUpdateSearchParams } from "@/lib/utils/set-params.utils";
import { keepPreviousData } from "@tanstack/react-query";
import { useTable, type SortingState } from "@tanstack/react-table";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";

const typeOptions = [
  { value: "all", label: "all types" },
  { value: "income", label: "income" },
  { value: "expense", label: "expense" },
];

// data kosong di luar component, supaya tidak dibuat ulang setiap render
const emptyData: Transactions[] = [];

// kolom yang kurang penting disembunyikan kalau tabelnya sempit
const columnClass: Record<string, string> = {
  category: "w-full max-w-0",
  transactionAt: "hidden sm:table-cell text-muted-foreground",
  account: "hidden @xl:table-cell max-w-36 truncate",
  tags: "hidden @2xl:table-cell max-w-40",
  amount: "text-right",
};

interface TransactionTableProps {
  // kosong artinya semua account
  accountId?: string;
  from: string;
  to: string;
  className?: string;
}

// daftar transaction di dashboard, hanya untuk dilihat
// filter disimpan di URL dengan nama yang sama seperti di halaman transaction
export default function TransactionTable({
  accountId,
  from,
  to,
  className,
}: TransactionTableProps) {
  const [searchParams] = useSearchParams();
  const updateParams = useUpdateSearchParams();

  // transaction yang detailnya sedang dibuka
  const [selected, setSelected] = useState<Transactions | null>(null);

  // query params
  const page = getNumberParam(searchParams, "page", 1);
  const limit = getNumberParam(searchParams, "limit", 10);
  const search = searchParams.get("search") ?? "";
  const sortBy = getTransactionSortByParam(searchParams, "transactionAt");
  const sortOrder = getSortOrderParam(searchParams, "desc");
  const type = getCategoryTypeParam(searchParams, "all");
  const tagId = searchParams.get("tagId") ?? undefined;

  const { data, isLoading, isError, isPlaceholderData, refetch } =
    useGetAllTransaction({
      optionParams: {
        accountId,
        page,
        limit,
        search,
        sortBy,
        sortOrder,
        type,
        tagId,
        from_date: toStartOfDay(from),
        to_date: toEndOfDay(to),
      },
      // tabel lama tetap tampil selama data yang baru diambil
      queryConfig: { placeholderData: keepPreviousData },
    });
  const transactions = data?.data ?? emptyData;

  const sorting: SortingState = [{ id: sortBy, desc: sortOrder === "desc" }];

  // sort dan halaman dikerjakan backend, tabelnya hanya menampilkan
  const table = useTable({
    features: transactionTableFeatures,
    columns: transactionColumns,
    data: transactions,
    getRowId: (row) => row.id,
    manualSorting: true,
    state: {
      sorting,
      // satu account saja, jadi kolom account tidak diperlukan
      columnVisibility: { account: !accountId },
    },
    onSortingChange: (updater) => {
      const [next] = typeof updater === "function" ? updater(sorting) : updater;
      updateParams({
        sortBy: next?.id,
        sortOrder: next && (next.desc ? "desc" : "asc"),
        page: null,
      });
    },
  });

  return (
    <Card className={cn("@container", className)}>
      <CardHeader className="flex flex-wrap items-center gap-2">
        <CardTitle className="me-auto">Transactions</CardTitle>
        <div className="w-full sm:w-44">
          <SearchInput
            id="table-search"
            search={search}
            placeholder="search note..."
          />
        </div>
        <div className="w-28">
          <FilterSelect
            id="table-type"
            ariaLabel="Filter by type"
            value={type}
            options={typeOptions}
            onChange={(v) => updateParams({ type: v, page: null })}
          />
        </div>
        <TagFilter tagId={tagId} compact />
      </CardHeader>

      <CardContent
        className={cn(
          "flex min-h-0 flex-1 flex-col transition-opacity",
          isPlaceholderData && "opacity-50",
        )}
      >
        {isLoading && <Skeleton className="h-40 one-screen:h-full" />}

        {isError && (
          <div className="flex flex-col items-center gap-3 py-8 text-sm">
            <p>Your transactions couldn't be loaded.</p>
            <Button type="button" variant={"outline"} onClick={() => refetch()}>
              Try again
            </Button>
          </div>
        )}

        {data && transactions.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No transactions found. Change the dates and filters.
          </p>
        )}

        {transactions.length > 0 && (
          <Table>
            {/* judul kolom tetap terlihat saat isinya di scroll */}
            <TableHeader className="sticky top-0 z-10 bg-card shadow-[inset_0_-1px_0_var(--border)]">
              {table.getHeaderGroups().map((group) => (
                <TableRow key={group.id} className="hover:bg-transparent">
                  {group.headers.map((header) => (
                    <TableHead
                      key={header.id}
                      className={cn("h-8", columnClass[header.column.id])}
                      aria-sort={getAriaSort(header.column.getIsSorted())}
                    >
                      <table.FlexRender header={header} />
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className="cursor-pointer"
                  onClick={() => setSelected(row.original)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={cn("py-1.5", columnClass[cell.column.id])}
                    >
                      {cell.column.id === "category" ? (
                        // tombol supaya barisnya bisa dibuka dengan keyboard
                        <button
                          type="button"
                          className="w-full cursor-pointer rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <table.FlexRender cell={cell} />
                        </button>
                      ) : (
                        <table.FlexRender cell={cell} />
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>

      <div className="px-(--card-spacing)">
        <Pagination
          page={page}
          limit={limit}
          totalPages={data?.meta?.totalPages ?? 1}
          className="py-0"
        />
      </div>

      {selected && (
        <TransactionDetail
          data={selected}
          from={from}
          to={to}
          onClose={() => setSelected(null)}
        />
      )}
    </Card>
  );
}

const getAriaSort = (sorted: false | "asc" | "desc") => {
  if (!sorted) return undefined;
  return sorted === "asc" ? "ascending" : "descending";
};
