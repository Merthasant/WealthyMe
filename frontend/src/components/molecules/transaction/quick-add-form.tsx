import CategoryPicker from "./category-picker";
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
import { useIsMobile } from "@/hooks/use-mobile";
import { useGetAllCategory } from "@/lib/queries/category.query";
import type { Accounts } from "@/lib/types/account.type";
import {
  quickAddFormSchema,
  transactionTypeList,
  type QuickAddFormInput,
  type QuickAddFormOutput,
} from "@/lib/types/transaction.type";
import { getCurrencyStep } from "@/lib/utils/currency-format.utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Link } from "react-router-dom";

interface QuickAddFormProps {
  accounts: Accounts[];
  isPending: boolean;
  errorMessage?: string;
  onSubmit: (data: QuickAddFormOutput) => void;
  onCancel: () => void;
}

// versi singkat dari TransactionForm: tanggalnya sekarang, currency ikut account
export default function QuickAddForm({
  accounts,
  isPending,
  errorMessage,
  onSubmit,
  onCancel,
}: QuickAddFormProps) {
  const isMobile = useIsMobile();

  const form = useForm<QuickAddFormInput, unknown, QuickAddFormOutput>({
    resolver: zodResolver(quickAddFormSchema),
    defaultValues: {
      amount: "",
      type: "expense",
      accountId: "",
      categoryId: "",
    },
  });

  const type = useWatch({ control: form.control, name: "type" });
  const accountId = useWatch({ control: form.control, name: "accountId" });
  const account = accounts.find((item) => item.id === accountId);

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
  const categories = (data?.data ?? []).filter((item) => item.type === type);

  return (
    <form
      className="p-4 overflow-y-auto max-h-[75vh]"
      onSubmit={form.handleSubmit((data) => onSubmit(data))}
    >
      <FieldSet>
        <FieldGroup>
          <Controller
            control={form.control}
            name="type"
            render={({ field }) => (
              <div className="grid grid-cols-2 gap-2">
                {transactionTypeList.map((item) => (
                  <Button
                    key={item}
                    type="button"
                    variant={field.value === item ? "default" : "outline"}
                    aria-pressed={field.value === item}
                    className="capitalize"
                    onClick={() => {
                      field.onChange(item);
                      // category lama belum tentu cocok dengan type yang baru
                      if (item !== field.value) form.resetField("categoryId");
                    }}
                  >
                    {item}
                  </Button>
                ))}
              </div>
            )}
          />

          <Controller
            control={form.control}
            name="amount"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="quick-add-amount">
                  Amount {account && `(${account.currencyCode})`}
                </FieldLabel>
                <Input
                  id="quick-add-amount"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  // account belum dipilih, jadi desimalnya belum bisa dibatasi
                  step={account ? getCurrencyStep(account.currencyCode) : "any"}
                  placeholder="0"
                  autoFocus
                  className="h-12 text-2xl font-bold md:text-2xl"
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
            name="accountId"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="quick-add-account">Account</FieldLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger
                    id="quick-add-account"
                    aria-invalid={fieldState.invalid}
                  >
                    <SelectValue placeholder="Select account" />
                  </SelectTrigger>
                  <SelectContent>
                    {accounts.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                <FieldLabel>Category</FieldLabel>
                {isLoading && <FieldDescription>Loading...</FieldDescription>}
                {isError && (
                  <FieldError>Your categories couldn't be loaded.</FieldError>
                )}
                {data && categories.length === 0 && (
                  <FieldDescription>
                    You have no {type} category yet.{" "}
                    <Link to="/dashboard/categories" onClick={onCancel}>
                      Create one first
                    </Link>
                  </FieldDescription>
                )}
                <CategoryPicker
                  categories={categories}
                  value={field.value}
                  onChange={field.onChange}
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
              {isPending ? "Saving..." : "Add Transaction"}
            </Button>
          </Field>
        </FieldGroup>
      </FieldSet>
    </form>
  );
}
