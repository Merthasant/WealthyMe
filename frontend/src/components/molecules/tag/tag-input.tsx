import { Input } from "@/components/ui/input";
import { useGetAllTag } from "@/lib/queries/tag.query";
import { addTagName, toTagName } from "@/lib/utils/tag-name.utils";
import { X } from "lucide-react";
import type { KeyboardEvent } from "react";

const MAX_TAGS = 10; // sama dengan backend
const MAX_SUGGESTIONS = 8;

interface TagInputProps {
  id: string;
  value: string[];
  onChange: (names: string[]) => void;
  // yang sedang diketik, disimpan di form supaya ikut terkirim walau belum di Enter
  text: string;
  onTextChange: (text: string) => void;
}

// ketik nama tag lalu Enter, atau klik dari saran tag yang sudah ada
export default function TagInput({
  id,
  value,
  onChange,
  text,
  onTextChange,
}: TagInputProps) {
  const isFull = value.length >= MAX_TAGS;

  // get all tags untuk saran
  const { data } = useGetAllTag({
    optionParams: {
      page: 1,
      limit: 100,
      search: "",
      sortBy: "updatedAt",
      sortOrder: "desc",
    },
  });

  const keyword = toTagName(text);
  const suggestions = (data?.data ?? [])
    .map((tag) => tag.name)
    .filter((name) => name.includes(keyword) && !value.includes(name))
    .slice(0, MAX_SUGGESTIONS);

  const addTag = (name: string) => {
    onTextChange("");
    onChange(addTagName(value, name));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const isSeparator = e.key === "Enter" || e.key === ",";
    if (!isSeparator || !text) return;

    // supaya Enter tidak ikut mengirim form
    e.preventDefault();
    addTag(text);
  };

  return (
    <div className="flex flex-col gap-2">
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {value.map((name) => (
            <span
              key={name}
              className="flex max-w-full items-center gap-1 rounded-lg bg-primary/10 px-2 py-0.5 text-xs text-foreground"
            >
              <span className="truncate">#{name}</span>
              <button
                type="button"
                aria-label={`Remove ${name}`}
                className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() => onChange(value.filter((item) => item !== name))}
              >
                <X className="size-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      <Input
        id={id}
        placeholder={isFull ? `Maximum ${MAX_TAGS} tags` : "type and press enter"}
        disabled={isFull}
        autoComplete="off"
        value={text}
        onChange={(e) => onTextChange(e.target.value)}
        onKeyDown={handleKeyDown}
      />

      {!isFull && suggestions.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {suggestions.map((name) => (
            <button
              key={name}
              type="button"
              className="max-w-full truncate rounded-lg border px-2 py-0.5 text-xs text-muted-foreground outline-none hover:bg-muted focus-visible:border-ring"
              // fokus tetap di input, supaya bisa langsung mengetik lagi
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => addTag(name)}
            >
              #{name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
