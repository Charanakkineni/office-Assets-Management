-- DropForeignKey
ALTER TABLE "AssignmentHistory" DROP CONSTRAINT "AssignmentHistory_assetId_fkey";

-- AlterTable
ALTER TABLE "AssignmentHistory" ALTER COLUMN "assetId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "AssignmentHistory" ADD CONSTRAINT "AssignmentHistory_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE SET NULL ON UPDATE CASCADE;
