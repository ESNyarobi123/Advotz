-- AlterEnum
ALTER TYPE "LedgerAccountType" ADD VALUE 'PLATFORM_CASH_RECEIVED';
ALTER TYPE "LedgerAccountType" ADD VALUE 'PLATFORM_ADVERTISING_DEFERRED';
ALTER TYPE "LedgerAccountType" ADD VALUE 'PLATFORM_ADVERTISING_REVENUE';

-- CreateEnum
CREATE TYPE "AdPaymentMethod" AS ENUM ('CASH', 'MOBILE_MONEY', 'BANK_TRANSFER', 'OTHER');

-- CreateEnum
CREATE TYPE "AdPaymentState" AS ENUM ('CONFIRMED', 'REFUNDED');

-- CreateTable
CREATE TABLE "AdCampaignPayment" (
    "id" UUID NOT NULL,
    "campaignId" UUID NOT NULL,
    "amountTzs" BIGINT NOT NULL,
    "creditAppliedTzs" BIGINT NOT NULL DEFAULT 0,
    "method" "AdPaymentMethod" NOT NULL,
    "reference" TEXT,
    "state" "AdPaymentState" NOT NULL DEFAULT 'CONFIRMED',
    "receivedAt" TIMESTAMP(3) NOT NULL,
    "recognizedAt" TIMESTAMP(3),
    "refundedAt" TIMESTAMP(3),
    "refundReason" TEXT,
    "confirmedByUserId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdCampaignPayment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AdCampaignPayment_campaignId_state_idx" ON "AdCampaignPayment"("campaignId", "state");

-- AddForeignKey
ALTER TABLE "AdCampaignPayment" ADD CONSTRAINT "AdCampaignPayment_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "AdCampaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;
