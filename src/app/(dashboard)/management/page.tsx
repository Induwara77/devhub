import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { requireManagementAccess } from "@/lib/permissions";
import { CompanyDetailsForm } from "@/components/management/company-details-form";
import { RolesManager } from "@/components/management/roles-manager";
import type { ManagedCompanyRole } from "@/components/management/role-form-modal";

export const metadata: Metadata = {
  title: "Management | DevHub",
  description:
    "Manage organization details, custom roles, and workspace permissions.",
};

function ManagementHeroArt() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 right-0 hidden w-[38%] select-none overflow-hidden md:block lg:w-[36%]"
    >
      <svg
        viewBox="0 0 420 260"
        preserveAspectRatio="none"
        className="h-full w-full"
      >
        <path
          fill="#FDF1EF"
          d="M160,0 L420,0 L420,260 L44,260 C66,204 110,174 152,158 C122,126 118,82 140,48 C150,30 156,16 160,0 Z"
        />
      </svg>

      <svg
        viewBox="0 0 320 240"
        fill="none"
        className="absolute right-4 bottom-0 h-[92%] w-auto max-w-[320px]"
      >
        <ellipse
          cx="188"
          cy="126"
          rx="106"
          ry="74"
          transform="rotate(-14 188 126)"
          stroke="#E4DCF7"
          strokeWidth="2.2"
        />
        <circle cx="256" cy="54" r="24" fill="#DC6B5D" fillOpacity="0.88" />
        <circle cx="102" cy="186" r="18" fill="#7B3FE4" fillOpacity="0.22" />

        {/* Central deep-eggplant governance shield */}
        <path
          d="M188 54 L124 80 V126 C124 166 151 200 188 210 C225 200 252 166 252 126 V80 L188 54 Z"
          fill="#210F37"
        />
        <path
          d="M188 68 L138 88 V124 C138 156 159 183 188 192 C217 183 238 156 238 124 V88 L188 68 Z"
          fill="#2F184D"
          stroke="#7B3FE4"
          strokeWidth="2.5"
        />
        <path
          d="M166 128 L181 143 L212 110"
          stroke="#FFFFFF"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Sparkle accents */}
        <path
          d="M112 96 L115 103 L122 106 L115 109 L112 116 L109 109 L102 106 L109 103 Z"
          fill="#DC6B5D"
        />
        <path
          d="M276 168 L278.5 174 L284.5 176.5 L278.5 179 L276 185 L273.5 179 L267.5 176.5 L273.5 174 Z"
          fill="#7B3FE4"
        />
      </svg>
    </div>
  );
}

async function ManagementContent() {
  const { organization, role } = await requireManagementAccess();

  const [roles, memberCount] = await Promise.all([
    role.canManageRoles
      ? prisma.companyRole.findMany({
          where: { organizationId: organization.id },
          include: {
            _count: {
              select: { memberships: true },
            },
          },
          orderBy: [{ isSystem: "desc" }, { createdAt: "asc" }],
        })
      : Promise.resolve([]),
    prisma.membership.count({
      where: { organizationId: organization.id },
    }),
  ]);

  const managedRoles: ManagedCompanyRole[] = roles.map((item) => ({
    id: item.id,
    name: item.name,
    slug: item.slug,
    description: item.description,
    isSystem: item.isSystem,
    canManageCompany: item.canManageCompany,
    canManageRoles: item.canManageRoles,
    canManageMembers: item.canManageMembers,
    canManageProjects: item.canManageProjects,
    canManageDocs: item.canManageDocs,
    canViewAllRestricted: item.canViewAllRestricted,
    memberCount: item._count.memberships,
  }));

  const hasVisibleSection = role.canManageCompany || role.canManageRoles;

  return (
    <div className="flex flex-1 flex-col bg-[#F3F2F8]">
      {/* Band 1: Full-bleed edge-to-edge white Management Hero */}
      <header className="relative w-full overflow-hidden bg-white px-6 py-9 sm:px-10 sm:py-11 lg:px-12">
        <ManagementHeroArt />

        <div className="relative z-10 flex max-w-2xl flex-col gap-3 md:max-w-[62%]">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em]">
            <span className="inline-flex items-center gap-1.5 text-[#B84537]">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#DC6B5D]"
              />
              <span>{organization.name}</span>
            </span>
            {organization.githubOrg ? (
              <>
                <span aria-hidden="true" className="text-[#C8C3D6]">
                  /
                </span>
                <span className="text-[#6C667D]">@{organization.githubOrg}</span>
              </>
            ) : null}
          </div>

          <h1 className="text-3xl font-bold leading-[1.1] tracking-tight text-[#1C152B] sm:text-[2.25rem]">
            Company &amp; Roles Management
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-[#575266]">
            Configure your organization&apos;s workspace identity and define
            custom role-based permissions across projects, knowledge base
            guides, and restricted docs.
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-[3px] bg-[#F3EEFD] px-3 py-1.5 text-xs font-semibold text-[#6D28D9]">
              <span>Active Role:</span>
              <span>{role.name}</span>
            </span>

            <span className="inline-flex items-center rounded-[3px] bg-[#F3F2F8] px-3 py-1.5 text-xs font-semibold tabular-nums text-[#2E2740]">
              {memberCount} {memberCount === 1 ? "Member" : "Members"}
            </span>

            {role.canManageRoles ? (
              <span className="inline-flex items-center rounded-[3px] bg-[#FDF1EF] px-3 py-1.5 text-xs font-semibold tabular-nums text-[#B84537]">
                {managedRoles.length}{" "}
                {managedRoles.length === 1 ? "Role" : "Roles"}
              </span>
            ) : null}
          </div>
        </div>
      </header>

      {/* Band 2: Company Details (visible/editable if role.canManageCompany) */}
      {role.canManageCompany ? (
        <CompanyDetailsForm
          initialName={organization.name}
          initialSlug={organization.slug}
          initialGithubOrg={organization.githubOrg}
        />
      ) : null}

      {/* Band 3: Roles & Permissions (visible/editable if role.canManageRoles) */}
      {role.canManageRoles ? (
        <RolesManager
          roles={managedRoles}
          currentUserRoleId={role.id}
          totalMembers={memberCount}
        />
      ) : null}

      {/* Notice when user has canManageMembers only */}
      {!hasVisibleSection ? (
        <section className="w-full px-6 py-8 sm:px-10 lg:px-12">
          <div className="rounded-[3px] bg-white p-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6D28D9]">
              Member Administration
            </p>
            <h2 className="mt-1 text-lg font-bold tracking-tight text-[#1C152B]">
              Scoped Management Access
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#575266]">
              Your active role ({role.name}) includes member management access.
              Editing company details or custom role definitions requires
              additional company or role governance permissions.
            </p>
            <div className="mt-5">
              <Link
                href="/"
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-[3px] bg-[#7B3FE4] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#6A2FD3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4]"
              >
                <span>Back to Overview</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}

function ManagementFallback() {
  return (
    <div aria-busy="true" className="flex flex-1 flex-col bg-[#F3F2F8]">
      <div className="h-52 w-full bg-white px-10 py-10" />
      <div className="w-full px-10 pt-6 pb-2">
        <div className="h-64 w-full rounded-[3px] bg-white" />
      </div>
      <div className="grid w-full grid-cols-1 gap-4 px-10 py-6 xl:grid-cols-2">
        <div className="h-56 rounded-[3px] bg-white" />
        <div className="h-56 rounded-[3px] bg-white" />
        <div className="h-56 rounded-[3px] bg-white" />
        <div className="h-56 rounded-[3px] bg-white" />
      </div>
    </div>
  );
}

export default function ManagementPage() {
  return (
    <Suspense fallback={<ManagementFallback />}>
      <ManagementContent />
    </Suspense>
  );
}
