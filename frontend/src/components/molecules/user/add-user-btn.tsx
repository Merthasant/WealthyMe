import CreateBtn from "../create-btn.molecule";
import PopUpInput from "../pop-up-input.molecule";
import UserForm from "./user-form";
import { useCreateUser, userQueryKey } from "@/lib/queries/user.query";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

export default function CreateUserBtn() {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  // create user mutation
  const createUserMutate = useCreateUser({
    mutationConfig: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: userQueryKey });
        setIsOpen(false);
      },
    },
  });

  // pesan error sebelumnya dihapus setiap popup dibuka atau ditutup
  const handleOpenChange = (open: boolean) => {
    createUserMutate.reset();
    setIsOpen(open);
  };

  return (
    <PopUpInput
      titleContent="Add New User"
      openProp={isOpen}
      onOpenChangeProp={handleOpenChange}
      descriptionContent="Fill in the details to create a new user"
      triggerComponent={<CreateBtn label="Create User" />}
    >
      <UserForm
        defaultValues={{
          name: "",
          email: "",
          password: "",
          confPassword: "",
          role: "user",
        }}
        submitLabel="Create User"
        isPending={createUserMutate.isPending}
        errorMessage={createUserMutate.error?.message}
        onSubmit={(data) => createUserMutate.mutate(data)}
        onCancel={() => handleOpenChange(false)}
      />
    </PopUpInput>
  );
}
