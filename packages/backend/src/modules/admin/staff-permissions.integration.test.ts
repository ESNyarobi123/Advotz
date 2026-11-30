import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@advo/db";
import { resetTestDatabase } from "../../test/db.js";
import { AuthService } from "../auth/auth.service.js";
import { listAdminStaff, updateAdminPermissions } from "./staff.service.js";

const auth = new AuthService();
let fullAdminId: string;
let secondAdminId: string;
let restrictedAdminId: string;

async function makeAdmin(email: string) {
  return prisma.user.create({
    data: {
      role: "ADMIN",
      email,
      name: email.split("@")[0]!,
      passwordHash: "not-used",
      status: "ACTIVE",
      emailVerifiedAt: new Date(),
    },
  });
}

beforeAll(async () => {
  await resetTestDatabase();
  const admin = await auth.bootstrapAdmin({
    email: "admin@advo.test",
    password: "AdminSecurePass1",
    name: "Admin",
  });
  fullAdminId = admin.userId;
  secondAdminId = (await makeAdmin("second@advo.test")).id;
  restrictedAdminId = (await makeAdmin("restricted@advo.test")).id;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("admin advertising permissions", () => {
  it("lists Admins with an empty list meaning full access", async () => {
    const staff = await listAdminStaff();
    expect(staff).toHaveLength(3);
    expect(staff.every((row) => row.permissions.length === 0)).toBe(true);
  });

  it("restricts an Admin and records the change", async () => {
    const updated = await updateAdminPermissions(fullAdminId, secondAdminId, [
      "STAFF_MANAGE",
      "ADS_VIEW_REVENUE",
    ]);
    expect(updated.permissions).toEqual(["ADS_VIEW_REVENUE", "STAFF_MANAGE"]);

    const audit = await prisma.auditEvent.findFirst({
      where: {
        action: "admin.permissions_updated",
        targetId: secondAdminId,
      },
    });
    expect(audit).not.toBeNull();
    expect((audit?.metadata as { after: string[] }).after).toEqual([
      "ADS_VIEW_REVENUE",
      "STAFF_MANAGE",
    ]);
  });

  it("refuses to let an Admin edit their own scopes", async () => {
    await expect(
      updateAdminPermissions(fullAdminId, fullAdminId, ["ADS_VIEW_REVENUE"]),
    ).rejects.toThrow(/your own permissions/);
  });

  it("keeps at least one full Admin", async () => {
    await updateAdminPermissions(fullAdminId, restrictedAdminId, [
      "STAFF_MANAGE",
    ]);

    // The second Admin is now restricted and the restricted Admin cannot be
    // edited by itself, so restricting the only remaining full Admin is refused.
    await expect(
      updateAdminPermissions(restrictedAdminId, fullAdminId, [
        "ADS_VIEW_REVENUE",
      ]),
    ).rejects.toThrow(/at least one full Admin/);
  });

  it("can restore full access by clearing the list", async () => {
    const restored = await updateAdminPermissions(
      fullAdminId,
      secondAdminId,
      [],
    );
    expect(restored.permissions).toEqual([]);
  });
});
