import "dotenv/config";
import { prisma } from "../src/lib/prisma";

const GIT_CONVENTIONS_MD = `# Vendora Git & PR Conventions

## Branch Naming

Create short-lived branches from \`main\` using a prefix and kebab-case summary:

- \`feat/<short-description>\` — new features or enhancements
- \`fix/<short-description>\` — bug fixes and regressions
- \`chore/<short-description>\` — maintenance, dependencies, tooling, or docs

## Commit Style

Use concise, imperative Conventional Commit messages:

- \`feat(projects): add project filter bar\`
- \`fix(auth): handle expired session redirect\`
- \`chore(deps): update Prisma to v7\`

Keep commits small and focused so history stays readable and easy to revert.

## Pull Request Checklist

- [ ] Branch is up to date with \`main\` and builds cleanly
- [ ] Lint and type checks pass locally
- [ ] Database migrations (if any) are included and verified
- [ ] No secrets, \`.env\` files, or generated Prisma Client files are committed
- [ ] PR description explains the change, test steps, and UI screenshots where applicable
`;

const DAY_1_LOCAL_SETUP_MD = `# Day-1 Local Setup Guide

## Prerequisites

- **Node.js 22.12+** (verify with \`node -v\`)
- **Git** with access to the \`vendora-global-solutions\` GitHub organization

## 1. Clone a Repository

\`\`\`bash
git clone https://github.com/vendora-global-solutions/<repo-name>.git
cd <repo-name>
\`\`\`

## 2. Configure Environment Variables

Copy the tracked template to a local \`.env\` file and fill in your credentials:

\`\`\`bash
cp .env.example .env
\`\`\`

Never commit \`.env\` files or share secrets in pull requests.

## 3. Install Dependencies & Run Locally

\`\`\`bash
npm install
npm run dev
\`\`\`

Open \`http://localhost:3000\` to verify the application starts cleanly.
`;

async function main() {
  const organization = await prisma.organization.upsert({
    where: { slug: "vendora-global" },
    update: {
      name: "Vendora Global Solutions",
      githubOrg: "vendora-global-solutions",
    },
    create: {
      name: "Vendora Global Solutions",
      slug: "vendora-global",
      githubOrg: "vendora-global-solutions",
    },
  });

  const roleData = [
    {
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
    {
      name: "Committee / Manager",
      slug: "committee-manager",
      description:
        "Leadership role with full workspace management and unrestricted document visibility.",
      isSystem: false,
      canManageCompany: true,
      canManageRoles: true,
      canManageMembers: true,
      canManageProjects: true,
      canManageDocs: true,
      canViewAllRestricted: true,
    },
    {
      name: "Tech Lead",
      slug: "tech-lead",
      description:
        "Manages projects, repository metadata, and engineering knowledge base guides.",
      isSystem: false,
      canManageCompany: false,
      canManageRoles: false,
      canManageMembers: false,
      canManageProjects: true,
      canManageDocs: true,
      canViewAllRestricted: false,
    },
    {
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
    {
      name: "Intern / Contractor",
      slug: "intern",
      description:
        "Contributor with access to all-staff documentation and explicitly assigned restricted docs.",
      isSystem: false,
      canManageCompany: false,
      canManageRoles: false,
      canManageMembers: false,
      canManageProjects: false,
      canManageDocs: false,
      canViewAllRestricted: false,
    },
  ];

  const roles: Record<string, string> = {};
  const seededRoles = [];
  for (const role of roleData) {
    const record = await prisma.companyRole.upsert({
      where: {
        organizationId_slug: {
          organizationId: organization.id,
          slug: role.slug,
        },
      },
      update: {
        name: role.name,
        description: role.description,
        isSystem: role.isSystem,
        canManageCompany: role.canManageCompany,
        canManageRoles: role.canManageRoles,
        canManageMembers: role.canManageMembers,
        canManageProjects: role.canManageProjects,
        canManageDocs: role.canManageDocs,
        canViewAllRestricted: role.canViewAllRestricted,
      },
      create: {
        organizationId: organization.id,
        ...role,
      },
    });
    roles[role.slug] = record.id;
    seededRoles.push(record);
  }

  const backfilledMemberships = await prisma.membership.updateMany({
    where: {
      organizationId: organization.id,
      companyRoleId: null,
    },
    data: {
      companyRoleId: roles["owner"],
    },
  });

  const projects = [
    {
      name: "Vendora Global Solutions Web",
      slug: "vendora-web",
      domainUrl: "https://vendoraglobalsolutions.com",
      repoUrl: "https://github.com/vendora-global-solutions/vendora-web",
      stackTags: ["Next.js", "Tailwind CSS", "TypeScript"],
      status: "ACTIVE" as const,
      envTemplate: "NEXT_PUBLIC_SITE_URL=\nDATABASE_URL=\n",
    },
    {
      name: "Veninfotech Platform",
      slug: "veninfotech",
      domainUrl: "https://veninfotech.net",
      repoUrl: "https://github.com/vendora-global-solutions/veninfotech",
      stackTags: ["Next.js", "PostgreSQL", "Tailwind CSS"],
      status: "ACTIVE" as const,
      envTemplate: "NEXT_PUBLIC_SITE_URL=\nDATABASE_URL=\n",
    },
  ];

  const seededProjects = [];
  for (const project of projects) {
    const record = await prisma.project.upsert({
      where: {
        organizationId_slug: {
          organizationId: organization.id,
          slug: project.slug,
        },
      },
      update: {
        name: project.name,
        domainUrl: project.domainUrl,
        repoUrl: project.repoUrl,
        stackTags: project.stackTags,
        status: project.status,
        envTemplate: project.envTemplate,
      },
      create: {
        organizationId: organization.id,
        ...project,
      },
    });
    seededProjects.push(record);
  }

  const collectionData = [
    {
      name: "Onboarding",
      slug: "onboarding",
      description:
        "Day-1 setup guides, local environment checklists, and getting started with Vendora repositories.",
      icon: "rocket",
      sortOrder: 1,
    },
    {
      name: "Company Guides",
      slug: "company-guides",
      description:
        "Engineering standards, Git & PR conventions, and shared team workflows.",
      icon: "book-open",
      sortOrder: 2,
    },
    {
      name: "Runbooks",
      slug: "runbooks",
      description:
        "Deployment checklists, troubleshooting steps, and operational playbooks.",
      icon: "terminal",
      sortOrder: 3,
    },
  ];

  const collections: Record<string, string> = {};
  const seededCollections = [];
  for (const collection of collectionData) {
    const record = await prisma.collection.upsert({
      where: {
        organizationId_slug: {
          organizationId: organization.id,
          slug: collection.slug,
        },
      },
      update: {
        name: collection.name,
        description: collection.description,
        icon: collection.icon,
        sortOrder: collection.sortOrder,
      },
      create: {
        organizationId: organization.id,
        ...collection,
      },
    });
    collections[collection.slug] = record.id;
    seededCollections.push(record);
  }

  const documents = [
    {
      category: "GIT_STANDARD" as const,
      title: "Vendora Git & PR Conventions",
      slug: "git-conventions",
      summary:
        "Branch naming prefixes, Conventional Commit style, and the required pull request checklist.",
      tags: ["git", "pull-requests", "standards"],
      isPinned: true,
      collectionId: collections["company-guides"],
      contentMd: GIT_CONVENTIONS_MD,
    },
    {
      category: "SETUP" as const,
      title: "Day-1 Local Setup Guide",
      slug: "day-1-local-setup",
      summary:
        "Prerequisites, repository cloning, environment setup, and running Vendora apps locally.",
      tags: ["onboarding", "setup", "local-dev"],
      isPinned: true,
      collectionId: collections["onboarding"],
      contentMd: DAY_1_LOCAL_SETUP_MD,
    },
  ];

  const seededDocuments = [];
  for (const document of documents) {
    const record = await prisma.document.upsert({
      where: {
        organizationId_slug: {
          organizationId: organization.id,
          slug: document.slug,
        },
      },
      update: {
        category: document.category,
        title: document.title,
        summary: document.summary,
        tags: document.tags,
        isPinned: document.isPinned,
        collectionId: document.collectionId,
        contentMd: document.contentMd,
      },
      create: {
        organizationId: organization.id,
        ...document,
      },
    });
    seededDocuments.push(record);
  }

  console.log("Seeded Phase 1 data:");
  console.log(`- Organization: ${organization.name} (${organization.slug})`);
  console.log(
    `- Roles (${seededRoles.length}): ${seededRoles.map((r) => r.slug).join(", ")}`
  );
  if (backfilledMemberships.count > 0) {
    console.log(
      `- Backfilled Memberships (${backfilledMemberships.count}) -> owner`
    );
  }
  console.log(
    `- Projects (${seededProjects.length}): ${seededProjects.map((p) => p.slug).join(", ")}`
  );
  console.log(
    `- Collections (${seededCollections.length}): ${seededCollections.map((c) => c.slug).join(", ")}`
  );
  console.log(
    `- Documents (${seededDocuments.length}): ${seededDocuments.map((d) => `${d.slug} [${d.category}]`).join(", ")}`
  );
}

main()
  .catch((error) => {
    console.error("Failed to seed database:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
