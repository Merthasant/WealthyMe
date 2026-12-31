import ColorPicker from "@/components/molecules/color-picker.molecule";
import { DynamicIcon } from "@/components/dynamic-icon";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  categoryFormSchema,
  type CreateCategoryDTO,
} from "@/lib/types/category.type";
import { cn } from "@/lib/utils";
import { categoryIconList } from "@/lib/utils/category-icon.utils";
import { getColorClass } from "@/lib/utils/color.utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";

interface CategoryFormProps {
  defaultValues: CreateCategoryDTO;
  submitLabel: string;
  isPending: boolean;
  errorMessage?: string;
  onSubmit: (data: CreateCategoryDTO) => void;
  onCancel: () => void;
}

// dipakai untuk create dan edit category
export default function CategoryForm({
  defaultValues,
  submitLabel,
  isPending,
  errorMessage,
  onSubmit,
  onCancel,
}: CategoryFormProps) {
  const isMobile = useIsMobile();

  const form = useForm<CreateCategoryDTO>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues,
  });

  // icon yang dipilih memakai warna yang dipilih
  const colorName = useWatch({ control: form.control, name: "colorName" });

  return (
    <form
      className="p-4 overflow-y-auto max-h-[75vh]"
      onSubmit={form.handleSubmit((data) => onSubmit(data))}
    >
      <FieldSet>
        <FieldGroup>
          <Controller
            control={form.control}
            name="name"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="category-name">Category Name</FieldLabel>
                <Input
                  id="category-name"
                  placeholder="e.g. Food"
                  aria-invalid={fieldState.invalid}
                  {...field}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="type"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="category-type">Category Type</FieldLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="category-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="expense">Expense</SelectItem>
                    <SelectItem value="income">Income</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="iconName"
            render={({ field }) => (
              <Field>
                <FieldLabel>Icon</FieldLabel>
                <div className="flex flex-wrap gap-1">
                  {categoryIconList.map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      aria-label={icon}
                      aria-pressed={field.value === icon}
                      onClick={() => field.onChange(icon)}
                      className={cn(
                        "grid place-items-center size-9 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        field.value === icon
                          ? cn("text-white", getColorClass(colorName))
                          : "text-muted-foreground hover:bg-muted",
                      )}
                    >
                      <DynamicIcon name={icon} />
                    </button>
                  ))}
                </div>
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="colorName"
            render={({ field }) => (
              <Field>
                <FieldLabel>Color</FieldLabel>
                <ColorPicker value={field.value} onChange={field.onChange} />
              </Field>
            )}
          />

          {errorMessage && <FieldError>{errorMessage}</FieldError>}

          <Field>
            {/* di mobile tombol cancel sudah ada di PopUpInput */}
            {!isMobile && (
              <Button type="button" variant={"outline"} onClick={onCancel}>
                Cancel
              </Button>
            )}
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : submitLabel}
            </Button>
          </Field>
        </FieldGroup>
      </FieldSet>
    </form>
  );
}
