import { Button } from "@/components/ui/button";
import { getProfile } from "@/lib/APIs/services/profile.service";
import type { ApiError } from "@/lib/types/api.type";
import { useAuthStore } from "@/store/auth.store";
import { useProfileStore } from "@/store/profile.store";
import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";

export default function ProfileChecker() {
  const [isChecking, setIsChecking] = useState<boolean>(true);
  const [isError, setIsError] = useState<boolean>(false);
  // bertambah setiap tombol "Try again" ditekan, supaya dicek ulang
  const [retryCount, setRetryCount] = useState<number>(0);
  // id tidak berubah saat access token diperbarui, jadi tidak dicek berkali-kali
  const userId = useAuthStore((s) => s.id);
  const setHaveProfile = useProfileStore((s) => s.setHaveProfile);

  useEffect(() => {
    const init = async () => {
      try {
        const { data } = await getProfile();
        setHaveProfile(!!data);
      } catch (err) {
        // 404 artinya memang belum punya profile, selain itu server bermasalah
        if ((err as ApiError).statusCode === 404) setHaveProfile(false);
        else setIsError(true);
      }
    };

    if (userId) {
      init().finally(() => setIsChecking(false));
    }
  }, [setHaveProfile, userId, retryCount]);

  const onRetry = () => {
    setIsError(false);
    setIsChecking(true);
    setRetryCount((count) => count + 1);
  };

  if (isChecking) return <h1>Loading...</h1>;

  if (isError)
    return (
      <section className="flex h-screen flex-col items-center justify-center gap-3 text-sm">
        <p>We couldn't reach the server.</p>
        <Button type="button" variant={"outline"} onClick={onRetry}>
          Try again
        </Button>
      </section>
    );

  return <Outlet />;
}
