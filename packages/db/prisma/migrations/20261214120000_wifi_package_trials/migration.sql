BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';

ALTER TABLE "PackageRevision" ADD COLUMN "isTrial" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "PackageRevision"
  DROP CONSTRAINT "PackageRevision_values_check",
  ADD CONSTRAINT "PackageRevision_values_check"
  CHECK ("durationSeconds" > 0 AND "maxDevices" >= 1
    AND (("isTrial" AND "priceTzs" = 0 AND "maxDevices" = 1)
      OR (NOT "isTrial" AND "priceTzs" > 0)));
CREATE INDEX "AccessGrantDevice_clientMac_idx" ON "AccessGrantDevice"("clientMac");

COMMIT;
