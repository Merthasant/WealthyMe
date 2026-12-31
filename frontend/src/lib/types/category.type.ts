import z from "zod";

export const categoryTypeList = ["income", "expense"] as const;
export type CategoryType = (typeof categoryTypeList)[number];

export type Categories = {
  id: string;
  name: string;
  type: CategoryType;
  iconName: string;
  colorName: string;
  createdAt: number;
  updatedAt: number;
};

export const categoryFormSchema = z.object({
  name: z
    .string({ message: "name is required" })
    .trim()
    .min(2, { message: "name must be at least 2 characters" }),
  type: z.enum(categoryTypeList, {
    message: "category type must be either 'income' or 'expense'",
  }),
  iconName: z.string().min(2, { message: "icon is required" }),
  colorName: z.string().min(2, { message: "color is required" }),
});

export type CreateCategoryDTO = z.infer<typeof categoryFormSchema>;
export type UpdateCategoryDTO = Partial<CreateCategoryDTO>;
