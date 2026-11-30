-- CreateEnum
CREATE TYPE "AdCampaignReviewState" AS ENUM ('NOT_SUBMITTED', 'PENDING_REVIEW', 'APPROVED', 'REJECTED');

-- AlterTable
ALTER TABLE "AdCampaign" ADD COLUMN "reviewState" "AdCampaignReviewState" NOT NULL DEFAULT 'NOT_SUBMITTED',
ADD COLUMN "submittedAt" TIMESTAMP(3),
ADD COLUMN "reviewedAt" TIMESTAMP(3),
ADD COLUMN "reviewedByUserId" UUID,
ADD COLUMN "reviewNote" TEXT;

-- CreateIndex
CREATE INDEX "AdCampaign_reviewState_submittedAt_idx" ON "AdCampaign"("reviewState", "submittedAt");
