import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@advo/db";
import { resetTestDatabase } from "../../test/db.js";
import { AuthService } from "../auth/auth.service.js";
import {
  createCampaign,
  setCampaignStatus,
} from "../subscriptions/campaigns.service.js";
import {
  bannerSlotsForSite,
  createBannerSlot,
  listSiteBannerSlots,
  releaseBannerSlot,
  sweepBannerSlots,
} from "./banner-inventory.service.js";

const auth = new AuthService();
let adminId: string;
let resellerId: string;
let siteId: string;
let campaignId: string;

const now = new Date();
const hour = 3_600_000;

const creative = {
  business: "Kimara Coffee",
  title: "Take a break",
  description: "",
  cta: "Learn more",
  theme: "cafe" as const,
};

function slotInput(overrides: Record<string, unknown> = {}) {
  return {
    siteId,
    campaignId,
    position: 1,
    startsAt: new Date(now.getTime() - hour),
    endsAt: new Date(now.getTime() + hour),
    ...overrides,
  };
}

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

  const campaign = await createCampaign(adminId, {
    name: "Banner campaign",
    status: "ACTIVE",
    placements: ["ads.banner"],
    creative,
    targeting: { resellerIds: [], siteIds: [] },
    startsAt: null,
    endsAt: null,
    commercial: null,
  } as never);
  campaignId = campaign.id;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("captive-portal banner inventory", () => {
  it("reserves a position and refuses an overlapping one", async () => {
    const slot = await createBannerSlot(adminId, slotInput() as never);
    expect(slot.position).toBe(1);
    expect(slot.state).toBe("RESERVED");

    await expect(
      createBannerSlot(
        adminId,
        slotInput({
          startsAt: new Date(now.getTime()),
          endsAt: new Date(now.getTime() + 2 * hour),
        }) as never,
      ),
    ).rejects.toThrow(/already reserved/);

    // Back-to-back is not an overlap.
    const adjacent = await createBannerSlot(
      adminId,
      slotInput({
        startsAt: new Date(now.getTime() + hour),
        endsAt: new Date(now.getTime() + 3 * hour),
      }) as never,
    );
    expect(adjacent.position).toBe(1);
  });

  it("refuses position 7 and a reservation outside the campaign window", async () => {
    await expect(
      createBannerSlot(
        adminId,
        slotInput({
          position: 7,
          startsAt: new Date(now.getTime() + 5 * hour),
          endsAt: new Date(now.getTime() + 6 * hour),
        }) as never,
      ),
    ).rejects.toThrow(/belongs to Advo/);

    const futureCampaign = await createCampaign(adminId, {
      name: "Future banner",
      status: "ACTIVE",
      placements: ["ads.banner"],
      creative,
      targeting: { resellerIds: [], siteIds: [] },
      startsAt: new Date(now.getTime() + 10 * hour),
      endsAt: new Date(now.getTime() + 20 * hour),
      commercial: null,
    } as never);

    await expect(
      createBannerSlot(
        adminId,
        slotInput({
          campaignId: futureCampaign.id,
          position: 2,
          startsAt: new Date(now.getTime() + 5 * hour),
          endsAt: new Date(now.getTime() + 6 * hour),
        }) as never,
      ),
    ).rejects.toThrow(/cannot start before the campaign/);
  });

  it("delivers the reserved campaign in its position with Advo at seven", async () => {
    const delivered = await bannerSlotsForSite(
      siteId,
      { resellerId, siteId },
      now,
    );
    // Only the reservation covering "now" counts; the later one is upcoming.
    expect(delivered.reserved).toBe(1);
    expect(delivered.slots).toHaveLength(7);
    expect(delivered.slots[0]?.campaign?.id).toBe(campaignId);
    expect(delivered.slots[0]?.internal).toBe(false);
    expect(delivered.slots[6]?.internal).toBe(true);
    expect(delivered.slots[6]?.campaign).toBeNull();
  });

  it("stops delivering a paused campaign but keeps the reservation listed", async () => {
    await setCampaignStatus(adminId, campaignId, "PAUSED", "test pause");
    const delivered = await bannerSlotsForSite(
      siteId,
      { resellerId, siteId },
      now,
    );
    expect(delivered.slots[0]?.campaign).toBeNull();
    expect((await listSiteBannerSlots(siteId)).length).toBe(2);
  });

  it("releases a slot so the position can be sold again", async () => {
    const slots = await listSiteBannerSlots(siteId);
    const first = slots.find(
      (slot) => slot.position === 1 && slot.startsAt < now.toISOString(),
    )!;
    await releaseBannerSlot(adminId, first.id, "campaign paused");

    // Inside the released period, but before the still-held later block.
    const replacement = await createBannerSlot(
      adminId,
      slotInput({
        startsAt: new Date(now.getTime()),
        endsAt: new Date(now.getTime() + hour / 2),
      }) as never,
    );
    expect(replacement.state).toBe("RESERVED");
  });

  it("sweeps expired reservations and frees their position", async () => {
    const released = await sweepBannerSlots(new Date(now.getTime() + 4 * hour));
    expect(released).toBeGreaterThan(0);
    const remaining = (await listSiteBannerSlots(siteId)).filter(
      (slot) => slot.state !== "RELEASED",
    );
    expect(remaining).toHaveLength(0);
  });
});
