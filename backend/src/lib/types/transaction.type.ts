import z from "zod";
import { transactionTagsSchema } from "./tag.type";

// dibatasi supaya hasil konversi ke IDR tetap aman dikirim sebagai number di json
const maxAmount = 9_000_000_000_000n;

export const createTransactionSchema = z.object({
  // satuan terkecil: IDR rupiah utuh, lainnya sen
  amount: z.coerce
    .bigint({ message: "amount is required" })
    .positive({ message: "amount must be greater than 0" })
    .max(maxAmount, { message: "amount is too large" }),
  type: z.enum(["income", "expense"], {
    message: "type must be either 'income' or 'expense'",
  }),
  transactionAt: z.coerce
    .number()
    .int()
    .min(1, { message: "transactionAt must be a unix time in milliseconds" }),
  categoryId: z.uuid({ message: "category id is uuid" }),
  currencyCode: z.enum(["IDR", "USD", "SGD", "EUR"], {
    message: "currency code must be either 'IDR','USD','SGD' or 'EUR'",
  }),
  note: z
    .string()
    .max(255, { message: "note must be at most 255 characters long" })
    .optional(),
  receiptUrl: z.string().optional(),
  receiptPublicId: z.string().optional(),
  tags: transactionTagsSchema.optional(),
});

export const updateTransactionSchema = createTransactionSchema.partial();

export type CreateTransactionDTO = z.infer<typeof createTransactionSchema>;
export type UpdateTransactionDTO = z.infer<typeof updateTransactionSchema>;
