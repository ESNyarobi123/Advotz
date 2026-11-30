import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { AdEventInput } from "@advo/contracts";
import { prisma } from "@advo/db";
import { resetTestDatabase } from "../../test/db.js";
import { AuthService } from "../auth/auth.service.js";
import {
  createCampaign,
  setCampaignStatus,
} from "../subscriptions/campaigns.service.js";
import { createBannerSlot } from "./banner-inventory.service.js";
import {
  advertisingOverview,
  campaignAdAnalytics,
  recordPortalAdEvent,
} from "./ad-analytics.service.js";

const auth = new AuthService();
let adminId: string;
let resellerId: string;
let siteId: string;
let campaignId: string;

const now = new Date("2026-11-30T10:00:00Z");
const hour = 3_600_000;

const creative = {
  business: "Kimara Coffee",
  title: "Take a break",
  description: "",
  cta: "Learn more",
  theme: "cafe" as const,
};

function event(overrides: Partial<AdEventInput> = {}): AdEventInput {
  return {
    campaignId,
    placement: "ads.banner",
    position: 1,
    type: "IMPRESSION",
    target: null,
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

  await createBannerSlot(adminId, {
    siteId,
    campaignId,
    position: 1,
    startsAt: new Date(now.getTime() - hour),
    // Long enough to cover the next-day impression in the first test.
    endsAt: new Date(now.getTime() + 25 * hour),
  } as never);
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("advertising delivery events", () => {
  it("counts one impression per visitor per day", async () => {
    const context = { ip: "10.0.0.1", userAgent: "GuestPhone", now };
    const first = await recordPortalAdEvent("kimara-mwisho", event(), context);
    expect(first.recorded).toBe(true);

    const again = await recordPortalAdEvent("kimara-mwisho", event(), context);
    expect(again.recorded).toBe(false);

    const otherVisitor = await recordPortalAdEvent("kimara-mwisho", event(), {
      ...context,
      ip: "10.0.0.2",
    });
    expect(otherVisitor.recorded).toBe(true);

    // The same person on another day is a new counted view.
    const nextDay = await recordPortalAdEvent("kimara-mwisho", event(), {
      ...context,
      now: new Date(now.getTime() + 24 * hour),
    });
    expect(nextDay.recorded).toBe(true);

    const stored = await prisma.adEvent.findMany({
      where: { campaignId, type: "IMPRESSION" },
    });
    expect(stored).toHaveLength(3);
    // The address itself is never stored.
    expect(stored.every((row) => !row.visitorKey.includes("10.0.0"))).toBe(
      true,
    );
  });

  it("records clicks with their destination", async () => {
    await recordPortalAdEvent(
      "kimara-mwisho",
      event({ type: "CLICK", target: "website" }),
      { ip: "10.0.0.1", userAgent: "GuestPhone", now },
    );
    await recordPortalAdEvent(
      "kimara-mwisho",
      event({ type: "CLICK", target: "whatsapp" }),
      { ip: "10.0.0.2", userAgent: "GuestPhone", now },
    );
    expect(
      await prisma.adEvent.count({ where: { campaignId, type: "CLICK" } }),
    ).toBe(2);
  });

  it("refuses a placement, position or status the campaign does not have", async () => {
    await expect(
      recordPortalAdEvent(
        "kimara-mwisho",
        event({ placement: "ads.explore" }),
        { ip: "10.0.0.3", userAgent: "GuestPhone", now },
      ),
    ).rejects.toThrow(/not running here/);

    await expect(
      recordPortalAdEvent("kimara-mwisho", event({ position: 2 }), {
        ip: "10.0.0.3",
        userAgent: "GuestPhone",
        now,
      }),
    ).rejects.toThrow(/not reserved/);

    await expect(
      recordPortalAdEvent("unknown-site", event(), {
        ip: "10.0.0.3",
        userAgent: "GuestPhone",
        now,
      }),
    ).rejects.toThrow(/not found/i);

    await setCampaignStatus(adminId, campaignId, "PAUSED", "test pause");
    await expect(
      recordPortalAdEvent("kimara-mwisho", event(), {
        ip: "10.0.0.4",
        userAgent: "GuestPhone",
        now,
      }),
    ).rejects.toThrow(/not running here/);
    await setCampaignStatus(adminId, campaignId, "ACTIVE", "test resume");
  });

  it("reports unique reach, clicks and daily delivery for one campaign", async () => {
    const report = await campaignAdAnalytics(campaignId, 30, now);
    expect(report.campaignName).toBe("Banner campaign");
    expect(report.impressions).toBe(2);
    expect(report.uniqueViewers).toBe(2);
    expect(report.clicks).toBe(2);
    expect(report.ctr).toBe(1);
    expect(report.byTarget).toHaveLength(2);
    expect(report.byTarget).toEqual(
      expect.arrayContaining([
        { target: "website", clicks: 1 },
        { target: "whatsapp", clicks: 1 },
      ]),
    );
    expect(report.byDay).toHaveLength(30);
    expect(report.byDay[0]?.date).toBe("2026-11-01");
    expect(report.byDay[29]?.date).toBe("2026-11-30");
    expect(report.byDay[29]).toEqual({
      date: "2026-11-30",
      impressions: 2,
      clicks: 2,
    });
  });

  it("lists the campaign in the advertising overview", async () => {
    const overview = await advertisingOverview(30, now);
    expect(overview.impressions).toBe(2);
    expect(overview.uniqueViewers).toBe(2);
    expect(overview.clicks).toBe(2);
    expect(overview.campaigns[0]).toMatchObject({
      campaignId,
      name: "Banner campaign",
      status: "ACTIVE",
      impressions: 2,
      clicks: 2,
    });
    expect(overview.byDay).toHaveLength(30);
  });

  it("reports nothing for a campaign with no delivery", async () => {
    const quiet = await createCampaign(adminId, {
      name: "Quiet campaign",
      status: "DRAFT",
      placements: ["ads.explore"],
      creative,
      targeting: { resellerIds: [], siteIds: [] },
      startsAt: null,
      endsAt: null,
      exploreCategory: "EVENTS",
      commercial: null,
    } as never);
    const report = await campaignAdAnalytics(quiet.id, 7, now);
    expect(report.impressions).toBe(0);
    expect(report.uniqueViewers).toBe(0);
    expect(report.clicks).toBe(0);
    expect(report.ctr).toBe(0);
    expect(report.byTarget).toEqual([]);
    expect(report.byDay.every((day) => day.impressions === 0)).toBe(true);
  });
});
