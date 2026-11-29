-- CreateTable
CREATE TABLE "Advertiser" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "contactName" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "notes" TEXT NOT NULL DEFAULT '',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdByUserId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Advertiser_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Advertiser_active_name_idx" ON "Advertiser"("active", "name");

-- AlterTable
ALTER TABLE "AdCampaign"
    ADD COLUMN "advertiserId" UUID,
    ADD COLUMN "productKey" TEXT,
    ADD COLUMN "durationDays" INTEGER,
    ADD COLUMN "premiumPlacement" BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN "partnerResellerId" UUID,
    ADD COLUMN "basePriceTzs" BIGINT,
    ADD COLUMN "premiumSurchargeTzs" BIGINT,
    ADD COLUMN "subtotalTzs" BIGINT,
    ADD COLUMN "discountTotalTzs" BIGINT,
    ADD COLUMN "cashDueTzs" BIGINT,
    ADD COLUMN "creditAppliedTzs" BIGINT,
    ADD COLUMN "discountSnapshot" JSONB NOT NULL DEFAULT '[]',
    ADD COLUMN "agreedAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "AdCampaign_advertiserId_createdAt_idx" ON "AdCampaign"("advertiserId", "createdAt");

-- CreateIndex
CREATE INDEX "AdCampaign_partnerResellerId_idx" ON "AdCampaign"("partnerResellerId");

-- AddForeignKey
ALTER TABLE "AdCampaign" ADD CONSTRAINT "AdCampaign_advertiserId_fkey" FOREIGN KEY ("advertiserId") REFERENCES "Advertiser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdCampaign" ADD CONSTRAINT "AdCampaign_partnerResellerId_fkey" FOREIGN KEY ("partnerResellerId") REFERENCES "Reseller"("id") ON DELETE SET NULL ON UPDATE CASCADE;
