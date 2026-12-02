import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AuthForm, type AuthMode } from "@/components/auth-form";
import { AuthIllustration } from "@/components/auth-art";
import { DevHubLogoMark } from "@/components/devhub-logo";

async function AuthGate({ initialMode }: { initialMode: AuthMode }) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session) {
    const membership = await prisma.membership.findFirst({
      where: { userId: session.user.id },
      select: { isSuspended: true },
      orderBy: { createdAt: "asc" },
    });

    if (membership?.isSuspended) {
      redirect("/suspended");
    }

    redirect("/");
  }

  const isGoogleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );

  return <AuthForm isGoogleEnabled={isGoogleEnabled} mode={initialMode} />;
}

function AuthFallback() {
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

export function AuthPageView({ initialMode }: { initialMode: AuthMode }) {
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
          <Suspense fallback={<AuthFallback />}>
            <AuthGate initialMode={initialMode} />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
