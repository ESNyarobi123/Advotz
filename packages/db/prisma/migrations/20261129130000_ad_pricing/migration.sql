-- CreateEnum
CREATE TYPE "AdChannel" AS ENUM ('CAPTIVE_PORTAL', 'PROMOTIONS', 'EVENTS', 'HOLIDAYS', 'JOBS');

-- CreateEnum
CREATE TYPE "AdDiscountEligibility" AS ENUM ('ALL', 'PARTNER', 'FIRST_TIME', 'RETURNING', 'BULK', 'VOUCHER', 'NEGOTIATED');

-- CreateEnum
CREATE TYPE "AdDiscountKind" AS ENUM ('PERCENTAGE', 'FIXED');

-- CreateTable
CREATE TABLE "AdProduct" (
    "id" UUID NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "channel" "AdChannel" NOT NULL,
    "premiumSurchargeBps" INTEGER NOT NULL DEFAULT 0,
    "partnerDiscountBps" INTEGER NOT NULL DEFAULT 0,
    "commissionEligible" BOOLEAN NOT NULL DEFAULT true,
    "maxInventory" INTEGER,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdProduct_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdProductRate" (
    "id" UUID NOT NULL,
    "productId" UUID NOT NULL,
    "durationDays" INTEGER NOT NULL,
    "priceTzs" BIGINT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "AdProductRate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdDiscount" (
    "id" UUID NOT NULL,
    "code" TEXT,
    "name" TEXT NOT NULL,
    "kind" "AdDiscountKind" NOT NULL,
    "valueBps" INTEGER,
    "amountTzs" BIGINT,
    "eligibility" "AdDiscountEligibility" NOT NULL DEFAULT 'ALL',
    "channels" "AdChannel"[] DEFAULT ARRAY[]::"AdChannel"[],
    "startsAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "maxUses" INTEGER,
    "usedCount" INTEGER NOT NULL DEFAULT 0,
    "maxDiscountTzs" BIGINT,
    "stackable" BOOLEAN NOT NULL DEFAULT false,
    "isCredit" BOOLEAN NOT NULL DEFAULT false,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdByUserId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdDiscount_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AdProduct_key_key" ON "AdProduct"("key");

-- CreateIndex
CREATE INDEX "AdProduct_channel_active_sortOrder_idx" ON "AdProduct"("channel", "active", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "AdProductRate_productId_durationDays_key" ON "AdProductRate"("productId", "durationDays");

-- CreateIndex
CREATE UNIQUE INDEX "AdDiscount_code_key" ON "AdDiscount"("code");

-- CreateIndex
CREATE INDEX "AdDiscount_active_startsAt_endsAt_idx" ON "AdDiscount"("active", "startsAt", "endsAt");

-- AddForeignKey
ALTER TABLE "AdProductRate" ADD CONSTRAINT "AdProductRate_productId_fkey" FOREIGN KEY ("productId") REFERENCES "AdProduct"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Seed the pricing catalogue from the Advertising & Commercial Pricing Master Plan.
-- Everything below is editable in Admin → Ads pricing; these rows only set the start.
INSERT INTO "AdProduct" ("id", "key", "name", "channel", "premiumSurchargeBps", "partnerDiscountBps", "commissionEligible", "maxInventory", "active", "sortOrder", "updatedAt")
VALUES
    (gen_random_uuid(), 'captive-banner', 'Captive Portal banner', 'CAPTIVE_PORTAL', 5000, 2500, true, NULL, true, 0, CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'promo-basic', 'Basic Promotion & Offer', 'PROMOTIONS', 0, 2500, true, NULL, true, 1, CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'promo-featured', 'Featured Promotion & Offer', 'PROMOTIONS', 0, 2500, true, NULL, true, 2, CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'event-featured', 'Featured Local Event', 'EVENTS', 0, 2500, true, NULL, true, 3, CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'holiday-featured', 'Featured Local Holiday', 'HOLIDAYS', 0, 2500, true, NULL, true, 4, CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'job-featured', 'Featured Job & Opportunity', 'JOBS', 0, 2500, true, NULL, true, 5, CURRENT_TIMESTAMP)
ON CONFLICT ("key") DO NOTHING;

INSERT INTO "AdProductRate" ("id", "productId", "durationDays", "priceTzs", "active")
SELECT gen_random_uuid(), p."id", r."days", r."price", true
FROM "AdProduct" p
JOIN (
    VALUES
        ('captive-banner', 7, 10000::BIGINT),
        ('captive-banner', 14, 18000::BIGINT),
        ('captive-banner', 30, 30000::BIGINT),
        ('promo-basic', 7, 3000::BIGINT),
        ('promo-basic', 14, 5000::BIGINT),
        ('promo-basic', 30, 10000::BIGINT),
        ('promo-featured', 7, 7000::BIGINT),
        ('promo-featured', 30, 20000::BIGINT),
        ('event-featured', 7, 5000::BIGINT),
        ('event-featured', 14, 8000::BIGINT),
        ('event-featured', 30, 15000::BIGINT),
        ('holiday-featured', 7, 10000::BIGINT),
        ('holiday-featured', 14, 18000::BIGINT),
        ('holiday-featured', 30, 30000::BIGINT),
        ('job-featured', 7, 5000::BIGINT),
        ('job-featured', 14, 8000::BIGINT),
        ('job-featured', 30, 12000::BIGINT)
) AS r("key", "days", "price") ON p."key" = r."key"
ON CONFLICT ("productId", "durationDays") DO NOTHING;
