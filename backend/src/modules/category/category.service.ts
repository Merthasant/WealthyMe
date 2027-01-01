import { Prisma } from "@/generated/prisma/browser";
import { prisma, PrismaTx } from "@/lib/prisma";
import {
  CreateCategoryDTO,
  UpdateCategoryDTO,
} from "@/lib/types/category.type";
import { CategoryOptionParams } from "@/lib/types/params.type";
import { ConflictError, NotFoundError } from "@/lib/utils/error.utils";
import { createLogger } from "@/lib/utils/log.utils";
import validationUtils from "@/lib/utils/validation.utils";

const categorySelect: Prisma.CategorySelect = {
  id: true,
  name: true,
  type: true,
  iconName: true,
  colorName: true,
  createdAt: true,
  updatedAt: true,
};

const log = createLogger({ service: "category-service" });

// nama category harus unik per user
const validateUniqueName = async (
  tx: PrismaTx,
  name: string,
  userId: string,
  excludeId?: string,
) => {
  const existing = await tx.category.findFirst({
    where: { name, userId, ...(excludeId && { id: { not: excludeId } }) },
    select: { id: true },
  });
  if (existing) throw new ConflictError("category name is exist!");
};

const categoryService = {
  // find by user id
  async findByUserId(option: CategoryOptionParams, userId: string) {
    validationUtils.requiredValue(userId, "user id");
    log.info({ option, userId }, "find all category with options");
    const {
      page = 1,
      limit = 50,
      search = "",
      sortBy = "updatedAt",
      sortOrder = "asc",
      type = "all",
    } = option;

    const skip = (page - 1) * limit;
    return await prisma.$transaction(async (tx) => {
      const where: Prisma.CategoryWhereInput = {
        userId,
        ...(type !== "all" && { type }),
        ...(search && { name: { contains: search, mode: "insensitive" } }),
      };

      const userData = await tx.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          categories: {
            where,
            skip,
            take: limit,
            orderBy: [{ [sortBy]: sortOrder }, { id: sortOrder }],
            select: categorySelect,
          },
        },
      });
      // validation user
      if (!userData) throw new NotFoundError("user not found!");

      const categoryData = userData.categories;
      const total = await tx.category.count({ where });

      return {
        data: categoryData,
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      };
    });
  },

  // find by id
  async findById(id: string, userId: string) {
    validationUtils.requiredValue(id, "id");
    validationUtils.requiredValue(userId, "user id");

    return await prisma.$transaction(async (tx) => {
      // get user dan category milik user
      const userData = await tx.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          categories: { where: { id }, select: categorySelect },
        },
      });
      // validation user
      if (!userData) throw new NotFoundError("user not found!");

      // validation category
      const categoryData = userData.categories[0];
      if (!categoryData) throw new NotFoundError("category not found!");

      return categoryData;
    });
  },

  // create
  async create(dto: CreateCategoryDTO, userId: string) {
    validationUtils.requiredValue(userId, "user id");
    validationUtils.isTransactionType(dto.type);
    log.info({ dto, userId }, "create category");

    return await prisma.$transaction(async (tx) => {
      // get user
      const userData = await tx.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
        },
      });
      // validation user
      if (!userData) throw new NotFoundError("user not found!");

      await validateUniqueName(tx, dto.name, userId);

      return await tx.category.create({
        data: { ...dto, user: { connect: { id: userId } } },
        select: categorySelect,
      });
    });
  },

  // update by id
  async updateById(dto: UpdateCategoryDTO, id: string, userId: string) {
    validationUtils.requiredValue(id, "id");
    validationUtils.requiredValue(userId, "user id");
    if (dto.type !== undefined) validationUtils.isTransactionType(dto.type);
    log.info({ dto, categoryId: id, userId }, "update category");

    return await prisma.$transaction(async (tx) => {
      // get user dan category milik user
      const userData = await tx.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          categories: { where: { id }, select: { id: true, type: true } },
        },
      });
      // validation user
      if (!userData) throw new NotFoundError("user not found!");

      // validation category
      const categoryData = userData.categories[0];
      if (!categoryData) throw new NotFoundError("category not found!");

      // type tidak boleh diganti kalau sudah dipakai, supaya tetap sama dengan type transaction
      // transaction yang sudah dihapus ikut dihitung, karena masih bisa di restore
      if (dto.type !== undefined && dto.type !== categoryData.type) {
        const used = await tx.transaction.findFirst({
          where: { categoryId: id },
          select: { id: true },
        });
        if (used)
          throw new ConflictError(
            "type can't be changed, this category is already used by transactions!",
          );

        // budget hanya untuk category expense
        const budget = await tx.budget.findFirst({
          where: { categoryId: id },
          select: { id: true },
        });
        if (budget)
          throw new ConflictError(
            "type can't be changed, this category already has a budget!",
          );
      }

      if (dto.name !== undefined)
        await validateUniqueName(tx, dto.name, userId, id);

      const container: Prisma.CategoryUpdateInput = {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.type !== undefined && { type: dto.type }),
        ...(dto.iconName !== undefined && { iconName: dto.iconName }),
        ...(dto.colorName !== undefined && { colorName: dto.colorName }),
      };

      return await tx.category.update({
        where: { id: categoryData.id },
        data: container,
        select: categorySelect,
      });
    });
  },

  // delete by id
  async deleteById(id: string, userId: string) {
    validationUtils.requiredValue(id, "id");
    validationUtils.requiredValue(userId, "user id");
    log.info({ categoryId: id, userId }, "delete category");

    return await prisma.$transaction(async (tx) => {
      // get user dan category milik user
      const userData = await tx.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          categories: { where: { id }, select: { id: true } },
        },
      });
      // validation user
      if (!userData) throw new NotFoundError("user not found!");

      // validation category
      const categoryData = userData.categories[0];
      if (!categoryData) throw new NotFoundError("category not found!");

      return await tx.category.delete({
        where: { id: categoryData.id },
        select: categorySelect,
      });
    });
  },
};

export default categoryService;
