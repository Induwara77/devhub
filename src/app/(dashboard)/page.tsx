import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireOrgContext } from "@/lib/org-context";
import { prisma } from "@/lib/prisma";
import { DashboardHeroArt } from "@/components/dashboard-art";

export const metadata: Metadata = {
  title: "Overview | DevHub",
  description: "Workspace overview for projects, pinned guides, and collections.",
};

function formatDomainLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

async function OverviewContent() {
  const { user, organization } = await requireOrgContext();

  const [
    projectCount,
    documentCount,
    collectionCount,
    pinnedDocs,
    activeProjects,
  ] = await Promise.all([
    prisma.project.count({
      where: { organizationId: organization.id },
    }),
    prisma.document.count({
      where: { organizationId: organization.id },
    }),
    prisma.collection.count({
      where: { organizationId: organization.id },
    }),
    prisma.document.findMany({
      where: {
        organizationId: organization.id,
        isPinned: true,
      },
      include: {
        collection: {
          select: {
            name: true,
            slug: true,
          },
        },
      },
      orderBy: [{ updatedAt: "desc" }],
    }),
    prisma.project.findMany({
      where: {
        organizationId: organization.id,
        status: "ACTIVE",
      },
      orderBy: [{ updatedAt: "desc" }, { name: "asc" }],
      take: 4,
    }),
  ]);

  const firstName = user.name?.trim().split(/\s+/)[0] || user.email;

  return (
    <div className="flex flex-1 flex-col bg-[#F3F2F8]">
      {/* Band 1: Full-bleed edge-to-edge borderless Welcome Hero section */}
      <header className="relative w-full overflow-hidden bg-white px-6 py-9 sm:px-10 sm:py-11 lg:px-12">
        <DashboardHeroArt />

        <div className="relative z-10 flex max-w-xl flex-col gap-3 md:max-w-[56%]">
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

          <h1 className="text-3xl font-bold tracking-tight text-[#1C152B] sm:text-[2.35rem] leading-[1.1]">
            Welcome back, {firstName}!
          </h1>

          <p className="max-w-lg text-sm leading-relaxed text-[#575266]">
            Explore active repositories, jump into pinned engineering standards,
            and keep your team moving from day one.
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <Link
              href="/docs"
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-[3px] bg-[#7B3FE4] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#6A2FD3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4]"
            >
              <span>Browse Knowledge Base</span>
              <span aria-hidden="true">&rarr;</span>
            </Link>
            <Link
              href="/projects"
              className="inline-flex min-h-10 items-center justify-center rounded-[3px] bg-[#F2F0F7] px-4 py-2 text-sm font-semibold text-[#1C152B] transition-colors hover:bg-[#E7E3F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4]"
            >
              Open Project Map
            </Link>
          </div>
        </div>
      </header>

      {/* Band 2: Interactive hover-reveal summary cards (in-flow so space expands smoothly without overlapping text) */}
      <section
        aria-label="Workspace summary"
        className="w-full px-6 pt-6 pb-4 sm:px-10 sm:pt-8 sm:pb-6 lg:px-12"
      >
        <div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-3 sm:gap-6">
          {/* Card 1: Projects */}
          <Link
            href="/projects"
            className="group relative block overflow-hidden rounded-[22px] bg-[#210F37] shadow-[0_12px_30px_rgba(33,15,55,0.08)] transition-shadow duration-300 ease-out hover:shadow-[0_24px_52px_rgba(33,15,55,0.22)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7B3FE4]"
          >
            {/* Crisp white upper visual stage with curved bottom meeting the dark reveal drawer */}
            <div className="relative flex h-[212px] flex-col justify-between overflow-hidden rounded-[22px] bg-white p-6">
              {/* Sculptural DevHub purple & coral orbital artwork */}
              <svg
                aria-hidden="true"
                viewBox="0 0 220 190"
                fill="none"
                className="pointer-events-none absolute top-0 right-0 h-full w-[62%] select-none transition-transform duration-300 ease-out motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:scale-105"
              >
                <defs>
                  <linearGradient
                    id="projOrbMain"
                    x1="60"
                    y1="20"
                    x2="180"
                    y2="160"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#9D6BFF" />
                    <stop offset="55%" stopColor="#7B3FE4" />
                    <stop offset="100%" stopColor="#210F37" />
                  </linearGradient>
                  <linearGradient
                    id="projOrbSoft"
                    x1="100"
                    y1="10"
                    x2="195"
                    y2="100"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#F3EEFD" />
                    <stop offset="100%" stopColor="#C8B2F7" />
                  </linearGradient>
                </defs>
                <ellipse
                  cx="138"
                  cy="94"
                  rx="74"
                  ry="54"
                  transform="rotate(-18 138 94)"
                  stroke="#E7E0F8"
                  strokeWidth="2"
                />
                <circle cx="176" cy="48" r="24" fill="url(#projOrbSoft)" />
                <circle cx="98" cy="140" r="18" fill="#FDF1EF" />
                <circle cx="102" cy="136" r="10" fill="#DC6B5D" />
                <circle cx="136" cy="92" r="38" fill="url(#projOrbMain)" />
                <path
                  d="M124 85 L117 92 L124 99 M148 85 L155 92 L148 99 M139 81 L133 103"
                  stroke="#FFFFFF"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M192 108 L194.5 114.5 L201 117 L194.5 119.5 L192 126 L189.5 119.5 L183 117 L189.5 114.5 Z"
                  fill="#7B3FE4"
                />
              </svg>

              <div className="relative z-10">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
                  01 &middot; Projects
                </p>
              </div>

              <div className="relative z-10 pr-12">
                <p className="text-5xl font-bold leading-none tracking-tight tabular-nums text-[#1C152B]">
                  {projectCount}
                </p>
                <p className="mt-2 text-sm font-semibold text-[#1C152B]">
                  Active Projects
                </p>
              </div>

              <span
                aria-hidden="true"
                className="absolute right-4 bottom-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#210F37] text-white transition-all duration-300 ease-out group-hover:rotate-45 group-hover:bg-[#7B3FE4]"
              >
                <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4">
                  <path
                    d="M8 3.25v9.5M3.25 8h9.5"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </div>

            {/* Expanding deep-eggplant reveal panel on hover / keyboard focus */}
            <div className="grid grid-rows-[1fr] transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none sm:grid-rows-[0fr] sm:group-hover:grid-rows-[1fr] sm:group-focus-visible:grid-rows-[1fr]">
              <div className="overflow-hidden">
                <div className="px-6 pt-5 pb-6 text-center">
                  <p className="text-lg font-bold tracking-tight text-white">
                    Project Map
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#C7BBE0]">
                    Track active repositories, tech stacks, live domains, and
                    environment templates in one view.
                  </p>
                  <span className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#D8B4FE]">
                    <span>Explore project map</span>
                    <span aria-hidden="true">&rarr;</span>
                  </span>
                </div>
              </div>
            </div>
          </Link>

          {/* Card 2: Knowledge Base Docs */}
          <Link
            href="/docs"
            className="group relative block overflow-hidden rounded-[22px] bg-[#210F37] shadow-[0_12px_30px_rgba(33,15,55,0.08)] transition-shadow duration-300 ease-out hover:shadow-[0_24px_52px_rgba(33,15,55,0.22)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7B3FE4]"
          >
            <div className="relative flex h-[212px] flex-col justify-between overflow-hidden rounded-[22px] bg-white p-6">
              {/* Sculptural warm coral scalloped cloud & floating guide layers */}
              <svg
                aria-hidden="true"
                viewBox="0 0 220 190"
                fill="none"
                className="pointer-events-none absolute top-0 right-0 h-full w-[62%] select-none transition-transform duration-300 ease-out motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:scale-105"
              >
                <defs>
                  <linearGradient
                    id="docsCoral"
                    x1="75"
                    y1="20"
                    x2="195"
                    y2="165"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#EA8A7E" />
                    <stop offset="55%" stopColor="#DC6B5D" />
                    <stop offset="100%" stopColor="#B84537" />
                  </linearGradient>
                </defs>
                <path
                  fill="#FDF1EF"
                  d="M116,12 C164,4 208,34 210,82 C212,130 176,170 128,166 C86,162 66,126 78,88 C68,54 84,18 116,12 Z"
                />
                <rect
                  x="112"
                  y="40"
                  width="74"
                  height="94"
                  rx="14"
                  transform="rotate(9 149 87)"
                  fill="url(#docsCoral)"
                />
                <rect
                  x="94"
                  y="48"
                  width="74"
                  height="94"
                  rx="14"
                  transform="rotate(-7 131 95)"
                  fill="#FFFFFF"
                  stroke="#210F37"
                  strokeWidth="2.8"
                />
                <path
                  d="M108 78 L146 73 M110 93 L152 88 M112 108 L140 105"
                  stroke="#210F37"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M108 78 L130 75"
                  stroke="#7B3FE4"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <path
                  d="M190 42 L192.5 48.5 L199 51 L192.5 53.5 L190 60 L187.5 53.5 L181 51 L187.5 48.5 Z"
                  fill="#DC6B5D"
                />
              </svg>

              <div className="relative z-10">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B84537]">
                  02 &middot; Knowledge Base
                </p>
              </div>

              <div className="relative z-10 pr-12">
                <p className="text-5xl font-bold leading-none tracking-tight tabular-nums text-[#1C152B]">
                  {documentCount}
                </p>
                <p className="mt-2 text-sm font-semibold text-[#1C152B]">
                  Knowledge Base Docs
                </p>
              </div>

              <span
                aria-hidden="true"
                className="absolute right-4 bottom-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#210F37] text-white transition-all duration-300 ease-out group-hover:rotate-45 group-hover:bg-[#DC6B5D]"
              >
                <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4">
                  <path
                    d="M8 3.25v9.5M3.25 8h9.5"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </div>

            <div className="grid grid-rows-[1fr] transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none sm:grid-rows-[0fr] sm:group-hover:grid-rows-[1fr] sm:group-focus-visible:grid-rows-[1fr]">
              <div className="overflow-hidden">
                <div className="px-6 pt-5 pb-6 text-center">
                  <p className="text-lg font-bold tracking-tight text-white">
                    Knowledge Base
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#C7BBE0]">
                    Access day-1 setup guides, Git &amp; PR standards, and team
                    runbooks across your workspace.
                  </p>
                  <span className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFB5AA]">
                    <span>Browse documentation</span>
                    <span aria-hidden="true">&rarr;</span>
                  </span>
                </div>
              </div>
            </div>
          </Link>

          {/* Card 3: Collections */}
          <Link
            href="/docs"
            className="group relative block overflow-hidden rounded-[22px] bg-[#210F37] shadow-[0_12px_30px_rgba(33,15,55,0.08)] transition-shadow duration-300 ease-out hover:shadow-[0_24px_52px_rgba(33,15,55,0.22)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7B3FE4]"
          >
            <div className="relative flex h-[212px] flex-col justify-between overflow-hidden rounded-[22px] bg-white p-6">
              {/* Sculptural stacked architectural pillars in lilac, purple & eggplant */}
              <svg
                aria-hidden="true"
                viewBox="0 0 220 190"
                fill="none"
                className="pointer-events-none absolute top-0 right-0 h-full w-[62%] select-none transition-transform duration-300 ease-out motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:scale-105"
              >
                <defs>
                  <linearGradient
                    id="colPillarA"
                    x1="100"
                    y1="62"
                    x2="152"
                    y2="178"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#9D6BFF" />
                    <stop offset="100%" stopColor="#7B3FE4" />
                  </linearGradient>
                  <linearGradient
                    id="colPillarB"
                    x1="154"
                    y1="88"
                    x2="206"
                    y2="178"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#3B1E63" />
                    <stop offset="100%" stopColor="#210F37" />
                  </linearGradient>
                </defs>
                <rect
                  x="94"
                  y="82"
                  width="54"
                  height="108"
                  rx="12"
                  fill="url(#colPillarA)"
                />
                <rect
                  x="154"
                  y="104"
                  width="52"
                  height="86"
                  rx="12"
                  fill="url(#colPillarB)"
                />
                <circle cx="121" cy="52" r="22" fill="#FDF1EF" />
                <circle cx="121" cy="52" r="14" fill="#DC6B5D" />
                <circle cx="180" cy="76" r="19" fill="#ECE5FB" />
                <circle cx="180" cy="76" r="11" fill="#7B3FE4" />
                <path
                  d="M150 34 L152.5 40.5 L159 43 L152.5 45.5 L150 52 L147.5 45.5 L141 43 L147.5 40.5 Z"
                  fill="#210F37"
                />
              </svg>

              <div className="relative z-10">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#210F37]">
                  03 &middot; Collections
                </p>
              </div>

              <div className="relative z-10 pr-12">
                <p className="text-5xl font-bold leading-none tracking-tight tabular-nums text-[#1C152B]">
                  {collectionCount}
                </p>
                <p className="mt-2 text-sm font-semibold text-[#1C152B]">
                  Doc Collections
                </p>
              </div>

              <span
                aria-hidden="true"
                className="absolute right-4 bottom-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#210F37] text-white transition-all duration-300 ease-out group-hover:rotate-45 group-hover:bg-[#7B3FE4]"
              >
                <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4">
                  <path
                    d="M8 3.25v9.5M3.25 8h9.5"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </div>

            <div className="grid grid-rows-[1fr] transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none sm:grid-rows-[0fr] sm:group-hover:grid-rows-[1fr] sm:group-focus-visible:grid-rows-[1fr]">
              <div className="overflow-hidden">
                <div className="px-6 pt-5 pb-6 text-center">
                  <p className="text-lg font-bold tracking-tight text-white">
                    Collections
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#C7BBE0]">
                    Navigate curated spaces for onboarding, company guides, and
                    operational runbooks.
                  </p>
                  <span className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#D8B4FE]">
                    <span>View doc collections</span>
                    <span aria-hidden="true">&rarr;</span>
                  </span>
                </div>
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* Band 3: Full-width borderless Pinned Guides section */}
      <section className="w-full px-6 py-6 sm:px-10 lg:px-12">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#B84537]">
              Featured Documentation
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-[#1C152B]">
              Pinned Guides
            </h2>
          </div>

          <Link
            href="/docs"
            className="rounded-[3px] text-sm font-semibold text-[#6D28D9] transition-colors hover:text-[#5B21B6] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4]"
          >
            Open Knowledge Base &rarr;
          </Link>
        </div>

        {pinnedDocs.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {pinnedDocs.map((doc, index) => {
              const isFeatured = index === 0;
              const collectionLabel =
                doc.collection?.name ?? doc.category.replace("_", " ");
              const spanClass =
                pinnedDocs.length === 1
                  ? "lg:col-span-12"
                  : isFeatured
                    ? "lg:col-span-7"
                    : index === 1
                      ? "lg:col-span-5"
                      : "lg:col-span-6";

              if (isFeatured) {
                return (
                  <Link
                    key={doc.id}
                    href={`/docs/${doc.slug}`}
                    className={`${spanClass} group relative flex min-h-[248px] flex-col justify-between overflow-hidden rounded-[3px] bg-gradient-to-br from-[#7B3FE4] via-[#5E2DC4] to-[#210F37] p-7 text-white transition-opacity hover:opacity-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4]`}
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 360 240"
                      fill="none"
                      className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
                    >
                      <circle
                        cx="285"
                        cy="88"
                        r="94"
                        stroke="#FFFFFF"
                        strokeWidth="1.5"
                      />
                      <circle
                        cx="285"
                        cy="88"
                        r="56"
                        fill="#FFFFFF"
                        fillOpacity="0.14"
                      />
                      <circle
                        cx="326"
                        cy="190"
                        r="68"
                        fill="#DC6B5D"
                        fillOpacity="0.35"
                      />
                    </svg>

                    <div className="relative z-10 flex flex-col gap-3">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/85">
                        <span>{collectionLabel}</span>
                        <span aria-hidden="true">&middot;</span>
                        <span className="text-[#FFD2CB]">Pinned</span>
                      </div>

                      <h3 className="max-w-lg text-2xl font-bold tracking-tight text-white">
                        {doc.title}
                      </h3>

                      <p className="max-w-lg line-clamp-2 text-sm leading-relaxed text-white/85">
                        {doc.summary ??
                          "Open guide to read the full documentation."}
                      </p>
                    </div>

                    <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-4">
                      {doc.tags.length > 0 ? (
                        <ul className="flex flex-wrap gap-1.5">
                          {doc.tags.map((tag) => (
                            <li
                              key={tag}
                              className="rounded-[2px] bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-white/95"
                            >
                              #{tag}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <span />
                      )}

                      <span className="inline-flex min-h-9 items-center gap-1.5 rounded-[3px] bg-white px-4 py-1.5 text-xs font-semibold text-[#210F37] transition-colors group-hover:bg-[#F3EEFD]">
                        <span>Read Guide</span>
                        <span aria-hidden="true">&rarr;</span>
                      </span>
                    </div>
                  </Link>
                );
              }

              return (
                <Link
                  key={doc.id}
                  href={`/docs/${doc.slug}`}
                  className={`${spanClass} group relative flex min-h-[248px] flex-col justify-between overflow-hidden rounded-[3px] bg-white p-7 transition-colors hover:bg-[#FAF9FD] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4]`}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 120 240"
                    fill="none"
                    className="pointer-events-none absolute top-0 right-0 h-full w-24 opacity-90"
                  >
                    <path
                      fill="#FDF1EF"
                      d="M52,0 L120,0 L120,240 L24,240 C38,186 64,158 76,126 C44,96 42,46 52,0 Z"
                    />
                    <circle
                      cx="92"
                      cy="64"
                      r="14"
                      fill="#DC6B5D"
                      fillOpacity="0.24"
                    />
                    <path
                      d="M78 164 L106 164 M84 176 L106 176 M72 188 L106 188"
                      stroke="#210F37"
                      strokeOpacity="0.2"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </svg>

                  <div className="relative z-10 flex max-w-[88%] flex-col gap-2.5">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em]">
                      <span className="text-[#6D28D9]">{collectionLabel}</span>
                      <span aria-hidden="true" className="text-[#C8C3D6]">
                        &middot;
                      </span>
                      <span className="text-[#B84537]">Pinned</span>
                    </div>

                    <h3 className="text-xl font-bold tracking-tight text-[#1C152B] transition-colors group-hover:text-[#6D28D9]">
                      {doc.title}
                    </h3>

                    <p className="line-clamp-2 text-sm leading-relaxed text-[#575266]">
                      {doc.summary ??
                        "Open guide to read the full documentation."}
                    </p>
                  </div>

                  <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-3">
                    {doc.tags.length > 0 ? (
                      <ul className="flex flex-wrap gap-1.5">
                        {doc.tags.map((tag) => (
                          <li
                            key={tag}
                            className="rounded-[2px] bg-[#F3F2F8] px-2.5 py-0.5 text-[11px] font-medium text-[#4F4A60]"
                          >
                            #{tag}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span />
                    )}

                    <span className="inline-flex min-h-9 items-center gap-1.5 rounded-[3px] bg-[#F3EEFD] px-3.5 py-1.5 text-xs font-semibold text-[#6D28D9] transition-colors group-hover:bg-[#7B3FE4] group-hover:text-white">
                      <span>Explore</span>
                      <span aria-hidden="true">&rarr;</span>
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="rounded-[3px] bg-white p-6 text-sm text-[#575266]">
            No pinned guides yet. Pin essential onboarding docs or team
            standards in the Knowledge Base to feature them here.
          </div>
        )}
      </section>

      {/* Band 4: Full-width borderless Active Projects section */}
      <section className="w-full flex-1 px-6 pt-2 pb-10 sm:px-10 lg:px-12">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6D28D9]">
              Repositories &amp; Deployments
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-[#1C152B]">
              Active Projects
            </h2>
          </div>

          <Link
            href="/projects"
            className="rounded-[3px] text-sm font-semibold text-[#6D28D9] transition-colors hover:text-[#5B21B6] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4]"
          >
            View all projects &rarr;
          </Link>
        </div>

        {activeProjects.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {activeProjects.map((project, index) => {
              const isDarkHeader = index % 2 === 0;

              return (
                <article
                  key={project.id}
                  className="flex flex-col justify-between overflow-hidden rounded-[3px] bg-white"
                >
                  <div
                    className={
                      isDarkHeader
                        ? "relative flex items-center justify-between gap-3 overflow-hidden bg-[#210F37] px-5 py-4 text-white"
                        : "relative flex items-center justify-between gap-3 overflow-hidden bg-[#FDF1EF] px-5 py-4 text-[#210F37]"
                    }
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 180 64"
                      fill="none"
                      className="pointer-events-none absolute top-0 right-0 h-full w-40 opacity-30"
                    >
                      <circle
                        cx="148"
                        cy="32"
                        r="38"
                        fill={isDarkHeader ? "#7B3FE4" : "#DC6B5D"}
                      />
                      <circle
                        cx="104"
                        cy="56"
                        r="24"
                        fill={isDarkHeader ? "#DC6B5D" : "#210F37"}
                      />
                    </svg>

                    <div className="relative z-10 flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="flex items-center gap-1.5"
                      >
                        <span className="h-2 w-2 rounded-full bg-[#DC6B5D]" />
                        <span className="h-2 w-2 rounded-full bg-[#7B3FE4]" />
                        <span
                          className={
                            isDarkHeader
                              ? "h-2 w-2 rounded-full bg-white/70"
                              : "h-2 w-2 rounded-full bg-[#210F37]"
                          }
                        />
                      </span>
                      <span
                        className={
                          isDarkHeader
                            ? "text-xs font-medium tracking-wide text-[#D7CFE8]"
                            : "text-xs font-medium tracking-wide text-[#575266]"
                        }
                      >
                        {project.slug}
                      </span>
                    </div>

                    <span
                      className={
                        isDarkHeader
                          ? "relative z-10 inline-flex shrink-0 items-center gap-1.5 rounded-[2px] bg-emerald-400/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-emerald-200"
                          : "relative z-10 inline-flex shrink-0 items-center gap-1.5 rounded-[2px] bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-emerald-800"
                      }
                    >
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                      />
                      <span>Active</span>
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6C667D]">
                        Project
                      </p>
                      <h3 className="mt-1 text-lg font-bold tracking-tight text-[#1C152B]">
                        {project.name}
                      </h3>

                      {project.stackTags.length > 0 ? (
                        <ul className="mt-3 flex flex-wrap gap-1.5">
                          {project.stackTags.map((tag) => (
                            <li
                              key={tag}
                              className="rounded-[2px] bg-[#F3F2F8] px-2.5 py-0.5 text-xs font-medium text-[#2E2740]"
                            >
                              {tag}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-2.5 pt-2">
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-[3px] bg-[#F2F0F7] px-3.5 py-1.5 text-xs font-semibold text-[#1C152B] transition-colors hover:bg-[#E7E3F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4]"
                      >
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          className="h-3.5 w-3.5 shrink-0 fill-[#210F37]"
                        >
                          <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
                        </svg>
                        <span>
                          Repository
                          <span className="sr-only"> for {project.name}</span>
                        </span>
                      </a>

                      {project.domainUrl ? (
                        <a
                          href={project.domainUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-9 items-center gap-1.5 rounded-[3px] bg-[#7B3FE4] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#6A2FD3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4]"
                        >
                          <span>
                            {formatDomainLabel(project.domainUrl)}
                            <span className="sr-only">
                              {" "}
                              live site for {project.name}
                            </span>
                          </span>
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 20 20"
                            fill="none"
                            className="h-3.5 w-3.5 shrink-0"
                          >
                            <path
                              d="M7 13 13 7m0 0H8.5M13 7v4.5"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </a>
                      ) : null}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-[3px] bg-white p-6 text-sm text-[#575266]">
            No active projects found for this workspace yet.
          </div>
        )}
      </section>
    </div>
  );
}

function OverviewFallback() {
  return (
    <div aria-busy="true" className="flex flex-1 flex-col bg-[#F3F2F8]">
      <div className="h-56 w-full bg-white px-10 py-10" />
      <div className="grid w-full grid-cols-1 gap-6 px-10 pt-12 pb-10 sm:grid-cols-3">
        <div className="h-[212px] rounded-[22px] bg-white" />
        <div className="h-[212px] rounded-[22px] bg-white" />
        <div className="h-[212px] rounded-[22px] bg-white" />
      </div>
      <div className="grid w-full grid-cols-1 gap-4 px-10 py-6 lg:grid-cols-12">
        <div className="h-60 rounded-[3px] bg-[#E5DAF9] lg:col-span-7" />
        <div className="h-60 rounded-[3px] bg-white lg:col-span-5" />
      </div>
    </div>
  );
}

export default function OverviewPage() {
  return (
    <Suspense fallback={<OverviewFallback />}>
      <OverviewContent />
    </Suspense>
  );
}
