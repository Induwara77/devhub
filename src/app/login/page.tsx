import type { Metadata } from "next";
import { AuthPageView } from "@/components/auth-page-view";

export const metadata: Metadata = {
  title: "Sign in | DevHub",
  description: "Sign in to DevHub with email, GitHub, or Google.",
};

export default function LoginPage() {
  return <AuthPageView initialMode="sign-in" />;
}
