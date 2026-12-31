import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import {
  getProfileQueryKey,
  useDeleteAvatarProfile,
} from "@/lib/queries/profile.query";
import { useQueryClient } from "@tanstack/react-query";

export default function DeleteAvatarBtn() {
  const queryClient = useQueryClient();

  // delete avatar mutation
  const deleteAvatarMutate = useDeleteAvatarProfile({
    mutationConfig: {
      onSuccess: (res) => queryClient.setQueryData(getProfileQueryKey(), res),
    },
  });

  return (
    <div className="flex flex-col items-center gap-2">
      <Button
        type="button"
        variant={"destructive"}
        disabled={deleteAvatarMutate.isPending}
        onClick={() => deleteAvatarMutate.mutate(undefined)}
      >
        {deleteAvatarMutate.isPending
          ? "Deleting..."
          : "Delete avatar permanently"}
      </Button>
      {deleteAvatarMutate.error && (
        <FieldError>{deleteAvatarMutate.error.message}</FieldError>
      )}
    </div>
  );
}
