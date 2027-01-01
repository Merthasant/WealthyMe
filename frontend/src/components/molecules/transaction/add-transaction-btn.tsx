import CreateBtn from "../create-btn.molecule";
import PopUpInput from "../pop-up-input.molecule";
import TransactionForm from "./transaction-form";
import {
  refreshTransactions,
  useCreateTransaction,
} from "@/lib/queries/transaction.query";
import type { Accounts } from "@/lib/types/account.type";
import type { TransactionFormOutput } from "@/lib/types/transaction.type";
import { toMinorUnit } from "@/lib/utils/currency-format.utils";
import { getNowInput } from "@/lib/utils/date-input.utils";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

interface CreateTransactionBtnProps {
  account: Accounts;
}

export default function CreateTransactionBtn({
  account,
}: CreateTransactionBtnProps) {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  // create transaction mutation
  const createTransactionMutate = useCreateTransaction({
    mutationConfig: {
      onSuccess: () => {
        refreshTransactions(queryClient);
        setIsOpen(false);
      },
    },
  });

  // pesan error sebelumnya dihapus setiap popup dibuka atau ditutup
  const handleOpenChange = (open: boolean) => {
    createTransactionMutate.reset();
    setIsOpen(open);
  };

  // create transaction handler
  const handleCreateTransaction = (data: TransactionFormOutput) => {
    createTransactionMutate.mutate({
      accountId: account.id,
      dto: {
        ...data,
        amount: toMinorUnit(data.amount, data.currencyCode),
        transactionAt: new Date(data.transactionAt).getTime(),
      },
    });
  };

  return (
    <PopUpInput
      titleContent="Add New Transaction"
      openProp={isOpen}
      onOpenChangeProp={handleOpenChange}
      descriptionContent={`This will be added to ${account.name}`}
      triggerComponent={<CreateBtn label="Create Transaction" />}
    >
      <TransactionForm
        defaultValues={{
          amount: "",
          type: "expense",
          transactionAt: getNowInput(),
          categoryId: "",
          currencyCode: account.currencyCode,
          note: "",
          tags: [],
        }}
        submitLabel="Create Transaction"
        isPending={createTransactionMutate.isPending}
        errorMessage={createTransactionMutate.error?.message}
        onSubmit={handleCreateTransaction}
        onCancel={() => handleOpenChange(false)}
      />
    </PopUpInput>
  );
}
