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
  budgetFormSchema,
  type BudgetFormInput,
  type BudgetFormOutput,
} from "@/lib/types/budget.type";
import { getCurrencyStep } from "@/lib/utils/currency-format.utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Link } from "react-router-dom";

interface BudgetFormProps {
  defaultValues: BudgetFormInput;
  submitLabel: string;
  isPending: boolean;
  errorMessage?: string;
  onSubmit: (data: BudgetFormOutput) => void;
  onCancel: () => void;
}

// dipakai untuk create dan edit budget
export default function BudgetForm({
  defaultValues,
  submitLabel,
  isPending,
  errorMessage,
  onSubmit,
  onCancel,
}: BudgetFormProps) {
  const isMobile = useIsMobile();

  const form = useForm<BudgetFormInput, unknown, BudgetFormOutput>({
    resolver: zodResolver(budgetFormSchema),
    defaultValues,
  });

  const currencyCode = useWatch({ control: form.control, name: "currencyCode" });

  // get category expense, karena budget hanya untuk pengeluaran
  const { data, isLoading, isError } = useGetAllCategory({
    optionParams: {
      page: 1,
      limit: 100,
      search: "",
      sortBy: "createdAt",
      sortOrder: "asc",
      type: "expense",
    },
  });
  const categories = data?.data ?? [];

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
                <FieldLabel htmlFor="budget-name">Budget Name</FieldLabel>
                <Input
                  id="budget-name"
                  placeholder="e.g. Monthly food"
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
            name="categoryId"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="budget-category">Category</FieldLabel>
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={categories.length === 0}
                >
                  <SelectTrigger
                    id="budget-category"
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
                    You have no expense category yet.{" "}
                    <Link to="/dashboard/categories">Create one first</Link>
                  </FieldDescription>
                )}
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <div className="grid grid-cols-3 gap-4">
            <Controller
              control={form.control}
              name="limitAmount"
              render={({ field, fieldState }) => (
                <Field
                  className="col-span-2"
                  data-invalid={fieldState.invalid}
                >
                  <FieldLabel htmlFor="budget-limit">Monthly Limit</FieldLabel>
                  <Input
                    id="budget-limit"
                    type="number"
                    min={0}
                    step={getCurrencyStep(currencyCode)}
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
                  <FieldLabel htmlFor="budget-currency">Currency</FieldLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="budget-currency">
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
            name="colorName"
            render={({ field }) => (
              <Field>
                <FieldLabel>Color</FieldLabel>
                <ColorPicker value={field.value} onChange={field.onChange} />
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="note"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="budget-note">Note (optional)</FieldLabel>
                <Textarea
                  id="budget-note"
                  aria-invalid={fieldState.invalid}
                  {...field}
                />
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
