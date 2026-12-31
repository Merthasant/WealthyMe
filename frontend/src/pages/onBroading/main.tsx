import { Button } from "@/components/ui/button";
import {
  FieldDescription,
  FieldError,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field";
import { useCreateFirstProfile } from "@/hooks/use-create-first-profile";
import { getDefaultTimezone } from "@/lib/utils/date.utils";
import { navigateTo } from "@/lib/utils/navigate.utils";
import { ArrowRight } from "lucide-react";

export default function OnBroadingMainPage() {
  const createProfileMutate = useCreateFirstProfile();

  // dashboard butuh profile, jadi dibuatkan yang isinya hanya timezone
  const onSkip = () => {
    createProfileMutate.mutate({ timezone: getDefaultTimezone() });
  };
  return (
    <FieldSet>
      <FieldLegend>
        <FieldTitle>
          <h1 className="text-2xl text-primary font-bold">
            Wanna get started?
          </h1>
        </FieldTitle>
        <FieldDescription>
          Create your profile to get the best experience
        </FieldDescription>
      </FieldLegend>
      <div className="flex items-center w-full justify-between gap-4 h-10 mt-6">
        <Button
          variant={"outline"}
          disabled={createProfileMutate.isPending}
          onClick={onSkip}
        >
          skip
        </Button>
        <Button onClick={() => navigateTo("/onBoarding/create-profile")}>
          next <ArrowRight />{" "}
        </Button>
      </div>
      {createProfileMutate.error && (
        <FieldError>{createProfileMutate.error.message}</FieldError>
      )}
    </FieldSet>
  );
}
