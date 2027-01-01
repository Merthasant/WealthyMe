import { Prisma } from "@/generated/prisma/browser";
import { prisma, PrismaTx } from "@/lib/prisma";
import { BaseOptionParams } from "@/lib/types/params.type";
import { CreateTagDTO, UpdateTagDTO } from "@/lib/types/tag.type";
import { getMonthRange } from "@/lib/utils/date.utils";
import { ConflictError, NotFoundError } from "@/lib/utils/error.utils";
import { createLogger } from "@/lib/utils/log.utils";
import { findUserTimezone } from "@/lib/utils/timezone.utils";
import validationUtils from "@/lib/utils/validation.utils";

const tagSelect = {
  id: true,
  name: true,
  colorName: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.TagSelect;

// warna untuk tag yang dibuat otomatis dari form transaction
const defaultColorName = "gray";

const log = createLogger({ service: "tag-service" });

// nama tag harus unik per user
const validateUniqueName = async (
  tx: PrismaTx,
  name: string,
  userId: string,
  excludeId?: string,
) => {
  const existing = await tx.tag.findFirst({
    where: { name, userId, ...(excludeId && { id: { not: excludeId } }) },
    select: { id: true },
  });
  if (existing) throw new ConflictError("tag name is exist!");
};

// pastikan tag nya milik user
const validateOwnedTag = async (tx: PrismaTx, id: string, userId: string) => {
  const tagData = await tx.tag.findUnique({
    where: { id, userId },
    select: { id: true },
  });
  if (!tagData) throw new NotFoundError("tag not found!");
};

// dipakai transaction service: ubah nama tag jadi id, yang belum ada dibuatkan
export const findOrCreateTags = async (
  tx: PrismaTx,
  names: string[],
  userId: string,
) => {
  const existing = await tx.tag.findMany({
    where: { userId, name: { in: names } },
    select: { id: true, name: true },
  });
  const tagIds = existing.map((tag) => tag.id);

  for (const name of names) {
    if (existing.some((tag) => tag.name === name)) continue;

    const newTag = await tx.tag.create({
      data: { name, colorName: defaultColorName, userId },
      select: { id: true },
    });
    tagIds.push(newTag.id);
  }

  return tagIds;
};

const tagService = {
  // find by user id, beserta total pengeluaran bulan ini di setiap tag
  async findByUserId(option: BaseOptionParams, userId: string) {
    validationUtils.requiredValue(userId, "user id");
    log.info({ option, userId }, "find all tag with options");
    const { page, limit, search, sortBy, sortOrder } = option;

    const skip = (page - 1) * limit;
    return await prisma.$transaction(async (tx) => {
      const timezone = await findUserTimezone(tx, userId);
      const [start, end] = getMonthRange(timezone);

      // nama disimpan tanpa #, jadi #kantor dicari sebagai kantor
      const keyword = search.replace("#", "");
      const where: Prisma.TagWhereInput = {
        userId,
        ...(keyword && { name: { contains: keyword, mode: "insensitive" } }),
      };

      const tagData = await tx.tag.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ [sortBy]: sortOrder }, { id: sortOrder }],
        select: {
          ...tagSelect,
          transactionTags: {
            where: {
              transaction: {
                type: "expense",
                deletedAt: null,
                transactionAt: { gte: start, lt: end },
              },
            },
            select: { transaction: { select: { amountInIdr: true } } },
          },
        },
      });
      const total = await tx.tag.count({ where });

      // currency transaction bisa berbeda, jadi yang dijumlahkan nilai IDR nya
      const data = tagData.map(({ transactionTags, ...tag }) => {
        let spentInIdr = 0n;
        for (const { transaction } of transactionTags)
          spentInIdr += transaction.amountInIdr;

        return { ...tag, spentInIdr };
      });

      return {
        data,
        meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
      };
    });
  },

  // create
  async create(dto: CreateTagDTO, userId: string) {
    validationUtils.requiredValue(userId, "user id");
    log.info({ dto, userId }, "create tag");

    return await prisma.$transaction(async (tx) => {
      await validateUniqueName(tx, dto.name, userId);

      return await tx.tag.create({
        data: { ...dto, userId },
        select: tagSelect,
      });
    });
  },

  // update by id
  async updateById(dto: UpdateTagDTO, id: string, userId: string) {
    validationUtils.requiredValue(id, "id");
    validationUtils.requiredValue(userId, "user id");
    log.info({ dto, tagId: id, userId }, "update tag");

    return await prisma.$transaction(async (tx) => {
      await validateOwnedTag(tx, id, userId);
      if (dto.name !== undefined)
        await validateUniqueName(tx, dto.name, userId, id);

      const container: Prisma.TagUpdateInput = {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.colorName !== undefined && { colorName: dto.colorName }),
      };

      return await tx.tag.update({
        where: { id },
        data: container,
        select: tagSelect,
      });
    });
  },

  // delete by id, transaction nya tetap ada tanpa tag ini
  async deleteById(id: string, userId: string) {
    validationUtils.requiredValue(id, "id");
    validationUtils.requiredValue(userId, "user id");
    log.info({ tagId: id, userId }, "delete tag");

    return await prisma.$transaction(async (tx) => {
      await validateOwnedTag(tx, id, userId);

      return await tx.tag.delete({ where: { id }, select: tagSelect });
    });
  },
};

export default tagService;
