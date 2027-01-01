import z from "zod";

const maxTagPerTransaction = 10;

// seperti hashtag: huruf kecil, tanpa spasi, tanda # di depan boleh ditulis boleh tidak
const tagNameSchema = z
  .string({ message: "name is required" })
  .trim()
  .toLowerCase()
  .regex(/^#?[\p{L}\p{N}_-]{1,30}$/u, {
    message:
      "tag name can only use letters, numbers, - and _ (max 30 characters)",
  })
  .transform((name) => name.replace("#", ""));

export const createTagSchema = z.object({
  name: tagNameSchema,
  colorName: z
    .string({ message: "color name is required" })
    .min(2, { message: "color name must be at least 2 characters" }),
});

export const updateTagSchema = createTagSchema.partial();

// tag di form data transaction dipisah koma, contoh "kantor,liburan"
// string kosong artinya semua tag dilepas
export const transactionTagsSchema = z
  .string()
  .transform((value) => value.split(",").filter((name) => name.trim() !== ""))
  .pipe(
    z.array(tagNameSchema).max(maxTagPerTransaction, {
      message: `a transaction can only have ${maxTagPerTransaction} tags`,
    }),
  )
  .transform((names) => [...new Set(names)]);

export type CreateTagDTO = z.infer<typeof createTagSchema>;
export type UpdateTagDTO = z.infer<typeof updateTagSchema>;
