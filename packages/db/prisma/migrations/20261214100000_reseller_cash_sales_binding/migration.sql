BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';

ALTER TABLE "Voucher"
  ADD COLUMN "soldAt" TIMESTAMP(3),
  ADD COLUMN "saleAmountTzs" BIGINT,
  ADD COLUMN "saleSiteId" UUID,
  ADD CONSTRAINT "Voucher_sale_record_check"
    CHECK (("soldAt" IS NULL AND "saleAmountTzs" IS NULL AND "saleSiteId" IS NULL)
        OR ("soldAt" IS NOT NULL AND "saleAmountTzs" IS NOT NULL AND "saleAmountTzs" > 0));

CREATE INDEX "Voucher_resellerId_soldAt_idx" ON "Voucher"("resellerId", "soldAt");

ALTER TABLE "AccessGrant"
  ADD COLUMN "bindingRequestId" UUID,
  ADD COLUMN "bindingAmountTzs" BIGINT,
  ADD COLUMN "bindingClientName" TEXT,
  ADD CONSTRAINT "AccessGrant_binding_record_check"
    CHECK (("bindingRequestId" IS NULL AND "bindingAmountTzs" IS NULL AND "bindingClientName" IS NULL)
        OR ("bindingRequestId" IS NOT NULL AND "bindingAmountTzs" IS NOT NULL AND "bindingAmountTzs" >= 0
            AND "orderId" IS NULL AND "voucherId" IS NULL));

CREATE UNIQUE INDEX "AccessGrant_resellerId_bindingRequestId_key" ON "AccessGrant"("resellerId", "bindingRequestId");

COMMIT;
