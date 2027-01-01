import { Input } from "@/components/ui/input";
import { useUpdateSearchParams } from "@/lib/utils/set-params.utils";
import { Search } from "lucide-react";
import { useState } from "react";
import { useDebouncedCallback } from "use-debounce";

interface SearchInputProps {
  id: string;
  search: string;
  placeholder: string;
}

// pencarian disimpan di URL, halamannya kembali ke 1
export default function SearchInput({
  id,
  search,
  placeholder,
}: SearchInputProps) {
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

  return (
    <Input
      placeholder={placeholder}
      type="search"
      id={id}
      iconPosition="in"
      icon={<Search className="text-muted-foreground" />}
      value={searchState}
      onChange={(e) => handleSearch(e.target.value)}
    />
  );
}
