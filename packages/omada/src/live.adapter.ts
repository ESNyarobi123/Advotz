import { createHash, randomInt } from "node:crypto";
import { unsupported, type ControllerCapabilities, type CapabilityResult } from "./capabilities.js";
import {
  adoptFailureMessage,
  bandFromOmada,
  bandToOmada,
  devicePresence,
  omadaMac,
  type AuthorizationObservation,
  type CreateWifiInput,
  type ForgetDeviceInput,
  type RemoteWifi,
  type UpdateWifiInput,
  type WifiLocator,
  type RenameDeviceInput,
  type AuthorizationResult,
  type ClientAuthorizationInput,
  type ClientLocator,
  type ControllerInspection,
  type CreateSiteInput,
  type DesiredPortalInput,
  type DesiredSsidInput,
  type OmadaControllerAdapter,
  type RemoteClient,
  type RemoteDevice,
  type RemoteOperationResult,
  type RemoteSiteLocator,
  type RemoteSiteResult,
  type UsageObservation,
  type UsageReadInput,
  type VerifiedAdoptionInput,
} from "./controller-adapter.js";
import { ControllerError, isClientGone, isSiteNameConflict, UnsupportedCapabilityError } from "./errors.js";
import { OmadaOpenApiClient, type OpenApiContract } from "./openapi-client.js";
import { OmadaPortalClient } from "./portal-client.js";
import { ControllerTransport } from "./transport.js";
import { PORTAL_PROFILES, selectPortalProfile, type PortalTimeSemantics } from "./versions/portal-serializers.js";

/**
 * Field names different Omada builds have used for per-client traffic on the
 * client-list row. Only one of each group is normally present; unknown fields
 * are ignored, so a Controller that exposes none simply returns no counters.
 */
const CLIENT_BYTES_IN_FIELDS = ["bytesIn", "trafficDownBytes", "trafficDown", "downloadBytes", "downBytes", "rxBytes"];
const CLIENT_BYTES_OUT_FIELDS = ["bytesOut", "trafficUpBytes", "trafficUp", "uploadBytes", "upBytes", "txBytes"];
const CLIENT_BYTES_TOTAL_FIELDS = ["bytesTotal", "trafficTotalBytes", "totalTraffic", "totalBytes", "trafficBytes"];

/** Coerces a Controller counter to `bigint`, rejecting negatives and junk. */
function counterValue(value: unknown): bigint | undefined {
  if (typeof value === "bigint") return value >= 0n ? value : undefined;
  if (typeof value === "number" && Number.isFinite(value) && value >= 0) return BigInt(Math.trunc(value));
  if (typeof value === "string" && /^\d+$/.test(value.trim())) return BigInt(value.trim());
  return undefined;
}

function firstCounter(row: Record<string, unknown>, keys: readonly string[]): bigint | undefined {
  for (const key of keys) {
    const found = counterValue(row[key]);
    if (found !== undefined) return found;
  }
  return undefined;
}

/** Site creation provisions WLAN groups and a device account, so it needs more than a read. */
const SITE_CREATE_TIMEOUT_MS = 45_000;
/** Portal writes make the Controller rebuild its auth policy; slower than a plain read. */
const PORTAL_WRITE_TIMEOUT_MS = 30_000;

const SSID_BASIC_FIELDS = [
  "autoWanAccess", "guestNetEnable", "security", "oweEnable", "vlanEnable", "vlanId",
  "pskSetting", "entSetting", "ppskSetting", "mloEnable", "pmfMode", "enable11r",
  "hidePwd", "greEnable", "vlanSetting", "prohibitWifiShare", "enhancedIotConnectivity",
  "CondBroadcastCtrl",
] as const;

/**
 * The site device account and its password, as Omada will accept them.
 *
 * Username: Omada keeps site device accounts in one namespace, so the fixed name
 * "advo" collided with every site created after the first and the Controller
 * answered "This name already exists…" (-33101), which reads like a site-name
 * clash. Deriving it from the remote name keeps it unique per site and stable
 * across retries.
 *
 * Password: Omada -30105 requires 10–64 printable ASCII characters covering
 * uppercase, lowercase, digits and symbols, and this Controller also rejects any
 * password with two identical characters in a row and the "?" character. Measured
 * against the live Controller: "Aa1!01123456789abcdef", "Advo#2026Passw0rd" (both
 * have a doubled character) and "Aa1?bC2dEf3Gh4Jk" are refused, while
 * "Aa1!0123456789abcdef" and every symbol in SYMBOLS are accepted. A random hex or
 * base64 body hits a doubled character about half the time, which made site
 * creation fail intermittently.
 */
const UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const LOWER = "abcdefghijkmnopqrstuvwxyz";
const DIGITS = "23456789";
const SYMBOLS = "!@#%^&*-_+=";
const PASSWORD_CLASSES = [UPPER, LOWER, DIGITS, SYMBOLS];

export function deviceAccountPassword(length = 20): string {
  const alphabet = PASSWORD_CLASSES.join("");
  for (;;) {
    const chars: string[] = [];
    while (chars.length < length) {
      const next = alphabet[randomInt(alphabet.length)]!;
      // No two identical characters in a row: the Controller refuses those.
      if (chars[chars.length - 1] === next) continue;
      chars.push(next);
    }
    const password = chars.join("");
    if (PASSWORD_CLASSES.every((set) => [...password].some((c) => set.includes(c)))) return password;
  }
}

export function siteDeviceCredentials(remoteName: string) {
  return {
    username: `advo${createHash("sha256").update(remoteName).digest("hex").slice(0, 12)}`,
    password: deviceAccountPassword(),
  };
}

export type LiveControllerConfig = {
  baseUrl: string;
  omadacId: string;
  version: string;
  caCertPath?: string;
  openApi?: { clientId: string; clientSecret: string; contract: OpenApiContract | null };
  portal?: { operatorUsername: string; operatorPassword: string; timeSemantics: PortalTimeSemantics | null };
  /** Capability rows recorded from lab evidence (ControllerCapability table). */
  verifiedCapabilities: Partial<Record<keyof ControllerCapabilities, CapabilityResult>>;
};

export class LiveOmadaAdapter implements OmadaControllerAdapter {
  readonly simulated = false;
  private readonly transport: ControllerTransport;
  private readonly openApi: OmadaOpenApiClient | null;
  private readonly portal: OmadaPortalClient | null;
  private readonly portalReason: string | null = null;

  constructor(private readonly config: LiveControllerConfig) {
    this.transport = new ControllerTransport({ baseUrl: config.baseUrl, caCertPath: config.caCertPath });
    this.openApi = config.openApi
      ? new OmadaOpenApiClient(this.transport, config.openApi.contract, {
          omadacId: config.omadacId,
          clientId: config.openApi.clientId,
          clientSecret: config.openApi.clientSecret,
        })
      : null;

    let portal: OmadaPortalClient | null = null;
    if (!config.portal) {
      this.portalReason = "Hotspot operator credentials not configured";
    } else if (!config.portal.timeSemantics) {
      this.portalReason = "Portal `time` semantics not recorded from lab evidence (absolute vs duration)";
    } else {
      try {
        portal = new OmadaPortalClient({
          transport: this.transport,
          omadacId: config.omadacId,
          operatorUsername: config.portal.operatorUsername,
          operatorPassword: config.portal.operatorPassword,
          profile: selectPortalProfile(config.version),
          timeSemantics: config.portal.timeSemantics,
        });
      } catch (err) {
        this.portalReason = err instanceof Error ? err.message : String(err);
      }
    }
    this.portal = portal;
  }

  async inspectController(): Promise<ControllerInspection> {
    let inspection: ControllerInspection;
    try {
      if (this.openApi?.has("controllerInfo")) {
        const info = (await this.openApi.call("controllerInfo", {})) as { controllerVer?: string; omadacId?: string } | null;
        inspection = {
          type: "omada",
          version: info?.controllerVer ?? this.config.version,
          controllerId: info?.omadacId ?? this.config.omadacId,
          reachable: true,
          detail: "controllerInfo operation from the verified contract",
        };
      } else {
        const res = await this.transport.request("GET", "/");
        inspection = {
          type: "omada",
          version: this.config.version,
          controllerId: this.config.omadacId,
          reachable: res.status > 0 && res.status < 500,
          detail: `TLS reachability only (HTTP ${res.status}); version is the configured value`,
        };
      }
    } catch (err) {
      return {
        type: "omada",
        version: this.config.version,
        controllerId: this.config.omadacId,
        reachable: false,
        detail: err instanceof Error ? err.message : String(err),
      };
    }

    // The manager API answering proves nothing about guest access. Test the
    // hotspot operator login too, or an operator with no site permission looks
    // healthy while every paid guest stays offline.
    if (this.portal) {
      const probe = await this.portal.probe();
      if (!probe.ok) {
        return {
          ...inspection,
          reachable: false,
          detail: `Hotspot operator login failed: ${probe.detail}`,
        };
      }
    }
    return inspection;
  }

  async getCapabilities(): Promise<ControllerCapabilities> {
    const fromContract = (op: string): CapabilityResult =>
      this.openApi?.has(op)
        ? { supported: true, verified: this.openApi.isVerified(op), reason: "Declared in Open API contract" }
        : unsupported("Not present in the verified Open API contract");
    const profileId = this.portal ? selectPortalProfile(this.config.version) : null;
    const supportsLimits = profileId ? PORTAL_PROFILES[profileId].supportsLimits : false;
    const portalCap: CapabilityResult = this.portal
      ? { supported: true, verified: true, reason: "Hotspot operator API is configured and sends the external portal authorization" }
      : unsupported(this.portalReason ?? "Portal client unavailable");

    const caps: ControllerCapabilities = {
      createSite: fromContract("createSite"),
      readSite: fromContract("getSite"),
      listDevices: fromContract("listDevices"),
      adoptDevice: fromContract("adoptDevice"),
      readDeviceHealth: fromContract("listDevices"),
      provisionSsid: fromContract("provisionSsid"),
      configureExternalPortal: fromContract("createPortal"),
      authorizeClient: portalCap,
      getClientAuthorization: fromContract("getClientAuthorization"),
      disconnectClient: fromContract("disconnectClient"),
      revokeAuthorization: fromContract("revokeAuthorization"),
      blockClient: fromContract("blockClient"),
      unblockClient: fromContract("unblockClient"),
      perClientRateLimit: !this.portal
        ? unsupported(this.portalReason ?? "Portal client unavailable")
        : supportsLimits
          ? { supported: true, verified: true, reason: "Omada v6.2.10+ authorization includes download and upload rate limits" }
          : unsupported("This Controller version does not accept per-client rate limits"),
      totalTrafficQuota: !this.portal
        ? unsupported(this.portalReason ?? "Portal client unavailable")
        : supportsLimits
          ? { supported: true, verified: true, reason: "Omada v6.2.10+ authorization includes a total traffic limit" }
          : unsupported("This Controller version does not accept a total traffic limit"),
      readUsage: fromContract("readUsage"),
      dailyMonthlyQuotaWindows: unsupported("No verified reset/re-authorization mechanism"),
      afterLimitReduceSpeed: unsupported("Not validated"),
      afterLimitRedirect: unsupported("Not validated"),
      reboot: fromContract("rebootDevice"),
    };
    // Lab evidence recorded by an Admin overrides the static view.
    for (const [op, cap] of Object.entries(this.config.verifiedCapabilities)) {
      if (cap) caps[op as keyof ControllerCapabilities] = cap;
    }
    return caps;
  }

  private requireOpenApi(op: string): OmadaOpenApiClient {
    if (!this.openApi || !this.openApi.has(op)) throw new UnsupportedCapabilityError(op);
    return this.openApi;
  }

  async createSite(input: CreateSiteInput): Promise<RemoteSiteResult> {
    const api = this.requireOpenApi("createSite");
    const account = siteDeviceCredentials(input.name);
    try {
      const id = await api.call(
        "createSite",
        {
          name: input.name,
          // Omada rejects Africa/Dar_es_Salaam. Nairobi is the same offset and is what this Controller accepts.
          timezone: !input.timezone || input.timezone === "Africa/Dar_es_Salaam" ? "Africa/Nairobi" : input.timezone,
          deviceUsername: account.username,
          // Omada requires a site device account. It stays on the Controller; it is not a user password.
          devicePassword: account.password,
        },
        // Creating a site provisions WLAN groups and a device account first, which
        // outlasts the default budget; a premature timeout left orphan sites behind.
        { timeoutMs: SITE_CREATE_TIMEOUT_MS },
      );
      if (typeof id !== "string" || !id) throw new ControllerError("createSite returned no site ID", "protocol", true);
      return { remoteSiteId: id, name: input.name };
    } catch (err) {
      // The Controller can create the site and still answer with a duplicate-name
      // error, or time out after committing. Look before failing so a retry never
      // leaves a second site with the same purpose behind.
      if (isSiteNameConflict(err) || (err instanceof ControllerError && err.kind === "timeout")) {
        const existing = await this.findSiteByName(input.name).catch(() => null);
        if (existing) return existing;
      }
      throw err;
    }
  }

  async findSiteByName(name: string): Promise<RemoteSiteResult | null> {
    if (!this.openApi?.has("listSites")) return null;
    const list = await this.openApi.call("listSites", {});
    const rows = Array.isArray(list) ? (list as Array<{ siteId?: string; id?: string; name?: string }>) : [];
    const found = rows.find((r) => r.name === name);
    const id = found?.siteId ?? found?.id;
    return id ? { remoteSiteId: id, name } : null;
  }

  async getSite(input: RemoteSiteLocator): Promise<RemoteSiteResult> {
    const res = (await this.requireOpenApi("getSite").call("getSite", { siteId: input.remoteSiteId })) as { name?: string } | null;
    return { remoteSiteId: input.remoteSiteId, name: res?.name ?? "" };
  }

  async listDevices(input: RemoteSiteLocator): Promise<RemoteDevice[]> {
    const list = await this.requireOpenApi("listDevices").call("listDevices", { siteId: input.remoteSiteId });
    const rows = Array.isArray(list) ? (list as Array<Record<string, unknown>>) : [];
    return rows.map((r) => {
      const presence = devicePresence(r);
      return {
        mac: String(r.mac ?? ""),
        model: r.model ? String(r.model) : undefined,
        firmware: r.firmwareVersion ? String(r.firmwareVersion) : r.firmware ? String(r.firmware) : undefined,
        name: r.name ? String(r.name) : undefined,
        kind: r.type ? String(r.type) : undefined,
        status: presence,
        presence,
      };
    });
  }

  async renameDevice(input: RenameDeviceInput): Promise<RemoteOperationResult> {
    const kind = (input.kind ?? "").toLowerCase();
    const operation = kind.includes("gateway") || kind === "osg" ? "renameGateway" : kind.includes("switch") || kind === "osw" ? "renameSwitch" : "renameAp";
    await this.requireOpenApi(operation).call(operation, {
      siteId: input.remoteSiteId,
      deviceMac: omadaMac(input.mac),
      name: input.name,
    });
    return { ok: true };
  }

  async forgetDevice(input: ForgetDeviceInput): Promise<RemoteOperationResult> {
    await this.requireOpenApi("forgetDevice").call("forgetDevice", {
      siteId: input.remoteSiteId,
      deviceMac: omadaMac(input.mac),
    });
    return { ok: true };
  }

  async listSsids(input: RemoteSiteLocator): Promise<RemoteWifi[]> {
    const api = this.requireOpenApi("listWlans");
    if (!api.has("listSsids")) return [];
    const listed = await api.call("listWlans", { siteId: input.remoteSiteId });
    const wlans = Array.isArray(listed) ? (listed as Array<{ id?: string; wlanId?: string }>) : [];
    const networks = new Map<string, RemoteWifi>();
    for (const wlan of wlans) {
      const wlanId = wlan.id || wlan.wlanId;
      if (!wlanId) continue;
      const rows = await api.call("listSsids", { siteId: input.remoteSiteId, wlanId });
      const list = Array.isArray(rows) ? (rows as Array<Record<string, unknown>>) : [];
      for (const row of list) {
        const name = String(row.name ?? "");
        if (!name) continue;
        const id = String(row.id ?? row.ssidId ?? "");
        const key = id || `${wlanId}:${name}`;
        networks.set(key, {
          id: key,
          name,
          band: bandFromOmada(row.band),
          hidden: row.broadcast === false,
          secured: Number(row.security ?? 0) !== 0,
          manageable: /^[\w-]+$/.test(id),
        });
      }
    }
    return [...networks.values()];
  }

  async createWifi(input: CreateWifiInput): Promise<RemoteWifi> {
    const api = this.requireOpenApi("createSsid");
    const wlanId = await this.primaryWlanId(api, input.remoteSiteId);
    const password = input.password?.trim() ?? "";
    const secured = password.length > 0;
    const payload: Record<string, unknown> = {
      name: input.name,
      deviceType: 1,
      ssidEnable: true,
      chooseDevices: 0,
      band: bandToOmada(input.band),
      guestNetEnable: false,
      security: secured ? 3 : 0,
      broadcast: !input.hidden,
      vlanEnable: false,
      mloEnable: false,
      pmfMode: 3,
      enable11r: false,
      hidePwd: false,
    };
    if (secured) {
      payload.pskSetting = {
        securityKey: password,
        versionPsk: 3,
        encryptionPsk: 1,
        gikRekeyPskEnable: false,
      };
    }
    await api.call("createSsid", { siteId: input.remoteSiteId, wlanId, payload });
    return { id: input.name, name: input.name, band: input.band, hidden: input.hidden, secured };
  }

  async updateWifi(input: UpdateWifiInput): Promise<RemoteWifi> {
    const api = this.requireOpenApi("updateSsidBasicConfigBySite");
    const params = { siteId: input.remoteSiteId, ssidId: input.ssidId };
    const result = await api.call("getSsidDetailBySite", params);
    const detail = result as Record<string, unknown> | null;
    const currentBand = detail?.band;
    const security = detail?.security;
    if (!detail || String(detail.id ?? detail.ssidId ?? "") !== input.ssidId ||
        typeof currentBand !== "number" || typeof security !== "number") {
      throw new ControllerError("Incomplete WiFi configuration", "protocol", false);
    }
    const payload: Record<string, unknown> = {
      name: input.name,
      band: bandFromOmada(currentBand) === input.band ? currentBand : (currentBand & ~3) | bandToOmada(input.band),
      broadcast: !input.hidden,
    };
    for (const field of SSID_BASIC_FIELDS) {
      if (detail[field] !== undefined && detail[field] !== null) payload[field] = detail[field];
    }
    const password = input.password?.trim();
    if (password && security !== 0 && security !== 3) {
      const message = "This WiFi uses an authentication mode that does not accept a shared password.";
      throw new ControllerError(message, "rejected", false, undefined, message);
    }
    if (password) {
      payload.security = 3;
      payload.pskSetting = {
        versionPsk: 3, encryptionPsk: 1, gikRekeyPskEnable: false,
        ...(typeof detail.pskSetting === "object" ? detail.pskSetting : {}),
        securityKey: password,
      };
      if (security === 0) payload.oweEnable = false;
    } else if (security === 3) {
      const key = (detail.pskSetting as { securityKey?: string } | undefined)?.securityKey;
      if (detail.hidePwd === true || typeof key !== "string" || key.length < 8 || /^\*+$/.test(key)) {
        const message = "Omada hides this WiFi password. Enter the existing or a new password to save changes.";
        throw new ControllerError(message, "rejected", false, undefined, message);
      }
    }
    await api.call("updateSsidBasicConfigBySite", { ...params, payload });
    return { id: input.ssidId, name: input.name, band: input.band, hidden: input.hidden, secured: payload.security !== 0 };
  }

  async deleteWifi(input: WifiLocator): Promise<void> {
    await this.requireOpenApi("deleteSsidBySite").call("deleteSsidBySite", {
      siteId: input.remoteSiteId,
      ssidId: input.ssidId,
    });
  }

  /** Uses the site's default WLAN group, creating one when the controller has none. */
  private async primaryWlanId(api: OmadaOpenApiClient, remoteSiteId: string): Promise<string> {
    const read = async () => {
      if (!api.has("listWlans")) return [];
      const listed = await api.call("listWlans", { siteId: remoteSiteId });
      return Array.isArray(listed) ? (listed as Array<{ id?: string; wlanId?: string; primary?: boolean }>) : [];
    };
    let wlans = await read();
    if (wlans.length === 0 && api.has("createWlan")) {
      await api.call("createWlan", { siteId: remoteSiteId, name: "Default" });
      wlans = await read();
    }
    const chosen = wlans.find((wlan) => wlan.primary) ?? wlans[0];
    const wlanId = chosen?.id || chosen?.wlanId;
    if (!wlanId) throw new ControllerError("This site has no WiFi group on the controller", "rejected", false);
    return wlanId;
  }

  async adoptDevice(input: VerifiedAdoptionInput): Promise<RemoteOperationResult> {
    const api = this.requireOpenApi("adoptDevice");
    const deviceMac = omadaMac(input.mac);
    await api.call("adoptDevice", {
      siteId: input.remoteSiteId,
      deviceMac,
      deviceUsername: input.deviceUsername ?? "",
      devicePassword: input.devicePassword ?? "",
    });
    if (!api.has("getAdoptResult")) return { ok: true };
    const failure = await this.adoptOutcome(api, input.remoteSiteId, deviceMac);
    if (failure) throw new ControllerError(failure, "rejected", false, undefined, failure);
    return { ok: true };
  }

  /**
   * start-adopt only queues the command. The previous result can still be sitting
   * on the controller, so read it twice before trusting a failure.
   */
  private async adoptOutcome(api: OmadaOpenApiClient, remoteSiteId: string, deviceMac: string): Promise<string | null> {
    let failure: string | null = null;
    for (let attempt = 0; attempt < 6; attempt++) {
      await delay(attempt === 0 ? 1500 : 1000);
      const result = (await api.call("getAdoptResult", { siteId: remoteSiteId, deviceMac })) as { adoptErrorCode?: unknown };
      const code = typeof result?.adoptErrorCode === "number" ? result.adoptErrorCode : Number(result?.adoptErrorCode);
      if (code === 0) return null;
      const message = adoptFailureMessage(code);
      if (!message) continue;
      if (failure === message && attempt >= 3) return message;
      failure = message;
    }
    return failure ?? "The controller is still adopting this device. Try again in a moment.";
  }

  async listClients(input: RemoteSiteLocator): Promise<RemoteClient[]> {
    const list = await this.requireOpenApi("listClients").call("listClients", { siteId: input.remoteSiteId });
    const rows = Array.isArray(list) ? (list as Array<Record<string, unknown>>) : [];
    return rows.map((r) => ({
      mac: String(r.mac ?? ""),
      apMac: r.apMac ? String(r.apMac) : undefined,
      ssidName: r.ssid ? String(r.ssid) : undefined,
      connected: true,
      // Traffic fields are opportunistic: the contract does not list them, but
      // several Omada builds expose them on the client row. Reading is harmless
      // and lets the usage sampler use exact counters when they exist.
      bytesIn: firstCounter(r, CLIENT_BYTES_IN_FIELDS),
      bytesOut: firstCounter(r, CLIENT_BYTES_OUT_FIELDS),
      bytesTotal: firstCounter(r, CLIENT_BYTES_TOTAL_FIELDS),
    }));
  }

  async listActiveWifiClients(input: RemoteSiteLocator & { page: number; query?: string }) {
    const result = await this.requireOpenApi("listActiveWifiClients").call("listActiveWifiClients", {
      siteId: input.remoteSiteId, page: input.page, query: input.query ?? "",
    }) as { data?: Array<Record<string, unknown>>; totalRows?: number } | null;
    if (!Array.isArray(result?.data)) throw new ControllerError("Invalid Controller client list", "protocol", false);
    const field = (value: unknown) => typeof value === "string" && value.trim() ? value.trim() : undefined;
    const numericField = (value: unknown) => typeof value === "number" && Number.isInteger(value) && value >= 0 ? String(value) : undefined;
    const clients = result.data.map((row): RemoteClient => ({
      mac: field(row.mac) ?? "",
      name: field(row.name) ?? field(row.hostName),
      ip: field(row.ip),
      deviceType: field(row.model) ?? field(row.deviceType),
      apMac: field(row.apMac),
      apName: field(row.apName),
      ssidName: field(row.ssid),
      radioId: numericField(row.radioId),
      gatewayMac: field(row.gatewayMac),
      vid: numericField(row.vid),
      blocked: row.blocked === true,
      connected: row.active !== false,
    }));
    return { clients, total: result.totalRows ?? clients.length };
  }

  async provisionSsid(input: DesiredSsidInput): Promise<RemoteOperationResult> {
    await this.requireOpenApi("provisionSsid").call("provisionSsid", { siteId: input.remoteSiteId, name: input.name });
    return { ok: true };
  }

  async configureExternalPortal(input: DesiredPortalInput): Promise<RemoteOperationResult> {
    const api = this.requireOpenApi("createPortal");
    const target = externalPortalTarget(input.portalUrl);
    const listed = api.has("listPortals") ? await api.call("listPortals", { siteId: input.remoteSiteId }) : [];
    const portals = Array.isArray(listed) ? (listed as Array<{ id?: string; name?: string; authType?: number }>) : [];
    const existing = portals.find((portal) => portal.name === target.name);
    const lans = api.has("listLanNetworks") ? await api.call("listLanNetworks", { siteId: input.remoteSiteId }) : [];
    const networkId = Array.isArray(lans) ? (lans as Array<{ id?: string }>)[0]?.id : undefined;

    if (!existing) {
      if (!networkId) throw new ControllerError("Site has no LAN to bind the portal to", "rejected", true);
      await api.call(
        "createPortal",
        {
          siteId: input.remoteSiteId,
          name: target.name,
          scheme: target.scheme,
          serverUrl: target.serverUrl,
          networkId,
        },
        { timeoutMs: PORTAL_WRITE_TIMEOUT_MS },
      );
    } else if (existing.id && api.has("updatePortal") && api.has("getPortal")) {
      // A portal created before PORTAL_PUBLIC_URL was correct (or a Controller that
      // downgraded the scheme) stays wrong forever if we only create when missing.
      // Clients are then sent to the Controller's own :8088 entry instead of Advo's
      // portal page, which answers ERR_CONNECTION_ABORTED. Re-apply on every run.
      const current = (await api.call("getPortal", { siteId: input.remoteSiteId, portalId: existing.id })) as {
        authType?: number;
        externalPortal?: { serverUrlScheme?: string; serverUrl?: string };
      } | null;
      const stored = current?.externalPortal;
      if (current?.authType !== 4 || stored?.serverUrlScheme !== target.scheme || stored?.serverUrl !== target.serverUrl) {
        await api.call(
          "updatePortal",
          {
            siteId: input.remoteSiteId,
            portalId: existing.id,
            name: target.name,
            scheme: target.scheme,
            serverUrl: target.serverUrl,
          },
          { timeoutMs: PORTAL_WRITE_TIMEOUT_MS },
        );
      }
    }
    if (api.has("getPreAuth") && api.has("setPreAuth")) {
      await this.ensurePreAuth(api, input.remoteSiteId, preAuthHosts(input.portalUrl, this.config.baseUrl));
    }
    return { ok: true, rawSanitized: { serverUrl: target.serverUrl } };
  }

  async authorizeClient(input: ClientAuthorizationInput): Promise<AuthorizationResult> {
    if (!this.portal) throw new UnsupportedCapabilityError("authorizeClient", this.portalReason ?? undefined);
    return this.portal.authorize(input);
  }

  async getClientAuthorization(input: ClientLocator): Promise<AuthorizationObservation> {
    if (!this.openApi?.has("getClientAuthorization")) return { known: false, authorized: false };
    const res = (await this.openApi.call("getClientAuthorization", {
      siteId: input.remoteSiteId,
      clientMac: input.clientMac,
    })) as { authorized?: boolean; authStatus?: number } | null;
    const authorized = res?.authorized ?? (res?.authStatus !== undefined ? res.authStatus !== 0 : undefined);
    return authorized === undefined ? { known: false, authorized: false } : { known: true, authorized };
  }

  private async clientOp(op: string, input: ClientLocator): Promise<RemoteOperationResult> {
    if (!this.openApi?.has(op)) return { ok: false, unsupported: true, reason: `${op} not in verified contract` };
    try {
      await this.openApi.call(op, { siteId: input.remoteSiteId, clientMac: omadaMac(input.clientMac) });
      return { ok: true };
    } catch (err) {
      // A MAC that is not on the site has no session to end and nothing to block, so the
      // Controller answers "This client does not exist." That is the outcome the caller
      // wanted, not an error: reporting it as a refusal parked revokes in REVOKE_PENDING.
      if (isClientGone(err)) {
        return { ok: true, reason: "client not connected", rawSanitized: { clientGone: true, vendorErrorCode: (err as ControllerError).vendorErrorCode } };
      }
      if (err instanceof ControllerError) return { ok: false, reason: err.vendorMessage ?? err.message, rawSanitized: { vendorErrorCode: err.vendorErrorCode } };
      throw err;
    }
  }

  disconnectClient(input: ClientLocator) {
    return this.clientOp("disconnectClient", input);
  }
  revokeAuthorization(input: ClientLocator) {
    return this.clientOp("revokeAuthorization", input);
  }
  blockClient(input: ClientLocator) {
    return this.clientOp("blockClient", input);
  }
  unblockClient(input: ClientLocator) {
    return this.clientOp("unblockClient", input);
  }

  async readUsage(_input: UsageReadInput): Promise<UsageObservation> {
    throw new UnsupportedCapabilityError("readUsage", "Usage counter semantics require lab evidence");
  }

  /** Adds missing pre-authentication hosts without dropping policies already on the site. */
  private async ensurePreAuth(api: OmadaOpenApiClient, remoteSiteId: string, hosts: string[]) {
    const current = (await api.call("getPreAuth", { siteId: remoteSiteId })) as {
      preAuthAccessEnable?: boolean;
      preAuthAccessPolicies?: Array<{ type?: number; url?: string; idInt?: number; ip?: string; subnetMask?: number; description?: string }>;
      freeAuthClientEnable?: boolean;
      freeAuthClientPolicies?: unknown[];
    } | null;
    const existing = Array.isArray(current?.preAuthAccessPolicies) ? current.preAuthAccessPolicies : [];
    const known = new Set(existing.filter((policy) => policy.type === 2 && policy.url).map((policy) => policy.url));
    const added = hosts
      .filter((host) => !known.has(host))
      .map((url) => ({ type: 2, url, description: "Advo portal" }));
    if (added.length === 0 && current?.preAuthAccessEnable === true) return;
    await api.call("setPreAuth", {
      siteId: remoteSiteId,
      payload: {
        preAuthAccessEnable: true,
        preAuthAccessPolicies: [...existing, ...added],
        freeAuthClientEnable: current?.freeAuthClientEnable ?? false,
        ...(current?.freeAuthClientEnable ? { freeAuthClientPolicies: current.freeAuthClientPolicies ?? [] } : {}),
      },
    });
  }
}

/**
 * External Portal Server wants the scheme separate from `host/path`.
 *
 * Omada only honours an https:// external portal URL. When it is stored as http:// the AP
 * silently ignores it and falls back to the Controller's own `:8088/portal/entry`, which is
 * firewalled on the Controller host and blocked by the AP's pre-auth policy on the guest
 * network — guests then see ERR_CONNECTION_ABORTED / ERR_CONNECTION_TIMED_OUT instead of the
 * portal. Upgrading to https keeps an http:// PORTAL_PUBLIC_URL from breaking every site.
 */
export function externalPortalTarget(portalUrl: string): { name: string; scheme: string; serverUrl: string } {
  const url = new URL(portalUrl);
  const path = url.pathname.replace(/\/$/, "");
  const slug = path.replace(/^\//, "") || url.host;
  return {
    name: `Advo ${slug}`.slice(0, 128),
    scheme: isLocalHost(url.hostname) ? url.protocol.replace(":", "") : "https",
    serverUrl: `${url.host}${path}`,
  };
}

function isLocalHost(hostname: string): boolean {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1" || hostname.endsWith(".local");
}

function preAuthHosts(portalUrl: string, controllerBaseUrl: string): string[] {
  const hosts = new Set<string>();
  const add = (raw: string | undefined) => {
    if (!raw) return;
    try {
      hosts.add(new URL(raw.includes("://") ? raw : `https://${raw}`).host);
    } catch {
      return;
    }
  };
  add(portalUrl);
  add(process.env.PORTAL_PUBLIC_URL);
  add(process.env.API_PUBLIC_URL);
  add(process.env.WEB_PUBLIC_URL);
  add(controllerBaseUrl);
  add("https://api.snippe.sh");
  return [...hosts];
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
