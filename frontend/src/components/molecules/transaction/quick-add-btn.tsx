import PopUpInput from "../pop-up-input.molecule";
import QuickAddForm from "./quick-add-form";
import { Button } from "@/components/ui/button";
import { useGetAllAccount } from "@/lib/queries/account.query";
import {
  refreshTransactions,
  useCreateTransaction,
} from "@/lib/queries/transaction.query";
import type { QuickAddFormOutput } from "@/lib/types/transaction.type";
import { toMinorUnit } from "@/lib/utils/currency-format.utils";
import { useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

// tombol di header, untuk mencatat transaction dari halaman mana pun
export default function QuickAddBtn() {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  // get all accounts untuk pilihan account, diambil setelah popup dibuka
  const { data, isError, refetch } = useGetAllAccount({
    optionParams: {
      page: 1,
      limit: 100,
      search: "",
      sortBy: "createdAt",
      sortOrder: "asc",
      type: "all",
    },
    queryConfig: { enabled: isOpen },
  });
  const accounts = data?.data ?? [];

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

  // quick add handler
  const handleQuickAdd = (form: QuickAddFormOutput) => {
    const account = accounts.find((item) => item.id === form.accountId);
    if (!account) return;

    createTransactionMutate.mutate({
      accountId: account.id,
      dto: {
        amount: toMinorUnit(form.amount, account.currencyCode),
        type: form.type,
        categoryId: form.categoryId,
        currencyCode: account.currencyCode,
        transactionAt: Date.now(),
        note: "",
      },
    });
  };

  return (
    <PopUpInput
      titleContent="Quick Add"
      openProp={isOpen}
      onOpenChangeProp={handleOpenChange}
      descriptionContent="Save a transaction with the current time"
      triggerComponent={
        <Button type="button" aria-label="Quick add transaction">
          <Plus />
          <span className="hidden sm:inline">Quick Add</span>
        </Button>
      }
    >
      {accounts.length > 0 ? (
        <QuickAddForm
          accounts={accounts}
          isPending={createTransactionMutate.isPending}
          errorMessage={createTransactionMutate.error?.message}
          onSubmit={handleQuickAdd}
          onCancel={() => handleOpenChange(false)}
        />
      ) : (
        <div className="flex flex-col items-center gap-3 p-4 py-8 text-sm">
          {isError && (
            <>
              <p>Your accounts couldn't be loaded.</p>
              <Button
                type="button"
                variant={"outline"}
                onClick={() => refetch()}
              >
                Try again
              </Button>
            </>
          )}
          {data && (
            <>
              <p>You need an account before adding transactions.</p>
              <Button asChild>
                <Link
                  to="/dashboard/accounts"
                  onClick={() => handleOpenChange(false)}
                >
                  Create an account
                </Link>
              </Button>
            </>
          )}
          {!data && !isError && <p>Loading...</p>}
        </div>
      )}
    </PopUpInput>
  );
}
