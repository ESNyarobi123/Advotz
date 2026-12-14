import { randomUUID } from "node:crypto";
import { isIP } from "node:net";
import { ErrorCode } from "@advo/contracts";
import { prisma, type Prisma } from "@advo/db";
import { normalizeMac, omadaMac, type RemoteClient } from "@advo/omada";
import { hashToken } from "../../common/crypto.js";
import { badRequest, conflict, forbidden, isUniqueViolation, tenantDenied, unprocessable } from "../../common/errors.js";
import { audit } from "../../common/events.js";
import { getControllerAdapter } from "../../common/providers.js";
import { enforcementGaps } from "../catalog/packages.service.js";
import { assertCanSell } from "../subscriptions/subscriptions.service.js";
import { packageSnapshot, scheduleAuthorize } from "./grants.service.js";

function clientTarget(client: RemoteClient) {
  const apMac = client.apMac ? normalizeMac(client.apMac) : null;
  const gatewayMac = client.gatewayMac ? normalizeMac(client.gatewayMac) : null;
  if (apMac && client.ssidName && client.radioId !== undefined) {
    return { apMac, ssidName: client.ssidName, radioId: client.radioId };
  }
  if (gatewayMac && client.vid) return { gatewayMac, vid: client.vid };
  return null;
}

async function bindingSite(resellerId: string, siteId: string) {
  const site = await prisma.site.findFirst({ where: { id: siteId, resellerId, archivedAt: null }, include: { mapping: true } });
  if (!site) tenantDenied("Site not found");
  const mapping = site.mapping;
  if (mapping?.state !== "PROVISIONED" || !mapping.remoteSiteId) {
    unprocessable("This site is still being set up on the controller.", ErrorCode.CONTROLLER_UNAVAILABLE);
  }
  const { adapter } = await getControllerAdapter(mapping.controllerId);
  return { adapter, remoteSiteId: mapping.remoteSiteId, controllerId: mapping.controllerId };
}

function liveGrantWhere(resellerId: string, siteId: string, now: Date): Prisma.AccessGrantWhereInput {
  return {
    resellerId, siteId,
    OR: [
      { state: "ACTIVE", expiresAt: { gt: now } },
      {
        state: "PENDING_ACTIVATION",
        OR: [{ candidateExpiresAt: { gt: now } }, { candidateExpiresAt: null, activationDeadline: { gt: now } }],
      },
    ],
  };
}

export async function listBindingClients(resellerId: string, siteId: string, page: number, query?: string) {
  const { adapter, remoteSiteId } = await bindingSite(resellerId, siteId);
  const result = await adapter.listActiveWifiClients({ remoteSiteId, page, query }).catch(() =>
    unprocessable("The controller could not load connected WiFi clients. Try again shortly.", ErrorCode.CONTROLLER_UNAVAILABLE),
  );
  const clients = result.clients.flatMap((client) => {
    const mac = normalizeMac(client.mac);
    return mac && client.connected ? [{ client, mac }] : [];
  });
  const access = clients.length ? await prisma.accessGrantDevice.findMany({
    where: {
      clientMac: { in: clients.map(({ mac }) => mac) },
      authState: { in: ["RESERVED", "AUTHORIZING", "AUTHORIZED", "UNKNOWN"] },
      grant: liveGrantWhere(resellerId, siteId, new Date()),
    },
    select: {
      clientMac: true,
      grant: { select: { id: true, state: true, expiresAt: true, orderId: true, voucherId: true, bindingRequestId: true } },
    },
    orderBy: { createdAt: "desc" },
    distinct: ["clientMac"],
  }) : [];
  const byMac = new Map(access.map(({ clientMac, grant }) => [clientMac, grant]));
  return {
    total: result.total, page, pageSize: 50,
    clients: clients.map(({ client, mac }) => {
      const grant = byMac.get(mac);
      return {
        mac, name: client.name, ip: client.ip, deviceType: client.deviceType,
        ssidName: client.ssidName, apName: client.apName, apMac: client.apMac,
        bindable: Boolean(!client.blocked && clientTarget(client) && !grant),
        blockReason: client.blocked ? "blocked" : grant ? "has_access" : clientTarget(client) ? null : "missing_connection",
        access: grant ? {
          id: grant.id, state: grant.state, expiresAt: grant.expiresAt,
          source: grant.bindingRequestId ? "binding" : grant.orderId ? "mobile" : grant.voucherId ? "voucher" : null,
        } : null,
      };
    }),
  };
}

type BindingInput = { siteId: string; clientMac: string; packageId: string; amountTzs: bigint; requestId: string };

export async function bindWifiClient(resellerId: string, actorUserId: string, input: BindingInput) {
  const clientMac = normalizeMac(input.clientMac);
  if (!clientMac) badRequest("Invalid client MAC address");
  const prior = async (tx: Prisma.TransactionClient) => {
    const existing = await tx.accessGrant.findUnique({
      where: { resellerId_bindingRequestId: { resellerId, bindingRequestId: input.requestId } },
      include: { devices: { select: { clientMac: true } }, packageRevision: { select: { packageId: true } } },
    });
    if (!existing) return null;
    if (existing.siteId !== input.siteId || existing.devices[0]?.clientMac !== clientMac ||
        existing.packageRevision.packageId !== input.packageId || existing.bindingAmountTzs !== input.amountTzs) {
      conflict("This binding request ID was already used for a different request.");
    }
    return { id: existing.id, state: existing.state };
  };

  const existing = await prior(prisma);
  if (existing) return existing;
  if (!(await assertCanSell(resellerId))) forbidden("An active trial or subscription is required to bind clients.");
  const { adapter, remoteSiteId, controllerId } = await bindingSite(resellerId, input.siteId);
  const [connected, caps] = await Promise.all([
    adapter.listActiveWifiClients({ remoteSiteId, page: 1, query: omadaMac(clientMac) }),
    adapter.getCapabilities(),
  ]).catch(() => unprocessable("The controller could not verify this client. Try again shortly.", ErrorCode.CONTROLLER_UNAVAILABLE));
  const client = connected.clients.find((row) => row.connected && normalizeMac(row.mac) === clientMac);
  const target = client && clientTarget(client);
  if (!client || client.blocked || !target) conflict("Reconnect the device to the WiFi before binding it.");

  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Site" WHERE id = ${input.siteId}::uuid FOR UPDATE`;
    const replay = await prior(tx);
    if (replay) return replay;
    const mapping = await tx.controllerSiteMapping.findFirst({
      where: { siteId: input.siteId, controllerId, remoteSiteId, state: "PROVISIONED", site: { resellerId, archivedAt: null } },
      select: { siteId: true },
    });
    if (!mapping) conflict("Site setup changed. Refresh the client list.");
    const assignment = await tx.packageSiteAssignment.findFirst({
      where: { siteId: input.siteId, packageId: input.packageId, resellerId },
      include: { package: { include: { currentRevision: true } } },
    });
    const revision = assignment?.package.status === "ACTIVE" ? assignment.package.currentRevision : null;
    if (!revision || revision.isTrial) tenantDenied("Package not available for Binding at this site.");
    const gaps = enforcementGaps(revision, caps);
    if (gaps.length > 0) unprocessable(`This package cannot be enforced here: ${gaps.join("; ")}`, ErrorCode.CAPABILITY_UNSUPPORTED);

    const now = new Date();
    const current = await tx.accessGrantDevice.findFirst({
      where: {
        clientMac,
        authState: { in: ["RESERVED", "AUTHORIZING", "AUTHORIZED", "UNKNOWN"] },
        grant: liveGrantWhere(resellerId, input.siteId, now),
      },
      select: { id: true },
    });
    if (current) conflict("This device already has an active or pending access grant at this site.");
    const activationDeadline = new Date(now.getTime() + revision.activationWindowSeconds * 1000);
    const context = await tx.portalContext.create({
      data: {
        tokenHash: hashToken(randomUUID()), resellerId, siteId: input.siteId, remoteSiteId,
        clientMac, clientIp: client.ip && isIP(client.ip) ? client.ip : null, ...target, corroborated: true,
        expiresAt: new Date(activationDeadline.getTime() + revision.durationSeconds * 1000),
      },
    });
    const grant = await tx.accessGrant.create({
      data: {
        resellerId, siteId: input.siteId, packageRevisionId: revision.id, packageSnapshot: packageSnapshot(revision),
        durationSeconds: revision.durationSeconds, maxDevices: 1, activationDeadline,
        bindingRequestId: input.requestId, bindingAmountTzs: input.amountTzs, bindingClientName: client.name?.slice(0, 120),
        devices: { create: { clientMac, portalContextId: context.id } },
      },
      include: { devices: { select: { id: true } } },
    });
    await scheduleAuthorize(tx, grant.devices[0]!.id);
    await audit(tx, {
      actorUserId, resellerId, action: "grant.binding_created", targetType: "AccessGrant", targetId: grant.id,
      metadata: { packageId: input.packageId, amountTzs: input.amountTzs.toString() },
    });
    return { id: grant.id, state: grant.state };
  }).catch(async (err: unknown) => {
    if (isUniqueViolation(err)) {
      const replay = await prior(prisma);
      if (replay) return replay;
    }
    throw err;
  });
}
