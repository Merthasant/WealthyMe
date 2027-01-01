import PopUpInput from "../pop-up-input.molecule";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { useIsMobile } from "@/hooks/use-mobile";
import type { Budgets } from "@/lib/types/budget.type";
import { budgetQueryKey, useDeleteBudget } from "@/lib/queries/budget.query";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useState } from "react";

interface DeleteBudgetBtnProps {
  data: Budgets;
}

export default function DeleteBudgetBtn({ data }: DeleteBudgetBtnProps) {
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  // delete budget mutation
  const deleteBudgetMutate = useDeleteBudget({
    mutationConfig: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: budgetQueryKey });
        setIsOpen(false);
      },
    },
  });

  // pesan error sebelumnya dihapus setiap popup dibuka atau ditutup
  const handleOpenChange = (open: boolean) => {
    deleteBudgetMutate.reset();
    setIsOpen(open);
  };

  return (
    <PopUpInput
      titleContent={`Delete ${data.name}?`}
      openProp={isOpen}
      onOpenChangeProp={handleOpenChange}
      descriptionContent="Only the budget is deleted, your transactions stay the same. This can't be undone."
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
        {deleteBudgetMutate.error && (
          <FieldError>{deleteBudgetMutate.error.message}</FieldError>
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
          disabled={deleteBudgetMutate.isPending}
          onClick={() => deleteBudgetMutate.mutate(data.id)}
        >
          {deleteBudgetMutate.isPending ? "Deleting..." : "Delete Budget"}
        </Button>
      </div>
    </PopUpInput>
  );
}
