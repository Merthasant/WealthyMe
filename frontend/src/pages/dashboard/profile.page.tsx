import DeleteAvatarBtn from "@/components/molecules/profile/delete-avatar-btn";
import FormProfile from "@/components/molecules/profile/form.profile";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthMe } from "@/lib/queries/auth.query";
import {
  getProfileQueryKey,
  useGetProfile,
  useUpdateProfile,
} from "@/lib/queries/profile.query";
import type { CreateInputProfile } from "@/lib/types/profile.type";
import { unixToDate } from "@/lib/utils/date.utils";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

export default function ProfilePage() {
  const queryClient = useQueryClient();

  // bertambah setiap berhasil disimpan, supaya form dibuat ulang dengan data baru
  const [savedCount, setSavedCount] = useState<number>(0);

  // get user, untuk email
  const { data: userData } = useAuthMe();
  // get profile
  const { data, isLoading, refetch } = useGetProfile();
  const profile = data?.data;

  // update profile mutation
  const updateProfileMutate = useUpdateProfile({
    mutationConfig: {
      onSuccess: (res) => {
        // sidebar memakai data yang sama, jadi ikut berubah
        queryClient.setQueryData(getProfileQueryKey(), res);
        setSavedCount((count) => count + 1);
      },
    },
  });

  // update profile handler
  const handleUpdateProfile = (form: CreateInputProfile) => {
    updateProfileMutate.mutate(form);
  };

  if (isLoading)
    return (
      <section className="w-full max-w-md mx-auto px-4 py-6">
        <Skeleton className="h-96" />
      </section>
    );

  if (!profile)
    return (
      <section className="flex flex-col items-center gap-3 py-16 text-sm">
        <p>Your profile couldn't be loaded.</p>
        <Button onClick={() => refetch()}>Try again</Button>
      </section>
    );

  return (
    <section className="flex justify-center">
      <FormProfile
        key={savedCount}
        title="Your Profile"
        description={userData?.data?.email ?? ""}
        defaultValues={{
          displayName: profile.displayName ?? undefined,
          birthDate:
            profile.birthDate === null
              ? undefined
              : unixToDate(profile.birthDate).toISOString(),
          profession: profile.profession ?? undefined,
          timezone: profile.timezone,
        }}
        submitLabel="Save Changes"
        isPending={updateProfileMutate.isPending}
        errorMessage={updateProfileMutate.error?.message}
        successMessage={
          updateProfileMutate.isSuccess ? "Profile saved." : undefined
        }
        currentAvatarUrl={profile.avatarUrl}
        avatarAction={profile.avatarUrl && <DeleteAvatarBtn />}
        onSubmit={handleUpdateProfile}
      />
    </section>
  );
}
