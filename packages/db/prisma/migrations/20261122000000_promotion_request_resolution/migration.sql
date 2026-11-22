-- Customer promotion requests gain a resolution lifecycle so the Admin
-- dashboard can show how every lead landed. A reseller marks a lead as paid and
-- delivered (COMPLETED), failed (REJECTED) or invalid (VOID); the reason is kept
-- for the Admin overview.
--
-- WON and DECLINED are renamed in place so existing rows keep their meaning
-- without a destructive enum rebuild, and VOID is appended as a new state.

ALTER TYPE "PromotionRequestState" RENAME VALUE 'WON' TO 'COMPLETED';
ALTER TYPE "PromotionRequestState" RENAME VALUE 'DECLINED' TO 'REJECTED';
ALTER TYPE "PromotionRequestState" ADD VALUE 'VOID';

ALTER TABLE "PromotionRequest"
    ADD COLUMN "reason" TEXT,
    ADD COLUMN "resolvedAt" TIMESTAMP(3),
    ADD COLUMN "resolvedByUserId" UUID;

CREATE INDEX "PromotionRequest_state_createdAt_idx" ON "PromotionRequest" ("state", "createdAt");
