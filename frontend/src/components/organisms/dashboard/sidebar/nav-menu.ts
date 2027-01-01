import type { NavMainType } from "@/lib/types/dashboard.type";
import {
  Hash,
  History,
  LayoutDashboard,
  PiggyBank,
  Tags,
  User,
  Users,
  Wallet,
} from "lucide-react";

// isi menu sidebar, judulnya dipakai juga di header halaman
export const navMenu: NavMainType = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Transactions", url: "/dashboard/transactions", icon: History },
  { title: "Accounts", url: "/dashboard/accounts", icon: Wallet },
  { title: "Categories", url: "/dashboard/categories", icon: Tags },
  { title: "Tags", url: "/dashboard/tags", icon: Hash },
  { title: "Budgets", url: "/dashboard/budgets", icon: PiggyBank },
  { title: "Profile", url: "/dashboard/profile", icon: User },
];

// hanya tampil untuk admin
export const adminNavMenu: NavMainType = [
  { title: "Users", url: "/dashboard/admin/users", icon: Users },
];
