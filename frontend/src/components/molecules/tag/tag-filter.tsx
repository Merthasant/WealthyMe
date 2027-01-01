import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGetAllTag } from "@/lib/queries/tag.query";
import { useUpdateSearchParams } from "@/lib/utils/set-params.utils";

// nilai untuk pilihan "all"
const ALL = "all";

interface TagFilterProps {
  tagId?: string;
}

// filter transaction berdasarkan satu tag, disimpan di URL seperti filter lainnya
export default function TagFilter({ tagId }: TagFilterProps) {
  const updateParams = useUpdateSearchParams();

  // get all tags untuk pilihan tag
  const { data } = useGetAllTag({
    optionParams: {
      page: 1,
      limit: 100,
      search: "",
      sortBy: "createdAt",
      sortOrder: "asc",
    },
  });
  const tags = data?.data ?? [];

  // belum punya tag, jadi tidak ada yang bisa difilter
  if (tags.length === 0 && !tagId) return null;

  return (
    <div className="flex flex-col gap-2 w-full sm:w-40">
      <Label htmlFor="transaction-tag" className="text-muted-foreground">
        Tag
      </Label>
      <Select
        value={tagId ?? ALL}
        onValueChange={(v) =>
          updateParams({ tagId: v === ALL ? null : v, page: null })
        }
      >
        <SelectTrigger className="w-full" id="transaction-tag">
          <SelectValue placeholder="Unknown tag" />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectGroup>
            <SelectItem value={ALL}>all</SelectItem>
            {tags.map((tag) => (
              <SelectItem key={tag.id} value={tag.id}>
                #{tag.name}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}
