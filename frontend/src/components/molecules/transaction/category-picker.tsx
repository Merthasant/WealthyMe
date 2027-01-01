import { DynamicIcon } from "@/components/dynamic-icon";
import type { Categories } from "@/lib/types/category.type";
import { cn } from "@/lib/utils";
import { getCategoryIcon } from "@/lib/utils/category-icon.utils";
import { getColorClass } from "@/lib/utils/color.utils";

interface CategoryPickerProps {
  categories: Categories[];
  value: string;
  onChange: (categoryId: string) => void;
}

// deretan ikon category, cukup satu klik untuk memilih
export default function CategoryPicker({
  categories,
  value,
  onChange,
}: CategoryPickerProps) {
  return (
    <div className="grid grid-cols-4 gap-1 max-h-44 overflow-y-auto scrollbar-thin">
      {categories.map((category) => (
        <button
          key={category.id}
          type="button"
          aria-pressed={value === category.id}
          onClick={() => onChange(category.id)}
          className={cn(
            "flex min-w-0 flex-col items-center gap-1 rounded-xl border border-transparent p-2 text-xs text-foreground outline-none hover:bg-muted focus-visible:border-ring",
            value === category.id && "border-primary bg-primary/10",
          )}
        >
          <DynamicIcon
            name={getCategoryIcon(category.iconName)}
            className={cn(
              "size-9 text-white p-2 rounded-xl",
              getColorClass(category.colorName),
            )}
          />
          <span className="w-full truncate">{category.name}</span>
        </button>
      ))}
    </div>
  );
}
