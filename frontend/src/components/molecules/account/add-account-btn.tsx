import CreateBtn from "../create-btn.molecule";
import PopUpInput from "../pop-up-input.molecule";
import AccountForm from "./account-form";
import type { AccountFormOutput } from "@/lib/types/account.type";
import { accountQueryKey, useCreateAccount } from "@/lib/queries/account.query";
import { toMinorUnit } from "@/lib/utils/currency-format.utils";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

export default function CreateAccountBtn() {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  // create account mutation
  const createAccountMutate = useCreateAccount({
    mutationConfig: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: accountQueryKey });
        setIsOpen(false);
      },
    },
  });

  // pesan error sebelumnya dihapus setiap popup dibuka atau ditutup
  const handleOpenChange = (open: boolean) => {
    createAccountMutate.reset();
    setIsOpen(open);
  };

  // create account handler
  const handleCreateAccount = (data: AccountFormOutput) => {
    createAccountMutate.mutate({
      ...data,
      initialBalance: toMinorUnit(data.initialBalance, data.currencyCode),
    });
  };

  return (
    <PopUpInput
      titleContent="Add New Account"
      openProp={isOpen}
      onOpenChangeProp={handleOpenChange}
      descriptionContent="Fill in the details to create a new account"
      triggerComponent={<CreateBtn label="Create Account" />}
    >
      <AccountForm
        defaultValues={{
          name: "",
          type: "cash",
          currencyCode: "IDR",
          colorName: "pink",
          initialBalance: 0,
        }}
        submitLabel="Create Account"
        isPending={createAccountMutate.isPending}
        errorMessage={createAccountMutate.error?.message}
        onSubmit={handleCreateAccount}
        onCancel={() => handleOpenChange(false)}
      />
    </PopUpInput>
  );
}
