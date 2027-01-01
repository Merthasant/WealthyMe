import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ChildrenProps } from "@/lib/types/components.type";
import type { SortOrderParam } from "@/lib/types/options-param";
import { cn } from "@/lib/utils";
import { useUpdateSearchParams } from "@/lib/utils/set-params.utils";
import { ArrowDown, ArrowUp, Search } from "lucide-react";
import { useState } from "react";
import { useDebouncedCallback } from "use-debounce";

type FilterOption = { value: string; label: string };

interface FiltersProps extends ChildrenProps {
  search: string;
  searchPlaceholder: string;
  sortBy: string;
  sortByOptions: FilterOption[];
  sortOrder: SortOrderParam;
  // tidak diisi kalau datanya tidak punya filter type
  type?: string;
  typeOptions?: FilterOption[];
}

// filter disimpan di URL saja, setiap filter berubah halamannya kembali ke 1
// children untuk tombol create di ujung kanan
export default function Filters({
  search,
  searchPlaceholder,
  sortBy,
  sortByOptions,
  sortOrder,
  type,
  typeOptions,
  children,
}: FiltersProps) {
  const updateParams = useUpdateSearchParams();

  // search di state juga, supaya ketikan langsung tampil sebelum URL diupdate
  const [searchState, setSearchState] = useState<string>(search);
  const updateSearchParam = useDebouncedCallback((value: string) => {
    updateParams({ search: value, page: null });
  }, 500);

  const handleSearch = (value: string) => {
    setSearchState(value);
    updateSearchParam(value);
  };

  const handleSortOrder = () => {
    updateParams({
      sortOrder: sortOrder === "asc" ? "desc" : "asc",
      page: null,
    });
  };

  return (
    <section className="grid grid-cols-12 items-center gap-4 py-4 *:flex *:flex-col *:gap-2">
      <div className="col-span-12 group-has-data-[collapsible=icon]/sidebar-wrapper:sm:col-span-6 group-has-data-[collapsible=icon]/sidebar-wrapper:lg:col-span-4 lg:col-span-6 xl:col-span-4">
        <Label htmlFor="filter-search" className="text-muted-foreground">
          Search
        </Label>
        <Input
          placeholder={searchPlaceholder}
          type="search"
          id="filter-search"
          iconPosition="in"
          icon={<Search className="text-muted-foreground" />}
          value={searchState}
          onChange={(e) => handleSearch(e.target.value)}
        />
      </div>

      <div className="col-span-6 group-has-data-[collapsible=icon]/sidebar-wrapper:sm:col-span-3 lg:col-span-3">
        <Label htmlFor="filter-sort-by" className="text-muted-foreground">
          Sort By
        </Label>
        <FilterSelect
          id="filter-sort-by"
          value={sortBy}
          options={sortByOptions}
          onChange={(v) => updateParams({ sortBy: v, page: null })}
        />
      </div>

      {type && typeOptions && (
        <div className="col-span-5 group-has-data-[collapsible=icon]/sidebar-wrapper:sm:col-span-2 lg:col-span-2">
          <Label htmlFor="filter-type" className="text-muted-foreground">
            Filter By Type
          </Label>
          <FilterSelect
            id="filter-type"
            value={type}
            options={typeOptions}
            onChange={(v) => updateParams({ type: v, page: null })}
          />
        </div>
      )}

      <div
        className={cn(
          "col-span-1 place-items-center group-has-data-[collapsible=icon]/sidebar-wrapper:place-items-start lg:place-items-start mt-auto",
          // tanpa filter type, kolomnya dilebarkan supaya tombol create tetap di kanan
          !typeOptions &&
            "group-has-data-[collapsible=icon]/sidebar-wrapper:sm:col-span-3 lg:col-span-3",
        )}
      >
        <Button
          type="button"
          className="bg-primary/20 text-primary"
          aria-label={`Sort order: ${sortOrder}`}
          onClick={handleSortOrder}
          size={"icon-lg"}
        >
          {sortOrder === "asc" ? <ArrowUp /> : <ArrowDown />}
        </Button>
      </div>

      {children}
    </section>
  );
}

interface FilterSelectProps {
  id: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
}

const FilterSelect = ({ id, value, options, onChange }: FilterSelectProps) => {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-full" id={id}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper">
        <SelectGroup>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
};
