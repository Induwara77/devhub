import type { Metadata } from "next";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import {
  AuthFallback,
  AuthPageShell,
  AuthPageView,
} from "@/components/auth-page-view";

export const metadata: Metadata = {
  title: "Create account | DevHub",
  description: "Create your DevHub account to join your workspace.",
};

async function SignUpContent() {
  const membershipCount = await prisma.membership.count();

  return (
    <AuthPageView
      initialMode="sign-up"
      allowPublicSignUp={membershipCount === 0}
    />
  );
}

export default function SignUpPage() {
  return (
    <AuthPageShell>
      <Suspense fallback={<AuthFallback />}>
        <SignUpContent />
      </Suspense>
    </AuthPageShell>
  );
}
