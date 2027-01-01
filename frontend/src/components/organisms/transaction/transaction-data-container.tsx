import DataContainer from "@/components/molecules/data-container.molecule";
import TransactionRow from "@/components/molecules/transaction/transaction-row";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { TransactionIds, Transactions } from "@/lib/types/transaction.type";

interface TransactionDataContainerProps {
  isLoading: boolean;
  isError: boolean;
  transactionsData: Transactions[];
  accountId: string;
  onRetry: () => void;
  onDeleted: (ids: TransactionIds) => void;
}

export default function TransactionDataContainer({
  isLoading,
  isError,
  transactionsData,
  accountId,
  onRetry,
  onDeleted,
}: TransactionDataContainerProps) {
  return (
    <DataContainer
      layout="list"
      isLoading={isLoading}
      isError={isError}
      isEmpty={transactionsData.length === 0}
      errorMessage="Your transactions couldn't be loaded."
      emptyMessage="No transactions found. Create one or change the dates and filters."
      skeletonClassName="h-12"
      onRetry={onRetry}
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Category</TableHead>
            <TableHead className="hidden sm:table-cell">Date</TableHead>
            <TableHead className="hidden sm:table-cell text-right">
              Amount
            </TableHead>
            <TableHead className="text-right">
              <span className="sm:hidden">Amount</span>
              <span className="hidden sm:inline">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {transactionsData.map((item) => (
            <TransactionRow
              key={item.id}
              data={item}
              accountId={accountId}
              onDeleted={onDeleted}
            />
          ))}
        </TableBody>
      </Table>
    </DataContainer>
  );
}
