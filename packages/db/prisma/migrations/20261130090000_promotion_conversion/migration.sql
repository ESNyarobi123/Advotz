-- AlterTable
ALTER TABLE "AdCampaign" ADD COLUMN "promotionRequestId" UUID;

-- CreateIndex
CREATE UNIQUE INDEX "AdCampaign_promotionRequestId_key" ON "AdCampaign"("promotionRequestId");

-- AddForeignKey
ALTER TABLE "AdCampaign" ADD CONSTRAINT "AdCampaign_promotionRequestId_fkey" FOREIGN KEY ("promotionRequestId") REFERENCES "PromotionRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- The guest lead form sells these durations, so the banner catalogue must be
-- able to quote them. Admin → Ads pricing can change the prices from here on.
INSERT INTO "AdProductRate" ("id", "productId", "durationDays", "priceTzs", "active")
SELECT gen_random_uuid(), p."id", r."days", r."price", true
FROM "AdProduct" p
JOIN (
    VALUES
        ('captive-banner', 21, 25000::BIGINT),
        ('captive-banner', 90, 80000::BIGINT),
        ('captive-banner', 180, 150000::BIGINT),
        ('captive-banner', 270, 210000::BIGINT),
        ('captive-banner', 365, 260000::BIGINT)
) AS r("key", "days", "price") ON p."key" = r."key"
ON CONFLICT ("productId", "durationDays") DO NOTHING;
