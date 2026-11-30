import { describe, expect, it } from "vitest";
import { adEventInputSchema } from "./ad-events.js";

const campaignId = "3f8a1c62-8f0e-4f2a-9c39-5a1b2c3d4e5f";

describe("adEventInputSchema", () => {
  it("accepts a banner impression with a sold position", () => {
    const parsed = adEventInputSchema.parse({
      campaignId,
      placement: "ads.banner",
      position: 3,
      type: "IMPRESSION",
      target: null,
    });
    expect(parsed).toEqual({
      campaignId,
      placement: "ads.banner",
      position: 3,
      type: "IMPRESSION",
      target: null,
    });
  });

  it("defaults an omitted position and target", () => {
    const parsed = adEventInputSchema.parse({
      campaignId,
      placement: "ads.explore",
      type: "CLICK",
      target: "website",
    });
    expect(parsed.position).toBeNull();
  });

  it("requires a destination for a click", () => {
    expect(
      adEventInputSchema.safeParse({
        campaignId,
        placement: "ads.banner",
        type: "CLICK",
      }).success,
    ).toBe(false);
  });

  it("rejects a destination on an impression", () => {
    expect(
      adEventInputSchema.safeParse({
        campaignId,
        placement: "ads.banner",
        type: "IMPRESSION",
        target: "phone",
      }).success,
    ).toBe(false);
  });

  it("rejects a position on an Explore row and an unknown placement", () => {
    expect(
      adEventInputSchema.safeParse({
        campaignId,
        placement: "ads.explore",
        position: 2,
        type: "IMPRESSION",
      }).success,
    ).toBe(false);
    expect(
      adEventInputSchema.safeParse({
        campaignId,
        placement: "discovery.jobs",
        type: "IMPRESSION",
      }).success,
    ).toBe(false);
  });
});
