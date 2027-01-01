import PopUpInput from "../pop-up-input.molecule";
import BudgetForm from "./budget-form";
import { Button } from "@/components/ui/button";
import { budgetQueryKey, useUpdateBudget } from "@/lib/queries/budget.query";
import type { BudgetFormOutput, Budgets } from "@/lib/types/budget.type";
import { toMainUnit, toMinorUnit } from "@/lib/utils/currency-format.utils";
import { useQueryClient } from "@tanstack/react-query";
import { Pencil } from "lucide-react";
import { useState } from "react";

interface EditBudgetBtnProps {
  data: Budgets;
}

export default function EditBudgetBtn({ data }: EditBudgetBtnProps) {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  // update budget mutation
  const updateBudgetMutate = useUpdateBudget({
    mutationConfig: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: budgetQueryKey });
        setIsOpen(false);
      },
    },
  });

  // pesan error sebelumnya dihapus setiap popup dibuka atau ditutup
  const handleOpenChange = (open: boolean) => {
    updateBudgetMutate.reset();
    setIsOpen(open);
  };

  // update budget handler
  const handleUpdateBudget = (form: BudgetFormOutput) => {
    updateBudgetMutate.mutate({
      id: data.id,
      dto: {
        ...form,
        limitAmount: toMinorUnit(form.limitAmount, form.currencyCode),
      },
    });
  };

  return (
    <PopUpInput
      titleContent="Edit Budget"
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
      <BudgetForm
        defaultValues={{
          name: data.name,
          categoryId: data.categoryId,
          limitAmount: toMainUnit(data.limitAmount, data.currencyCode),
          currencyCode: data.currencyCode,
          colorName: data.colorName,
          note: data.note ?? "",
        }}
        submitLabel="Save Changes"
        isPending={updateBudgetMutate.isPending}
        errorMessage={updateBudgetMutate.error?.message}
        onSubmit={handleUpdateBudget}
        onCancel={() => handleOpenChange(false)}
      />
    </PopUpInput>
  );
}
