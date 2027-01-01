import { currencyType, Prisma } from "@/generated/prisma/browser";
import { prisma, PrismaTx } from "@/lib/prisma";
import { CreateBudgetDTO, UpdateBudgetDTO } from "@/lib/types/budget.type";
import { BaseOptionParams } from "@/lib/types/params.type";
import { convertCurrency } from "@/lib/utils/currency.utils";
import { getMonthRange } from "@/lib/utils/date.utils";
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from "@/lib/utils/error.utils";
import { createLogger } from "@/lib/utils/log.utils";
import validationUtils from "@/lib/utils/validation.utils";

const budgetSelect = {
  id: true,
  name: true,
  note: true,
  colorName: true,
  limitAmount: true,
  currencyCode: true,
  categoryId: true,
  category: {
    select: { id: true, name: true, iconName: true, colorName: true },
  },
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.BudgetSelect;

const log = createLogger({ service: "budget-service" });

// validasi user, lalu ambil timezone nya untuk menentukan awal dan akhir bulan
const findUserTimezone = async (tx: PrismaTx, userId: string) => {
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

// category harus milik user, khusus expense, dan belum punya budget lain
const validateCategory = async (
  tx: PrismaTx,
  categoryId: string,
  userId: string,
  excludeId?: string,
) => {
  const categoryData = await tx.category.findUnique({
    where: { id: categoryId, userId },
    select: { type: true },
  });
  if (!categoryData) throw new NotFoundError("category not found!");
  if (categoryData.type !== "expense")
    throw new BadRequestError("budget is only for expense category!");

  const existing = await tx.budget.findFirst({
    where: {
      categoryId,
      userId,
      ...(excludeId && { id: { not: excludeId } }),
    },
    select: { id: true },
  });
  if (existing) throw new ConflictError("this category already has a budget!");
};

// tambahkan spentAmount, yaitu total pengeluaran bulan ini di category nya
// dihitung dari transaction, jadi setiap ganti bulan otomatis mulai dari 0 lagi
const addSpentAmount = async <
  T extends { categoryId: string; currencyCode: currencyType },
>(
  tx: PrismaTx,
  budgets: T[],
  timezone: string,
  userId: string,
) => {
  const [start, end] = getMonthRange(timezone);

  // total per category dan currency, supaya cukup 1 query untuk semua budget
  const rows = await tx.transaction.groupBy({
    by: ["categoryId", "currencyCode"],
    where: {
      userId,
      categoryId: { in: budgets.map((budget) => budget.categoryId) },
      type: "expense",
      deletedAt: null,
      transactionAt: { gte: start, lt: end },
    },
    _sum: { amount: true },
  });

  return budgets.map((budget) => {
    let spentAmount = 0n;

    for (const row of rows) {
      if (row.categoryId !== budget.categoryId) continue;
      spentAmount += convertCurrency(
        row._sum.amount ?? 0n,
        row.currencyCode,
        budget.currencyCode,
      );
    }

    return { ...budget, spentAmount };
  });
};

const budgetService = {
  // find by user id
  async findByUserId(option: BaseOptionParams, userId: string) {
    validationUtils.requiredValue(userId, "user id");
    log.info({ option, userId }, "find all budget with options");
    const { page, limit, search, sortBy, sortOrder } = option;

    const skip = (page - 1) * limit;
    return await prisma.$transaction(async (tx) => {
      const timezone = await findUserTimezone(tx, userId);

      // cari dari nama budget atau nama category
      const where: Prisma.BudgetWhereInput = {
        userId,
        ...(search && {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { category: { name: { contains: search, mode: "insensitive" } } },
          ],
        }),
      };

      const budgetData = await tx.budget.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ [sortBy]: sortOrder }, { id: sortOrder }],
        select: budgetSelect,
      });
      const total = await tx.budget.count({ where });

      return {
        data: await addSpentAmount(tx, budgetData, timezone, userId),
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
      const timezone = await findUserTimezone(tx, userId);

      const budgetData = await tx.budget.findUnique({
        where: { id, userId },
        select: budgetSelect,
      });
      // validation budget
      if (!budgetData) throw new NotFoundError("budget not found!");

      const [budget] = await addSpentAmount(tx, [budgetData], timezone, userId);
      return budget;
    });
  },

  // create
  async create(dto: CreateBudgetDTO, userId: string) {
    validationUtils.requiredValue(userId, "user id");
    log.info({ dto, userId }, "create budget");

    return await prisma.$transaction(async (tx) => {
      const timezone = await findUserTimezone(tx, userId);
      await validateCategory(tx, dto.categoryId, userId);

      const { categoryId, ...data } = dto;
      const budgetData = await tx.budget.create({
        data: {
          ...data,
          user: { connect: { id: userId } },
          category: { connect: { id: categoryId } },
        },
        select: budgetSelect,
      });

      const [budget] = await addSpentAmount(tx, [budgetData], timezone, userId);
      return budget;
    });
  },

  // update by id
  async updateById(dto: UpdateBudgetDTO, id: string, userId: string) {
    validationUtils.requiredValue(id, "id");
    validationUtils.requiredValue(userId, "user id");
    log.info({ dto, budgetId: id, userId }, "update budget");

    return await prisma.$transaction(async (tx) => {
      const timezone = await findUserTimezone(tx, userId);

      const oldBudget = await tx.budget.findUnique({
        where: { id, userId },
        select: { id: true, limitAmount: true, currencyCode: true },
      });
      // validation budget
      if (!oldBudget) throw new NotFoundError("budget not found!");

      if (dto.categoryId !== undefined)
        await validateCategory(tx, dto.categoryId, userId, id);

      const container: Prisma.BudgetUpdateInput = {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.note !== undefined && { note: dto.note }),
        ...(dto.colorName !== undefined && { colorName: dto.colorName }),
        ...(dto.currencyCode !== undefined && {
          currencyCode: dto.currencyCode,
        }),
        ...(dto.limitAmount !== undefined && { limitAmount: dto.limitAmount }),
        ...(dto.categoryId !== undefined && {
          category: { connect: { id: dto.categoryId } },
        }),
      };

      // currency diganti tanpa limitAmount baru, maka batas lama dikonversi ke currency baru
      if (dto.currencyCode !== undefined && dto.limitAmount === undefined)
        container.limitAmount = convertCurrency(
          oldBudget.limitAmount,
          oldBudget.currencyCode,
          dto.currencyCode,
        );

      const budgetData = await tx.budget.update({
        where: { id: oldBudget.id },
        data: container,
        select: budgetSelect,
      });

      const [budget] = await addSpentAmount(tx, [budgetData], timezone, userId);
      return budget;
    });
  },

  // delete by id
  async deleteById(id: string, userId: string) {
    validationUtils.requiredValue(id, "id");
    validationUtils.requiredValue(userId, "user id");
    log.info({ budgetId: id, userId }, "delete budget");

    return await prisma.$transaction(async (tx) => {
      const budgetData = await tx.budget.findUnique({
        where: { id, userId },
        select: { id: true },
      });
      // validation budget
      if (!budgetData) throw new NotFoundError("budget not found!");

      return await tx.budget.delete({
        where: { id: budgetData.id },
        select: budgetSelect,
      });
    });
  },
};

export default budgetService;
