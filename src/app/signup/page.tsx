import type { Metadata } from "next";
import { AuthPageView } from "@/components/auth-page-view";

export const metadata: Metadata = {
  title: "Create account | DevHub",
  description: "Create your DevHub account to join your workspace.",
};

export default function SignUpPage() {
  return <AuthPageView initialMode="sign-up" />;
}
