-- CreateEnum
CREATE TYPE "AdEventType" AS ENUM ('IMPRESSION', 'CLICK');

-- CreateTable
CREATE TABLE "AdEvent" (
    "id" UUID NOT NULL,
    "campaignId" UUID NOT NULL,
    "siteId" UUID NOT NULL,
    "placement" TEXT NOT NULL,
    "position" INTEGER,
    "type" "AdEventType" NOT NULL,
    "target" TEXT,
    "visitorKey" TEXT NOT NULL,
    "bucket" TEXT NOT NULL,
    "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdEvent_pkey" PRIMARY KEY ("id")
);

-- One counted view per campaign, visitor and UTC day. Clicks are never deduplicated.
CREATE UNIQUE INDEX "AdEvent_impression_daily_key"
    ON "AdEvent"("campaignId", "visitorKey", "bucket")
    WHERE "type" = 'IMPRESSION';

-- CreateIndex
CREATE INDEX "AdEvent_campaignId_type_occurredAt_idx" ON "AdEvent"("campaignId", "type", "occurredAt");

-- CreateIndex
CREATE INDEX "AdEvent_campaignId_visitorKey_bucket_idx" ON "AdEvent"("campaignId", "visitorKey", "bucket");

-- CreateIndex
CREATE INDEX "AdEvent_siteId_occurredAt_idx" ON "AdEvent"("siteId", "occurredAt");

-- CreateIndex
CREATE INDEX "AdEvent_occurredAt_idx" ON "AdEvent"("occurredAt");

-- AddForeignKey
ALTER TABLE "AdEvent" ADD CONSTRAINT "AdEvent_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "AdCampaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdEvent" ADD CONSTRAINT "AdEvent_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE CASCADE ON UPDATE CASCADE;
