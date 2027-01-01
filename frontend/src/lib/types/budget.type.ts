import z from "zod";
import { currencyCodeList, type CurrencyCode } from "./account.type";

// limitAmount dan spentAmount dalam satuan terkecil, lihat currency-format.utils
export type Budgets = {
  id: string;
  name: string;
  note: string | null;
  colorName: string;
  // batas pengeluaran setiap bulan
  limitAmount: number;
  // yang sudah terpakai bulan ini, dihitung oleh backend
  spentAmount: number;
  currencyCode: CurrencyCode;
  categoryId: string;
  category: {
    id: string;
    name: string;
    iconName: string;
    colorName: string;
  };
  createdAt: number;
  updatedAt: number;
};

// yang dikirim ke backend
export type CreateBudgetDTO = Pick<
  Budgets,
  "name" | "colorName" | "limitAmount" | "currencyCode" | "categoryId"
> & { note: string };
export type UpdateBudgetDTO = Partial<CreateBudgetDTO>;

// yang diisi user di form, limitAmount masih angka biasa (2.5 = $2.50)
export const budgetFormSchema = z.object({
  name: z
    .string({ message: "name is required" })
    .trim()
    .min(2, { message: "name must be at least 2 characters" }),
  categoryId: z.string().min(1, { message: "category is required" }),
  limitAmount: z.coerce
    .number<string | number>({ message: "limit must be a number" })
    .positive({ message: "limit must be greater than 0" })
    .max(90_000_000_000, { message: "limit is too big" }),
  currencyCode: z.enum(currencyCodeList, {
    message: "currency code must be either 'IDR','USD','SGD' or 'EUR'",
  }),
  colorName: z.string().min(2, { message: "color is required" }),
  note: z
    .string()
    .trim()
    .max(255, { message: "note must be at most 255 characters" }),
});

export type BudgetFormInput = z.input<typeof budgetFormSchema>;
export type BudgetFormOutput = z.output<typeof budgetFormSchema>;
