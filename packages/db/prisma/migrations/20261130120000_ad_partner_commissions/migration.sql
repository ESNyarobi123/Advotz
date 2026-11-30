-- AlterEnum
ALTER TYPE "LedgerAccountType" ADD VALUE 'RESELLER_COMMISSION_PENDING';

-- AlterTable
ALTER TABLE "Reseller" ADD COLUMN "adPartnerCode" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Reseller_adPartnerCode_key" ON "Reseller"("adPartnerCode");

-- CreateEnum
CREATE TYPE "AdPartnerCommissionMode" AS ENUM ('PERCENTAGE', 'FIXED');

-- CreateEnum
CREATE TYPE "AdPartnerCommissionState" AS ENUM ('PENDING_HOLD', 'AVAILABLE', 'REVERSED');

-- CreateTable
CREATE TABLE "AdPartnerCommissionPolicy" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "partnerResellerId" UUID,
    "productKey" TEXT,
    "mode" "AdPartnerCommissionMode" NOT NULL,
    "basisPoints" INTEGER,
    "fixedTzs" BIGINT,
    "holdDays" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "effectiveFrom" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "effectiveTo" TIMESTAMP(3),
    "createdByUserId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdPartnerCommissionPolicy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdPartnerCommission" (
    "id" UUID NOT NULL,
    "partnerResellerId" UUID NOT NULL,
    "campaignId" UUID NOT NULL,
    "paymentId" UUID NOT NULL,
    "policyId" UUID NOT NULL,
    "policySnapshot" JSONB NOT NULL,
    "baseTzs" BIGINT NOT NULL,
    "amountTzs" BIGINT NOT NULL,
    "state" "AdPartnerCommissionState" NOT NULL DEFAULT 'PENDING_HOLD',
    "availableAt" TIMESTAMP(3) NOT NULL,
    "releasedAt" TIMESTAMP(3),
    "reversedAt" TIMESTAMP(3),
    "reversalReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdPartnerCommission_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AdPartnerCommissionPolicy_active_productKey_effectiveFrom_idx" ON "AdPartnerCommissionPolicy"("active", "productKey", "effectiveFrom");

-- CreateIndex
CREATE INDEX "AdPartnerCommissionPolicy_partnerResellerId_idx" ON "AdPartnerCommissionPolicy"("partnerResellerId");

-- CreateIndex
CREATE UNIQUE INDEX "AdPartnerCommission_paymentId_key" ON "AdPartnerCommission"("paymentId");

-- CreateIndex
CREATE INDEX "AdPartnerCommission_partnerResellerId_state_idx" ON "AdPartnerCommission"("partnerResellerId", "state");

-- CreateIndex
CREATE INDEX "AdPartnerCommission_state_availableAt_idx" ON "AdPartnerCommission"("state", "availableAt");

-- AddForeignKey
ALTER TABLE "AdPartnerCommissionPolicy" ADD CONSTRAINT "AdPartnerCommissionPolicy_partnerResellerId_fkey" FOREIGN KEY ("partnerResellerId") REFERENCES "Reseller"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdPartnerCommission" ADD CONSTRAINT "AdPartnerCommission_partnerResellerId_fkey" FOREIGN KEY ("partnerResellerId") REFERENCES "Reseller"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdPartnerCommission" ADD CONSTRAINT "AdPartnerCommission_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "AdCampaign"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdPartnerCommission" ADD CONSTRAINT "AdPartnerCommission_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "AdCampaignPayment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdPartnerCommission" ADD CONSTRAINT "AdPartnerCommission_policyId_fkey" FOREIGN KEY ("policyId") REFERENCES "AdPartnerCommissionPolicy"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
