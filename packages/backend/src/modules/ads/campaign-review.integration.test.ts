import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@advo/db";
import { resetTestDatabase } from "../../test/db.js";
import { AuthService } from "../auth/auth.service.js";
import {
  createCampaign,
  listCampaignsForReview,
  reviewCampaign,
  setCampaignStatus,
} from "../subscriptions/campaigns.service.js";
import { createAdProduct } from "./pricing.service.js";
import { recordCampaignPayment } from "./campaign-payments.service.js";
import {
  advertiserDashboard,
  renewAdvertiserCampaign,
  startAdvertiserMobilePayment,
  submitAdvertiserCampaign,
} from "./advertiser.service.js";

const auth = new AuthService();
let adminId: string;
let advertiserUserId: string;
let advertiserId: string;
let baseCampaignId: string;

const DAY = 86_400_000;
const creative = {
  business: "Kimara Coffee",
  title: "Take a break",
  description: "",
  cta: "Learn more",
  theme: "cafe" as const,
};

const mobileInput = {
  phoneNumber: "+255712345678",
  firstName: "Amina",
  lastName: "Juma",
  email: "amina@kimara.test",
};

async function paidStaffCampaign() {
  const campaign = await createCampaign(adminId, {
    name: "Staff campaign",
    status: "DRAFT",
    placements: ["ads.banner"],
    creative,
    targeting: { resellerIds: [], siteIds: [] },
    startsAt: null,
    endsAt: null,
    commercial: {
      advertiserId,
      productKey: "captive-banner",
      durationDays: 30,
      premium: false,
      partnerResellerId: null,
      partnerCode: null,
      voucherCode: null,
    },
  } as never);
  await recordCampaignPayment(adminId, campaign.id, {
    method: "CASH",
    reference: "STAFF",
  });
  return campaign.id;
}

beforeAll(async () => {
  await resetTestDatabase();
  const admin = await auth.bootstrapAdmin({
    email: "admin@advo.test",
    password: "AdminSecurePass1",
    name: "Admin",
  });
  adminId = admin.userId;

  await createAdProduct(adminId, {
    key: "captive-banner",
    name: "Captive Portal banner",
    channel: "CAPTIVE_PORTAL",
    premiumSurchargeBps: 0,
    partnerDiscountBps: 0,
    commissionEligible: true,
    maxInventory: null,
    active: true,
    sortOrder: 0,
    rates: [{ durationDays: 30, priceTzs: 30_000n, active: true }],
  });

  const registration = await auth.registerAdvertiser({
    businessName: "Kimara Coffee",
    contactName: "Amina Juma",
    email: "amina@kimara.test",
    phone: "+255712345678",
    password: "AdvertiserPass1",
    acceptTerms: true,
  });
  advertiserUserId = registration.userId;
  advertiserId = registration.advertiserId;

  const base = await createCampaign(adminId, {
    name: "Base campaign",
    status: "PAUSED",
    placements: ["ads.banner"],
    creative,
    targeting: { resellerIds: [], siteIds: [] },
    startsAt: new Date(Date.now() - 40 * DAY),
    endsAt: new Date(Date.now() - 10 * DAY),
    commercial: {
      advertiserId,
      productKey: "captive-banner",
      durationDays: 30,
      premium: false,
      partnerResellerId: null,
      partnerCode: null,
      voucherCode: null,
    },
  } as never);
  baseCampaignId = base.id;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("self-service campaign review", () => {
  it("submits a renewal draft and lists it in the review queue", async () => {
    const renewal = await renewAdvertiserCampaign(
      advertiserUserId,
      baseCampaignId,
    );
    expect(renewal.reviewState).toBe("NOT_SUBMITTED");

    const submitted = await submitAdvertiserCampaign(
      advertiserUserId,
      renewal.id,
    );
    expect(submitted.reviewState).toBe("PENDING_REVIEW");
    expect(submitted.submittedAt).not.toBeNull();

    const queue = await listCampaignsForReview();
    expect(queue.map((row) => row.id)).toContain(renewal.id);
  });

  it("refuses payment and activation before approval", async () => {
    const dashboard = await advertiserDashboard(advertiserUserId, 30);
    const pending = dashboard.campaigns.find(
      (row) => row.reviewState === "PENDING_REVIEW",
    )!;
    expect(dashboard.totals.pendingReview).toBeGreaterThanOrEqual(1);

    await expect(
      startAdvertiserMobilePayment(advertiserUserId, pending.id, mobileInput),
    ).rejects.toThrow(/approve this campaign/);

    await expect(
      setCampaignStatus(adminId, pending.id, "ACTIVE", "test"),
    ).rejects.toThrow(/Approve the campaign review/);
  });

  it("rejects, allows a resubmission, then approves", async () => {
    const dashboard = await advertiserDashboard(advertiserUserId, 30);
    const pending = dashboard.campaigns.find(
      (row) => row.reviewState === "PENDING_REVIEW",
    )!;

    const rejected = await reviewCampaign(adminId, pending.id, {
      decision: "reject",
      note: "The offer wording is unclear",
    });
    expect(rejected.reviewState).toBe("REJECTED");
    expect(rejected.reviewNote).toBe("The offer wording is unclear");

    const resubmitted = await submitAdvertiserCampaign(
      advertiserUserId,
      pending.id,
    );
    expect(resubmitted.reviewState).toBe("PENDING_REVIEW");
    expect(resubmitted.reviewNote).toBeNull();

    const approved = await reviewCampaign(adminId, pending.id, {
      decision: "approve",
      note: null,
    });
    expect(approved.reviewState).toBe("APPROVED");
    expect(approved.reviewedAt).not.toBeNull();
  });

  it("activates an approved and paid self-service campaign", async () => {
    const dashboard = await advertiserDashboard(advertiserUserId, 30);
    const approved = dashboard.campaigns.find(
      (row) => row.reviewState === "APPROVED",
    )!;
    await recordCampaignPayment(adminId, approved.id, {
      method: "CASH",
      reference: "APPROVED",
    });
    const active = await setCampaignStatus(
      adminId,
      approved.id,
      "ACTIVE",
      "go live",
    );
    expect(active.status).toBe("ACTIVE");
  });

  it("does not gate a staff-authored campaign on review", async () => {
    const staffId = await paidStaffCampaign();
    const active = await setCampaignStatus(
      adminId,
      staffId,
      "ACTIVE",
      "staff campaign",
    );
    expect(active.status).toBe("ACTIVE");
    expect(active.reviewState).toBe("NOT_SUBMITTED");
  });
});
