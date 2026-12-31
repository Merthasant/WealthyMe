import { DynamicIcon } from "@/components/dynamic-icon";
import { Card, CardContent } from "@/components/ui/card";
import type { Categories } from "@/lib/types/category.type";
import { cn } from "@/lib/utils";
import { getCategoryIcon } from "@/lib/utils/category-icon.utils";
import { getColorClass } from "@/lib/utils/color.utils";
import DeleteCategoryBtn from "./delete-category-btn";
import EditCategoryBtn from "./edit-category-btn";

interface CategoryCardProps {
  data: Categories;
}

export default function CategoryCard({ data }: CategoryCardProps) {
  return (
    <Card className="h-fit">
      <CardContent className="flex items-center gap-3">
        <DynamicIcon
          name={getCategoryIcon(data.iconName)}
          className={cn(
            "min-w-10 min-h-10 text-white p-2 rounded-xl",
            getColorClass(data.colorName),
          )}
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold truncate">{data.name}</p>
          <p className="text-muted-foreground">{data.type}</p>
        </div>
        <div className="flex">
          <EditCategoryBtn data={data} />
          <DeleteCategoryBtn data={data} />
        </div>
      </CardContent>
    </Card>
  );
}
