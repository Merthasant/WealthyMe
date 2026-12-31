import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import {
  refreshTransactions,
  useDeleteReceipt,
} from "@/lib/queries/transaction.query";
import type { TransactionIds } from "@/lib/types/transaction.type";
import { useQueryClient } from "@tanstack/react-query";

interface CurrentReceiptProps {
  url: string;
  ids: TransactionIds;
}

// receipt yang sudah tersimpan, bisa dilihat atau dihapus
export default function CurrentReceipt({ url, ids }: CurrentReceiptProps) {
  const queryClient = useQueryClient();

  // delete receipt mutation
  const deleteReceiptMutate = useDeleteReceipt({
    mutationConfig: { onSuccess: () => refreshTransactions(queryClient) },
  });

  return (
    <div className="flex flex-wrap items-center gap-2">
      <a href={url} target="_blank" rel="noreferrer">
        <img
          src={url}
          alt="Current receipt"
          className="size-14 rounded-md object-cover bg-muted"
        />
      </a>
      <Button
        type="button"
        variant={"destructive"}
        disabled={deleteReceiptMutate.isPending}
        onClick={() => deleteReceiptMutate.mutate(ids)}
      >
        {deleteReceiptMutate.isPending
          ? "Deleting..."
          : "Delete receipt permanently"}
      </Button>
      {deleteReceiptMutate.error && (
        <FieldError>{deleteReceiptMutate.error.message}</FieldError>
      )}
    </div>
  );
}
