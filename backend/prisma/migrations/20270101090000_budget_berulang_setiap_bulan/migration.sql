/*
  Budget sekarang berulang setiap bulan, jadi tanggal mulai dan selesai tidak dipakai lagi.

  Warnings:
  - You are about to drop the column `end_at` on the `budget` table. All the data in the column will be lost.
  - You are about to drop the column `start_at` on the `budget` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[user_id,category_id]` on the table `budget` will be added.
  - Added the required column `currency_code` to the `budget` table without a default value. This is not possible if the table is not empty.
*/
-- DropIndex
DROP INDEX "budget_user_id_category_id_idx";

-- DropIndex
DROP INDEX "budget_user_id_start_at_end_at_idx";

-- AlterTable
ALTER TABLE "budget" DROP COLUMN "end_at",
DROP COLUMN "start_at",
ADD COLUMN     "currency_code" "currency_type" NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "budget_user_id_category_id_key" ON "budget"("user_id", "category_id");
