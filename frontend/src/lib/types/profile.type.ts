import { z } from "zod";

export const createInputProfileSchema = z.object({
  displayName: z
    .string()
    .trim()
    // boleh dikosongkan, nanti yang tampil adalah nama user
    .refine((val) => val.length !== 1, {
      message: "Display name must be at least 2 characters long",
    })
    .max(100, { message: "Display name must be at most 100 characters long" })
    .optional(),
  birthDate: z
    .string()
    .refine((val) => !val || new Date(val).getTime() <= Date.now(), {
      message: "Birth date can't be in the future",
    })
    // dikirim dalam detik, sebelum 1970 nilainya negatif
    .transform((val) =>
      val ? Math.floor(new Date(val).getTime() / 1000) : undefined,
    )
    .optional(),
  profession: z.string().optional(),
  avatar: z
    .instanceof(File, { message: "Avatar must be a valid file" })
    .nullable()
    .optional(),
  timezone: z.string({ message: "timezone is required" }),
});

export const updateInputProfileSchema = createInputProfileSchema.partial();

export type CreateInputProfile = z.infer<typeof createInputProfileSchema>;
export type UpdateInputProfile = z.infer<typeof updateInputProfileSchema>;

export type Profile = {
  id: string;
  displayName: string | null;
  birthDate: number | null; // detik
  avatarUrl: string | null;
  profession: string | null;
  timezone: string;
  createdAt: number;
  updatedAt: number;
};
