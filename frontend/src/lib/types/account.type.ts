import z from "zod";

export const accountTypeList = [
  "cash",
  "e_wallet",
  "bank",
  "investment",
] as const;
export type AccountType = (typeof accountTypeList)[number];

export const currencyCodeList = ["IDR", "USD", "SGD", "EUR"] as const;
export type CurrencyCode = (typeof currencyCodeList)[number];

// balance dan initialBalance dalam satuan terkecil, lihat currency-format.utils
export type Accounts = {
  id: string;
  name: string;
  balance: number;
  initialBalance: number;
  type: AccountType;
  currencyCode: CurrencyCode;
  colorName: string;
  createdAt: number;
  updatedAt: number;
};

// total balance semua account
export type AccountSummary = {
  totalBalance: number;
  currencyCode: CurrencyCode;
};

// yang dikirim ke backend
export type CreateAccountDTO = Pick<
  Accounts,
  "name" | "type" | "currencyCode" | "colorName" | "initialBalance"
>;
export type UpdateAccountDTO = Partial<CreateAccountDTO>;

// yang diisi user di form, initialBalance masih angka biasa (2.5 = $2.50)
export const accountFormSchema = z.object({
  name: z
    .string({ message: "name is required" })
    .trim()
    .min(2, { message: "name must be at least 2 characters" }),
  type: z.enum(accountTypeList, {
    message:
      "account type must be either 'cash', 'e_wallet', 'bank' or 'investment'",
  }),
  currencyCode: z.enum(currencyCodeList, {
    message: "currency code must be either 'IDR','USD','SGD' or 'EUR'",
  }),
  colorName: z.string().min(2, { message: "color is required" }),
  initialBalance: z.coerce
    .number<string | number>({ message: "initial balance must be a number" })
    .min(0, { message: "initial balance can't be negative" })
    .max(9_000_000_000_000, { message: "initial balance is too big" }),
});

export type AccountFormInput = z.input<typeof accountFormSchema>;
export type AccountFormOutput = z.output<typeof accountFormSchema>;
