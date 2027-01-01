import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client";

const connectionString = `${process.env.DATABASE_URL}`;

const adapter = new PrismaPg({ connectionString });
// unix dalam milidetik, dihitung di setiap query supaya waktunya selalu terbaru
const prisma = new PrismaClient({ adapter }).$extends({
  query: {
    $allModels: {
      async create({ args, query }) {
        const now = Date.now();
        args.data = {
          ...args.data,
          createdAt: now,
          updatedAt: now,
        };
        return query(args);
      },
      async createMany({ args, query }) {
        const now = Date.now();
        const data = Array.isArray(args.data) ? args.data : [args.data];
        args.data = data.map((item) => ({
          ...item,
          createdAt: now,
          updatedAt: now,
        })) as typeof args.data;
        return query(args);
      },
      async update({ args, query }) {
        const now = Date.now();
        args.data = {
          ...args.data,
          updatedAt: now,
        };
        return query(args);
      },
      async updateMany({ args, query }) {
        const now = Date.now();
        args.data = {
          ...args.data,
          updatedAt: now,
        };
        return query(args);
      },
      async upsert({ args, query }) {
        const now = Date.now();
        args.create = {
          ...args.create,
          createdAt: now,
          updatedAt: now,
        };
        args.update = {
          ...args.update,
          updatedAt: now,
        };
        return query(args);
      },
    },
  },
});

// tipe untuk function yang dipanggil di dalam prisma.$transaction, bisa diisi prisma atau tx
export type PrismaTx = Pick<
  typeof prisma,
  | "user"
  | "account"
  | "category"
  | "refreshToken"
  | "transaction"
  | "budget"
  | "tag"
>;

export { prisma };
