import { describe, expect, it } from "vitest";
import type { ClientAuthorizationInput } from "./controller-adapter.js";
import { ControllerError } from "./errors.js";
import { OmadaPortalClient } from "./portal-client.js";
import type { ControllerTransport, TransportResponse } from "./transport.js";

const DENIED =
  "Failed to log in to the controller because you have no permission of any site.";

const input: ClientAuthorizationInput = {
  clientMac: "aa:bb:cc:dd:ee:ff",
  target: {
    kind: "eap",
    clientMac: "aa:bb:cc:dd:ee:ff",
    apMac: "11:22:33:44:55:66",
    ssidName: "Cafe WiFi",
    radioId: "1",
  },
  expiresAtMs: Date.now() + 60_000,
  remainingMs: 60_000,
};

function portalClient(login: TransportResponse): OmadaPortalClient {
  const transport = {
    request: async () => login,
  } as unknown as ControllerTransport;
  return new OmadaPortalClient({
    transport,
    omadacId: "omadac-1",
    operatorUsername: "advo-operator",
    operatorPassword: "secret",
    profile: "v5.0.15-v6.2.0",
    timeSemantics: "duration",
  });
}

describe("hotspot operator login", () => {
  it("keeps the Controller's own reason, not just the error code", async () => {
    const client = portalClient({
      status: 200,
      headers: { "set-cookie": ["TPOMADA_SESSIONID=abc"] },
      body: { errorCode: -30110, msg: DENIED },
    });
    await expect(client.probe()).resolves.toEqual({
      ok: false,
      detail: `Hotspot operator login failed (HTTP 200, errorCode -30110: ${DENIED})`,
    });
  });

  it("throws a ControllerError carrying the vendor message", async () => {
    const client = portalClient({
      status: 200,
      headers: {},
      body: { errorCode: -30110, msg: DENIED },
    });
    await expect(client.authorize(input)).rejects.toMatchObject({
      name: "ControllerError",
      kind: "auth",
      vendorErrorCode: -30110,
      vendorMessage: DENIED,
    });
    await expect(client.authorize(input)).rejects.toBeInstanceOf(ControllerError);
  });

  it("probes ok when the operator session is issued", async () => {
    const client = portalClient({
      status: 200,
      headers: { "set-cookie": ["TPOMADA_SESSIONID=abc"] },
      body: { errorCode: 0, result: { token: "csrf-token" } },
    });
    await expect(client.probe()).resolves.toEqual({ ok: true });
  });
});
