import FormProfile from "@/components/molecules/profile/form.profile";
import { useCreateFirstProfile } from "@/hooks/use-create-first-profile";
import { getDefaultTimezone } from "@/lib/utils/date.utils";

export default function CreateProfilePage() {
  const createProfileMutate = useCreateFirstProfile();

  return (
    <FormProfile
      title="Create Profile"
      description="Create your profile to get started with our services"
      defaultValues={{ timezone: getDefaultTimezone() }}
      submitLabel="Create Profile"
      isPending={createProfileMutate.isPending}
      errorMessage={createProfileMutate.error?.message}
      onSubmit={(data) => createProfileMutate.mutate(data)}
      onSkip={() =>
        createProfileMutate.mutate({ timezone: getDefaultTimezone() })
      }
    />
  );
}
