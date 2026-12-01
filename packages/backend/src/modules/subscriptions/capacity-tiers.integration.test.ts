import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { planFeaturesWithDefaults } from "@advo/contracts";
import { prisma } from "@advo/db";
import { resetTestDatabase } from "../../test/db.js";
import { AuthService } from "../auth/auth.service.js";
import {
  createCapacityTier,
  deleteCapacityTier,
  listCapacityTiers,
  loadCapacityTiers,
  updateCapacityTier,
} from "./capacity-tiers.service.js";
import { upsertPlan } from "./subscriptions.service.js";

const auth = new AuthService();
let adminId: string;

function tierFeatures(
  sites: number | null,
  devices: number | null,
  packages: number | null,
) {
  return planFeaturesWithDefaults({
    limits: { sites, devices, wifi_packages_per_site: packages },
  });
}

beforeAll(async () => {
  await resetTestDatabase();
  const admin = await auth.bootstrapAdmin({
    email: "admin@advo.test",
    password: "AdminSecurePass1",
    name: "Admin",
  });
  adminId = admin.userId;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("capacity tiers", () => {
  it("starts with the four seeded tiers in order", async () => {
    const tiers = await listCapacityTiers();
    expect(tiers.map((tier) => tier.key)).toEqual([
      "starter",
      "growth",
      "business-pro",
      "enterprise",
    ]);
    expect(tiers.find((tier) => tier.key === "growth")?.limits).toEqual({
      sites: 5,
      devices: 12,
      wifi_packages_per_site: 8,
    });
  });

  it("creates, renames and re-caps a tier", async () => {
    const created = await createCapacityTier(adminId, {
      key: "village",
      label: "Village",
      limits: { sites: 2, devices: 4, wifi_packages_per_site: 3 },
      sortOrder: 4,
      active: true,
    });
    expect(created.label).toBe("Village");

    await expect(
      createCapacityTier(adminId, {
        key: "village",
        label: "Duplicate",
        limits: { sites: 1, devices: 1, wifi_packages_per_site: 1 },
        sortOrder: 9,
        active: true,
      }),
    ).rejects.toThrow(/already exists/);

    const updated = await updateCapacityTier(adminId, "village", {
      label: "Village Plus",
      limits: { sites: 4, devices: 8, wifi_packages_per_site: 6 },
      sortOrder: 4,
      active: false,
    });
    expect(updated.label).toBe("Village Plus");
    expect(updated.limits.sites).toBe(4);
    expect(updated.active).toBe(false);
  });

  it("refuses to delete a tier a plan uses, and allows it once free", async () => {
    await upsertPlan(adminId, {
      code: "village-partner",
      name: "Village · Partner",
      description: "Tier-test plan",
      priceTzs: 10_000n,
      periodDays: 30,
      trialEligible: false,
      lifecycle: "PUBLISHED",
      visibility: "PUBLIC",
      commercialPromise: "standard",
      tierKey: "village",
      features: tierFeatures(4, 8, 6),
      isDemo: true,
    });

    await expect(
      deleteCapacityTier(adminId, "village", "no longer sold"),
    ).rejects.toThrow(/used by 1 plan/);

    const archived = await updateCapacityTier(adminId, "village", {
      label: "Village Plus",
      limits: { sites: 4, devices: 8, wifi_packages_per_site: 6 },
      sortOrder: 4,
      active: false,
    });
    expect(archived.planCount).toBe(1);

    await prisma.platformPlan.deleteMany({ where: { tierKey: "village" } });
    await expect(
      deleteCapacityTier(adminId, "village", "tier retired"),
    ).resolves.toEqual({ ok: true });
    expect(
      (await listCapacityTiers()).some((tier) => tier.key === "village"),
    ).toBe(false);
  });

  it("publishes against the tier's current capacity, not the old one", async () => {
    const plan = {
      code: "growth-partner",
      name: "Growth · Partner",
      description: "Tier-test plan",
      priceTzs: 40_000n,
      periodDays: 30,
      trialEligible: false,
      lifecycle: "PUBLISHED" as const,
      visibility: "PUBLIC" as const,
      commercialPromise: "standard" as const,
      tierKey: "growth",
      isDemo: true,
    };

    await expect(
      upsertPlan(adminId, { ...plan, features: tierFeatures(5, 12, 8) }),
    ).resolves.toBeTruthy();

    await updateCapacityTier(adminId, "growth", {
      label: "Growth",
      limits: { sites: 25, devices: 60, wifi_packages_per_site: 20 },
      sortOrder: 1,
      active: true,
    });
    expect(
      (await loadCapacityTiers()).find((tier) => tier.key === "growth")?.limits,
    ).toEqual({ sites: 25, devices: 60, wifi_packages_per_site: 20 });

    await expect(
      upsertPlan(adminId, {
        ...plan,
        code: "growth-independent",
        features: tierFeatures(5, 12, 8),
      }),
    ).rejects.toThrow(/must match its tier/);

    await expect(
      upsertPlan(adminId, {
        ...plan,
        code: "growth-independent",
        features: tierFeatures(25, 60, 20),
      }),
    ).resolves.toBeTruthy();
  });

  it("re-caps every plan tagged with the tier", async () => {
    const before = await prisma.platformPlan.findFirstOrThrow({
      where: { code: "growth-partner" },
    });
    // The previous test already re-capped growth to 25/60/20, and the tagged
    // plan must have followed instead of keeping the capacity it was sold at.
    expect(before.maxSites).toBe(25);
    expect(before.maxDevices).toBe(60);
    expect(before.maxPackages).toBe(20);

    const updated = await updateCapacityTier(adminId, "growth", {
      label: "Growth",
      limits: { sites: 8, devices: 18, wifi_packages_per_site: 9 },
      sortOrder: 1,
      active: true,
    });
    expect(updated.planCount).toBe(2);

    const plans = await prisma.platformPlan.findMany({
      where: { tierKey: "growth" },
    });
    expect(plans).toHaveLength(2);
    for (const plan of plans) {
      expect(plan.maxSites).toBe(8);
      expect(plan.maxDevices).toBe(18);
      expect(plan.maxPackages).toBe(9);
      expect(planFeaturesWithDefaults(plan.features).limits).toEqual({
        sites: 8,
        devices: 18,
        wifi_packages_per_site: 9,
      });
    }

    // The re-capped plan now matches its tier, so the editor can save again.
    await expect(
      upsertPlan(adminId, {
        code: "growth-ent",
        name: "Growth · Enterprise",
        description: "Tier-test plan",
        priceTzs: 50_000n,
        periodDays: 30,
        trialEligible: false,
        lifecycle: "PUBLISHED",
        visibility: "PUBLIC",
        commercialPromise: "standard",
        tierKey: "growth",
        isDemo: true,
        features: tierFeatures(8, 18, 9),
      }),
    ).resolves.toBeTruthy();
  });
});
