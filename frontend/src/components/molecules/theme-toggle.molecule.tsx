import { Button } from "@/components/ui/button";
import { useTheme } from "@/provider/theme-provider";
import { Moon, Sun } from "lucide-react";

// tombol ganti tema gelap dan terang
export default function ThemeToggle() {
  const { setTheme } = useTheme();

  const onToggle = () => {
    // dibaca dari html, karena theme bisa berisi "system"
    const isDark = document.documentElement.classList.contains("dark");
    setTheme(isDark ? "light" : "dark");
  };

  return (
    <Button
      type="button"
      variant={"ghost"}
      size={"icon-lg"}
      aria-label="Toggle theme"
      onClick={onToggle}
      className="relative"
    >
      {/* kedua ikon ditumpuk, yang tidak aktif berputar 90 derajat lalu hilang */}
      <Sun className="absolute rotate-0 scale-100 transition-transform duration-500 motion-reduce:transition-none dark:rotate-90 dark:scale-0" />
      <Moon className="absolute rotate-90 scale-0 transition-transform duration-500 motion-reduce:transition-none dark:rotate-0 dark:scale-100" />
    </Button>
  );
}
