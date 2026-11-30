"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function SignOutButton({
  fullWidth = false,
  variant = "light",
}: {
  fullWidth?: boolean;
  variant?: "light" | "sidebar";
}) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignOut() {
    if (isPending) return;
    setIsPending(true);
    setError(null);

    try {
      const result = await authClient.signOut();

      if (result?.error) {
        setError(result.error.message ?? "Failed to sign out. Please try again.");
        setIsPending(false);
        return;
      }

      router.replace("/login");
      router.refresh();
    } catch {
      setError("Failed to sign out. Please try again.");
      setIsPending(false);
    }
  }

  const buttonClasses =
    variant === "sidebar"
      ? "inline-flex min-h-9 items-center justify-center rounded-md border border-white/15 bg-white/8 px-3.5 py-1.5 text-sm font-medium text-white transition-colors hover:border-white/25 hover:bg-white/14 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B4FE] aria-disabled:cursor-not-allowed aria-disabled:opacity-65"
      : "inline-flex min-h-9 items-center justify-center rounded-md border border-[#D4D0DE] bg-white px-3.5 py-1.5 text-sm font-medium text-[#1C152B] transition-colors hover:bg-[#F8F8FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4] aria-disabled:cursor-not-allowed aria-disabled:opacity-65";

  return (
    <div
      className={
        fullWidth ? "flex w-full flex-col gap-1.5" : "flex flex-col items-end gap-1.5"
      }
    >
      <button
        type="button"
        onClick={handleSignOut}
        aria-disabled={isPending}
        aria-busy={isPending}
        className={`${buttonClasses} ${fullWidth ? "w-full" : ""}`}
      >
        {isPending ? "Signing out..." : "Sign Out"}
      </button>

      {error ? (
        <p
          role="alert"
          className={
            variant === "sidebar"
              ? "text-xs font-medium text-[#FCA5A5]"
              : "text-xs font-medium text-[#B91C1C]"
          }
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
