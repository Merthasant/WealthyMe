import PopUpInput from "../pop-up-input.molecule";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  refreshTransactions,
  useDeleteTransaction,
} from "@/lib/queries/transaction.query";
import type { TransactionIds } from "@/lib/types/transaction.type";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useState } from "react";

interface DeleteTransactionBtnProps {
  ids: TransactionIds;
  onDeleted: (ids: TransactionIds) => void;
}

export default function DeleteTransactionBtn({
  ids,
  onDeleted,
}: DeleteTransactionBtnProps) {
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  // delete transaction mutation
  const deleteTransactionMutate = useDeleteTransaction({
    mutationConfig: {
      onSuccess: () => {
        refreshTransactions(queryClient);
        setIsOpen(false);
        onDeleted(ids);
      },
    },
  });

  // pesan error sebelumnya dihapus setiap popup dibuka atau ditutup
  const handleOpenChange = (open: boolean) => {
    deleteTransactionMutate.reset();
    setIsOpen(open);
  };

  return (
    <PopUpInput
      titleContent="Delete this transaction?"
      openProp={isOpen}
      onOpenChangeProp={handleOpenChange}
      descriptionContent="The account balance will be updated. You can undo this right after deleting."
      triggerComponent={
        <Button
          type="button"
          variant={"ghost"}
          size={"icon-lg"}
          aria-label="Delete transaction"
        >
          <Trash2 />
        </Button>
      }
    >
      <div className="flex flex-col gap-2 p-4">
        {deleteTransactionMutate.error && (
          <FieldError>{deleteTransactionMutate.error.message}</FieldError>
        )}
        {/* di mobile tombol cancel sudah ada di PopUpInput */}
        {!isMobile && (
          <Button
            type="button"
            variant={"outline"}
            onClick={() => handleOpenChange(false)}
          >
            Cancel
          </Button>
        )}
        <Button
          type="button"
          variant={"destructive"}
          disabled={deleteTransactionMutate.isPending}
          onClick={() => deleteTransactionMutate.mutate(ids)}
        >
          {deleteTransactionMutate.isPending
            ? "Deleting..."
            : "Delete Transaction"}
        </Button>
      </div>
    </PopUpInput>
  );
}
