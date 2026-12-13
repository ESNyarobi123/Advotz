import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";
import { bandFromOmada, bandToOmada, ControllerTransport, FakeOmadaAdapter, LiveOmadaAdapter, loadOpenApiContract } from "./index.js";

describe("Omada WiFi band", () => {
  it("maps 2.4, 5 and both onto the OpenAPI bitmask", () => {
    expect(bandToOmada("2.4")).toBe(1);
    expect(bandToOmada("5")).toBe(2);
    expect(bandToOmada("both")).toBe(3);
    expect(bandFromOmada(1)).toBe("2.4");
    expect(bandFromOmada(2)).toBe("5");
    expect(bandFromOmada(3)).toBe("both");
    expect(bandFromOmada(7)).toBe("both");
  });
});

describe("controller SSID changes", () => {
  afterEach(() => vi.restoreAllMocks());

  function controllerWithSsid(securityKey: string) {
    const contract = loadOpenApiContract(fileURLToPath(new URL("../contracts/omada-v6.3.json", import.meta.url)));
    const detail = {
      id: "network-1", name: "Guest", security: 3, band: 7, broadcast: true,
      vlanEnable: true, vlanId: 42, guestNetEnable: true, mloEnable: false, pmfMode: 2, enable11r: true,
      pskSetting: { securityKey, versionPsk: 3, encryptionPsk: 1, gikRekeyPskEnable: false },
      ssidRateLimit: { id: "read-only-detail" },
    };
    const request = vi.spyOn(ControllerTransport.prototype, "request").mockImplementation(async (method) => ({
      status: 200,
      headers: {},
      body: {
        errorCode: 0,
        result: method === "POST" ? { accessToken: "test-token", expiresIn: 7200 }
          : method === "GET" ? detail : undefined,
      },
    }));
    const adapter = new LiveOmadaAdapter({
      baseUrl: "https://controller.test", omadacId: "controller", version: "6.3.0.45",
      openApi: { clientId: "test", clientSecret: "test-secret", contract }, verifiedCapabilities: {},
    });
    return { adapter, request };
  }

  const locator = { remoteSiteId: "site-1", ssidId: "network-1" };
  const path = "/openapi/v1/controller/sites/site-1/wireless-network/ssids/network-1";

  it("keeps the existing security, VLAN and 6 GHz band during a basic edit", async () => {
    const { adapter, request } = controllerWithSsid("existing-test-password");
    const wifi = await adapter.updateWifi({ ...locator, name: "Guest House", band: "both", hidden: true });
    expect(wifi).toEqual({ id: "network-1", name: "Guest House", band: "both", hidden: true, secured: true });
    expect(request).toHaveBeenCalledWith("GET", path, expect.anything());
    const body = request.mock.calls.find(([method]) => method === "PATCH")?.[2]?.body;
    expect(body).toMatchObject({
      name: "Guest House", security: 3, band: 7, broadcast: false, vlanEnable: true, vlanId: 42,
      pskSetting: { securityKey: "existing-test-password" },
    });
    expect(body).not.toHaveProperty("ssidRateLimit");
  });

  it("avoids writing a masked password and targets only the selected site and SSID on delete", async () => {
    const { adapter, request } = controllerWithSsid("********");
    await expect(adapter.updateWifi({ ...locator, name: "Guest House", band: "both", hidden: false })).rejects.toThrow(/hides this WiFi password/);
    expect(request.mock.calls.some(([method]) => method === "PATCH")).toBe(false);

    await adapter.updateWifi({ ...locator, name: "Guest House", band: "5", hidden: false, password: "new-test-password" });
    expect(request).toHaveBeenCalledWith("PATCH", `${path}/basic-config`, expect.objectContaining({
      body: expect.objectContaining({ band: 6, pskSetting: expect.objectContaining({ securityKey: "new-test-password" }) }),
    }));
    await adapter.deleteWifi(locator);
    expect(request).toHaveBeenCalledWith("DELETE", path, expect.anything());
  });
});

describe("simulated site WiFi", () => {
  afterEach(() => FakeOmadaAdapter.resetSharedState());

  it("creates a hidden secured network, renames the device, then forgets it", async () => {
    FakeOmadaAdapter.resetSharedState();
    const adapter = new FakeOmadaAdapter();
    const site = await adapter.createSite({ name: "Cafe", externalId: "cafe", timezone: "Africa/Dar_es_Salaam" });
    await adapter.adoptDevice({ remoteSiteId: site.remoteSiteId, mac: "aa:bb:cc:00:00:09", deviceUsername: "admin", devicePassword: "admin" });
    const wifi = await adapter.createWifi({
      remoteSiteId: site.remoteSiteId,
      name: "Cafe Guest",
      password: "cafe-wifi",
      hidden: true,
      band: "5",
    });
    expect(wifi).toMatchObject({ name: "Cafe Guest", hidden: true, secured: true, band: "5" });
    expect(await adapter.listSsids({ remoteSiteId: site.remoteSiteId })).toEqual([expect.objectContaining({ name: "Cafe Guest" })]);
    await adapter.renameDevice({ remoteSiteId: site.remoteSiteId, mac: "aa:bb:cc:00:00:09", name: "Counter AP", kind: "ap" });
    const [device] = await adapter.listDevices({ remoteSiteId: site.remoteSiteId });
    expect(device?.name).toBe("Counter AP");
    await adapter.forgetDevice({ remoteSiteId: site.remoteSiteId, mac: "aa:bb:cc:00:00:09" });
    expect(await adapter.listDevices({ remoteSiteId: site.remoteSiteId })).toEqual([]);
  });
});
