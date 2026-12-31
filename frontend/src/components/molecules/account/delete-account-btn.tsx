import PopUpInput from "../pop-up-input.molecule";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { useIsMobile } from "@/hooks/use-mobile";
import type { Accounts } from "@/lib/types/account.type";
import { accountQueryKey, useDeleteAccount } from "@/lib/queries/account.query";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useState } from "react";

interface DeleteAccountBtnProps {
  data: Accounts;
}

export default function DeleteAccountBtn({ data }: DeleteAccountBtnProps) {
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  // delete account mutation
  const deleteAccountMutate = useDeleteAccount({
    mutationConfig: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: accountQueryKey });
        setIsOpen(false);
      },
    },
  });

  // pesan error sebelumnya dihapus setiap popup dibuka atau ditutup
  const handleOpenChange = (open: boolean) => {
    deleteAccountMutate.reset();
    setIsOpen(open);
  };

  return (
    <PopUpInput
      titleContent={`Delete ${data.name}?`}
      openProp={isOpen}
      onOpenChangeProp={handleOpenChange}
      descriptionContent="All transactions in this account will be deleted too. This can't be undone."
      triggerComponent={
        <Button
          type="button"
          variant={"ghost"}
          size={"icon-lg"}
          aria-label={`Delete ${data.name}`}
        >
          <Trash2 />
        </Button>
      }
    >
      <div className="flex flex-col gap-2 p-4">
        {deleteAccountMutate.error && (
          <FieldError>{deleteAccountMutate.error.message}</FieldError>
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
          disabled={deleteAccountMutate.isPending}
          onClick={() => deleteAccountMutate.mutate(data.id)}
        >
          {deleteAccountMutate.isPending ? "Deleting..." : "Delete Account"}
        </Button>
      </div>
    </PopUpInput>
  );
}
