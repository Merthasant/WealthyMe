import ColorPicker from "@/components/molecules/color-picker.molecule";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useIsMobile } from "@/hooks/use-mobile";
import { tagFormSchema, type CreateTagDTO } from "@/lib/types/tag.type";
import { toTagName } from "@/lib/utils/tag-name.utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";

interface TagFormProps {
  defaultValues: CreateTagDTO;
  submitLabel: string;
  isPending: boolean;
  errorMessage?: string;
  onSubmit: (data: CreateTagDTO) => void;
  onCancel: () => void;
}

// dipakai untuk create dan edit tag
export default function TagForm({
  defaultValues,
  submitLabel,
  isPending,
  errorMessage,
  onSubmit,
  onCancel,
}: TagFormProps) {
  const isMobile = useIsMobile();

  const form = useForm<CreateTagDTO>({
    resolver: zodResolver(tagFormSchema),
    defaultValues,
  });

  // nama yang akan disimpan, misal "Makan Siang" jadi #makan-siang
  const tagName = toTagName(useWatch({ control: form.control, name: "name" }));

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
                <FieldLabel htmlFor="tag-name">Tag Name</FieldLabel>
                <Input
                  id="tag-name"
                  placeholder="e.g. holiday"
                  aria-invalid={fieldState.invalid}
                  {...field}
                />
                {tagName && (
                  <FieldDescription>Saved as #{tagName}</FieldDescription>
                )}
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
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
