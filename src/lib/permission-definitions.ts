export type PermissionFlag =
  | "canManageCompany"
  | "canManageRoles"
  | "canManageMembers"
  | "canManageProjects"
  | "canManageDocs"
  | "canViewAllRestricted";

export type PermissionTone = "governance" | "workspace" | "security";

export interface PermissionDefinition {
  flag: PermissionFlag;
  label: string;
  shortLabel: string;
  description: string;
  tone: PermissionTone;
}

export const PERMISSION_DEFINITIONS: readonly PermissionDefinition[] = [
  {
    flag: "canManageCompany",
    label: "Manage Company",
    shortLabel: "Company",
    description:
      "Update organization name, GitHub handle, and workspace identity.",
    tone: "governance",
  },
  {
    flag: "canManageRoles",
    label: "Manage Roles",
    shortLabel: "Roles",
    description:
      "Create, edit, and delete custom company roles and capability flags.",
    tone: "governance",
  },
  {
    flag: "canManageMembers",
    label: "Manage Members",
    shortLabel: "Members",
    description:
      "Assign member roles and manage suspended workspace memberships.",
    tone: "governance",
  },
  {
    flag: "canManageProjects",
    label: "Manage Projects",
    shortLabel: "Projects",
    description:
      "Add, update, and maintain repositories, domains, and environment templates.",
    tone: "workspace",
  },
  {
    flag: "canManageDocs",
    label: "Manage Knowledge Base",
    shortLabel: "Docs",
    description:
      "Create, edit, pin, and organize documentation guides and collections.",
    tone: "workspace",
  },
  {
    flag: "canViewAllRestricted",
    label: "View All Restricted Docs",
    shortLabel: "Restricted Docs",
    description:
      "Read every restricted document across the company regardless of role grants.",
    tone: "security",
  },
] as const;

export type RolePermissionFlags = Record<PermissionFlag, boolean>;
