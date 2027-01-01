import CreateBtn from "../create-btn.molecule";
import PopUpInput from "../pop-up-input.molecule";
import BudgetForm from "./budget-form";
import {
  budgetQueryKey,
  useCreateBudget,
} from "@/lib/queries/budget.query";
import type { BudgetFormOutput } from "@/lib/types/budget.type";
import { toMinorUnit } from "@/lib/utils/currency-format.utils";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

export default function CreateBudgetBtn() {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  // create budget mutation
  const createBudgetMutate = useCreateBudget({
    mutationConfig: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: budgetQueryKey });
        setIsOpen(false);
      },
    },
  });

  // pesan error sebelumnya dihapus setiap popup dibuka atau ditutup
  const handleOpenChange = (open: boolean) => {
    createBudgetMutate.reset();
    setIsOpen(open);
  };

  // create budget handler
  const handleCreateBudget = (form: BudgetFormOutput) => {
    createBudgetMutate.mutate({
      ...form,
      limitAmount: toMinorUnit(form.limitAmount, form.currencyCode),
    });
  };

  return (
    <PopUpInput
      titleContent="Add New Budget"
      openProp={isOpen}
      onOpenChangeProp={handleOpenChange}
      descriptionContent="Set a monthly spending limit for one category"
      triggerComponent={<CreateBtn label="Create Budget" />}
    >
      <BudgetForm
        defaultValues={{
          name: "",
          categoryId: "",
          limitAmount: "",
          currencyCode: "IDR",
          colorName: "pink",
          note: "",
        }}
        submitLabel="Create Budget"
        isPending={createBudgetMutate.isPending}
        errorMessage={createBudgetMutate.error?.message}
        onSubmit={handleCreateBudget}
        onCancel={() => handleOpenChange(false)}
      />
    </PopUpInput>
  );
}
