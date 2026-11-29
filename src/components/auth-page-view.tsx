import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { AuthForm, type AuthMode } from "@/components/auth-form";
import { AuthIllustration } from "@/components/auth-art";

async function AuthGate({ initialMode }: { initialMode: AuthMode }) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session) {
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
        <div className="inline-flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#210F37] text-white shadow-xs"
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-4.5 w-4.5">
              <path
                d="M8.5 8.5L4.5 12L8.5 15.5M15.5 8.5L19.5 12L15.5 15.5M13.5 6.5L10.5 17.5"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="text-lg font-bold tracking-tight text-[#210F37]">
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
