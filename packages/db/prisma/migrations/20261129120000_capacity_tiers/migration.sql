-- CreateTable
CREATE TABLE "CapacityTier" (
    "key" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "sites" INTEGER,
    "devices" INTEGER,
    "packagesPerSite" INTEGER,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CapacityTier_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE INDEX "CapacityTier_active_sortOrder_idx" ON "CapacityTier"("active", "sortOrder");

-- Seed the four tiers the catalog already sells. The admin screen can rename,
-- re-cap, reorder, deactivate or delete them from here on.
INSERT INTO "CapacityTier" ("key", "label", "sites", "devices", "packagesPerSite", "sortOrder", "active", "updatedAt")
VALUES
    ('starter', 'Starter', 3, 6, 5, 0, true, CURRENT_TIMESTAMP),
    ('growth', 'Growth', 5, 12, 8, 1, true, CURRENT_TIMESTAMP),
    ('business-pro', 'Business Pro', 10, 30, 15, 2, true, CURRENT_TIMESTAMP),
    ('enterprise', 'Enterprise', NULL, NULL, NULL, 3, true, CURRENT_TIMESTAMP)
ON CONFLICT ("key") DO NOTHING;
