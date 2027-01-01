import { cn } from "@/lib/utils";
import { getColorClass } from "@/lib/utils/color.utils";

interface TagBadgeProps {
  name: string;
  colorName: string;
}

export default function TagBadge({ name, colorName }: TagBadgeProps) {
  return (
    <span className="inline-flex max-w-full items-center gap-1 rounded-lg bg-muted px-1.5 text-xs sm:px-2 text-foreground">
      {/* di mobile tempatnya sempit, jadi titik warnanya disembunyikan */}
      <span
        className={cn(
          "hidden sm:block size-2 shrink-0 rounded-full",
          getColorClass(colorName),
        )}
      />
      <span className="truncate">#{name}</span>
    </span>
  );
}
