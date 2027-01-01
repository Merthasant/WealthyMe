import { PrismaTx } from "@/lib/prisma";
import { NotFoundError } from "./error.utils";

// validasi user, lalu ambil timezone nya untuk menentukan awal dan akhir bulan
export const findUserTimezone = async (tx: PrismaTx, userId: string) => {
  const userData = await tx.user.findUnique({
    where: { id: userId },
    select: { id: true, profile: { select: { timezone: true } } },
  });
  // validation user
  if (!userData) throw new NotFoundError("user not found!");

  // validation profile
  if (!userData.profile)
    throw new NotFoundError("this user don't have a profile!");

  return userData.profile.timezone;
};
