import type { Transactions } from "@/lib/types/transaction.type";
import {
  columnVisibilityFeature,
  rowSortingFeature,
  tableFeatures,
  type ColumnDef,
} from "@tanstack/react-table";
import {
  AmountCell,
  CategoryCell,
  DateText,
  SortHeader,
  TagsCell,
} from "./transaction-cells";

// fitur TanStack Table yang dipakai: klik judul untuk sort, dan sembunyikan kolom
export const transactionTableFeatures = tableFeatures({
  rowSortingFeature,
  columnVisibilityFeature,
});
export type TransactionTableFeatures = typeof transactionTableFeatures;

// id kolom yang bisa di sort sama dengan nilai sortBy di backend
export const transactionColumns: ColumnDef<
  TransactionTableFeatures,
  Transactions
>[] = [
  {
    id: "category",
    // di mobile tanggalnya ada di kolom ini, jadi sort date juga di sini
    header: ({ table }) => {
      const dateColumn = table.getColumn("transactionAt");

      return (
        <>
          <span className="hidden sm:inline">Category</span>
          <span className="sm:hidden">
            {dateColumn && <SortHeader column={dateColumn} label="Date" />}
          </span>
        </>
      );
    },
    enableSorting: false,
    cell: ({ row }) => <CategoryCell data={row.original} />,
  },
  {
    id: "transactionAt",
    accessorKey: "transactionAt",
    header: ({ column }) => <SortHeader column={column} label="Date" />,
    cell: ({ row }) => <DateText date={row.original.transactionAt} />,
  },
  {
    id: "account",
    header: "Account",
    enableSorting: false,
    cell: ({ row }) => row.original.account.name,
  },
  {
    id: "tags",
    header: "Tags",
    enableSorting: false,
    cell: ({ row }) => <TagsCell data={row.original} />,
  },
  {
    id: "amount",
    accessorKey: "amount",
    header: ({ column }) => <SortHeader column={column} label="Amount" />,
    cell: ({ row }) => <AmountCell data={row.original} />,
  },
];
