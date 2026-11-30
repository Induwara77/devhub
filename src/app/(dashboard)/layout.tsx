import Link from "next/link";
import { Suspense } from "react";
import { requireOrgContext } from "@/lib/org-context";
import { SidebarNav } from "@/components/sidebar-nav";
import { SignOutButton } from "@/components/sign-out-button";
import { SidebarCoralAccent } from "@/components/dashboard-art";

function BrandMark() {
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#DC6B5D] text-white shadow-[0_4px_12px_rgba(220,107,93,0.35)]"
    >
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
        <path
          d="M8.5 8.5L4.5 12L8.5 15.5M15.5 8.5L19.5 12L15.5 15.5M13.5 6.5L10.5 17.5"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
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
  const { user, organization, membership, hasGithubLinked } =
    await requireOrgContext();
  const displayName = user.name?.trim() || user.email;
  const initials = getInitials(user.name, user.email);
  const isAdmin = membership.role === "ADMIN";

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
          <SidebarNav orientation="horizontal" ariaLabel="Mobile navigation" />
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

        <SidebarNav orientation="vertical" ariaLabel="Primary" />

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
                <div className="flex items-center justify-between gap-1.5">
                  <p className="truncate text-sm font-semibold text-white">
                    {displayName}
                  </p>
                  <span
                    className={
                      isAdmin
                        ? "inline-flex shrink-0 items-center rounded-full bg-[#DC6B5D]/25 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#FFC4BC]"
                        : "inline-flex shrink-0 items-center rounded-full bg-white/12 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#D7CFE8]"
                    }
                  >
                    {membership.role}
                  </span>
                </div>
                {user.name?.trim() ? (
                  <p className="truncate text-xs text-[#B6A9D1]">{user.email}</p>
                ) : null}
              </div>
            </div>

            <div className="mt-3">
              {hasGithubLinked ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/12 px-2.5 py-0.5 text-xs font-medium text-emerald-200">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    className="h-3.5 w-3.5 shrink-0 fill-current"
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
                  <span>Connect GitHub in Settings</span>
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
        className="relative flex-1 overflow-x-hidden px-5 py-7 outline-none sm:px-8 sm:py-9 lg:px-10"
      >
        {/* Subtle decorative coral cloud silhouette in far background corner */}
        <svg
          aria-hidden="true"
          viewBox="0 0 360 220"
          fill="none"
          className="pointer-events-none fixed top-0 right-0 hidden h-56 w-80 select-none opacity-[0.07] xl:block"
        >
          <path
            fill="#DC6B5D"
            d="M120,0 L360,0 L360,220 C295,214 252,182 232,144 C178,154 128,124 114,76 C96,52 100,18 120,0 Z"
          />
        </svg>

        <div className="relative z-10 mx-auto w-full max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
