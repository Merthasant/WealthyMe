import CreateBtn from "../create-btn.molecule";
import PopUpInput from "../pop-up-input.molecule";
import CategoryForm from "./category-form";
import {
  categoryQueryKey,
  useCreateCategory,
} from "@/lib/queries/category.query";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

export default function CreateCategoryBtn() {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  // create category mutation
  const createCategoryMutate = useCreateCategory({
    mutationConfig: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: categoryQueryKey });
        setIsOpen(false);
      },
    },
  });

  // pesan error sebelumnya dihapus setiap popup dibuka atau ditutup
  const handleOpenChange = (open: boolean) => {
    createCategoryMutate.reset();
    setIsOpen(open);
  };

  return (
    <PopUpInput
      titleContent="Add New Category"
      openProp={isOpen}
      onOpenChangeProp={handleOpenChange}
      descriptionContent="Fill in the details to create a new category"
      triggerComponent={<CreateBtn label="Create Category" />}
    >
      <CategoryForm
        defaultValues={{
          name: "",
          type: "expense",
          iconName: "Utensils",
          colorName: "pink",
        }}
        submitLabel="Create Category"
        isPending={createCategoryMutate.isPending}
        errorMessage={createCategoryMutate.error?.message}
        onSubmit={(data) => createCategoryMutate.mutate(data)}
        onCancel={() => handleOpenChange(false)}
      />
    </PopUpInput>
  );
}
