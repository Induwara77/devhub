import "server-only";

import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const DEFAULT_ORG_SLUG = "vendora-global";

async function resolveDefaultCompanyRole(
  organizationId: string,
  isFirstMember: boolean
) {
  const targetSlug = isFirstMember ? "owner" : "developer";

  const existingRole = await prisma.companyRole.findUnique({
    where: {
      organizationId_slug: {
        organizationId,
        slug: targetSlug,
      },
    },
  });

  if (existingRole) {
    return existingRole;
  }

  if (targetSlug === "owner") {
    return prisma.companyRole.upsert({
      where: {
        organizationId_slug: {
          organizationId,
          slug: "owner",
        },
      },
      update: {},
      create: {
        organizationId,
        name: "Owner / Board",
        slug: "owner",
        description:
          "Full company control, role governance, member administration, and unrestricted document access.",
        isSystem: true,
        canManageCompany: true,
        canManageRoles: true,
        canManageMembers: true,
        canManageProjects: true,
        canManageDocs: true,
        canViewAllRestricted: true,
      },
    });
  }

  return prisma.companyRole.upsert({
    where: {
      organizationId_slug: {
        organizationId,
        slug: "developer",
      },
    },
    update: {},
    create: {
      organizationId,
      name: "Employee / Developer",
      slug: "developer",
      description:
        "Standard staff member with access to all-staff documentation and explicitly shared guides.",
      isSystem: false,
      canManageCompany: false,
      canManageRoles: false,
      canManageMembers: false,
      canManageProjects: false,
      canManageDocs: false,
      canViewAllRestricted: false,
    },
  });
}

export const requireOrgContext = cache(async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const [existingMembership, accounts] = await Promise.all([
    prisma.membership.findFirst({
      where: { userId: session.user.id },
      include: {
        organization: true,
        companyRole: true,
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.account.findMany({
      where: { userId: session.user.id },
      select: { providerId: true },
    }),
  ]);

  let membershipRecord = existingMembership;

  if (!membershipRecord) {
    const defaultOrg = await prisma.organization.findUnique({
      where: { slug: DEFAULT_ORG_SLUG },
    });

    if (!defaultOrg) {
      throw new Error(
        `Default organization "${DEFAULT_ORG_SLUG}" was not found. Seed the database before signing in.`
      );
    }

    const memberCount = await prisma.membership.count({
      where: { organizationId: defaultOrg.id },
    });

    if (memberCount > 0) {
      redirect("/unauthorized");
    }

    const defaultRole = await resolveDefaultCompanyRole(defaultOrg.id, true);

    membershipRecord = await prisma.membership.upsert({
      where: {
        organizationId_userId: {
          organizationId: defaultOrg.id,
          userId: session.user.id,
        },
      },
      update: {},
      create: {
        organizationId: defaultOrg.id,
        userId: session.user.id,
        companyRoleId: defaultRole.id,
      },
      include: {
        organization: true,
        companyRole: true,
      },
    });
  }

  if (membershipRecord.isSuspended) {
    redirect("/unauthorized");
  }

  if (membershipRecord.companyRoleId === null || !membershipRecord.companyRole) {
    const earliestMembership = await prisma.membership.findFirst({
      where: { organizationId: membershipRecord.organizationId },
      orderBy: { createdAt: "asc" },
      select: { id: true },
    });

    const isFirstMember =
      !earliestMembership || earliestMembership.id === membershipRecord.id;

    const assignedRole = await resolveDefaultCompanyRole(
      membershipRecord.organizationId,
      isFirstMember
    );

    membershipRecord = await prisma.membership.update({
      where: { id: membershipRecord.id },
      data: { companyRoleId: assignedRole.id },
      include: {
        organization: true,
        companyRole: true,
      },
    });
  }

  const { organization, ...membership } = membershipRecord;
  const role = membership.companyRole!;
  const hasGithubLinked = accounts.some(
    (account) => account.providerId === "github"
  );

  return {
    session,
    user: session.user,
    organization,
    membership,
    role,
    hasGithubLinked,
  };
});
