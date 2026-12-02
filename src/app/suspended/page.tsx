import type { Metadata } from "next";
import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DevHubLogoMark } from "@/components/devhub-logo";
import { SignOutButton } from "@/components/sign-out-button";

export const metadata: Metadata = {
  title: "Access Suspended | DevHub",
  description: "Your workspace membership is currently suspended.",
};

async function SuspendedContent() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const membership = await prisma.membership.findFirst({
    where: { userId: session.user.id },
    include: {
      organization: {
        select: { name: true },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  if (!membership?.isSuspended) {
    redirect("/");
  }

  return (
    <div className="w-full max-w-md rounded-lg border border-[#EAE8F0] bg-white p-8 shadow-[0_8px_28px_rgba(33,15,55,0.06)]">
      <div className="inline-flex items-center gap-2 rounded-full bg-[#FDF2F2] px-3 py-1 text-xs font-semibold text-[#991B1B]">
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#DC6B5D]" />
        <span>Access Suspended</span>
      </div>

      <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#1C152B]">
        Workspace access paused
      </h1>

      <p className="mt-2.5 text-sm leading-relaxed text-[#575266]">
        Your membership in{" "}
        <span className="font-semibold text-[#1C152B]">
          {membership.organization.name}
        </span>{" "}
        is currently suspended. Please contact your company administrator if you
        believe this is a mistake.
      </p>

      <div className="mt-5 rounded-md bg-[#F8F8FA] px-3.5 py-2.5 text-xs text-[#575266]">
        Signed in as{" "}
        <span className="font-semibold text-[#1C152B]">
          {session.user.email}
        </span>
      </div>

      <div className="mt-6">
        <SignOutButton fullWidth variant="light" />
      </div>
    </div>
  );
}

function SuspendedFallback() {
  return (
    <div
      aria-busy="true"
      className="h-72 w-full max-w-md rounded-lg border border-[#EAE8F0] bg-white p-8"
    />
  );
}

export default function SuspendedPage() {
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
        <Suspense fallback={<SuspendedFallback />}>
          <SuspendedContent />
        </Suspense>
      </main>
    </div>
  );
}
