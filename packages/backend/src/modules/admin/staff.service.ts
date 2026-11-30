import type { AdminPermission, AdminStaffView } from "@advo/contracts";
import { prisma, type User } from "@advo/db";
import { audit } from "../../common/events.js";
import { badRequest, notFound } from "../../common/errors.js";

function staffView(
  row: Pick<
    User,
    "id" | "email" | "name" | "status" | "adminPermissions" | "createdAt"
  >,
): AdminStaffView {
  return {
    userId: row.id,
    email: row.email,
    name: row.name,
    status: row.status,
    permissions: row.adminPermissions as AdminPermission[],
    createdAt: row.createdAt.toISOString(),
  };
}

/** Admins and their advertising scopes; an empty list is a full Admin. */
export async function listAdminStaff(): Promise<AdminStaffView[]> {
  const rows = await prisma.user.findMany({
    where: { role: "ADMIN" },
    orderBy: [{ createdAt: "asc" }, { email: "asc" }],
    select: {
      id: true,
      email: true,
      name: true,
      status: true,
      adminPermissions: true,
      createdAt: true,
    },
  });
  return rows.map(staffView);
}

/**
 * Replaces one Admin's advertising scopes.
 *
 * Self-editing is refused: a restricted Admin must not be able to widen their
 * own access, and a full Admin who mistypes must use another full Admin. The
 * last unrestricted Admin also cannot be narrowed away.
 */
export async function updateAdminPermissions(
  actorUserId: string,
  targetUserId: string,
  permissions: AdminPermission[],
): Promise<AdminStaffView> {
  if (actorUserId === targetUserId) {
    badRequest("You cannot change your own permissions");
  }

  const target = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: {
      id: true,
      role: true,
      email: true,
      name: true,
      status: true,
      adminPermissions: true,
      createdAt: true,
    },
  });
  if (!target || target.role !== "ADMIN") notFound("Admin account not found");

  const normalized = [...new Set(permissions)].sort() as AdminPermission[];
  if (normalized.length > 0 && target.adminPermissions.length === 0) {
    const others = await prisma.user.count({
      where: {
        role: "ADMIN",
        id: { not: target.id },
        adminPermissions: { isEmpty: true },
      },
    });
    if (others === 0) {
      badRequest(
        "Keep at least one full Admin before restricting this account",
      );
    }
  }

  const row = await prisma.$transaction(async (tx) => {
    const updated = await tx.user.update({
      where: { id: target.id },
      data: { adminPermissions: normalized },
      select: {
        id: true,
        email: true,
        name: true,
        status: true,
        adminPermissions: true,
        createdAt: true,
      },
    });
    await audit(tx, {
      actorUserId,
      action: "admin.permissions_updated",
      targetType: "User",
      targetId: target.id,
      metadata: {
        before: target.adminPermissions,
        after: normalized,
      },
    });
    return updated;
  });
  return staffView(row);
}
