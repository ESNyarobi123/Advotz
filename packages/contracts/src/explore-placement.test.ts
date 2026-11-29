import { describe, expect, it } from "vitest";
import {
  DEFAULT_EXPLORE_PLACEMENT,
  placeExploreFeed,
  type ExplorePlacementSettings,
} from "./explore-placement.js";

const settings = (
  overrides: Partial<ExplorePlacementSettings> = {},
): ExplorePlacementSettings => ({
  ...DEFAULT_EXPLORE_PLACEMENT,
  enabled: true,
  ...overrides,
});

const labels = (entries: Array<{ type: string; item: string }>) =>
  entries.map((entry) => `${entry.type}:${entry.item}`);

describe("placeExploreFeed", () => {
  it("returns organic content alone when placement is off", () => {
    const entries = placeExploreFeed({
      organic: ["a", "b"],
      sponsored: ["paid"],
      settings: settings({ enabled: false }),
    });
    expect(labels(entries)).toEqual(["organic:a", "organic:b"]);
  });

  it("reserves the top positions and inserts one after every four organic rows", () => {
    const entries = placeExploreFeed({
      organic: ["o1", "o2", "o3", "o4", "o5", "o6", "o7", "o8", "o9", "o10"],
      sponsored: ["s1", "s2", "s3"],
      settings: settings({ featuredSlots: 2, sponsoredEvery: 4 }),
    });
    expect(labels(entries)).toEqual([
      "sponsored:s1",
      "sponsored:s2",
      "organic:o1",
      "organic:o2",
      "organic:o3",
      "organic:o4",
      "sponsored:s3",
      "organic:o5",
      "organic:o6",
      "organic:o7",
      "organic:o8",
      "organic:o9",
      "organic:o10",
    ]);
  });

  it("appends paid content that had no organic row left to sit after", () => {
    const entries = placeExploreFeed({
      organic: ["o1", "o2"],
      sponsored: ["s1", "s2", "s3"],
      settings: settings({ featuredSlots: 1, sponsoredEvery: 4 }),
    });
    expect(labels(entries)).toEqual([
      "sponsored:s1",
      "organic:o1",
      "organic:o2",
      "sponsored:s2",
      "sponsored:s3",
    ]);
  });

  it("fills the page with organic content when nothing is sold", () => {
    const entries = placeExploreFeed({
      organic: ["o1", "o2", "o3"],
      sponsored: [],
      settings: settings(),
    });
    expect(labels(entries)).toEqual(["organic:o1", "organic:o2", "organic:o3"]);
  });

  it("delivers paid content even when the category has no organic rows", () => {
    const entries = placeExploreFeed({
      organic: [],
      sponsored: ["s1", "s2"],
      settings: settings({ featuredSlots: 1 }),
    });
    expect(labels(entries)).toEqual(["sponsored:s1", "sponsored:s2"]);
  });

  it("can insert from the first organic row when no slot is reserved", () => {
    const entries = placeExploreFeed({
      organic: ["o1", "o2", "o3"],
      sponsored: ["s1"],
      settings: settings({ featuredSlots: 0, sponsoredEvery: 2 }),
    });
    expect(labels(entries)).toEqual([
      "organic:o1",
      "organic:o2",
      "sponsored:s1",
      "organic:o3",
    ]);
  });
});
