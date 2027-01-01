import PopUpInput from "../pop-up-input.molecule";
import TagForm from "./tag-form";
import { Button } from "@/components/ui/button";
import type { Tags } from "@/lib/types/tag.type";
import {
  useUpdateTag,
} from "@/lib/queries/tag.query";
import { refreshTransactions } from "@/lib/queries/transaction.query";
import { useQueryClient } from "@tanstack/react-query";
import { Pencil } from "lucide-react";
import { useState } from "react";

interface EditTagBtnProps {
  data: Tags;
}

export default function EditTagBtn({ data }: EditTagBtnProps) {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  // update tag mutation
  const updateTagMutate = useUpdateTag({
    mutationConfig: {
      onSuccess: () => {
        refreshTransactions(queryClient);
        setIsOpen(false);
      },
    },
  });

  // pesan error sebelumnya dihapus setiap popup dibuka atau ditutup
  const handleOpenChange = (open: boolean) => {
    updateTagMutate.reset();
    setIsOpen(open);
  };

  return (
    <PopUpInput
      titleContent="Edit Tag"
      openProp={isOpen}
      onOpenChangeProp={handleOpenChange}
      descriptionContent={`Change the details of #${data.name}`}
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
      <TagForm
        defaultValues={{
          name: data.name,
          colorName: data.colorName,
        }}
        submitLabel="Save Changes"
        isPending={updateTagMutate.isPending}
        errorMessage={updateTagMutate.error?.message}
        onSubmit={(dto) => updateTagMutate.mutate({ id: data.id, dto })}
        onCancel={() => handleOpenChange(false)}
      />
    </PopUpInput>
  );
}
