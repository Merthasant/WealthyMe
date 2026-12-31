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
import {
  accountFormSchema,
  currencyCodeList,
  type AccountFormInput,
  type AccountFormOutput,
} from "@/lib/types/account.type";
import { cn } from "@/lib/utils";
import { colorNameList, getColorClass } from "@/lib/utils/color.utils";
import { getCurrencyStep } from "@/lib/utils/currency-format.utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";

interface AccountFormProps {
  defaultValues: AccountFormInput;
  submitLabel: string;
  isPending: boolean;
  errorMessage?: string;
  // khusus edit: currency diganti, initial balance dikonversi oleh backend
  convertOnCurrencyChange?: boolean;
  onSubmit: (data: AccountFormOutput) => void;
  onCancel: () => void;
}

// dipakai untuk create dan edit account
export default function AccountForm({
  defaultValues,
  submitLabel,
  isPending,
  errorMessage,
  convertOnCurrencyChange = false,
  onSubmit,
  onCancel,
}: AccountFormProps) {
  const isMobile = useIsMobile();

  const form = useForm<AccountFormInput, unknown, AccountFormOutput>({
    resolver: zodResolver(accountFormSchema),
    defaultValues,
  });

  const currencyCode = useWatch({ control: form.control, name: "currencyCode" });
  const isBalanceConverted =
    convertOnCurrencyChange && currencyCode !== defaultValues.currencyCode;

  return (
    <form
      className="p-4 overflow-y-auto"
      onSubmit={form.handleSubmit((data) => onSubmit(data))}
    >
      <FieldSet>
        <FieldGroup>
          <Controller
            control={form.control}
            name="name"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="account-name">Account Name</FieldLabel>
                <Input
                  id="account-name"
                  placeholder="e.g. Main wallet"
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
                <FieldLabel htmlFor="account-form-type">
                  Account Type
                </FieldLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="account-form-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="e_wallet">E-Wallet</SelectItem>
                    <SelectItem value="bank">Bank</SelectItem>
                    <SelectItem value="investment">Investment</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="currencyCode"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="account-currency">Currency</FieldLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="account-currency">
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
                {isBalanceConverted && (
                  <FieldDescription>
                    The initial balance will be converted to {currencyCode}{" "}
                    automatically.
                  </FieldDescription>
                )}
              </Field>
            )}
          />

          {!isBalanceConverted && (
            <Controller
              control={form.control}
              name="initialBalance"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="account-balance">
                    Initial Balance
                  </FieldLabel>
                  <Input
                    id="account-balance"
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
          )}

          <Controller
            control={form.control}
            name="colorName"
            render={({ field }) => (
              <Field>
                <FieldLabel>Color</FieldLabel>
                <div className="flex flex-wrap gap-2">
                  {colorNameList.map((color) => (
                    <button
                      key={color}
                      type="button"
                      aria-label={color}
                      aria-pressed={field.value === color}
                      onClick={() => field.onChange(color)}
                      className={cn(
                        "grid place-items-center size-8 rounded-full text-white outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        getColorClass(color),
                      )}
                    >
                      {field.value === color && <Check className="size-4" />}
                    </button>
                  ))}
                </div>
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
