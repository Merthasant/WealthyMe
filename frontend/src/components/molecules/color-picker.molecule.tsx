import { cn } from "@/lib/utils";
import { colorNameList, getColorClass } from "@/lib/utils/color.utils";
import { Check } from "lucide-react";

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
}

export default function ColorPicker({ value, onChange }: ColorPickerProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {colorNameList.map((color) => (
        <button
          key={color}
          type="button"
          aria-label={color}
          aria-pressed={value === color}
          onClick={() => onChange(color)}
          className={cn(
            "grid place-items-center size-8 rounded-full text-white outline-none focus-visible:ring-2 focus-visible:ring-ring",
            getColorClass(color),
          )}
        >
          {value === color && <Check className="size-4" />}
        </button>
      ))}
    </div>
  );
}
