import PopUpInput from "../pop-up-input.molecule";
import AccountForm from "./account-form";
import { Button } from "@/components/ui/button";
import { Pencil } from "lucide-react";
import type { AccountFormOutput, Accounts } from "@/lib/types/account.type";
import { accountQueryKey, useUpdateAccount } from "@/lib/queries/account.query";
import { toMainUnit, toMinorUnit } from "@/lib/utils/currency-format.utils";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

interface EditAccountBtnProps {
  data: Accounts;
}

export default function EditAccountBtn({ data }: EditAccountBtnProps) {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  // update account mutation
  const updateAccountMutate = useUpdateAccount({
    mutationConfig: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: accountQueryKey });
        setIsOpen(false);
      },
    },
  });

  // pesan error sebelumnya dihapus setiap popup dibuka atau ditutup
  const handleOpenChange = (open: boolean) => {
    updateAccountMutate.reset();
    setIsOpen(open);
  };

  // update account handler
  const handleUpdateAccount = (form: AccountFormOutput) => {
    const isCurrencyChanged = form.currencyCode !== data.currencyCode;

    updateAccountMutate.mutate({
      id: data.id,
      dto: {
        ...form,
        // currency diganti: initialBalance tidak dikirim, supaya dikonversi backend
        initialBalance: isCurrencyChanged
          ? undefined
          : toMinorUnit(form.initialBalance, form.currencyCode),
      },
    });
  };

  return (
    <PopUpInput
      titleContent="Edit Account"
      openProp={isOpen}
      onOpenChangeProp={handleOpenChange}
      descriptionContent={`Change the details of ${data.name}`}
      triggerComponent={
        <Button
          type="button"
          variant={"ghost"}
          size={"icon-lg"}
          aria-label={`Edit ${data.name}`}
        >
          <Pencil />
        </Button>
      }
    >
      <AccountForm
        defaultValues={{
          name: data.name,
          type: data.type,
          currencyCode: data.currencyCode,
          colorName: data.colorName,
          initialBalance: toMainUnit(data.initialBalance, data.currencyCode),
        }}
        submitLabel="Save Changes"
        isPending={updateAccountMutate.isPending}
        errorMessage={updateAccountMutate.error?.message}
        convertOnCurrencyChange
        onSubmit={handleUpdateAccount}
        onCancel={() => handleOpenChange(false)}
      />
    </PopUpInput>
  );
}
