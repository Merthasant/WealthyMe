import CreateBtn from "../create-btn.molecule";
import PopUpInput from "../pop-up-input.molecule";
import TagForm from "./tag-form";
import {
  tagQueryKey,
  useCreateTag,
} from "@/lib/queries/tag.query";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

export default function CreateTagBtn() {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  // create tag mutation
  const createTagMutate = useCreateTag({
    mutationConfig: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: tagQueryKey });
        setIsOpen(false);
      },
    },
  });

  // pesan error sebelumnya dihapus setiap popup dibuka atau ditutup
  const handleOpenChange = (open: boolean) => {
    createTagMutate.reset();
    setIsOpen(open);
  };

  return (
    <PopUpInput
      titleContent="Add New Tag"
      openProp={isOpen}
      onOpenChangeProp={handleOpenChange}
      descriptionContent="Fill in the details to create a new tag"
      triggerComponent={<CreateBtn label="Create Tag" />}
    >
      <TagForm
        defaultValues={{
          name: "",
          colorName: "pink",
        }}
        submitLabel="Create Tag"
        isPending={createTagMutate.isPending}
        errorMessage={createTagMutate.error?.message}
        onSubmit={(data) => createTagMutate.mutate(data)}
        onCancel={() => handleOpenChange(false)}
      />
    </PopUpInput>
  );
}
