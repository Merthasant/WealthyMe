import { currencyType, Prisma } from "@/generated/prisma/browser";
import { prisma } from "@/lib/prisma";
import { CreateAccountDTO, UpdateAccountDTO } from "@/lib/types/account.type";
import { AccountOptionParams } from "@/lib/types/params.type";
import {
  calculateAccountBalance,
  TransactionSumRows,
} from "@/lib/utils/calculate.utils";
import { convertCurrency } from "@/lib/utils/currency.utils";
import { NotFoundError } from "@/lib/utils/error.utils";
import { createLogger } from "@/lib/utils/log.utils";
import validationUtils from "@/lib/utils/validation.utils";

const accountSelect: Prisma.AccountSelect = {
  id: true,
  name: true,
  initialBalance: true,
  type: true,
  currencyCode: true,
  colorName: true,
  createdAt: true,
  updatedAt: true,
};

const log = createLogger({ service: "account-service" });

// disamakan ke IDR dulu, karena currency tiap account bisa berbeda
const sortByBalance = <
  T extends { id: string; balance: bigint; currencyCode: currencyType },
>(
  accounts: T[],
  sortOrder: "asc" | "desc",
): T[] => {
  const direction = sortOrder === "asc" ? 1 : -1;

  return accounts
    .map((account) => ({
      account,
      balanceInIdr: convertCurrency(
        account.balance,
        account.currencyCode,
        "IDR",
      ),
    }))
    .sort((a, b) => {
      if (a.balanceInIdr !== b.balanceInIdr)
        return a.balanceInIdr < b.balanceInIdr ? -direction : direction;
      return a.account.id < b.account.id ? -direction : direction;
    })
    .map(({ account }) => account);
};

const accountService = {
  // find by id
  async findById(id: string, userId: string) {
    validationUtils.requiredValue(id, "id");
    validationUtils.requiredValue(userId, "user id");

    log.info({ accountId: id, userId }, "find account by id");

    return await prisma.$transaction(async (tx) => {
      // get user dan account dengan 1 query
      const userData = await tx.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          accounts: { where: { id }, select: accountSelect },
        },
      });
      // validation user
      if (!userData) throw new NotFoundError("user not found!");

      const accountData = userData.accounts[0];
      // validation account
      if (!accountData)
        throw new NotFoundError("account on this user is not found!");

      const accountAmountTypeSum = await tx.transaction.groupBy({
        by: ["type", "currencyCode"],
        where: { accountId: id, deletedAt: null },
        _sum: { amount: true },
      });

      const accountWithBalance = {
        ...accountData,
        balance: calculateAccountBalance(accountData, accountAmountTypeSum),
      };

      log.info({ accountId: id, userId }, "account found by id");
      return accountWithBalance;
    });
  },

  // find all
  async findAll(options: AccountOptionParams, userId: string) {
    validationUtils.requiredValue(userId, "user id");
    log.info({ userId, options }, "find all account with options");
    const {
      page = 1,
      limit = 10,
      search = "",
      sortBy = "updatedAt",
      sortOrder = "asc",
      type = "all",
    } = options;

    const skip = (page - 1) * limit;

    return await prisma.$transaction(async (tx) => {
      const where: Prisma.AccountWhereInput = {
        userId,
        ...(type !== "all" && { type }),
        ...(search && { name: { contains: search, mode: "insensitive" } }),
      };

      // balance bukan column di db, jadi sort dan pagination nya dilakukan setelah dihitung
      const isSortByBalance = sortBy === "balance";

      const userData = await tx.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          accounts: {
            where,
            ...(!isSortByBalance && {
              skip,
              take: limit,
              orderBy: [{ [sortBy]: sortOrder }, { id: sortOrder }],
            }),
            select: accountSelect,
          },
        },
      });

      // validation user
      if (!userData) throw new NotFoundError("user not found!");

      const accountData = userData.accounts;

      const total = await tx.account.count({ where });

      const sums = await tx.transaction.groupBy({
        by: ["accountId", "type", "currencyCode"],
        where: {
          accountId: { in: accountData.map((a) => a.id) },
          deletedAt: null,
        },
        _sum: { amount: true },
      });

      // kelompokkan hasil sum per account
      const sumsByAccount = new Map<string, TransactionSumRows[]>();

      for (const row of sums) {
        const rows = sumsByAccount.get(row.accountId) ?? [];
        rows.push(row);
        sumsByAccount.set(row.accountId, rows);
      }

      const container = accountData.map((account) => ({
        ...account,
        balance: calculateAccountBalance(
          account,
          sumsByAccount.get(account.id) ?? [],
        ),
      }));

      const data = isSortByBalance
        ? sortByBalance(container, sortOrder).slice(skip, skip + limit)
        : container;

      log.info({ userId, options }, "account found with options");
      return {
        data,
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      };
    });
  },

  // create
  async create(dto: CreateAccountDTO, userId: string) {
    validationUtils.requiredValue(userId, "user id");
    const { initialBalance = 0n, ...data } = dto;
    log.info({ userId, data }, "create account");

    return await prisma.$transaction(async (tx) => {
      // validation user
      const userData = await tx.user.findUnique({
        where: { id: userId },
        select: { id: true },
      });
      if (!userData) throw new NotFoundError("user not found!");

      log.info({ userId, data }, "account create");
      return await tx.account.create({
        data: {
          ...data,
          initialBalance,
          user: { connect: { id: userData.id } },
        },
        select: accountSelect,
      });
    });
  },

  // update
  async updateById(dto: UpdateAccountDTO, userId: string, id: string) {
    validationUtils.requiredValue(userId, "user id");
    validationUtils.requiredValue(id, "id");

    log.info({ userId, dto }, "update account");
    return await prisma.$transaction(async (tx) => {
      // get user dan account dengan 1 query
      const userData = await tx.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          accounts: {
            where: { id },
            select: { id: true, initialBalance: true, currencyCode: true },
          },
        },
      });
      // validation user
      if (!userData) throw new NotFoundError("user not found!");

      // validation account
      const accountData = userData.accounts[0];
      if (!accountData)
        throw new NotFoundError("account on this user is not found!");

      const container: Prisma.AccountUpdateInput = {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.type !== undefined && { type: dto.type }),
        ...(dto.colorName !== undefined && { colorName: dto.colorName }),
        ...(dto.currencyCode !== undefined && {
          currencyCode: dto.currencyCode,
        }),
        ...(dto.initialBalance !== undefined && {
          initialBalance: dto.initialBalance,
        }),
      };

      // currency diganti tanpa initialBalance baru, maka initialBalance lama dikonversi ke currency baru
      if (dto.currencyCode !== undefined && dto.initialBalance === undefined)
        container.initialBalance = convertCurrency(
          accountData.initialBalance,
          accountData.currencyCode,
          dto.currencyCode,
        );

      log.info({ userId, dto }, "account update");
      return await tx.account.update({
        where: { id: accountData.id, user: { id: userData.id } },
        data: container,
        select: accountSelect,
      });
    });
  },

  // delete
  async deleteById(userId: string, id: string) {
    validationUtils.requiredValue(userId, "user id");
    validationUtils.requiredValue(id, "id");
    log.info({ userId, accountId: id }, "delete account");

    return await prisma.$transaction(async (tx) => {
      // get user dan account dengan 1 query
      const userData = await tx.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          accounts: { where: { id }, select: { id: true } },
        },
      });
      // validation user
      if (!userData) throw new NotFoundError("user not found!");

      // validation account
      const accountData = userData.accounts[0];
      if (!accountData)
        throw new NotFoundError("account on this user is not found!");

      log.info({ userId, accountId: id }, "account delete");
      return await tx.account.delete({
        where: { id: accountData.id, user: { id: userData.id } },
        select: accountSelect,
      });
    });
  },
};

export default accountService;
