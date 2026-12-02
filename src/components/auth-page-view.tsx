import Link from "next/link";
import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AuthForm, type AuthMode } from "@/components/auth-form";
import { AuthIllustration } from "@/components/auth-art";
import { DevHubLogoMark } from "@/components/devhub-logo";

async function AuthGate({
  initialMode,
  allowPublicSignUp,
}: {
  initialMode: AuthMode;
  allowPublicSignUp: boolean;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session) {
    const membership = await prisma.membership.findFirst({
      where: { userId: session.user.id },
      select: { isSuspended: true },
      orderBy: { createdAt: "asc" },
    });

    if (membership?.isSuspended || (!membership && !allowPublicSignUp)) {
      redirect("/unauthorized");
    }

    redirect("/");
  }

  if (initialMode === "sign-up" && !allowPublicSignUp) {
    return (
      <div className="w-full max-w-[440px] font-sans">
        <h1 className="text-[2.25rem] font-bold leading-[1.12] tracking-tight text-[#1C152B] sm:text-[2.5rem]">
          Workspace sign-up is closed
        </h1>

        <div className="mt-7 rounded-lg border border-[#EAE8F0] bg-white p-7 shadow-[0_8px_28px_rgba(33,15,55,0.06)] sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-[2px] bg-[#FDF1EF] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#B84537]">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#DC6B5D]"
            />
            <span>Admin Provisioned</span>
          </div>

          <h2 className="mt-4 text-[1.15rem] font-semibold tracking-tight text-[#1C152B]">
            Accounts are provisioned by your company administrators.
          </h2>

          <p className="mt-2.5 text-sm leading-relaxed text-[#575266]">
            Public self-registration is disabled for this workspace. If your
            manager has already created your account, sign in using your work
            email and initial password.
          </p>

          <div className="mt-6">
            <Link
              href="/login"
              className="inline-flex min-h-12 w-full items-center justify-center rounded-md bg-[#7B3FE4] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#6A2FD3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4]"
            >
              Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isGoogleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );

  return (
    <AuthForm
      isGoogleEnabled={isGoogleEnabled}
      mode={initialMode}
      allowPublicSignUp={allowPublicSignUp}
    />
  );
}

export function AuthFallback() {
  return (
    <div aria-busy="true" className="w-full max-w-[440px]">
      <div className="h-10 w-64 rounded-md bg-[#E6E4EE]" />
      <div className="mt-7 rounded-lg border border-[#EAE8F0] bg-white p-7 shadow-[0_8px_28px_rgba(33,15,55,0.06)] sm:p-8">
        <div className="h-6 w-40 rounded bg-[#ECEAF2]" />
        <div className="mt-6 flex flex-col gap-4">
          <div className="h-12 w-full rounded-md bg-[#F2F1F7]" />
          <div className="h-12 w-full rounded-md bg-[#F2F1F7]" />
          <div className="h-12 w-full rounded-md bg-[#DDD0F7]" />
        </div>
      </div>
    </div>
  );
}

export function AuthPageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-1 flex-col overflow-hidden bg-[#F8F8FA] font-sans text-[#1C152B]">
      {/* Mobile subtle top coral accent strip */}
      <div
        aria-hidden="true"
        className="h-1.5 w-full bg-[#DC6B5D] lg:hidden"
      />

      <AuthIllustration />

      <header className="relative z-10 px-6 pt-7 sm:px-12 sm:pt-9 lg:px-16">
        <div className="inline-flex items-center gap-2">
          <DevHubLogoMark variant="light" size={38} />
          <span className="text-xl font-bold tracking-tight text-[#210F37]">
            DevHub
          </span>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-center px-6 py-10 sm:px-12 lg:w-[58%] lg:px-16 xl:px-24">
        <div className="mx-auto w-full max-w-[440px] lg:mx-0 lg:ml-6 xl:ml-14">
          {children}
        </div>
      </main>
    </div>
  );
}

export function AuthPageView({
  initialMode,
  allowPublicSignUp = true,
}: {
  initialMode: AuthMode;
  allowPublicSignUp?: boolean;
}) {
  return (
    <Suspense fallback={<AuthFallback />}>
      <AuthGate
        initialMode={initialMode}
        allowPublicSignUp={allowPublicSignUp}
      />
    </Suspense>
  );
}
