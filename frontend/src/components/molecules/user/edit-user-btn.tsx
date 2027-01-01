import PopUpInput from "../pop-up-input.molecule";
import UserForm from "./user-form";
import { Button } from "@/components/ui/button";
import { getAuthQueryKey } from "@/lib/queries/auth.query";
import { userQueryKey, useUpdateUser } from "@/lib/queries/user.query";
import type { CreateUserInput, User } from "@/lib/types/user.type";
import { useQueryClient } from "@tanstack/react-query";
import { Pencil } from "lucide-react";
import { useState } from "react";

interface EditUserBtnProps {
  data: User;
  isOwnAccount: boolean;
}

export default function EditUserBtn({ data, isOwnAccount }: EditUserBtnProps) {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  // update user mutation
  const updateUserMutate = useUpdateUser({
    mutationConfig: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: userQueryKey });
        // nama dan email di sidebar ikut berubah
        if (isOwnAccount)
          queryClient.invalidateQueries({ queryKey: getAuthQueryKey() });
        setIsOpen(false);
      },
    },
  });

  // pesan error sebelumnya dihapus setiap popup dibuka atau ditutup
  const handleOpenChange = (open: boolean) => {
    updateUserMutate.reset();
    setIsOpen(open);
  };

  const handleSubmit = ({
    password,
    confPassword,
    ...dto
  }: CreateUserInput) => {
    updateUserMutate.mutate({
      id: data.id,
      // password hanya dikirim kalau diisi
      dto: password ? { ...dto, password, confPassword } : dto,
    });
  };

  return (
    <PopUpInput
      titleContent="Edit User"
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
      <UserForm
        isEdit
        isOwnAccount={isOwnAccount}
        defaultValues={{
          name: data.name,
          email: data.email,
          password: "",
          confPassword: "",
          role: data.role,
        }}
        submitLabel="Save Changes"
        isPending={updateUserMutate.isPending}
        errorMessage={updateUserMutate.error?.message}
        onSubmit={handleSubmit}
        onCancel={() => handleOpenChange(false)}
      />
    </PopUpInput>
  );
}
