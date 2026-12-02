"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/permissions";
import type { RolePermissionFlags } from "@/lib/permission-definitions";

export type ManagementActionResult = {
  ok: boolean;
  message?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
};

const GITHUB_ORG_PATTERN = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;

function getTrimmedString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function getBooleanFlag(formData: FormData, key: string): boolean {
  const value = formData.get(key);
  return value === "on" || value === "true" || value === "1";
}

function parseRolePayload(formData: FormData): {
  name: string;
  description: string | null;
  flags: RolePermissionFlags;
  fieldErrors: Record<string, string>;
} {
  const name = getTrimmedString(formData, "name");
  const rawDescription = getTrimmedString(formData, "description");
  const fieldErrors: Record<string, string> = {};

  if (!name) {
    fieldErrors.name = "Enter a role name.";
  } else if (name.length < 2) {
    fieldErrors.name = "Role name must be at least 2 characters.";
  } else if (name.length > 60) {
    fieldErrors.name = "Role name must be 60 characters or fewer.";
  }

  if (rawDescription.length > 240) {
    fieldErrors.description = "Description must be 240 characters or fewer.";
  }

  const flags: RolePermissionFlags = {
    canManageCompany: getBooleanFlag(formData, "canManageCompany"),
    canManageRoles: getBooleanFlag(formData, "canManageRoles"),
    canManageMembers: getBooleanFlag(formData, "canManageMembers"),
    canManageProjects: getBooleanFlag(formData, "canManageProjects"),
    canManageDocs: getBooleanFlag(formData, "canManageDocs"),
    canViewAllRestricted: getBooleanFlag(formData, "canViewAllRestricted"),
  };

  return {
    name,
    description: rawDescription || null,
    flags,
    fieldErrors,
  };
}

function slugifyRoleName(name: string): string {
  const normalized = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

  return normalized || "custom-role";
}

async function generateUniqueRoleSlug(
  organizationId: string,
  name: string
): Promise<string> {
  const baseSlug = slugifyRoleName(name);
  const existing = await prisma.companyRole.findMany({
    where: {
      organizationId,
      slug: { startsWith: baseSlug },
    },
    select: { slug: true },
  });

  const taken = new Set(existing.map((entry) => entry.slug));
  if (!taken.has(baseSlug)) {
    return baseSlug;
  }

  let suffix = 2;
  while (taken.has(`${baseSlug}-${suffix}`)) {
    suffix += 1;
  }
  return `${baseSlug}-${suffix}`;
}

export async function updateCompanyDetails(
  formData: FormData
): Promise<ManagementActionResult> {
  const { organization } = await requirePermission("canManageCompany");

  const name = getTrimmedString(formData, "name");
  const rawGithubOrg = getTrimmedString(formData, "githubOrg").replace(
    /^@+/,
    ""
  );

  const fieldErrors: Record<string, string> = {};

  if (!name) {
    fieldErrors.name = "Enter a company name.";
  } else if (name.length < 2) {
    fieldErrors.name = "Company name must be at least 2 characters.";
  } else if (name.length > 100) {
    fieldErrors.name = "Company name must be 100 characters or fewer.";
  }

  if (rawGithubOrg && !GITHUB_ORG_PATTERN.test(rawGithubOrg)) {
    fieldErrors.githubOrg =
      "Use 1–39 letters, numbers, or single hyphens (cannot start or end with a hyphen).";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors,
    };
  }

  try {
    await prisma.organization.update({
      where: { id: organization.id },
      data: {
        name,
        githubOrg: rawGithubOrg || null,
      },
    });
  } catch {
    return {
      ok: false,
      error: "Unable to save company details right now. Please try again.",
    };
  }

  revalidatePath("/management");
  revalidatePath("/", "layout");

  return {
    ok: true,
    message: "Company details updated.",
  };
}

export async function createCompanyRole(
  formData: FormData
): Promise<ManagementActionResult> {
  const { organization } = await requirePermission("canManageRoles");

  const { name, description, flags, fieldErrors } = parseRolePayload(formData);
  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors,
    };
  }

  const duplicateName = await prisma.companyRole.findFirst({
    where: {
      organizationId: organization.id,
      name: {
        equals: name,
        mode: "insensitive",
      },
    },
    select: { id: true },
  });

  if (duplicateName) {
    return {
      ok: false,
      error: "A role with this name already exists.",
      fieldErrors: {
        name: "A role with this name already exists in your company.",
      },
    };
  }

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const slug = await generateUniqueRoleSlug(organization.id, name);
    try {
      await prisma.companyRole.create({
        data: {
          organizationId: organization.id,
          name,
          slug,
          description,
          isSystem: false,
          ...flags,
        },
      });

      revalidatePath("/management");

      return {
        ok: true,
        message: `Created role "${name}".`,
      };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002" &&
        attempt === 0
      ) {
        continue;
      }

      return {
        ok: false,
        error: "Unable to create role right now. Please try again.",
      };
    }
  }

  return {
    ok: false,
    error: "Unable to generate a unique slug for this role. Please try again.",
  };
}

export async function updateCompanyRole(
  roleId: string,
  formData: FormData
): Promise<ManagementActionResult> {
  const { organization, role: currentUserRole } =
    await requirePermission("canManageRoles");

  if (typeof roleId !== "string" || !roleId.trim()) {
    return { ok: false, error: "Invalid role identifier." };
  }

  const existingRole = await prisma.companyRole.findFirst({
    where: {
      id: roleId,
      organizationId: organization.id,
    },
  });

  if (!existingRole) {
    return { ok: false, error: "Role not found in this organization." };
  }

  if (existingRole.isSystem) {
    return {
      ok: false,
      error: `"${existingRole.name}" is a protected system role and cannot be modified.`,
    };
  }

  const { name, description, flags, fieldErrors } = parseRolePayload(formData);
  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors,
    };
  }

  if (existingRole.id === currentUserRole.id && !flags.canManageRoles) {
    return {
      ok: false,
      error:
        'You cannot remove "Manage Roles" from your own active role to prevent losing access.',
    };
  }

  const duplicateName = await prisma.companyRole.findFirst({
    where: {
      organizationId: organization.id,
      id: { not: existingRole.id },
      name: {
        equals: name,
        mode: "insensitive",
      },
    },
    select: { id: true },
  });

  if (duplicateName) {
    return {
      ok: false,
      error: "Another role already uses this name.",
      fieldErrors: {
        name: "Another role in your company already uses this name.",
      },
    };
  }

  try {
    const updated = await prisma.companyRole.updateMany({
      where: {
        id: existingRole.id,
        organizationId: organization.id,
        isSystem: false,
      },
      data: {
        name,
        description,
        ...flags,
      },
    });

    if (updated.count === 0) {
      return {
        ok: false,
        error: "Unable to update this role because it is protected or missing.",
      };
    }
  } catch {
    return {
      ok: false,
      error: "Unable to save role changes right now. Please try again.",
    };
  }

  revalidatePath("/management");
  revalidatePath("/", "layout");

  return {
    ok: true,
    message: `Updated role "${name}".`,
  };
}

export async function deleteCompanyRole(
  roleId: string
): Promise<ManagementActionResult> {
  const { organization } = await requirePermission("canManageRoles");

  if (typeof roleId !== "string" || !roleId.trim()) {
    return { ok: false, error: "Invalid role identifier." };
  }

  const existingRole = await prisma.companyRole.findFirst({
    where: {
      id: roleId,
      organizationId: organization.id,
    },
    include: {
      _count: {
        select: { memberships: true },
      },
    },
  });

  if (!existingRole) {
    return { ok: false, error: "Role not found in this organization." };
  }

  if (existingRole.isSystem) {
    return {
      ok: false,
      error: `"${existingRole.name}" is a protected system role and cannot be deleted.`,
    };
  }

  const assignedCount = existingRole._count.memberships;
  if (assignedCount > 0) {
    return {
      ok: false,
      error: `Cannot delete "${existingRole.name}" while ${assignedCount} ${
        assignedCount === 1 ? "member is" : "members are"
      } assigned to it. Reassign those members first.`,
    };
  }

  try {
    const deleted = await prisma.companyRole.deleteMany({
      where: {
        id: existingRole.id,
        organizationId: organization.id,
        isSystem: false,
        memberships: { none: {} },
      },
    });

    if (deleted.count === 0) {
      return {
        ok: false,
        error: `Cannot delete "${existingRole.name}" because it is protected or still has assigned members.`,
      };
    }
  } catch {
    return {
      ok: false,
      error: "Unable to delete this role right now. Please try again.",
    };
  }

  revalidatePath("/management");

  return {
    ok: true,
    message: `Deleted role "${existingRole.name}".`,
  };
}
