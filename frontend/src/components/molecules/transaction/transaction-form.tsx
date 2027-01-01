import TagInput from "@/components/molecules/tag/tag-input";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useIsMobile } from "@/hooks/use-mobile";
import { useGetAllCategory } from "@/lib/queries/category.query";
import { currencyCodeList } from "@/lib/types/account.type";
import {
  transactionFormSchema,
  type TransactionFormInput,
  type TransactionFormOutput,
} from "@/lib/types/transaction.type";
import { getCurrencyStep } from "@/lib/utils/currency-format.utils";
import { addTagName } from "@/lib/utils/tag-name.utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, type ReactNode } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Link } from "react-router-dom";

interface TransactionFormProps {
  defaultValues: TransactionFormInput;
  submitLabel: string;
  isPending: boolean;
  errorMessage?: string;
  // khusus edit: receipt yang sudah tersimpan
  currentReceipt?: ReactNode;
  onSubmit: (data: TransactionFormOutput) => void;
  onCancel: () => void;
}

// dipakai untuk create dan edit transaction
export default function TransactionForm({
  defaultValues,
  submitLabel,
  isPending,
  errorMessage,
  currentReceipt,
  onSubmit,
  onCancel,
}: TransactionFormProps) {
  const isMobile = useIsMobile();
  const [tagText, setTagText] = useState<string>("");

  const form = useForm<TransactionFormInput, unknown, TransactionFormOutput>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues,
  });

  const type = useWatch({ control: form.control, name: "type" });
  const categoryId = useWatch({ control: form.control, name: "categoryId" });
  const currencyCode = useWatch({ control: form.control, name: "currencyCode" });

  // get all categories untuk pilihan category
  const { data, isLoading, isError } = useGetAllCategory({
    optionParams: {
      page: 1,
      limit: 100,
      search: "",
      sortBy: "createdAt",
      sortOrder: "asc",
      type: "all",
    },
  });

  // yang sedang dipilih tetap tampil, walaupun type nya sudah berbeda
  const categories = (data?.data ?? []).filter(
    (category) => category.type === type || category.id === categoryId,
  );

  return (
    <form
      className="p-4 overflow-y-auto max-h-[75vh]"
      onSubmit={form.handleSubmit((data) =>
        // tag yang belum di Enter tetap ikut disimpan
        onSubmit({ ...data, tags: addTagName(data.tags, tagText) }),
      )}
    >
      <FieldSet>
        <FieldGroup>
          <Controller
            control={form.control}
            name="type"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="transaction-type">Type</FieldLabel>
                <Select
                  value={field.value}
                  onValueChange={(v) => {
                    field.onChange(v);
                    // category income dan expense berbeda, jadi harus dipilih lagi
                    form.setValue("categoryId", "");
                  }}
                >
                  <SelectTrigger id="transaction-type">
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

          <div className="grid grid-cols-[1fr_auto] gap-2">
            <Controller
              control={form.control}
              name="amount"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="transaction-amount">Amount</FieldLabel>
                  <Input
                    id="transaction-amount"
                    type="number"
                    min={0}
                    step={getCurrencyStep(currencyCode)}
                    placeholder="0"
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
              name="currencyCode"
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="transaction-currency">
                    Currency
                  </FieldLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="transaction-currency">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {currencyCodeList.map((code) => (
                        <SelectItem key={code} value={code}>
                          {code}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              )}
            />
          </div>

          <Controller
            control={form.control}
            name="categoryId"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="transaction-category">Category</FieldLabel>
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={categories.length === 0}
                >
                  <SelectTrigger
                    id="transaction-category"
                    aria-invalid={fieldState.invalid}
                  >
                    <SelectValue
                      placeholder={isLoading ? "Loading..." : "Select category"}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {isError && (
                  <FieldError>Your categories couldn't be loaded.</FieldError>
                )}
                {data && categories.length === 0 && (
                  <FieldDescription>
                    You have no {type} category yet.{" "}
                    <Link to="/dashboard/categories">Create one first</Link>
                  </FieldDescription>
                )}
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="transactionAt"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="transaction-date">Date</FieldLabel>
                <Input
                  id="transaction-date"
                  type="datetime-local"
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
            name="note"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="transaction-note">
                  Note (optional)
                </FieldLabel>
                <Textarea
                  id="transaction-note"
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
            name="tags"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="transaction-tags">
                  Tags (optional)
                </FieldLabel>
                <TagInput
                  id="transaction-tags"
                  value={field.value}
                  onChange={field.onChange}
                  text={tagText}
                  onTextChange={setTagText}
                />
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="receipt"
            render={({ field: { name, ref, onBlur, onChange }, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="transaction-receipt">
                  {currentReceipt
                    ? "Replace receipt (optional)"
                    : "Receipt (optional)"}
                </FieldLabel>
                {/* file tidak bisa memakai value, jadi hanya onChange */}
                <Input
                  id="transaction-receipt"
                  type="file"
                  accept="image/*"
                  name={name}
                  ref={ref}
                  onBlur={onBlur}
                  onChange={(e) => onChange(e.target.files?.[0])}
                  aria-invalid={fieldState.invalid}
                />
                {currentReceipt}
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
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
