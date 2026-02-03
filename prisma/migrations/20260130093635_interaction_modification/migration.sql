/*
  Warnings:

  - Added the required column `creationType` to the `interactions` table without a default value. This is not possible if the table is not empty.
  - Added the required column `subject` to the `interactions` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "InteractionCreationType" AS ENUM ('assignedByOther', 'selfCreated', 'systemCreated');

-- AlterTable
ALTER TABLE "interactions" ADD COLUMN     "assigned_to_user_id" TEXT,
ADD COLUMN     "attempts" INTEGER,
ADD COLUMN     "creationType" "InteractionCreationType" NOT NULL,
ADD COLUMN     "subject" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "leads" ADD COLUMN     "externalId" TEXT;

-- AddForeignKey
ALTER TABLE "interactions" ADD CONSTRAINT "interactions_assigned_to_user_id_fkey" FOREIGN KEY ("assigned_to_user_id") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
