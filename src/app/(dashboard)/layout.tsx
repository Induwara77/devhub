import Link from "next/link";
import { Suspense } from "react";
import { requireOrgContext } from "@/lib/org-context";
import { canAccessManagement } from "@/lib/permissions";
import { SidebarNav } from "@/components/sidebar-nav";
import { SignOutButton } from "@/components/sign-out-button";
import { SidebarCoralAccent } from "@/components/dashboard-art";
import { DevHubLogoMark } from "@/components/devhub-logo";

function BrandMark() {
  return <DevHubLogoMark variant="dark" size={34} />;
}

function getInitials(name: string | null | undefined, email: string): string {
  const source = name?.trim() || email;
  const parts = source.split(/[\s@._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

async function DashboardNavigationShell() {
  const { user, organization, role, hasGithubLinked } =
    await requireOrgContext();
  const displayName = user.name?.trim() || user.email;
  const initials = getInitials(user.name, user.email);
  const showManagement = canAccessManagement(role);
  const isPrivilegedRole = role.isSystem || showManagement;

  return (
    <>
      {/* Mobile top bar in signature deep eggplant */}
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#210F37] text-white md:hidden">
        <div aria-hidden="true" className="h-1.5 w-full bg-[#DC6B5D]" />
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B4FE]"
          >
            <BrandMark />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold tracking-tight text-white">
                DevHub
              </p>
              <p className="truncate text-xs text-[#C7BBE0]">
                {organization.name}
              </p>
            </div>
          </Link>

          <SignOutButton variant="sidebar" />
        </div>
        <div className="border-t border-white/10 px-4 py-2.5">
          <SidebarNav
            orientation="horizontal"
            ariaLabel="Mobile navigation"
            showManagement={showManagement}
          />
        </div>
      </header>

      {/* Desktop left sidebar in signature deep eggplant (#210F37) */}
      <aside className="relative hidden w-64 shrink-0 flex-col overflow-hidden bg-[#210F37] text-white shadow-[4px_0_24px_rgba(33,15,55,0.12)] md:sticky md:top-0 md:flex md:h-screen">
        <div aria-hidden="true" className="h-1.5 w-full shrink-0 bg-[#DC6B5D]" />

        <div className="relative z-10 border-b border-white/10 px-5 py-5">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B4FE]"
          >
            <BrandMark />
            <div className="min-w-0">
              <p className="truncate text-base font-bold tracking-tight text-white">
                DevHub
              </p>
              <p className="truncate text-xs font-medium text-[#C7BBE0]">
                {organization.name}
              </p>
            </div>
          </Link>
        </div>

        <SidebarNav
          orientation="vertical"
          ariaLabel="Primary"
          showManagement={showManagement}
        />

        <SidebarCoralAccent />

        <div className="relative z-10 mt-auto p-3.5">
          <div className="rounded-xl border border-white/12 bg-[#2C1747]/95 p-3.5 backdrop-blur-xs">
            <div className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#7B3FE4] text-xs font-bold text-white"
              >
                {initials}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">
                  {displayName}
                </p>
                {user.name?.trim() ? (
                  <p className="truncate text-xs text-[#B6A9D1]">{user.email}</p>
                ) : null}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span
                className={
                  isPrivilegedRole
                    ? "inline-flex items-center rounded-full bg-[#DC6B5D]/25 px-2.5 py-0.5 text-[11px] font-semibold text-[#FFC4BC]"
                    : "inline-flex items-center rounded-full bg-white/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#D7CFE8]"
                }
              >
                {role.name}
              </span>

              {hasGithubLinked ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/25 bg-emerald-400/12 px-2.5 py-0.5 text-[11px] font-medium text-emerald-200">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    className="h-3 w-3 shrink-0 fill-current"
                  >
                    <path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z" />
                  </svg>
                  <span>GitHub Connected</span>
                </span>
              ) : (
                <Link
                  href="/settings"
                  className="inline-flex items-center gap-1 rounded text-xs font-medium text-[#FFB5AA] transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B4FE]"
                >
                  <span>Connect GitHub</span>
                  <span aria-hidden="true">&rarr;</span>
                </Link>
              )}
            </div>

            <div className="mt-3">
              <SignOutButton fullWidth variant="sidebar" />
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

function SidebarFallback() {
  return (
    <aside
      aria-busy="true"
      className="hidden w-64 shrink-0 flex-col bg-[#210F37] md:flex"
    >
      <div aria-hidden="true" className="h-1.5 w-full bg-[#DC6B5D]" />
      <div className="border-b border-white/10 px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-[#DC6B5D]/70" />
          <div className="flex flex-col gap-1.5">
            <div className="h-4 w-20 rounded bg-white/15" />
            <div className="h-3 w-32 rounded bg-white/10" />
          </div>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 px-3.5 py-5">
        <div className="h-10.5 w-full rounded-lg bg-[#7B3FE4]/60" />
        <div className="h-10.5 w-full rounded-lg bg-white/8" />
        <div className="h-10.5 w-full rounded-lg bg-white/8" />
        <div className="h-10.5 w-full rounded-lg bg-white/8" />
      </div>
      <div className="p-3.5">
        <div className="h-32 w-full rounded-xl bg-[#2C1747]" />
      </div>
    </aside>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-1 flex-col bg-[#F8F8FA] font-sans text-[#1C152B] md:flex-row">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-[#7B3FE4] focus:px-3.5 focus:py-2 focus:text-sm font-medium focus:text-white focus:outline-2 focus:outline-offset-2 focus:outline-[#210F37]"
      >
        Skip to main content
      </a>

      <Suspense fallback={<SidebarFallback />}>
        <DashboardNavigationShell />
      </Suspense>

      <main
        id="main-content"
        tabIndex={-1}
        className="flex min-w-0 flex-1 flex-col bg-[#F8F8FA] outline-none"
      >
        {children}
      </main>
    </div>
  );
}
