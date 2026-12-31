import { Prisma } from "@/generated/prisma/browser";
import { prisma } from "@/lib/prisma";
import { CreateProfileDTO, UpdateProfileDTO } from "@/lib/types/profile.type";
import cloudinaryUtils from "@/lib/utils/cloudinary.utils";
import { ConflictError, NotFoundError } from "@/lib/utils/error.utils";
import { createLogger } from "@/lib/utils/log.utils";
import validationUtils from "@/lib/utils/validation.utils";

const log = createLogger({ service: "profile-service" });

const profileSelect: Prisma.ProfileSelect = {
  id: true,
  displayName: true,
  birthDate: true,
  avatarUrl: true,
  profession: true,
  timezone: true,
  createdAt: true,
  updatedAt: true,
};

const profileService = {
  // find by user id
  async findByUserId(userId: string) {
    validationUtils.requiredValue(userId, "user id");

    return await prisma.$transaction(async (tx) => {
      // ambil data user dan profile dengan 1 query
      const userData = await tx.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          profile: {
            where: { userId },
            select: profileSelect,
          },
        },
      });

      // validation user
      if (!userData) throw new NotFoundError("user not found!");

      // validation profile
      const profileData = userData.profile;
      if (!profileData) throw new NotFoundError("profile not found!");
      log.info({ profileData }, "Found profile by user id");
      return profileData;
    });
  },

  // create
  async create(dto: CreateProfileDTO, userId: string) {
    validationUtils.requiredValue(userId, "user id");

    return await prisma.$transaction(async (tx) => {
      // validation user
      const userData = await tx.user.findUnique({
        where: { id: userId },
        select: { id: true, profile: { select: { id: true } } },
      });
      if (!userData) throw new NotFoundError("user not found!");
      // satu user hanya boleh punya satu profile
      if (userData.profile) throw new ConflictError("profile is exist!");

      log.info({ userId }, "Creating profile for user");
      return await tx.profile.create({
        data: { ...dto, user: { connect: { id: userId } } },
        select: profileSelect,
      });
    });
  },

  // update by id
  async updateById(dto: UpdateProfileDTO, userId: string) {
    validationUtils.requiredValue(userId, "user id");
    log.info({ dto, userId }, "Updating profile for user");
    const { updated, oldAvatar } = await prisma.$transaction(async (tx) => {
      // ambil data user dan profile dengan 1 query
      const userData = await tx.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          profile: {
            where: { userId },
            select: { id: true, avatarPublicId: true },
          },
        },
      });

      // validation user
      if (!userData) throw new NotFoundError("user not found!");

      // validation profile
      const profileData = userData.profile;
      log.info({ profileData }, "Updating profile for user");
      if (!profileData) throw new NotFoundError("profile not found!");

      const container: Prisma.ProfileUpdateInput = {
        ...(dto.avatarUrl !== undefined && { avatarUrl: dto.avatarUrl }),
        ...(dto.avatarPublicId !== undefined && {
          avatarPublicId: dto.avatarPublicId,
        }),
        ...(dto.birthDate !== undefined && { birthDate: dto.birthDate }),
        ...(dto.displayName !== undefined && { displayName: dto.displayName }),
        ...(dto.profession !== undefined && { profession: dto.profession }),
        ...(dto.timezone !== undefined && { timezone: dto.timezone }),
      };
      log.info({ container }, "Updating profile data for user");

      const updated = await tx.profile.update({
        where: { id: profileData.id },
        data: container,
        select: profileSelect,
      });
      return { updated, oldAvatar: profileData.avatarPublicId };
    });

    // avatar lama baru dihapus setelah avatar baru berhasil disimpan
    if (dto.avatarPublicId !== undefined)
      await cloudinaryUtils.tryDeleteFromCloudinary(oldAvatar);

    return updated;
  },

  // upload avatar to cloudinary
  async uploadAvatar(file: Express.Multer.File | undefined) {
    const folder = `${process.env.CLOUDINARY_AVATAR_FOLDER}`;
    if (file) {
      const result = await cloudinaryUtils.uploadToCloudinary(
        file.buffer,
        folder,
      );
      return { avatarUrl: result.secure_url, avatarPublicId: result.public_id };
    }
    return { avatarUrl: undefined, avatarPublicId: undefined };
  },

  async deleteAvatarOnly(userId: string) {
    validationUtils.requiredValue(userId, "user id");

    const { updated, oldAvatar } = await prisma.$transaction(async (tx) => {
      // ambil data user dan profile dengan 1 query
      const userData = await tx.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          profile: {
            where: { userId },
            select: { id: true, avatarPublicId: true },
          },
        },
      });

      // validation user
      if (!userData) throw new NotFoundError("user not found!");

      // validation profile
      const profileData = userData.profile;
      if (!profileData) throw new NotFoundError("profile not found!");
      log.info({ profileData }, "Retrieved profile data for user");

      const updated = await tx.profile.update({
        where: { id: profileData.id },
        data: { avatarPublicId: null, avatarUrl: null },
        select: profileSelect,
      });
      return { updated, oldAvatar: profileData.avatarPublicId };
    });

    await cloudinaryUtils.tryDeleteFromCloudinary(oldAvatar);
    return updated;
  },

  // belum di pakai, entah dipakai atau enggak
  // delete by id
  async deleteById(id: string, userId: string) {
    validationUtils.requiredValue(id, "id");
    validationUtils.requiredValue(userId, "user id");

    return await prisma.$transaction(async (tx) => {
      // ambil data user dan profile dengan 1 query
      const userData = await tx.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          profile: {
            where: { userId },
            select: { id: true },
          },
        },
      });

      // validation user
      if (!userData) throw new NotFoundError("user not found!");

      // validation profile
      const profileData = userData.profile;
      log.info({ profileData }, "Deleting profile for user");
      if (!profileData) throw new NotFoundError("profile not found!");
      log.info({ profileData }, "Retrieved profile data for user");

      return await tx.profile.delete({
        where: { id: profileData.id },
        select: profileSelect,
      });
    });
  },
};

export default profileService;
