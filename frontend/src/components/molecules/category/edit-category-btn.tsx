import PopUpInput from "../pop-up-input.molecule";
import CategoryForm from "./category-form";
import { Button } from "@/components/ui/button";
import type { Categories } from "@/lib/types/category.type";
import {
  categoryQueryKey,
  useUpdateCategory,
} from "@/lib/queries/category.query";
import { useQueryClient } from "@tanstack/react-query";
import { Pencil } from "lucide-react";
import { useState } from "react";

interface EditCategoryBtnProps {
  data: Categories;
}

export default function EditCategoryBtn({ data }: EditCategoryBtnProps) {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  // update category mutation
  const updateCategoryMutate = useUpdateCategory({
    mutationConfig: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: categoryQueryKey });
        setIsOpen(false);
      },
    },
  });

  // pesan error sebelumnya dihapus setiap popup dibuka atau ditutup
  const handleOpenChange = (open: boolean) => {
    updateCategoryMutate.reset();
    setIsOpen(open);
  };

  return (
    <PopUpInput
      titleContent="Edit Category"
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
      <CategoryForm
        defaultValues={{
          name: data.name,
          type: data.type,
          iconName: data.iconName,
          colorName: data.colorName,
        }}
        submitLabel="Save Changes"
        isPending={updateCategoryMutate.isPending}
        errorMessage={updateCategoryMutate.error?.message}
        onSubmit={(dto) => updateCategoryMutate.mutate({ id: data.id, dto })}
        onCancel={() => handleOpenChange(false)}
      />
    </PopUpInput>
  );
}
