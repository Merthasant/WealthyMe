import { useIsMobile } from "@/hooks/use-mobile";
import PopUpInput from "../pop-up-input.molecule";
import AccountForm from "./account-form";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import type { AccountFormOutput } from "@/lib/types/account.type";
import { accountQueryKey, useCreateAccount } from "@/lib/queries/account.query";
import { toMinorUnit } from "@/lib/utils/currency-format.utils";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

export default function CreateAccountBtn() {
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();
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
      triggerComponent={
        isMobile ? (
          <Button className="fixed right-5 bottom-5 h-16 w-16 hover:w-fit hover:px-4 group rounded-full z-40 transition-all">
            <span className="flex items-center gap-1 ">
              <Plus className="size-7" />
              <p className="hidden group-hover:block text-xl">Create</p>
            </span>
          </Button>
        ) : (
          <Button className="col-span-12 group-has-data-[collapsible=icon]/sidebar-wrapper:lg:col-span-2 w-fit h-fit ms-auto xl:col-span-2 lg:place-items-start px-4 py-2 mt-auto">
            <span className="flex items-center gap-1">
              <Plus />
              <p>Create Account</p>
            </span>
          </Button>
        )
      }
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
