import * as React from "react";

import { AppLogo } from "@/components/organisms/dashboard/sidebar/app-logo";
import { NavMain } from "@/components/organisms/dashboard/sidebar/nav-main";
import { navMenu } from "@/components/organisms/dashboard/sidebar/nav-menu";
import { NavUser } from "@/components/organisms/dashboard/sidebar/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <AppLogo />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMenu} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
