import { afterEach, describe, expect, it, vi } from "vitest";
import { clearResourceRequests, readCachedResource, requestResource } from "./resource-requests";

describe("dashboard resource requests", () => {
  afterEach(() => {
    clearResourceRequests();
    vi.useRealTimers();
  });

  it("shares overlapping reads and fetches sensitive endpoints again on the next visit", async () => {
    const path = "/reseller/orders";
    const fetchData = vi.fn().mockResolvedValue(["order"]);

    await Promise.all([requestResource(path, fetchData), requestResource(path, fetchData)]);
    expect(fetchData).toHaveBeenCalledTimes(1);
    expect(readCachedResource(path)).toBeUndefined();

    await requestResource(path, fetchData);
    expect(fetchData).toHaveBeenCalledTimes(2);
  });

  it("keeps site-scoped catalog entries separate and expires them", async () => {
    vi.useFakeTimers();
    const first = "/reseller/packages?siteId=first";
    const second = "/reseller/packages?siteId=second";
    const fetchFirst = vi.fn().mockResolvedValue(["first"]);
    const fetchSecond = vi.fn().mockResolvedValue(["second"]);

    await requestResource(first, fetchFirst);
    await requestResource(second, fetchSecond);
    expect(await requestResource(first, fetchFirst)).toEqual(["first"]);
    expect(fetchFirst).toHaveBeenCalledTimes(1);
    expect(readCachedResource(second)).toEqual(["second"]);

    vi.advanceTimersByTime(21_000);
    await requestResource(first, fetchFirst);
    expect(fetchFirst).toHaveBeenCalledTimes(2);
  });

  it("prevents an invalidated response from repopulating the cache", async () => {
    const path = "/reseller/site-options";
    let finish: (data: string[]) => void = () => {};
    const old = requestResource(path, () => new Promise<string[]>((resolve) => { finish = resolve; }));
    clearResourceRequests();
    await requestResource(path, async () => ["current"]);

    finish(["earlier"]);
    await old;
    expect(readCachedResource(path)).toEqual(["current"]);

    await requestResource(path, async () => ["refreshed"], true);
    expect(readCachedResource(path)).toEqual(["refreshed"]);
  });
});
