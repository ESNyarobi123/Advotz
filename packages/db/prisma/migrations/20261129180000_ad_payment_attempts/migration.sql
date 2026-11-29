-- CreateEnum
CREATE TYPE "AdPaymentAttemptState" AS ENUM ('CREATED', 'DISPATCHING', 'PENDING', 'UNKNOWN', 'COMPLETED', 'FAILED', 'EXPIRED', 'VOIDED', 'NEEDS_REVIEW');

-- CreateTable
CREATE TABLE "AdPaymentAttempt" (
    "id" UUID NOT NULL,
    "campaignId" UUID NOT NULL,
    "provider" TEXT NOT NULL,
    "providerAccountId" TEXT NOT NULL,
    "providerReference" TEXT,
    "idempotencyKey" TEXT NOT NULL,
    "requestPayload" JSONB NOT NULL,
    "requestHash" TEXT NOT NULL,
    "state" "AdPaymentAttemptState" NOT NULL DEFAULT 'CREATED',
    "amountTzs" BIGINT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "customerName" TEXT,
    "expiresAt" TIMESTAMP(3),
    "amountReceivedTzs" BIGINT,
    "lastError" TEXT,
    "lastCheckedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "paymentId" UUID,
    "createdByUserId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdPaymentAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AdPaymentAttempt_idempotencyKey_key" ON "AdPaymentAttempt"("idempotencyKey");

-- CreateIndex
CREATE UNIQUE INDEX "AdPaymentAttempt_paymentId_key" ON "AdPaymentAttempt"("paymentId");

-- CreateIndex
CREATE UNIQUE INDEX "AdPaymentAttempt_providerAccountId_providerReference_key" ON "AdPaymentAttempt"("providerAccountId", "providerReference");

-- CreateIndex
CREATE INDEX "AdPaymentAttempt_campaignId_state_idx" ON "AdPaymentAttempt"("campaignId", "state");

-- CreateIndex
CREATE INDEX "AdPaymentAttempt_state_updatedAt_idx" ON "AdPaymentAttempt"("state", "updatedAt");

-- A campaign can have only one request in flight, even when two admins click at once.
CREATE UNIQUE INDEX "AdPaymentAttempt_open_per_campaign" ON "AdPaymentAttempt"("campaignId")
WHERE "state" IN ('CREATED', 'DISPATCHING', 'PENDING', 'UNKNOWN');

-- AddForeignKey
ALTER TABLE "AdPaymentAttempt" ADD CONSTRAINT "AdPaymentAttempt_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "AdCampaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdPaymentAttempt" ADD CONSTRAINT "AdPaymentAttempt_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "AdCampaignPayment"("id") ON DELETE SET NULL ON UPDATE CASCADE;
