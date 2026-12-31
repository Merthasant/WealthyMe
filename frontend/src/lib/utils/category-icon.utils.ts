import type { IconName } from "../../components/dynamic-icon";

// Icon yang bisa dipilih user untuk category
export const categoryIconList: IconName[] = [
  "Utensils",
  "Coffee",
  "ShoppingCart",
  "ShoppingBag",
  "Car",
  "Fuel",
  "Bus",
  "Plane",
  "House",
  "Zap",
  "Wifi",
  "Smartphone",
  "HeartPulse",
  "GraduationCap",
  "Gamepad2",
  "Film",
  "Dumbbell",
  "Shirt",
  "Baby",
  "PawPrint",
  "Gift",
  "Briefcase",
  "Wallet",
  "PiggyBank",
  "TrendingUp",
  "Receipt",
];

// iconName dari database berupa string biasa, yang tidak dikenal memakai icon Tag
export const getCategoryIcon = (iconName: string): IconName =>
  categoryIconList.find((icon) => icon === iconName) ?? "Tag";
