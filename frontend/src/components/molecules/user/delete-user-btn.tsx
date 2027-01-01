import PopUpInput from "../pop-up-input.molecule";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { useIsMobile } from "@/hooks/use-mobile";
import type { User } from "@/lib/types/user.type";
import { userQueryKey, useDeleteUser } from "@/lib/queries/user.query";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useState } from "react";

interface DeleteUserBtnProps {
  data: User;
  isOwnAccount: boolean;
}

export default function DeleteUserBtn({
  data,
  isOwnAccount,
}: DeleteUserBtnProps) {
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  // delete user mutation
  const deleteUserMutate = useDeleteUser({
    mutationConfig: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: userQueryKey });
        setIsOpen(false);
      },
    },
  });

  // pesan error sebelumnya dihapus setiap popup dibuka atau ditutup
  const handleOpenChange = (open: boolean) => {
    deleteUserMutate.reset();
    setIsOpen(open);
  };

  return (
    <PopUpInput
      titleContent={`Delete ${data.name}?`}
      openProp={isOpen}
      onOpenChangeProp={handleOpenChange}
      descriptionContent="All of their accounts, categories and transactions will be deleted too. This can't be undone."
      triggerComponent={
        <Button
          type="button"
          variant={"ghost"}
          size={"icon-lg"}
          aria-label={`Delete ${data.name}`}
          // admin tidak bisa menghapus akunnya sendiri
          disabled={isOwnAccount}
        >
          <Trash2 />
        </Button>
      }
    >
      <div className="flex flex-col gap-2 p-4">
        {deleteUserMutate.error && (
          <FieldError>{deleteUserMutate.error.message}</FieldError>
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
          disabled={deleteUserMutate.isPending}
          onClick={() => deleteUserMutate.mutate(data.id)}
        >
          {deleteUserMutate.isPending ? "Deleting..." : "Delete User"}
        </Button>
      </div>
    </PopUpInput>
  );
}
