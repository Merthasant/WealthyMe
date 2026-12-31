import {
  getProfileQueryKey,
  useCreateProfile,
} from "@/lib/queries/profile.query";
import { navigateTo } from "@/lib/utils/navigate.utils";
import { useProfileStore } from "@/store/profile.store";
import { useQueryClient } from "@tanstack/react-query";

// dipakai di onboarding: buat profile, lalu masuk ke dashboard
export const useCreateFirstProfile = () => {
  const queryClient = useQueryClient();
  const setHaveProfile = useProfileStore((s) => s.setHaveProfile);

  return useCreateProfile({
    mutationConfig: {
      onSuccess: (res) => {
        queryClient.setQueryData(getProfileQueryKey(), res);
        // tanpa ini user akan dikembalikan ke halaman onboarding
        setHaveProfile(true);
        navigateTo("/dashboard");
      },
    },
  });
};
