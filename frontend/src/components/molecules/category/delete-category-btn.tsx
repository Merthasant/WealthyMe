import PopUpInput from "../pop-up-input.molecule";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { useIsMobile } from "@/hooks/use-mobile";
import type { Categories } from "@/lib/types/category.type";
import { categoryQueryKey, useDeleteCategory } from "@/lib/queries/category.query";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useState } from "react";

interface DeleteCategoryBtnProps {
  data: Categories;
}

export default function DeleteCategoryBtn({ data }: DeleteCategoryBtnProps) {
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  // delete category mutation
  const deleteCategoryMutate = useDeleteCategory({
    mutationConfig: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: categoryQueryKey });
        setIsOpen(false);
      },
    },
  });

  // pesan error sebelumnya dihapus setiap popup dibuka atau ditutup
  const handleOpenChange = (open: boolean) => {
    deleteCategoryMutate.reset();
    setIsOpen(open);
  };

  return (
    <PopUpInput
      titleContent={`Delete ${data.name}?`}
      openProp={isOpen}
      onOpenChangeProp={handleOpenChange}
      descriptionContent="Its budget will be deleted too. Its transactions will be kept, but without a category. This can't be undone."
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
        {deleteCategoryMutate.error && (
          <FieldError>{deleteCategoryMutate.error.message}</FieldError>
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
          disabled={deleteCategoryMutate.isPending}
          onClick={() => deleteCategoryMutate.mutate(data.id)}
        >
          {deleteCategoryMutate.isPending ? "Deleting..." : "Delete Category"}
        </Button>
      </div>
    </PopUpInput>
  );
}
