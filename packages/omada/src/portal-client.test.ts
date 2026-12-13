import { describe, expect, it, vi } from "vitest";
import type { ClientAuthorizationInput } from "./controller-adapter.js";
import { ControllerError } from "./errors.js";
import { OmadaPortalClient } from "./portal-client.js";
import type { ControllerTransport, TransportResponse } from "./transport.js";

const DENIED =
  "Failed to log in to the controller because you have no permission of any site.";

const input: ClientAuthorizationInput = {
  remoteSiteId: "site-1",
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

function portalClient(reply: TransportResponse | ControllerTransport["request"]): OmadaPortalClient {
  const transport = {
    request: typeof reply === "function" ? reply : async () => reply,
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

describe("hotspot authorization session refresh", () => {
  const expired = { status: 200, headers: {}, body: { errorCode: -1200 } };
  const accepted = { status: 200, headers: {}, body: { errorCode: 0 } };

  function sessionReply(token: string): TransportResponse {
    return {
      status: 200,
      headers: { "set-cookie": [`TPOMADA_SESSIONID=${token}`] },
      body: { errorCode: 0, result: { token } },
    };
  }

  it.each([accepted, expired])("resends the unchanged authorization only once with a fresh session ($body.errorCode)", async (reply) => {
    const request = vi.fn<ControllerTransport["request"]>()
      .mockResolvedValueOnce(sessionReply("old"))
      .mockResolvedValueOnce(expired)
      .mockResolvedValueOnce(sessionReply("new"))
      .mockResolvedValueOnce(reply);
    await expect(portalClient(request).authorize(input)).resolves.toMatchObject({
      accepted: reply.body.errorCode === 0,
      vendorErrorCode: reply.body.errorCode,
      submittedExpiresAtMs: input.expiresAtMs,
    });
    expect(request).toHaveBeenCalledTimes(4);
    const first = request.mock.calls[1]![2]!;
    const retry = request.mock.calls[3]![2]!;
    expect(retry.body).toEqual(first.body);
    expect(first.headers).toEqual({ Cookie: "TPOMADA_SESSIONID=old", "Csrf-Token": "old" });
    expect(retry.headers).toEqual({ Cookie: "TPOMADA_SESSIONID=new", "Csrf-Token": "new" });
  });

  it("reuses the new session when a concurrent response rejects the previous session", async () => {
    let releaseLateResponse!: (response: TransportResponse) => void;
    const lateResponse = new Promise<TransportResponse>((resolve) => { releaseLateResponse = resolve; });
    let markLateRequestSent!: () => void;
    const lateRequestSent = new Promise<void>((resolve) => { markLateRequestSent = resolve; });
    const request = vi.fn<ControllerTransport["request"]>()
      .mockResolvedValueOnce(sessionReply("old"))
      .mockImplementationOnce(async () => {
        markLateRequestSent();
        return lateResponse;
      })
      .mockResolvedValueOnce(expired)
      .mockResolvedValueOnce(sessionReply("new"))
      .mockResolvedValueOnce(accepted)
      .mockResolvedValueOnce(accepted);
    const client = portalClient(request);
    const first = client.authorize(input);
    await lateRequestSent;
    await expect(client.authorize(input)).resolves.toMatchObject({ accepted: true });
    releaseLateResponse(expired);
    await expect(first).resolves.toMatchObject({ accepted: true });
    expect(request.mock.calls.filter(([, path]) => path.endsWith("/login"))).toHaveLength(2);
  });
});
