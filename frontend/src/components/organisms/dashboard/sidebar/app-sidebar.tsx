import * as React from "react";

import { AppLogo } from "@/components/organisms/dashboard/sidebar/app-logo";
import { NavMain } from "@/components/organisms/dashboard/sidebar/nav-main";
import {
  adminNavMenu,
  navMenu,
} from "@/components/organisms/dashboard/sidebar/nav-menu";
import { NavUser } from "@/components/organisms/dashboard/sidebar/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import { useAuthStore } from "@/store/auth.store";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const role = useAuthStore((s) => s.role);

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <AppLogo />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMenu} />
        {role === "admin" && <NavMain items={adminNavMenu} label="Admin" />}
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
