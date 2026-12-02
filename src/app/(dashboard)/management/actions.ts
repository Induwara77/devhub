"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma";
import { provisioningAuth } from "@/lib/auth";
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
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;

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

export async function addTeamMember(
  formData: FormData
): Promise<ManagementActionResult> {
  const { organization } = await requirePermission("canManageMembers");

  const name = getTrimmedString(formData, "name");
  const email = getTrimmedString(formData, "email").toLowerCase();
  const rawPassword = formData.get("initialPassword");
  const initialPassword = typeof rawPassword === "string" ? rawPassword : "";
  const companyRoleId = getTrimmedString(formData, "companyRoleId");

  const fieldErrors: Record<string, string> = {};

  if (!name) {
    fieldErrors.name = "Enter the employee's full name.";
  } else if (name.length < 2) {
    fieldErrors.name = "Name must be at least 2 characters.";
  } else if (name.length > 100) {
    fieldErrors.name = "Name must be 100 characters or fewer.";
  }

  if (!email) {
    fieldErrors.email = "Enter the employee's email address.";
  } else if (!EMAIL_PATTERN.test(email)) {
    fieldErrors.email = "Enter a valid email address.";
  }

  if (!initialPassword) {
    fieldErrors.initialPassword = "Enter an initial password.";
  } else if (initialPassword.length < MIN_PASSWORD_LENGTH) {
    fieldErrors.initialPassword = `Initial password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  } else if (initialPassword.length > MAX_PASSWORD_LENGTH) {
    fieldErrors.initialPassword = `Initial password must be ${MAX_PASSWORD_LENGTH} characters or fewer.`;
  }

  if (!companyRoleId) {
    fieldErrors.companyRoleId = "Select a role for this employee.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors,
    };
  }

  const targetRole = await prisma.companyRole.findFirst({
    where: {
      id: companyRoleId,
      organizationId: organization.id,
    },
    select: {
      id: true,
      name: true,
    },
  });

  if (!targetRole) {
    return {
      ok: false,
      error: "Selected role was not found in this organization.",
      fieldErrors: {
        companyRoleId: "Select a valid role from your organization.",
      },
    };
  }

  const existingUser = await prisma.user.findFirst({
    where: {
      email: {
        equals: email,
        mode: "insensitive",
      },
    },
    include: {
      memberships: {
        where: { organizationId: organization.id },
        select: { id: true },
      },
      accounts: {
        where: { providerId: "credential" },
        select: { id: true },
      },
    },
  });

  if (existingUser && existingUser.memberships.length > 0) {
    return {
      ok: false,
      error: "An employee with this email already belongs to your organization.",
      fieldErrors: {
        email: "This email is already a member of your organization.",
      },
    };
  }

  let userId: string;
  let linkedExistingUser = false;

  if (existingUser) {
    userId = existingUser.id;
    linkedExistingUser = true;

    try {
      if (existingUser.accounts.length === 0) {
        const authContext = await provisioningAuth.$context;
        const passwordHash = await authContext.password.hash(initialPassword);
        await prisma.account.create({
          data: {
            userId: existingUser.id,
            providerId: "credential",
            accountId: existingUser.id,
            password: passwordHash,
          },
        });
      }

      if (!existingUser.name?.trim()) {
        await prisma.user.update({
          where: { id: existingUser.id },
          data: { name },
        });
      }
    } catch {
      return {
        ok: false,
        error:
          "Unable to link this existing account right now. Please try again.",
      };
    }
  } else {
    try {
      const signUpResult = await provisioningAuth.api.signUpEmail({
        body: {
          name,
          email,
          password: initialPassword,
        },
      });

      if (!signUpResult?.user?.id) {
        return {
          ok: false,
          error: "Unable to create the employee account. Please try again.",
        };
      }

      userId = signUpResult.user.id;
    } catch {
      return {
        ok: false,
        error:
          "Unable to create the employee account. Check the email and password and try again.",
      };
    }
  }

  try {
    await prisma.membership.upsert({
      where: {
        organizationId_userId: {
          organizationId: organization.id,
          userId,
        },
      },
      create: {
        organizationId: organization.id,
        userId,
        companyRoleId: targetRole.id,
        isSuspended: false,
      },
      update: {
        companyRoleId: targetRole.id,
        isSuspended: false,
      },
    });
  } catch {
    return {
      ok: false,
      error:
        "Account was created, but assigning workspace membership failed. Please try again.",
    };
  }

  revalidatePath("/management");

  return {
    ok: true,
    message: linkedExistingUser
      ? `Added ${name} (${email}) to ${organization.name} as ${targetRole.name}.`
      : `Provisioned ${name} (${email}) as ${targetRole.name}.`,
  };
}

export async function updateMemberRole(
  membershipId: string,
  companyRoleId: string
): Promise<ManagementActionResult> {
  const { organization } = await requirePermission("canManageMembers");

  if (
    typeof membershipId !== "string" ||
    !membershipId.trim() ||
    typeof companyRoleId !== "string" ||
    !companyRoleId.trim()
  ) {
    return { ok: false, error: "Invalid member or role identifier." };
  }

  let result: ManagementActionResult;

  try {
    result = await prisma.$transaction(async (tx) => {
      const [targetMembership, nextRole] = await Promise.all([
        tx.membership.findFirst({
          where: {
            id: membershipId,
            organizationId: organization.id,
          },
          include: {
            user: {
              select: { name: true, email: true },
            },
            companyRole: true,
          },
        }),
        tx.companyRole.findFirst({
          where: {
            id: companyRoleId,
            organizationId: organization.id,
          },
        }),
      ]);

      if (!targetMembership) {
        return {
          ok: false,
          error: "Team member not found in this organization.",
        };
      }

      if (!nextRole) {
        return {
          ok: false,
          error: "Selected role does not belong to this organization.",
        };
      }

      const memberLabel =
        targetMembership.user.name?.trim() || targetMembership.user.email;

      if (targetMembership.companyRoleId === nextRole.id) {
        return {
          ok: true,
          message: `${memberLabel} already holds the ${nextRole.name} role.`,
        };
      }

      const isDemotingActiveSystemOwner =
        Boolean(targetMembership.companyRole?.isSystem) &&
        !nextRole.isSystem &&
        !targetMembership.isSuspended;

      if (isDemotingActiveSystemOwner) {
        const otherActiveSystemOwners = await tx.membership.count({
          where: {
            organizationId: organization.id,
            id: { not: targetMembership.id },
            isSuspended: false,
            companyRole: { isSystem: true },
          },
        });

        if (otherActiveSystemOwners === 0) {
          return {
            ok: false,
            error: `Cannot change ${memberLabel}'s role because they are the last active ${targetMembership.companyRole?.name ?? "Owner"}. Assign another active owner first.`,
          };
        }
      }

      const updated = await tx.membership.updateMany({
        where: {
          id: targetMembership.id,
          organizationId: organization.id,
        },
        data: {
          companyRoleId: nextRole.id,
        },
      });

      if (updated.count === 0) {
        return {
          ok: false,
          error: "Team member could not be updated. Please refresh and retry.",
        };
      }

      return {
        ok: true,
        message: `Updated ${memberLabel}'s role to ${nextRole.name}.`,
      };
    });
  } catch {
    return {
      ok: false,
      error: "Unable to update member role right now. Please try again.",
    };
  }

  if (result.ok) {
    revalidatePath("/management");
    revalidatePath("/", "layout");
  }

  return result;
}

export async function toggleMemberSuspension(
  membershipId: string,
  nextSuspended: boolean
): Promise<ManagementActionResult> {
  const { organization, membership: actorMembership } =
    await requirePermission("canManageMembers");

  if (
    typeof membershipId !== "string" ||
    !membershipId.trim() ||
    typeof nextSuspended !== "boolean"
  ) {
    return { ok: false, error: "Invalid member suspension request." };
  }

  if (nextSuspended && membershipId === actorMembership.id) {
    return {
      ok: false,
      error: "You cannot suspend your own account.",
    };
  }

  let result: ManagementActionResult;

  try {
    result = await prisma.$transaction(async (tx) => {
      const targetMembership = await tx.membership.findFirst({
        where: {
          id: membershipId,
          organizationId: organization.id,
        },
        include: {
          user: {
            select: { name: true, email: true },
          },
          companyRole: true,
        },
      });

      if (!targetMembership) {
        return {
          ok: false,
          error: "Team member not found in this organization.",
        };
      }

      if (
        nextSuspended &&
        (targetMembership.id === actorMembership.id ||
          targetMembership.userId === actorMembership.userId)
      ) {
        return {
          ok: false,
          error: "You cannot suspend your own account.",
        };
      }

      const memberLabel =
        targetMembership.user.name?.trim() || targetMembership.user.email;

      if (targetMembership.isSuspended === nextSuspended) {
        return {
          ok: true,
          message: nextSuspended
            ? `${memberLabel} is already suspended.`
            : `${memberLabel} is already active.`,
        };
      }

      if (nextSuspended && targetMembership.companyRole?.isSystem) {
        const otherActiveSystemOwners = await tx.membership.count({
          where: {
            organizationId: organization.id,
            id: { not: targetMembership.id },
            isSuspended: false,
            companyRole: { isSystem: true },
          },
        });

        if (otherActiveSystemOwners === 0) {
          return {
            ok: false,
            error: `Cannot suspend ${memberLabel} because they are the last active ${targetMembership.companyRole.name}. Assign another active owner first.`,
          };
        }
      }

      const updated = await tx.membership.updateMany({
        where: {
          id: targetMembership.id,
          organizationId: organization.id,
        },
        data: {
          isSuspended: nextSuspended,
        },
      });

      if (updated.count === 0) {
        return {
          ok: false,
          error: "Member status could not be updated. Please refresh and retry.",
        };
      }

      return {
        ok: true,
        message: nextSuspended
          ? `Suspended ${memberLabel}.`
          : `Reactivated ${memberLabel}.`,
      };
    });
  } catch {
    return {
      ok: false,
      error: "Unable to update member status right now. Please try again.",
    };
  }

  if (result.ok) {
    revalidatePath("/management");
  }

  return result;
}
