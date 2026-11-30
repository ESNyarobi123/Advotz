import { z } from "zod";

/**
 * Advertising scopes an Admin may hold.
 *
 * An Admin with an empty list keeps full access — that is how every existing
 * Admin stays unrestricted. A non-empty list means exactly those scopes; it is
 * a narrowing tool, never a way to grant more than full Admin.
 */
export const ADMIN_PERMISSIONS = [
  "ADS_MANAGE_PRICING",
  "ADS_MANAGE_CAMPAIGNS",
  "ADS_REVIEW_CAMPAIGNS",
  "ADS_MANAGE_PARTNERS",
  "ADS_VIEW_REVENUE",
  "STAFF_MANAGE",
] as const;
export type AdminPermission = (typeof ADMIN_PERMISSIONS)[number];
export const adminPermissionSchema = z.enum(ADMIN_PERMISSIONS);

export const adminPermissionListSchema = z
  .array(adminPermissionSchema)
  .max(ADMIN_PERMISSIONS.length)
  .refine((value) => new Set(value).size === value.length, {
    message: "A permission cannot be listed twice",
  });

export const adminPermissionUpdateSchema = z
  .object({ permissions: adminPermissionListSchema })
  .strict();
export type AdminPermissionUpdate = z.infer<typeof adminPermissionUpdateSchema>;

export type AdminStaffView = {
  userId: string;
  email: string;
  name: string;
  status: string;
  /** Empty means full access. */
  permissions: AdminPermission[];
  createdAt: string;
};

/** A role in the documented, product-level capability matrix. */
export type RoleCapabilityRow = {
  role: "ADMIN" | "RESELLER" | "AGENT" | "ADVERTISER";
  home: string;
  capabilities: string[];
};
