import z from "zod";
import { toTagName } from "../utils/tag-name.utils";

export type Tags = {
  id: string;
  // tanpa tanda #
  name: string;
  colorName: string;
  // total pengeluaran bulan ini dalam rupiah, dihitung oleh backend
  spentInIdr: number;
  createdAt: number;
  updatedAt: number;
};

// tag yang menempel di transaction
export type TagLabel = Pick<Tags, "id" | "name" | "colorName">;

export const tagFormSchema = z.object({
  name: z
    .string({ message: "name is required" })
    .transform(toTagName)
    .pipe(z.string().min(1, { message: "name is required" })),
  colorName: z.string().min(2, { message: "color is required" }),
});

export type CreateTagDTO = z.infer<typeof tagFormSchema>;
export type UpdateTagDTO = Partial<CreateTagDTO>;
