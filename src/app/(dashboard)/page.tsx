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
    <div className="flex flex-col gap-8">
      {/* Editorial Hero Banner echoing the login page coral wave + mascot vibe */}
      <header className="relative overflow-hidden rounded-2xl border border-[#EAE8F0] bg-white p-6 shadow-[0_12px_34px_rgba(33,15,55,0.07)] sm:p-8">
        <DashboardHeroArt />

        <div className="relative z-10 flex max-w-xl flex-col gap-3 md:max-w-[56%]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D0CA] bg-[#FDF1EF] px-3 py-1 text-xs font-semibold text-[#B84537]">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#DC6B5D]"
              />
              <span>{organization.name}</span>
            </span>
            {organization.githubOrg ? (
              <span className="inline-flex items-center rounded-full border border-[#EAE8F0] bg-[#F8F8FA] px-2.5 py-1 text-xs font-medium text-[#575266]">
                @{organization.githubOrg}
              </span>
            ) : null}
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-[#1C152B] sm:text-[2.2rem] leading-[1.12]">
            Welcome back, {firstName}!
          </h1>

          <p className="text-sm leading-relaxed text-[#575266]">
            Explore active repositories, jump into pinned engineering standards,
            and keep your team moving from day one.
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <Link
              href="/docs"
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#7B3FE4] px-4 py-2 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(123,63,228,0.28)] transition-colors hover:bg-[#6A2FD3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4]"
            >
              <span>Browse Knowledge Base</span>
              <span aria-hidden="true">&rarr;</span>
            </Link>
            <Link
              href="/projects"
              className="inline-flex min-h-10 items-center justify-center rounded-lg border border-[#D4D0DE] bg-white px-4 py-2 text-sm font-semibold text-[#210F37] transition-colors hover:border-[#210F37]/40 hover:bg-[#F8F8FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4]"
            >
              Open Project Map
            </Link>
          </div>
        </div>
      </header>

      {/* Top summary strip — color-keyed to purple, coral, and deep eggplant */}
      <section aria-label="Workspace summary">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Link
            href="/projects"
            className="group relative overflow-hidden rounded-xl border border-[#E5DEF5] bg-white p-5 shadow-[0_8px_24px_rgba(33,15,55,0.06)] transition-all hover:border-[#7B3FE4]/50 hover:shadow-[0_12px_30px_rgba(33,15,55,0.1)] motion-safe:hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-6 -right-6 h-24 w-24 rounded-full bg-[#7B3FE4]/8 transition-transform group-hover:scale-110"
            />
            <div className="relative flex items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#575266]">
                Projects
              </span>
              <span
                aria-hidden="true"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#7B3FE4] text-white shadow-[0_4px_12px_rgba(123,63,228,0.3)]"
              >
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                  <path
                    d="M3.75 7.5A2.25 2.25 0 0 1 6 5.25h4.243a2.25 2.25 0 0 1 1.59.659l1.008 1.007a2.25 2.25 0 0 0 1.59.659H18A2.25 2.25 0 0 1 20.25 9.825v7.925A2.25 2.25 0 0 1 18 20H6a2.25 2.25 0 0 1-2.25-2.25V7.5Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </div>
            <p className="relative mt-3 text-4xl font-bold tracking-tight tabular-nums text-[#1C152B]">
              {projectCount}
            </p>
            <p className="relative mt-1.5 text-xs font-semibold text-[#6D28D9] group-hover:underline">
              Explore project map &rarr;
            </p>
          </Link>

          <Link
            href="/docs"
            className="group relative overflow-hidden rounded-xl border border-[#F5D6D1] bg-white p-5 shadow-[0_8px_24px_rgba(33,15,55,0.06)] transition-all hover:border-[#DC6B5D]/60 hover:shadow-[0_12px_30px_rgba(33,15,55,0.1)] motion-safe:hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-6 -right-6 h-24 w-24 rounded-full bg-[#DC6B5D]/10 transition-transform group-hover:scale-110"
            />
            <div className="relative flex items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#575266]">
                Knowledge Base Docs
              </span>
              <span
                aria-hidden="true"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#DC6B5D] text-white shadow-[0_4px_12px_rgba(220,107,93,0.3)]"
              >
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                  <path
                    d="M12 6.25c-1.85-1.35-4.45-1.75-7.25-1.25a.75.75 0 0 0-.625.74v11.52a.75.75 0 0 0 .88.74c2.55-.45 4.95-.05 6.995 1.25m0-13c1.85-1.35 4.45-1.75 7.25-1.25a.75.75 0 0 1 .625.74v11.52a.75.75 0 0 1-.88.74c-2.55-.45-4.95-.05-6.995 1.25m0-13v13"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </div>
            <p className="relative mt-3 text-4xl font-bold tracking-tight tabular-nums text-[#1C152B]">
              {documentCount}
            </p>
            <p className="relative mt-1.5 text-xs font-semibold text-[#B84537] group-hover:underline">
              Browse documentation &rarr;
            </p>
          </Link>

          <Link
            href="/docs"
            className="group relative overflow-hidden rounded-xl border border-[#DDD9E8] bg-white p-5 shadow-[0_8px_24px_rgba(33,15,55,0.06)] transition-all hover:border-[#210F37]/45 hover:shadow-[0_12px_30px_rgba(33,15,55,0.1)] motion-safe:hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-6 -right-6 h-24 w-24 rounded-full bg-[#210F37]/7 transition-transform group-hover:scale-110"
            />
            <div className="relative flex items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#575266]">
                Collections
              </span>
              <span
                aria-hidden="true"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#210F37] text-white shadow-[0_4px_12px_rgba(33,15,55,0.28)]"
              >
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                  <path
                    d="M4 7.5 12 3l8 4.5-8 4.5L4 7.5Zm0 4.5 8 4.5 8-4.5M4 16.5 12 21l8-4.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </div>
            <p className="relative mt-3 text-4xl font-bold tracking-tight tabular-nums text-[#1C152B]">
              {collectionCount}
            </p>
            <p className="relative mt-1.5 text-xs font-semibold text-[#210F37] group-hover:underline">
              View doc collections &rarr;
            </p>
          </Link>
        </div>
      </section>

      {/* Pinned Guides */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#FDF1EF] text-[#DC6B5D]"
            >
              <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 0 0 .95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 0 0-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 0 0-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 0 0-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 0 0 .951-.69l1.07-3.292Z" />
              </svg>
            </span>
            <h2 className="text-xl font-bold tracking-tight text-[#1C152B]">
              Pinned Guides
            </h2>
          </div>

          <Link
            href="/docs"
            className="rounded-md px-2.5 py-1 text-sm font-semibold text-[#6D28D9] transition-colors hover:bg-[#F3EEFD] hover:text-[#5B21B6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4]"
          >
            Open Knowledge Base &rarr;
          </Link>
        </div>

        {pinnedDocs.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {pinnedDocs.map((doc) => (
              <Link
                key={doc.id}
                href={`/docs/${doc.slug}`}
                className="group flex flex-col justify-between rounded-xl border border-[#EAE8F0] border-l-4 border-l-[#DC6B5D] bg-white p-5 shadow-[0_8px_24px_rgba(33,15,55,0.06)] transition-all hover:border-[#D4C5F5] hover:border-l-[#7B3FE4] hover:shadow-[0_14px_32px_rgba(33,15,55,0.1)] motion-safe:hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4]"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-full border border-[#E5DAF9] bg-[#F3EEFD] px-2.5 py-0.5 text-xs font-semibold text-[#6D28D9]">
                      {doc.collection?.name ?? doc.category.replace("_", " ")}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#F5D0CA] bg-[#FDF1EF] px-2 py-0.5 text-[11px] font-semibold text-[#B84537]">
                      Pinned
                    </span>
                  </div>

                  <h3 className="mt-3 text-base font-bold tracking-tight text-[#1C152B] transition-colors group-hover:text-[#6D28D9]">
                    {doc.title}
                  </h3>

                  <p className="mt-1.5 line-clamp-1 text-sm text-[#575266]">
                    {doc.summary ?? "Open guide to read the full documentation."}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 pt-3 border-t border-[#F2F0F7]">
                  {doc.tags.length > 0 ? (
                    <ul className="flex flex-wrap gap-1.5">
                      {doc.tags.map((tag) => (
                        <li
                          key={tag}
                          className="rounded-md border border-[#E8E2F6] bg-[#F7F5FC] px-2 py-0.5 text-xs font-medium text-[#4A3B6B]"
                        >
                          #{tag}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span />
                  )}

                  <span
                    aria-hidden="true"
                    className="shrink-0 text-sm font-semibold text-[#7B3FE4] transition-transform group-hover:translate-x-0.5"
                  >
                    &rarr;
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-[#EAE8F0] bg-white p-6 text-sm text-[#575266] shadow-[0_8px_24px_rgba(33,15,55,0.05)]">
            No pinned guides yet. Pin essential onboarding docs or team
            standards in the Knowledge Base to feature them here.
          </div>
        )}
      </section>

      {/* Active Projects preview — editorial 3-dot window header echoing login art */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#F3EEFD] text-[#7B3FE4]"
            >
              <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
                <path
                  d="M6.5 7 3.5 10l3 3M13.5 7l3 3-3 3M11.2 5.5 8.8 14.5"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <h2 className="text-xl font-bold tracking-tight text-[#1C152B]">
              Active Projects
            </h2>
          </div>

          <Link
            href="/projects"
            className="rounded-md px-2.5 py-1 text-sm font-semibold text-[#6D28D9] transition-colors hover:bg-[#F3EEFD] hover:text-[#5B21B6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4]"
          >
            View all projects &rarr;
          </Link>
        </div>

        {activeProjects.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {activeProjects.map((project) => (
              <article
                key={project.id}
                className="flex flex-col justify-between overflow-hidden rounded-xl border border-[#E6E2F0] bg-white shadow-[0_8px_24px_rgba(33,15,55,0.06)] transition-all hover:border-[#210F37]/30 hover:shadow-[0_14px_32px_rgba(33,15,55,0.1)]"
              >
                {/* Signature 3-dot mini window chrome echoing the login illustration */}
                <div className="flex items-center justify-between gap-2 border-b border-[#EAE8F0] bg-[#FAF9FC] px-5 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="flex items-center gap-1.5"
                    >
                      <span className="h-2.5 w-2.5 rounded-full bg-[#DC6B5D]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#7B3FE4]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#210F37]" />
                    </span>
                    <span className="text-xs font-medium text-[#6C667D]">
                      {project.slug}
                    </span>
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                    />
                    <span>Active</span>
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="text-base font-bold tracking-tight text-[#1C152B]">
                      {project.name}
                    </h3>

                    {project.stackTags.length > 0 ? (
                      <ul className="mt-3 flex flex-wrap gap-1.5">
                        {project.stackTags.map((tag) => (
                          <li
                            key={tag}
                            className="rounded-md border border-[#E8E2F6] bg-[#F7F5FC] px-2.5 py-0.5 text-xs font-medium text-[#2E2740]"
                          >
                            {tag}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-[#F2F0F7] pt-4">
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-[#D4D0DE] bg-white px-3 py-1.5 text-xs font-semibold text-[#210F37] transition-colors hover:border-[#210F37]/50 hover:bg-[#F8F8FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4]"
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
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-md bg-[#7B3FE4] px-3 py-1.5 text-xs font-semibold text-white shadow-[0_4px_12px_rgba(123,63,228,0.28)] transition-colors hover:bg-[#6A2FD3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4]"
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
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-[#EAE8F0] bg-white p-6 text-sm text-[#575266] shadow-[0_8px_24px_rgba(33,15,55,0.05)]">
            No active projects found for this workspace yet.
          </div>
        )}
      </section>
    </div>
  );
}

function OverviewFallback() {
  return (
    <div aria-busy="true" className="flex flex-col gap-8">
      <div className="h-52 rounded-2xl border border-[#EAE8F0] bg-white p-8 shadow-[0_12px_34px_rgba(33,15,55,0.07)]" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="h-36 rounded-xl border border-[#EAE8F0] bg-white p-5" />
        <div className="h-36 rounded-xl border border-[#EAE8F0] bg-white p-5" />
        <div className="h-36 rounded-xl border border-[#EAE8F0] bg-white p-5" />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="h-44 rounded-xl border border-[#EAE8F0] bg-white p-5" />
        <div className="h-44 rounded-xl border border-[#EAE8F0] bg-white p-5" />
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
