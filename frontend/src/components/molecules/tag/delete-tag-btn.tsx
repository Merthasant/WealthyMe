import PopUpInput from "../pop-up-input.molecule";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { useIsMobile } from "@/hooks/use-mobile";
import type { Tags } from "@/lib/types/tag.type";
import { useDeleteTag } from "@/lib/queries/tag.query";
import { refreshTransactions } from "@/lib/queries/transaction.query";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useState } from "react";

interface DeleteTagBtnProps {
  data: Tags;
}

export default function DeleteTagBtn({ data }: DeleteTagBtnProps) {
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  // delete tag mutation
  const deleteTagMutate = useDeleteTag({
    mutationConfig: {
      onSuccess: () => {
        refreshTransactions(queryClient);
        setIsOpen(false);
      },
    },
  });

  // pesan error sebelumnya dihapus setiap popup dibuka atau ditutup
  const handleOpenChange = (open: boolean) => {
    deleteTagMutate.reset();
    setIsOpen(open);
  };

  return (
    <PopUpInput
      titleContent={`Delete #${data.name}?`}
      openProp={isOpen}
      onOpenChangeProp={handleOpenChange}
      descriptionContent="It will be removed from all transactions, but the transactions stay. This can't be undone."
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
        {deleteTagMutate.error && (
          <FieldError>{deleteTagMutate.error.message}</FieldError>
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
          disabled={deleteTagMutate.isPending}
          onClick={() => deleteTagMutate.mutate(data.id)}
        >
          {deleteTagMutate.isPending ? "Deleting..." : "Delete Tag"}
        </Button>
      </div>
    </PopUpInput>
  );
}
