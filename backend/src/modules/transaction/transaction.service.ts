import {
  currencyType,
  Prisma,
  transactionType,
} from "@/generated/prisma/browser";
import { prisma, PrismaTx } from "@/lib/prisma";
import {
  TransactionChartOptionParams,
  TransactionOptionParams,
} from "@/lib/types/params.type";
import {
  CreateTransactionDTO,
  UpdateTransactionDTO,
} from "@/lib/types/transaction.type";
import cloudinaryUtils from "@/lib/utils/cloudinary.utils";
import { convertCurrency } from "@/lib/utils/currency.utils";
import { getLastWeekRange } from "@/lib/utils/date.utils";
import { BadRequestError, NotFoundError } from "@/lib/utils/error.utils";
import { createLogger } from "@/lib/utils/log.utils";
import validationUtils from "@/lib/utils/validation.utils";
import { getTotalBalance } from "@/modules/account/account.service";
import { findOrCreateTags } from "@/modules/tag/tag.service";

const log = createLogger({ service: "transaction-service" });

// tag di setiap transaction, urut abjad
const transactionTagsSelect = {
  select: { tag: { select: { id: true, name: true, colorName: true } } },
  orderBy: { tag: { name: "asc" } },
} satisfies Prisma.Transaction$transactionTagsArgs;

const transactionSelect: Prisma.TransactionSelect = {
  id: true,
  amount: true,
  amountInIdr: true,
  category: {
    select: { id: true, name: true, iconName: true, colorName: true },
  },
  type: true,
  transactionAt: true,
  note: true,
  currencyCode: true,
  receiptUrl: true,
  account: { select: { id: true, name: true } },
  transactionTags: transactionTagsSelect,
  createdAt: true,
  updatedAt: true,
};

const toIdr = (amount: bigint, currencyCode: currencyType) =>
  convertCurrency(amount, currencyCode, "IDR");

// category harus milik user itu sendiri, dan type nya sama dengan type transaction
const validateCategory = async (
  tx: PrismaTx,
  categoryId: string,
  type: transactionType,
  userId: string,
) => {
  const categoryData = await tx.category.findUnique({
    where: { id: categoryId, userId },
    select: { type: true },
  });
  if (!categoryData) throw new NotFoundError("category not found!");
  if (categoryData.type !== type)
    throw new BadRequestError(
      `this category is for ${categoryData.type}, not for ${type}!`,
    );
};

// ambil transaction, sekalian memastikan account dan transaction nya milik user
const findOwnedTransaction = async (
  tx: PrismaTx,
  id: string,
  accountId: string,
  userId: string,
) => {
  // existing user, account dan transaction dengan 1 query
  const userData = await tx.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      accounts: {
        where: { id: accountId },
        select: {
          id: true,
          transactions: {
            where: { id },
            select: {
              id: true,
              amount: true,
              type: true,
              categoryId: true,
              currencyCode: true,
              deletedAt: true,
              receiptPublicId: true,
            },
          },
        },
      },
    },
  });
  // validation user
  if (!userData) throw new NotFoundError("user not found!");

  // validation account
  const accountData = userData.accounts[0];
  if (!accountData)
    throw new NotFoundError("account on this user is not found!");

  // validation transaction
  const transactionData = accountData.transactions[0];
  if (!transactionData)
    throw new NotFoundError("transaction on this account is not found!");

  return transactionData;
};

// validasi user dan account, lalu ambil timezone untuk default tanggal
// accountId kosong artinya semua account milik user
const findUserTimezone = async (
  tx: PrismaTx,
  accountId: string | undefined,
  userId: string,
) => {
  // existing user, profile dan account dengan 1 query
  const userData = await tx.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      profile: { where: { userId }, select: { timezone: true } },
      accounts: { where: { id: accountId }, select: { id: true } },
    },
  });
  // validation user
  if (!userData) throw new NotFoundError("user not found!");

  // validation profile
  if (!userData.profile)
    throw new NotFoundError("this user don't have a profile!");

  // validation account
  if (accountId && !userData.accounts[0])
    throw new NotFoundError("account on this user is not found!");

  return userData.profile.timezone;
};

// balance account tidak diupdate di sini, karena dihitung dari transaction di account service
const transactionService = {
  // find by id
  async findById(id: string, accountId: string, userId: string) {
    validationUtils.requiredValue(id, "id");
    validationUtils.requiredValue(accountId, "account id");
    validationUtils.requiredValue(userId, "user id");
    log.info({ transactionId: id, accountId, userId }, "find transaction");

    const transactionData = await prisma.transaction.findUnique({
      where: {
        id,
        deletedAt: null,
        account: { id: accountId, user: { id: userId } },
      },
      select: transactionSelect,
    });
    if (!transactionData) throw new NotFoundError("transaction not found!");
    return transactionData;
  },

  // find all for data table
  async findAllForDataTable(
    option: TransactionOptionParams,
    accountId: string | undefined,
    userId: string,
  ) {
    validationUtils.requiredValue(userId, "user id");
    log.info({ option, accountId, userId }, "find transactions for datatable");

    return await prisma.$transaction(async (tx) => {
      const timezone = await findUserTimezone(tx, accountId, userId);
      const [oneWeekAgo, now] = getLastWeekRange(timezone);

      const {
        page = 1,
        search = "",
        type = "all",
        limit = 10,
        sortBy = "transactionAt",
        sortOrder = "asc",
        from_date = oneWeekAgo,
        to_date = now,
        tagId,
      } = option;

      const skip = (page - 1) * limit;

      const where: Prisma.TransactionWhereInput = {
        userId,
        ...(accountId && { accountId }),
        deletedAt: null,
        transactionAt: { gte: from_date, lte: to_date },
        ...(type !== "all" && { type }),
        ...(search && {
          note: { contains: search, mode: "insensitive" },
        }),
        ...(tagId && { transactionTags: { some: { tagId } } }),
      };

      // currency tiap transaction bisa berbeda, jadi sort amount memakai nilai IDR nya
      const sortColumn = sortBy === "amount" ? "amountInIdr" : sortBy;

      const transactionData = await tx.transaction.findMany({
        select: transactionSelect,
        where,
        skip,
        take: limit,
        orderBy: [{ [sortColumn]: sortOrder }, { id: sortOrder }],
      });
      const total = await tx.transaction.count({ where });

      return {
        data: transactionData,
        meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
      };
    });
  },

  // find all for chart, tanpa accountId artinya semua account milik user
  async findAllForChart(
    option: TransactionChartOptionParams,
    accountId: string | undefined,
    userId: string,
  ) {
    validationUtils.requiredValue(userId, "user id");
    log.info({ option, accountId, userId }, "find transactions for chart");

    return await prisma.$transaction(async (tx) => {
      const timezone = await findUserTimezone(tx, accountId, userId);
      const [oneWeekAgo, now] = getLastWeekRange(timezone);

      const { type = "all", from_date = oneWeekAgo, to_date = now } = option;

      const transactions = await tx.transaction.findMany({
        where: {
          userId,
          ...(accountId && { accountId }),
          deletedAt: null,
          transactionAt: { gte: from_date, lte: to_date },
          ...(type !== "all" && { type }),
        },
        select: {
          amount: true,
          amountInIdr: true,
          type: true,
          currencyCode: true,
          transactionAt: true,
          category: { select: { id: true, name: true, colorName: true } },
          transactionTags: transactionTagsSelect,
        },
        orderBy: [{ transactionAt: "asc" }, { id: "asc" }],
      });

      // balance di akhir rentang tanggal, grafiknya dihitung mundur dari sini
      const { totalBalance, currencyCode } = await getTotalBalance(tx, userId, {
        accountId,
        until: to_date,
      });

      return {
        endBalance: totalBalance,
        endBalanceInIdr: toIdr(totalBalance, currencyCode),
        transactions,
      };
    });
  },

  // upload receipt
  async uploadReceipt(file: Express.Multer.File | undefined) {
    if (file) {
      const folder = `${process.env.CLOUDINARY_RECEIPT_FOLDER}`;
      const result = await cloudinaryUtils.uploadToCloudinary(
        file.buffer,
        folder,
      );
      const receiptUrl = result.secure_url;
      const receiptPublicId = result.public_id;
      return { receiptUrl, receiptPublicId };
    }
    return { receiptUrl: undefined, receiptPublicId: undefined };
  },

  // delete receipt
  async deleteReceipt(id: string, accountId: string, userId: string) {
    validationUtils.requiredValue(id, "id");
    validationUtils.requiredValue(accountId, "account id");
    validationUtils.requiredValue(userId, "user id");
    log.info({ transactionId: id, accountId, userId }, "delete receipt");

    const { updated, publicId } = await prisma.$transaction(async (tx) => {
      const transactionData = await findOwnedTransaction(
        tx,
        id,
        accountId,
        userId,
      );
      if (!transactionData.receiptPublicId)
        throw new NotFoundError("receipt not found!");

      const updated = await tx.transaction.update({
        where: { id: transactionData.id },
        data: { receiptPublicId: null, receiptUrl: null },
        select: transactionSelect,
      });
      return { updated, publicId: transactionData.receiptPublicId };
    });

    await cloudinaryUtils.tryDeleteFromCloudinary(publicId);
    return updated;
  },

  // create
  async create(dto: CreateTransactionDTO, accountId: string, userId: string) {
    validationUtils.requiredValue(accountId, "account id");
    validationUtils.requiredValue(userId, "user id");
    log.info({ accountId, userId }, "create transaction");

    return await prisma.$transaction(async (tx) => {
      // existing user dan account dengan 1 query
      const userData = await tx.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          accounts: { where: { id: accountId }, select: { id: true } },
        },
      });
      // validation user
      if (!userData) throw new NotFoundError("user not found!");

      // validation account
      const accountData = userData.accounts[0];
      if (!accountData)
        throw new NotFoundError("account on this user is not found!");

      // validation category
      await validateCategory(tx, dto.categoryId, dto.type, userId);

      // tag dikirim berupa nama, yang disimpan id nya
      const { tags = [], ...data } = dto;
      const tagIds = await findOrCreateTags(tx, tags, userId);

      return await tx.transaction.create({
        data: {
          ...data,
          amountInIdr: toIdr(dto.amount, dto.currencyCode),
          accountId: accountData.id,
          userId: userData.id,
          transactionTags: { create: tagIds.map((tagId) => ({ tagId })) },
        },
        select: transactionSelect,
      });
    });
  },

  // update by id
  async updateById(
    dto: UpdateTransactionDTO,
    id: string,
    accountId: string,
    userId: string,
  ) {
    validationUtils.requiredValue(id, "id");
    validationUtils.requiredValue(accountId, "account id");
    validationUtils.requiredValue(userId, "user id");
    log.info({ transactionId: id, accountId, userId }, "update transaction");

    const { updated, oldReceipt } = await prisma.$transaction(async (tx) => {
      const transactionData = await findOwnedTransaction(
        tx,
        id,
        accountId,
        userId,
      );

      // validation category, kalau salah satunya berubah keduanya harus tetap cocok
      const type = dto.type ?? transactionData.type;
      const categoryId = dto.categoryId ?? transactionData.categoryId;
      const isChanged = dto.type !== undefined || dto.categoryId !== undefined;
      if (isChanged && categoryId)
        await validateCategory(tx, categoryId, type, userId);

      const container: Prisma.TransactionUncheckedUpdateInput = {
        ...(dto.amount !== undefined && { amount: dto.amount }),
        ...(dto.type !== undefined && { type: dto.type }),
        ...(dto.transactionAt !== undefined && {
          transactionAt: dto.transactionAt,
        }),
        ...(dto.categoryId !== undefined && { categoryId: dto.categoryId }),
        ...(dto.note !== undefined && { note: dto.note }),
        ...(dto.currencyCode !== undefined && {
          currencyCode: dto.currencyCode,
        }),
        ...(dto.receiptUrl !== undefined && { receiptUrl: dto.receiptUrl }),
        ...(dto.receiptPublicId !== undefined && {
          receiptPublicId: dto.receiptPublicId,
        }),
      };

      // jika salah satu berubah, nilai IDR nya ikut dihitung ulang
      if (dto.amount !== undefined || dto.currencyCode !== undefined)
        container.amountInIdr = toIdr(
          dto.amount ?? transactionData.amount,
          dto.currencyCode ?? transactionData.currencyCode,
        );

      // tag lama dilepas semua, lalu dipasang yang baru
      if (dto.tags !== undefined) {
        const tagIds = await findOrCreateTags(tx, dto.tags, userId);
        container.transactionTags = {
          deleteMany: {},
          create: tagIds.map((tagId) => ({ tagId })),
        };
      }

      const updated = await tx.transaction.update({
        where: { id: transactionData.id },
        data: container,
        select: transactionSelect,
      });
      return { updated, oldReceipt: transactionData.receiptPublicId };
    });

    // receipt lama hanya dihapus kalau ada receipt baru
    if (dto.receiptPublicId !== undefined)
      await cloudinaryUtils.tryDeleteFromCloudinary(oldReceipt);

    return updated;
  },

  // delete by id
  async deleteById(id: string, accountId: string, userId: string) {
    validationUtils.requiredValue(id, "id");
    validationUtils.requiredValue(accountId, "account id");
    validationUtils.requiredValue(userId, "user id");
    log.info({ transactionId: id, accountId, userId }, "delete transaction");

    return await prisma.$transaction(async (tx) => {
      const transactionData = await findOwnedTransaction(
        tx,
        id,
        accountId,
        userId,
      );

      return await tx.transaction.update({
        where: { id: transactionData.id },
        data: { deletedAt: Date.now() },
        select: transactionSelect,
      });
    });
  },

  // restore transaction by id
  async restoreTransactionById(id: string, accountId: string, userId: string) {
    validationUtils.requiredValue(id, "id");
    validationUtils.requiredValue(accountId, "account id");
    validationUtils.requiredValue(userId, "user id");
    log.info({ transactionId: id, accountId, userId }, "restore transaction");

    return await prisma.$transaction(async (tx) => {
      const transactionData = await findOwnedTransaction(
        tx,
        id,
        accountId,
        userId,
      );

      return await tx.transaction.update({
        where: { id: transactionData.id },
        data: { deletedAt: null },
        select: transactionSelect,
      });
    });
  },

  // delete permanent by id
  async deletePermanentById(id: string, accountId: string, userId: string) {
    validationUtils.requiredValue(id, "id");
    validationUtils.requiredValue(accountId, "account id");
    validationUtils.requiredValue(userId, "user id");
    log.info(
      { transactionId: id, accountId, userId },
      "delete transaction permanently",
    );

    const { deleted, publicId } = await prisma.$transaction(async (tx) => {
      const transactionData = await findOwnedTransaction(
        tx,
        id,
        accountId,
        userId,
      );
      if (!transactionData.deletedAt)
        throw new NotFoundError("transaction not ready to delete!");

      const deleted = await tx.transaction.delete({
        where: { id: transactionData.id },
        select: transactionSelect,
      });
      return { deleted, publicId: transactionData.receiptPublicId };
    });

    // delete receipt in cloudinary jika exist
    await cloudinaryUtils.tryDeleteFromCloudinary(publicId);
    return deleted;
  },
};

export default transactionService;
