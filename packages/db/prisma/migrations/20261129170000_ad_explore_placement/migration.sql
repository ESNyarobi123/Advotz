-- CreateEnum
CREATE TYPE "AdExploreCategory" AS ENUM ('PROMOTIONS', 'EVENTS', 'HOLIDAYS', 'JOBS');

-- AlterTable
ALTER TABLE "AdCampaign" ADD COLUMN "exploreCategory" "AdExploreCategory";
