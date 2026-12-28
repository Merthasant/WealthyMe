import { currencyType, Prisma } from "@/generated/prisma/browser";
import { prisma } from "@/lib/prisma";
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
import { NotFoundError } from "@/lib/utils/error.utils";
import { createLogger } from "@/lib/utils/log.utils";
import validationUtils from "@/lib/utils/validation.utils";

const log = createLogger({ service: "transaction-service" });

// semua waktu dalam milidetik, sama seperti createdAt dan updatedAt
const defaultDate = (timeZone: string) => {
  const timezoneDate = new Date().toLocaleDateString("en-US", {
    timeZone,
  });
  const userDate = new Date(timezoneDate);
  const oneWeekAgo = userDate.getTime() - 7 * 24 * 60 * 60 * 1000;

  return [oneWeekAgo, Date.now()];
};

const transactionSelect: Prisma.TransactionSelect = {
  id: true,
  amount: true,
  amountInIdr: true,
  category: { select: { name: true } },
  type: true,
  transactionAt: true,
  note: true,
  currencyCode: true,
  receiptUrl: true,
  createdAt: true,
  updatedAt: true,
};

const toIdr = (amount: bigint, currencyCode: currencyType) =>
  convertCurrency(amount, currencyCode, "IDR");

// category harus milik user itu sendiri
const validateCategory = async (
  tx: Pick<typeof prisma, "category">,
  categoryId: string,
  userId: string,
) => {
  const categoryData = await tx.category.findUnique({
    where: { id: categoryId, userId },
    select: { id: true },
  });
  if (!categoryData) throw new NotFoundError("category not found!");
};

// ambil transaction, sekalian memastikan account dan transaction nya milik user
const findOwnedTransaction = async (
  tx: Pick<typeof prisma, "user">,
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
const findUserTimezone = async (
  tx: Pick<typeof prisma, "user">,
  accountId: string,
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
  if (!userData.accounts[0])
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
    accountId: string,
    userId: string,
  ) {
    validationUtils.requiredValue(userId, "user id");
    validationUtils.requiredValue(accountId, "account id");
    log.info({ option, accountId, userId }, "find transactions for datatable");

    return await prisma.$transaction(async (tx) => {
      const timezone = await findUserTimezone(tx, accountId, userId);
      const [oneWeekAgo, now] = defaultDate(timezone);

      const {
        page = 1,
        search = "",
        type = "all",
        limit = 10,
        sortBy = "transactionAt",
        sortOrder = "asc",
        from_date = oneWeekAgo,
        to_date = now,
      } = option;

      const skip = (page - 1) * limit;

      const where: Prisma.TransactionWhereInput = {
        userId,
        accountId,
        deletedAt: null,
        transactionAt: { gte: from_date, lte: to_date },
        ...(type !== "all" && { type }),
        ...(search && {
          note: { contains: search, mode: "insensitive" },
        }),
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

  // find all for chart
  async findAllForChart(
    option: TransactionChartOptionParams,
    accountId: string,
    userId: string,
  ) {
    validationUtils.requiredValue(userId, "user id");
    validationUtils.requiredValue(accountId, "account id");
    log.info({ option, accountId, userId }, "find transactions for chart");

    return await prisma.$transaction(async (tx) => {
      const timezone = await findUserTimezone(tx, accountId, userId);
      const [oneWeekAgo, now] = defaultDate(timezone);

      const { type = "all", from_date = oneWeekAgo, to_date = now } = option;

      return await tx.transaction.findMany({
        where: {
          userId,
          accountId,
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
        },
        orderBy: [{ transactionAt: "asc" }, { id: "asc" }],
      });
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

  // hapus file receipt di cloudinary saja
  // dipanggil setelah db berhasil diupdate, jadi kalau gagal cukup dicatat di log
  async deleteReceiptFile(publicId: string) {
    try {
      const result = await cloudinaryUtils.deleteFromCloudinary(publicId);
      if (result?.result !== "ok")
        log.warn({ publicId, result }, "receipt file is not deleted");
    } catch (err) {
      log.warn({ publicId, err }, "failed to delete receipt file");
    }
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

    await transactionService.deleteReceiptFile(publicId);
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
      await validateCategory(tx, dto.categoryId, userId);

      return await tx.transaction.create({
        data: {
          ...dto,
          amountInIdr: toIdr(dto.amount, dto.currencyCode),
          accountId: accountData.id,
          userId: userData.id,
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

      // validation category
      if (dto.categoryId !== undefined)
        await validateCategory(tx, dto.categoryId, userId);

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

      const updated = await tx.transaction.update({
        where: { id: transactionData.id },
        data: container,
        select: transactionSelect,
      });
      return { updated, oldReceipt: transactionData.receiptPublicId };
    });

    // receipt lama hanya dihapus kalau ada receipt baru
    if (dto.receiptPublicId !== undefined && oldReceipt)
      await transactionService.deleteReceiptFile(oldReceipt);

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
    if (publicId) await transactionService.deleteReceiptFile(publicId);
    return deleted;
  },
};

export default transactionService;
