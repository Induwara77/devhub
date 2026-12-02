import type { Metadata } from "next";
import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DevHubLogoMark } from "@/components/devhub-logo";
import { SignOutButton } from "@/components/sign-out-button";

export const metadata: Metadata = {
  title: "Unauthorized | DevHub",
  description: "Your account does not have active workspace access.",
};

async function UnauthorizedContent() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const [membership, totalMemberships] = await Promise.all([
    prisma.membership.findFirst({
      where: { userId: session.user.id },
      include: {
        organization: {
          select: { name: true },
        },
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.membership.count(),
  ]);

  if (membership && !membership.isSuspended) {
    redirect("/");
  }

  if (!membership && totalMemberships === 0) {
    redirect("/");
  }

  const isSuspended = Boolean(membership?.isSuspended);

  return (
    <div className="w-full max-w-md overflow-hidden rounded-lg border border-[#EAE8F0] bg-white shadow-[0_8px_28px_rgba(33,15,55,0.06)]">
      <div className="bg-[#210F37] px-7 py-5 text-white">
        <div className="inline-flex items-center gap-2 rounded-[2px] bg-[#DC6B5D]/25 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#FFC4BC]">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-[#DC6B5D]"
          />
          <span>{isSuspended ? "Access Suspended" : "Access Restricted"}</span>
        </div>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-white">
          {isSuspended
            ? "Workspace access suspended"
            : "Account not authorized"}
        </h1>
      </div>

      <div className="p-7">
        {isSuspended && membership ? (
          <p className="text-sm leading-relaxed text-[#575266]">
            Your membership in{" "}
            <span className="font-semibold text-[#1C152B]">
              {membership.organization.name}
            </span>{" "}
            is currently suspended. Contact your company administrator to
            restore access.
          </p>
        ) : (
          <p className="text-sm leading-relaxed text-[#575266]">
            Accounts are provisioned by your company administrators. Your
            signed-in account does not belong to an active DevHub workspace yet.
          </p>
        )}

        <div className="mt-5 rounded-md bg-[#F3F2F8] px-3.5 py-2.5 text-xs text-[#575266]">
          Signed in as{" "}
          <span className="font-semibold text-[#1C152B]">
            {session.user.email}
          </span>
        </div>

        <div className="mt-6">
          <SignOutButton fullWidth variant="light" />
        </div>
      </div>
    </div>
  );
}

function UnauthorizedFallback() {
  return (
    <div
      aria-busy="true"
      className="h-72 w-full max-w-md rounded-lg border border-[#EAE8F0] bg-white p-8"
    />
  );
}

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F3F2F8] font-sans text-[#1C152B]">
      <div aria-hidden="true" className="h-1.5 w-full bg-[#DC6B5D]" />

      <header className="px-6 pt-7 sm:px-12">
        <div className="inline-flex items-center gap-2">
          <DevHubLogoMark variant="light" size={36} />
          <span className="text-xl font-bold tracking-tight text-[#210F37]">
            DevHub
          </span>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <Suspense fallback={<UnauthorizedFallback />}>
          <UnauthorizedContent />
        </Suspense>
      </main>
    </div>
  );
}
