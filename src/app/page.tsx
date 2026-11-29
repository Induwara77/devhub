import type { Metadata } from "next";
import { Suspense } from "react";
import { requireOrgContext } from "@/lib/org-context";
import { SignOutButton } from "@/components/sign-out-button";
import { ConnectGitHubButton } from "@/components/connect-github-button";

export const metadata: Metadata = {
  title: "DevHub",
  description: "Internal developer hub for Vendora Global Solutions.",
};

async function AuthenticatedShell() {
  const { user, organization, membership, hasGithubLinked } =
    await requireOrgContext();
  const displayName = user.name?.trim() || user.email;
  const isAdmin = membership.role === "ADMIN";

  return (
    <div className="flex flex-1 flex-col bg-zinc-50 font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              DevHub
            </span>
            <span
              aria-hidden="true"
              className="text-zinc-300 dark:text-zinc-700"
            >
              /
            </span>
            <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              {organization.name}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2.5 text-right">
              <div className="flex flex-col">
                <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  {displayName}
                </span>
                {user.name?.trim() ? (
                  <span className="text-xs text-zinc-600 dark:text-zinc-400">
                    {user.email}
                  </span>
                ) : null}
              </div>

              <span
                className={
                  isAdmin
                    ? "inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:border-emerald-900/70 dark:bg-emerald-950/60 dark:text-emerald-300"
                    : "inline-flex items-center rounded-full border border-zinc-200 bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                }
              >
                {membership.role}
              </span>
            </div>

            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-10">
        <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Workspace
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {organization.name}
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Signed in as{" "}
            <span className="font-medium text-zinc-900 dark:text-zinc-100">
              {displayName}
            </span>
            {user.name?.trim() ? ` (${user.email})` : ""}.
          </p>

          <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-zinc-200 pt-5 sm:grid-cols-3 dark:border-zinc-800">
            <div>
              <dt className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Organization Slug
              </dt>
              <dd className="mt-1 font-mono text-sm text-zinc-900 dark:text-zinc-100">
                {organization.slug}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                GitHub Organization
              </dt>
              <dd className="mt-1 font-mono text-sm text-zinc-900 dark:text-zinc-100">
                {organization.githubOrg ?? "Not linked"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Role
              </dt>
              <dd className="mt-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                {membership.role}
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-col gap-1">
              <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                Account
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                {hasGithubLinked
                  ? "Your GitHub account is linked for documentation and repository visibility."
                  : "Connect your GitHub account for read-only documentation and repository visibility."}
              </p>
            </div>

            {hasGithubLinked ? (
              <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 sm:self-center dark:border-emerald-900/70 dark:bg-emerald-950/60 dark:text-emerald-300">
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
              <ConnectGitHubButton />
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

function ShellFallback() {
  return (
    <div
      aria-busy="true"
      className="flex flex-1 flex-col bg-zinc-50 font-sans dark:bg-zinc-950"
    >
      <div className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-4">
          <div className="h-5 w-48 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-9 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
        </div>
      </div>
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-10">
        <div className="h-44 w-full rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
        <div className="h-24 w-full rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
      </main>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<ShellFallback />}>
      <AuthenticatedShell />
    </Suspense>
  );
}
