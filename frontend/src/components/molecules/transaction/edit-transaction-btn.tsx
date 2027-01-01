import PopUpInput from "../pop-up-input.molecule";
import CurrentReceipt from "./current-receipt";
import TransactionForm from "./transaction-form";
import { Button } from "@/components/ui/button";
import {
  refreshTransactions,
  useUpdateTransaction,
} from "@/lib/queries/transaction.query";
import type {
  TransactionFormOutput,
  Transactions,
} from "@/lib/types/transaction.type";
import { toMainUnit, toMinorUnit } from "@/lib/utils/currency-format.utils";
import { toDateTimeInput } from "@/lib/utils/date-input.utils";
import { useQueryClient } from "@tanstack/react-query";
import { Pencil } from "lucide-react";
import { useState } from "react";

interface EditTransactionBtnProps {
  data: Transactions;
  accountId: string;
}

export default function EditTransactionBtn({
  data,
  accountId,
}: EditTransactionBtnProps) {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const ids = { transactionId: data.id, accountId };
  const oldTransactionAt = toDateTimeInput(data.transactionAt);

  // update transaction mutation
  const updateTransactionMutate = useUpdateTransaction({
    mutationConfig: {
      onSuccess: () => {
        refreshTransactions(queryClient);
        setIsOpen(false);
      },
    },
  });

  // pesan error sebelumnya dihapus setiap popup dibuka atau ditutup
  const handleOpenChange = (open: boolean) => {
    updateTransactionMutate.reset();
    setIsOpen(open);
  };

  // update transaction handler
  const handleUpdateTransaction = (form: TransactionFormOutput) => {
    updateTransactionMutate.mutate({
      ids,
      dto: {
        ...form,
        amount: toMinorUnit(form.amount, form.currencyCode),
        // input tidak punya detik, jadi hanya dikirim kalau tanggalnya diganti
        transactionAt:
          form.transactionAt === oldTransactionAt
            ? undefined
            : new Date(form.transactionAt).getTime(),
      },
    });
  };

  return (
    <PopUpInput
      titleContent="Edit Transaction"
      openProp={isOpen}
      onOpenChangeProp={handleOpenChange}
      descriptionContent="Change the details of this transaction"
      triggerComponent={
        <Button
          type="button"
          variant={"ghost"}
          size={"icon-lg"}
          aria-label="Edit transaction"
        >
          <Pencil />
        </Button>
      }
    >
      <TransactionForm
        defaultValues={{
          amount: toMainUnit(data.amount, data.currencyCode),
          type: data.type,
          transactionAt: oldTransactionAt,
          categoryId: data.category?.id ?? "",
          currencyCode: data.currencyCode,
          note: data.note ?? "",
          tags: data.transactionTags.map(({ tag }) => tag.name),
        }}
        submitLabel="Save Changes"
        isPending={updateTransactionMutate.isPending}
        errorMessage={updateTransactionMutate.error?.message}
        currentReceipt={
          data.receiptUrl && <CurrentReceipt url={data.receiptUrl} ids={ids} />
        }
        onSubmit={handleUpdateTransaction}
        onCancel={() => handleOpenChange(false)}
      />
    </PopUpInput>
  );
}
