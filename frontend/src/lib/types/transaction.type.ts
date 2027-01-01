import z from "zod";
import { toMinorUnit } from "../utils/currency-format.utils";
import { currencyCodeList, type CurrencyCode } from "./account.type";
import type { Categories } from "./category.type";
import type { TagLabel } from "./tag.type";
import type {
  TransactionChartOptionParams,
  TransactionOptionParams,
} from "./options-param";

export const transactionTypeList = ["income", "expense"] as const;
export type TransactionType = (typeof transactionTypeList)[number];

// amount dalam satuan terkecil, transactionAt dalam milidetik
export type Transactions = {
  id: string;
  amount: number;
  amountInIdr: number;
  // null kalau category nya sudah dihapus
  category: Pick<
    Categories,
    "id" | "name" | "iconName" | "colorName"
  > | null;
  account: { id: string; name: string };
  type: TransactionType;
  transactionAt: number;
  note: string | null;
  currencyCode: CurrencyCode;
  receiptUrl: string | null;
  transactionTags: { tag: TagLabel }[];
  createdAt: number;
  updatedAt: number;
};

// data untuk grafik, urut dari yang paling lama
export type ChartTransaction = Pick<
  Transactions,
  "amount" | "amountInIdr" | "type" | "currencyCode" | "transactionAt"
> & {
  category: Pick<Categories, "id" | "name" | "colorName"> | null;
  transactionTags: { tag: TagLabel }[];
};

export type TransactionChartData = {
  // balance di akhir rentang tanggal, dalam currency account dan dalam rupiah
  endBalance: number;
  endBalanceInIdr: number;
  transactions: ChartTransaction[];
};

// yang dikirim ke backend
export type CreateTransactionDTO = {
  amount: number;
  type: TransactionType;
  transactionAt: number;
  categoryId: string;
  currencyCode: CurrencyCode;
  note: string;
  receipt?: File;
  // nama tag, yang belum ada dibuatkan oleh backend
  tags?: string[];
};
export type UpdateTransactionDTO = Partial<CreateTransactionDTO>;

// transaction selalu milik satu account, jadi backend butuh keduanya
export type TransactionIds = { transactionId: string; accountId: string };
// tanpa accountId artinya transaksi dari semua account
export type TransactionListParams = TransactionOptionParams & {
  accountId?: string;
};

// tanpa accountId artinya transaksi dari semua account
export type TransactionChartParams = TransactionChartOptionParams & {
  accountId?: string;
};

const maxAmount = 9_000_000_000_000; // satuan terkecil, sama dengan backend
const maxReceiptSize = 20 * 1024 * 1024; // 20 mb, sama dengan backend

// yang diisi user di form, amount masih angka biasa (2.5 = $2.50)
export const transactionFormSchema = z
  .object({
    amount: z.coerce
      .number<string | number>({ message: "amount must be a number" })
      .positive({ message: "amount must be greater than 0" }),
    type: z.enum(transactionTypeList),
    transactionAt: z.string().min(1, { message: "date is required" }),
    categoryId: z.string().min(1, { message: "category is required" }),
    currencyCode: z.enum(currencyCodeList),
    note: z
      .string()
      .trim()
      .max(255, { message: "note must be at most 255 characters" }),
    receipt: z
      .instanceof(File)
      .refine((file) => file.type.startsWith("image/"), {
        message: "receipt must be an image",
      })
      .refine((file) => file.size <= maxReceiptSize, {
        message: "receipt must be at most 20 MB",
      })
      .optional(),
    tags: z.array(z.string()),
  })
  .refine((data) => toMinorUnit(data.amount, data.currencyCode) <= maxAmount, {
    message: "amount is too large",
    path: ["amount"],
  });

export type TransactionFormInput = z.input<typeof transactionFormSchema>;
export type TransactionFormOutput = z.output<typeof transactionFormSchema>;

// yang diisi user di quick add, currency nya mengikuti account
export const quickAddFormSchema = z.object({
  amount: z.coerce
    .number<string | number>({ message: "amount must be a number" })
    .positive({ message: "amount must be greater than 0" })
    .max(90_000_000_000, { message: "amount is too large" }),
  type: z.enum(transactionTypeList),
  accountId: z.string().min(1, { message: "account is required" }),
  categoryId: z.string().min(1, { message: "category is required" }),
});

export type QuickAddFormInput = z.input<typeof quickAddFormSchema>;
export type QuickAddFormOutput = z.output<typeof quickAddFormSchema>;
