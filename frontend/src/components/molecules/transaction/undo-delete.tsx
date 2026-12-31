import { Button } from "@/components/ui/button";
import {
  refreshTransactions,
  useRestoreTransaction,
} from "@/lib/queries/transaction.query";
import type { TransactionIds } from "@/lib/types/transaction.type";
import { useQueryClient } from "@tanstack/react-query";
import { X } from "lucide-react";

interface UndoDeleteProps {
  ids: TransactionIds;
  onClose: () => void;
}

// tampil setelah transaction dihapus, sampai di undo atau ditutup
export default function UndoDelete({ ids, onClose }: UndoDeleteProps) {
  const queryClient = useQueryClient();

  // restore transaction mutation
  const restoreTransactionMutate = useRestoreTransaction({
    mutationConfig: {
      onSuccess: () => {
        refreshTransactions(queryClient);
        onClose();
      },
    },
  });

  return (
    <div
      role="status"
      className="fixed top-5 left-1/2 -translate-x-1/2 w-max z-40 flex items-center gap-2 rounded-lg bg-popover text-popover-foreground px-4 py-2 text-sm shadow-lg ring-1 ring-foreground/10"
    >
      <p>
        {restoreTransactionMutate.error
          ? "Couldn't undo, try again."
          : "Transaction deleted."}
      </p>
      <Button
        type="button"
        variant={"outline"}
        disabled={restoreTransactionMutate.isPending}
        onClick={() => restoreTransactionMutate.mutate(ids)}
      >
        Undo
      </Button>
      <Button
        type="button"
        variant={"ghost"}
        size={"icon"}
        aria-label="Close"
        onClick={onClose}
      >
        <X />
      </Button>
    </div>
  );
}
