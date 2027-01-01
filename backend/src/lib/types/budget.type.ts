import z from "zod";

// dibatasi supaya hasil konversi ke currency lain tetap aman dikirim sebagai number di json
const maxLimitAmount = 9_000_000_000_000n;

export const createBudgetSchema = z.object({
  name: z
    .string({ message: "name is required" })
    .min(2, { message: "name must be at least 2 characters" }),
  // satuan terkecil: IDR rupiah utuh, lainnya sen
  limitAmount: z.coerce
    .bigint({ message: "limit amount is required" })
    .positive({ message: "limit amount must be greater than 0" })
    .max(maxLimitAmount, { message: "limit amount is too large" }),
  currencyCode: z.enum(["IDR", "USD", "SGD", "EUR"], {
    message: "currency code must be either 'IDR','USD','SGD' or 'EUR'",
  }),
  categoryId: z.uuid({ message: "category id is uuid" }),
  colorName: z
    .string({ message: "color name is required" })
    .min(2, { message: "color name must be at least 2 characters" }),
  note: z
    .string()
    .max(255, { message: "note must be at most 255 characters long" })
    .optional(),
});

export const updateBudgetSchema = createBudgetSchema.partial();

export type CreateBudgetDTO = z.infer<typeof createBudgetSchema>;
export type UpdateBudgetDTO = z.infer<typeof updateBudgetSchema>;
