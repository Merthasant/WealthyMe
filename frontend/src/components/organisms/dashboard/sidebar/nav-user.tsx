import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetProfile } from "@/lib/queries/profile.query";
import { getUiAvatarUrlRandomColor } from "@/lib/utils/avatar-generate.utils";
import { useAuthLogout, useAuthMe } from "@/lib/queries/auth.query";
import { useAuthStore } from "@/store/auth.store";
import { navigateTo } from "@/lib/utils/navigate.utils";
import { useProfileStore } from "@/store/profile.store";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronsUpDown, LogOut } from "lucide-react";

// function reusable untuk avatar url
const getAvatarImageUrl = (
  avatarUrl: string | undefined | null,
  displayname: string | undefined | null,
  username: string,
): string => {
  if (avatarUrl) return avatarUrl;
  if (displayname) return getUiAvatarUrlRandomColor({ name: displayname });
  return getUiAvatarUrlRandomColor({ name: username });
};

export function NavUser() {
  // mobile device hook
  const { isMobile } = useSidebar();
  // store
  const logoutAuthStore = useAuthStore((s) => s.logout);
  const resetProfile = useProfileStore((s) => s.resetProfile);
  // query client
  const queryClient = useQueryClient();

  // get user
  const { data: userData, isLoading: userLoading } = useAuthMe();
  // get user profile
  const { data: profileData, isLoading: profileLoading } = useGetProfile();

  // lebih reusable
  const avatarImageUrl = getAvatarImageUrl(
    profileData?.data?.avatarUrl,
    profileData?.data?.displayName,
    userData?.data?.name ?? "unknown",
  );

  // mutate logout query, success() ====>> clear ====>> navigate to login page
  const mutateLogout = useAuthLogout({
    mutationConfig: {
      onSuccess: () => {
        // clear semua query
        queryClient.clear();
        logoutAuthStore();
        resetProfile();
        // gak perlu, karena udah di protected route nge-handle ----
        navigateTo("/sign-in");
        // --> buat jaga"
      },
    },
  });

  // kalau gagal diambil, menu tetap tampil supaya user masih bisa logout
  if (profileLoading || userLoading) return <Skeleton className="h-12" />;

  const logoutHandler = async () => {
    await mutateLogout.mutateAsync(undefined);
  };

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <Avatar className="h-8 w-8 rounded-lg">
                <AvatarImage
                  src={avatarImageUrl}
                  alt={userData?.data?.name ?? "unknown"}
                />
                <AvatarFallback className="rounded-lg">CN</AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">
                  {profileData?.data?.displayName ||
                    userData?.data?.name ||
                    "unknown"}
                </span>
                <span className="truncate text-xs">
                  {userData?.data?.email ?? "unknown"}
                </span>
              </div>
              <ChevronsUpDown className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-fit"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Avatar className="h-8 w-8 rounded-lg">
                  <AvatarImage
                    src={avatarImageUrl}
                    alt={userData?.data?.name ?? "unknown"}
                  />
                  <AvatarFallback className="rounded-lg">CN</AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">
                    {profileData?.data?.displayName ||
                    userData?.data?.name ||
                    "unknown"}
                  </span>
                  <span className="truncate text-xs">
                    {userData?.data?.email ?? "unknown"}
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logoutHandler}>
              <LogOut />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
