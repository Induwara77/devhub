import "server-only";

import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const DEFAULT_ORG_SLUG = "vendora-global";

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
      include: { organization: true },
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
        role: memberCount === 0 ? "ADMIN" : "MEMBER",
      },
      include: { organization: true },
    });
  }

  const { organization, ...membership } = membershipRecord;
  const hasGithubLinked = accounts.some(
    (account) => account.providerId === "github"
  );

  return {
    session,
    user: session.user,
    organization,
    membership,
    hasGithubLinked,
  };
});
