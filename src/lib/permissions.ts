import "server-only";

import { redirect } from "next/navigation";
import { requireOrgContext } from "@/lib/org-context";
import type {
  PermissionFlag,
  RolePermissionFlags,
} from "@/lib/permission-definitions";

export {
  PERMISSION_DEFINITIONS,
  type PermissionDefinition,
  type PermissionFlag,
  type PermissionTone,
  type RolePermissionFlags,
} from "@/lib/permission-definitions";

export type ManagementRoleCheck = Pick<
  RolePermissionFlags,
  "canManageCompany" | "canManageRoles" | "canManageMembers"
>;

export function hasPermission(
  role: Pick<RolePermissionFlags, PermissionFlag> | null | undefined,
  flag: PermissionFlag
): boolean {
  return Boolean(role?.[flag]);
}

export function canAccessManagement(
  role: ManagementRoleCheck | null | undefined
): boolean {
  if (!role) return false;
  return Boolean(
    role.canManageCompany || role.canManageRoles || role.canManageMembers
  );
}

export async function requireManagementAccess() {
  const context = await requireOrgContext();

  if (context.membership.isSuspended) {
    redirect("/unauthorized");
  }

  if (!canAccessManagement(context.role)) {
    redirect("/");
  }

  return context;
}

export async function requirePermission(flag: PermissionFlag) {
  const context = await requireOrgContext();

  if (context.membership.isSuspended) {
    redirect("/unauthorized");
  }

  if (!hasPermission(context.role, flag)) {
    redirect("/");
  }

  return context;
}
