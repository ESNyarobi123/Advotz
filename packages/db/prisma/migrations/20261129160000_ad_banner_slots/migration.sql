-- The no-overlap constraint below compares a uuid column inside a GiST index.
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- CreateEnum
CREATE TYPE "AdSlotState" AS ENUM ('RESERVED', 'ACTIVE', 'RELEASED');

-- CreateTable
CREATE TABLE "AdBannerSlot" (
    "id" UUID NOT NULL,
    "siteId" UUID NOT NULL,
    "campaignId" UUID,
    "position" INTEGER NOT NULL,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "endsAt" TIMESTAMP(3) NOT NULL,
    "state" "AdSlotState" NOT NULL DEFAULT 'RESERVED',
    "createdByUserId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdBannerSlot_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AdBannerSlot_siteId_position_startsAt_idx" ON "AdBannerSlot"("siteId", "position", "startsAt");

-- CreateIndex
CREATE INDEX "AdBannerSlot_campaignId_idx" ON "AdBannerSlot"("campaignId");

-- AddForeignKey
ALTER TABLE "AdBannerSlot" ADD CONSTRAINT "AdBannerSlot_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdBannerSlot" ADD CONSTRAINT "AdBannerSlot_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "AdCampaign"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Two advertisers can never hold the same position at the same hotspot in
-- overlapping periods; released reservations stop blocking the slot.
ALTER TABLE "AdBannerSlot"
    ADD CONSTRAINT "AdBannerSlot_no_overlap"
    EXCLUDE USING gist (
        "siteId" WITH =,
        "position" WITH =,
        tsrange("startsAt", "endsAt", '[)') WITH &&
    )
    WHERE ("state" <> 'RELEASED');
