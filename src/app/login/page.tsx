import type { Metadata } from "next";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import {
  AuthFallback,
  AuthPageShell,
  AuthPageView,
} from "@/components/auth-page-view";

export const metadata: Metadata = {
  title: "Sign in | DevHub",
  description: "Sign in to DevHub with email, GitHub, or Google.",
};

async function LoginContent() {
  const membershipCount = await prisma.membership.count();

  return (
    <AuthPageView
      initialMode="sign-in"
      allowPublicSignUp={membershipCount === 0}
    />
  );
}

export default function LoginPage() {
  return (
    <AuthPageShell>
      <Suspense fallback={<AuthFallback />}>
        <LoginContent />
      </Suspense>
    </AuthPageShell>
  );
}
