import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUpdateSearchParams } from "@/lib/utils/set-params.utils";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  page: number;
  limit: number;
  totalPages: number;
}

// page dan limit disimpan di URL
export default function Pagination({
  page,
  limit,
  totalPages,
}: PaginationProps) {
  const updateParams = useUpdateSearchParams();

  return (
    <div className="flex items-center py-4">
      <div className="flex items-center gap-4">
        <Button
          type="button"
          size={"icon"}
          onClick={() => updateParams({ page: page - 1 })}
          aria-label="Previous page"
          disabled={page <= 1}
        >
          <ChevronLeft />
        </Button>

        <Label>{page}</Label>

        <Button
          type="button"
          size={"icon"}
          onClick={() => updateParams({ page: page + 1 })}
          aria-label="Next page"
          disabled={page >= totalPages}
        >
          <ChevronRight />
        </Button>
      </div>
      <span className="ms-auto flex gap-3 items-center">
        <p className="text-muted-foreground text-sm">Showing</p>
        <Select
          value={limit.toString()}
          onValueChange={(v) => updateParams({ limit: v, page: null })}
        >
          <SelectTrigger className="w-16" aria-label="Entries per page">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectGroup>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="25">25</SelectItem>
              <SelectItem value="100">100</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
        <p className="text-muted-foreground text-sm">entries per page</p>
      </span>
    </div>
  );
}
