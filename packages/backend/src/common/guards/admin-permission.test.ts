import { ForbiddenException } from "@nestjs/common";
import { describe, expect, it } from "vitest";
import type { AdminPermission } from "@advo/contracts";
import { AdminPermissionGuard } from "./session.guard.js";

function guardFor(permission: AdminPermission | undefined) {
  const reflector = {
    getAllAndOverride: () => permission,
  };
  return new AdminPermissionGuard(reflector as never);
}

function contextFor(actor: {
  role: string;
  adminPermissions?: AdminPermission[];
}) {
  return {
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => ({ actor }),
    }),
  } as never;
}

describe("AdminPermissionGuard", () => {
  it("does nothing on a route with no permission", () => {
    const guard = guardFor(undefined);
    expect(
      guard.canActivate(contextFor({ role: "ADMIN", adminPermissions: [] })),
    ).toBe(true);
  });

  it("treats an empty permission list as a full Admin", () => {
    const guard = guardFor("ADS_MANAGE_PRICING");
    expect(
      guard.canActivate(contextFor({ role: "ADMIN", adminPermissions: [] })),
    ).toBe(true);
    expect(guard.canActivate(contextFor({ role: "ADMIN" }))).toBe(true);
  });

  it("allows only the scopes a restricted Admin holds", () => {
    const guard = guardFor("ADS_VIEW_REVENUE");
    expect(
      guard.canActivate(
        contextFor({
          role: "ADMIN",
          adminPermissions: ["ADS_VIEW_REVENUE"],
        }),
      ),
    ).toBe(true);
    expect(() =>
      guard.canActivate(
        contextFor({
          role: "ADMIN",
          adminPermissions: ["ADS_MANAGE_CAMPAIGNS"],
        }),
      ),
    ).toThrow(ForbiddenException);
  });

  it("refuses a non-Admin actor", () => {
    const guard = guardFor("ADS_MANAGE_CAMPAIGNS");
    expect(() => guard.canActivate(contextFor({ role: "RESELLER" }))).toThrow(
      ForbiddenException,
    );
  });
});
