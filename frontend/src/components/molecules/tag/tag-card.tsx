import { Card, CardContent } from "@/components/ui/card";
import type { Tags } from "@/lib/types/tag.type";
import { cn } from "@/lib/utils";
import { getColorClass } from "@/lib/utils/color.utils";
import { formatCurrency } from "@/lib/utils/currency-format.utils";
import { Hash } from "lucide-react";
import DeleteTagBtn from "./delete-tag-btn";
import EditTagBtn from "./edit-tag-btn";

interface TagCardProps {
  data: Tags;
}

export default function TagCard({ data }: TagCardProps) {
  return (
    <Card className="h-fit">
      <CardContent className="flex items-center gap-3">
        <Hash
          className={cn(
            "min-w-10 min-h-10 text-white p-2 rounded-xl",
            getColorClass(data.colorName),
          )}
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold truncate">{data.name}</p>
          <p className="text-muted-foreground">
            {formatCurrency(data.spentInIdr, "IDR")} spent this month
          </p>
        </div>
        <div className="flex">
          <EditTagBtn data={data} />
          <DeleteTagBtn data={data} />
        </div>
      </CardContent>
    </Card>
  );
}
