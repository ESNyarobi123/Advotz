import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@advo/db";
import { resetTestDatabase } from "../../test/db.js";
import { AuthService } from "../auth/auth.service.js";
import {
  createCampaign,
  setCampaignStatus,
} from "../subscriptions/campaigns.service.js";
import {
  getExplorePlacementSettings,
  saveExplorePlacementSettings,
  sponsoredExploreItems,
} from "./explore-placement.service.js";

const auth = new AuthService();
let adminId: string;
let resellerId: string;
let siteId: string;

const creative = {
  business: "Kimara Coffee",
  title: "Featured event",
  description: "Come for the coffee",
  cta: "Learn more",
  theme: "cafe" as const,
};

beforeAll(async () => {
  await resetTestDatabase();
  const admin = await auth.bootstrapAdmin({
    email: "admin@advo.test",
    password: "AdminSecurePass1",
    name: "Admin",
  });
  adminId = admin.userId;

  const owner = await prisma.user.create({
    data: {
      role: "RESELLER",
      email: "owner@advo.test",
      name: "Owner",
      passwordHash: "not-used",
      status: "ACTIVE",
      emailVerifiedAt: new Date(),
    },
  });
  const reseller = await prisma.reseller.create({
    data: {
      ownerUserId: owner.id,
      businessName: "Kimara WiFi",
      slug: "kimara-wifi",
      registrationSource: "ADMIN",
      status: "ACTIVE",
    },
  });
  resellerId = reseller.id;
  const site = await prisma.site.create({
    data: {
      resellerId,
      name: "Kimara Mwisho",
      slug: "kimara-mwisho",
      state: "READY",
    },
  });
  siteId = site.id;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("explore placement", () => {
  it("saves and reads the placement settings", async () => {
    expect((await getExplorePlacementSettings()).enabled).toBe(false);
    const saved = await saveExplorePlacementSettings(adminId, {
      enabled: true,
      featuredSlots: 2,
      sponsoredEvery: 3,
    });
    expect(saved.enabled).toBe(true);
    expect(await getExplorePlacementSettings()).toEqual({
      enabled: true,
      featuredSlots: 2,
      sponsoredEvery: 3,
    });
  });

  it("returns only campaigns filed under the requested category", async () => {
    const event = await createCampaign(adminId, {
      name: "Featured event",
      status: "ACTIVE",
      placements: ["ads.explore"],
      exploreCategory: "EVENTS",
      creative,
      targeting: { resellerIds: [], siteIds: [] },
      startsAt: null,
      endsAt: null,
      commercial: null,
    } as never);

    const audience = { resellerId, siteId };
    expect(
      (await sponsoredExploreItems(audience, "EVENTS")).map((row) => row.id),
    ).toEqual([event.id]);
    expect(await sponsoredExploreItems(audience, "HOLIDAYS")).toEqual([]);
    expect(await sponsoredExploreItems(audience, "JOBS")).toEqual([]);
  });

  it("drops a paused campaign from the paid feed", async () => {
    await setCampaignStatus(
      adminId,
      (await prisma.adCampaign.findFirstOrThrow()).id,
      "PAUSED",
      "test pause",
    );
    expect(
      await sponsoredExploreItems({ resellerId, siteId }, "EVENTS"),
    ).toEqual([]);
  });

  it("does not leak a campaign targeted at another reseller", async () => {
    const other = await prisma.reseller.create({
      data: {
        ownerUserId: (
          await prisma.user.create({
            data: {
              role: "RESELLER",
              email: "other@advo.test",
              name: "Other",
              passwordHash: "not-used",
              status: "ACTIVE",
              emailVerifiedAt: new Date(),
            },
          })
        ).id,
        businessName: "Other WiFi",
        slug: "other-wifi",
        registrationSource: "ADMIN",
        status: "ACTIVE",
      },
    });
    await createCampaign(adminId, {
      name: "Other tenant",
      status: "ACTIVE",
      placements: ["ads.explore"],
      exploreCategory: "JOBS",
      creative,
      targeting: { resellerIds: [other.id], siteIds: [] },
      startsAt: null,
      endsAt: null,
      commercial: null,
    } as never);

    expect(await sponsoredExploreItems({ resellerId, siteId }, "JOBS")).toEqual(
      [],
    );
  });
});
