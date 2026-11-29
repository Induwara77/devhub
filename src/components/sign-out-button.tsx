"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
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

  return (
    <div className="flex flex-col items-end gap-1.5">
      <button
        type="button"
        onClick={handleSignOut}
        aria-disabled={isPending}
        aria-busy={isPending}
        className="inline-flex min-h-9 items-center justify-center rounded-md border border-zinc-300 bg-white px-3.5 py-1.5 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 aria-disabled:cursor-not-allowed aria-disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800 dark:focus-visible:outline-zinc-100"
      >
        {isPending ? "Signing out..." : "Sign Out"}
      </button>

      {error ? (
        <p
          role="alert"
          className="text-xs text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
