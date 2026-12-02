"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export type AuthMode = "sign-in" | "sign-up";
type PendingAction = "credentials" | "github" | "google" | null;

type FieldErrors = {
  name?: string;
  email?: string;
  password?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

function validateName(value: string): string | undefined {
  if (!value.trim()) {
    return "Enter your full name.";
  }
  return undefined;
}

function validateEmail(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return "Enter your email address.";
  }
  if (!EMAIL_PATTERN.test(trimmed)) {
    return "Enter a valid email address.";
  }
  return undefined;
}

function validatePassword(value: string, mode: AuthMode): string | undefined {
  if (!value) {
    return "Enter your password.";
  }
  if (mode === "sign-up" && value.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  return undefined;
}

export function AuthForm({
  isGoogleEnabled,
  mode = "sign-in",
  allowPublicSignUp = true,
}: {
  isGoogleEnabled: boolean;
  mode?: AuthMode;
  allowPublicSignUp?: boolean;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);

  const isBusy = pendingAction !== null;
  const isSignUp = mode === "sign-up";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBusy) return;

    const nextErrors: FieldErrors = {
      ...(isSignUp ? { name: validateName(name) } : {}),
      email: validateEmail(email),
      password: validatePassword(password, mode),
    };

    const hasErrors = Boolean(
      nextErrors.name || nextErrors.email || nextErrors.password
    );
    if (hasErrors) {
      setFieldErrors(nextErrors);
      setFormError(null);
      if (nextErrors.name) {
        nameInputRef.current?.focus();
      } else if (nextErrors.email) {
        emailInputRef.current?.focus();
      } else if (nextErrors.password) {
        passwordInputRef.current?.focus();
      }
      return;
    }

    setFieldErrors({});
    setFormError(null);
    setPendingAction("credentials");

    try {
      const result = isSignUp
        ? await authClient.signUp.email({
            name: name.trim(),
            email: email.trim(),
            password,
            callbackURL: "/",
          })
        : await authClient.signIn.email({
            email: email.trim(),
            password,
            callbackURL: "/",
          });

      if (result?.error) {
        setFormError(
          result.error.message ??
            (isSignUp
              ? "Unable to create your account. Please try again."
              : "Invalid email or password.")
        );
        setPendingAction(null);
        return;
      }

      router.replace("/");
      router.refresh();
    } catch {
      setFormError(
        isSignUp
          ? "Unable to create your account. Please try again."
          : "Unable to sign in. Please try again."
      );
      setPendingAction(null);
    }
  }

  async function handleSocialSignIn(provider: "github" | "google") {
    if (isBusy) return;
    setFormError(null);
    setPendingAction(provider);

    const providerLabel = provider === "github" ? "GitHub" : "Google";

    try {
      const result = await authClient.signIn.social({
        provider,
        callbackURL: "/",
      });

      if (result?.error) {
        setFormError(
          result.error.message ??
            `Unable to continue with ${providerLabel}. Please try again.`
        );
        setPendingAction(null);
      }
    } catch {
      setFormError(
        `Unable to continue with ${providerLabel}. Please try again.`
      );
      setPendingAction(null);
    }
  }

  const passwordInputId = isSignUp ? "new-password" : "current-password";
  const passwordDescribedBy = [
    isSignUp ? "password-constraints" : null,
    fieldErrors.password ? "password-error" : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="w-full max-w-[440px] font-sans">
      <h1 className="text-[2.25rem] font-bold tracking-tight text-[#1C152B] sm:text-[2.65rem] leading-[1.12]">
        {isSignUp ? "Create your account" : "Welcome back!"}
      </h1>

      <div className="mt-7 rounded-lg border border-[#EAE8F0] bg-white p-7 shadow-[0_8px_28px_rgba(33,15,55,0.06)] sm:p-8">
        <h2 className="text-[1.15rem] font-semibold tracking-tight text-[#1C152B]">
          {isSignUp ? "Sign up for DevHub" : "Sign into DevHub"}
        </h2>

        <form
          onSubmit={handleSubmit}
          method="post"
          noValidate
          className="mt-5 flex flex-col gap-4"
        >
          {isSignUp ? (
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="name"
                className="text-xs font-medium text-[#2E2740]"
              >
                Full name
              </label>
              <input
                ref={nameInputRef}
                id="name"
                name="name"
                type="text"
                placeholder="Alex Morgan"
                autoComplete="name"
                enterKeyHint="next"
                required
                value={name}
                onChange={(event) => {
                  const value = event.target.value;
                  setName(value);
                  if (fieldErrors.name && !validateName(value)) {
                    setFieldErrors((prev) => ({ ...prev, name: undefined }));
                  }
                }}
                onBlur={() => {
                  if (name.length > 0) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      name: validateName(name),
                    }));
                  }
                }}
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? "name-error" : undefined}
                className="min-h-12 w-full rounded-md border border-[#8E899E] bg-white px-3.5 text-base text-[#1C152B] placeholder:text-[#787288] transition-colors focus-visible:border-[#7B3FE4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4] aria-invalid:border-[#C53030]"
              />
              {fieldErrors.name ? (
                <p
                  id="name-error"
                  className="text-xs font-medium text-[#B91C1C]"
                >
                  {fieldErrors.name}
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="email"
              className="text-xs font-medium text-[#2E2740]"
            >
              Enter your email address
            </label>
            <input
              ref={emailInputRef}
              id="email"
              name="email"
              type="email"
              placeholder="alex@company.com"
              autoComplete="username"
              spellCheck={false}
              enterKeyHint="next"
              required
              value={email}
              onChange={(event) => {
                const value = event.target.value;
                setEmail(value);
                if (fieldErrors.email && !validateEmail(value)) {
                  setFieldErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
              onBlur={() => {
                if (email.length > 0) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    email: validateEmail(email),
                  }));
                }
              }}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "email-error" : undefined}
              className="min-h-12 w-full rounded-md border border-[#8E899E] bg-white px-3.5 text-base text-[#1C152B] placeholder:text-[#787288] transition-colors focus-visible:border-[#7B3FE4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4] aria-invalid:border-[#C53030]"
            />
            {fieldErrors.email ? (
              <p
                id="email-error"
                className="text-xs font-medium text-[#B91C1C]"
              >
                {fieldErrors.email}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={passwordInputId}
                className="text-xs font-medium text-[#2E2740]"
              >
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-pressed={showPassword}
                className="rounded px-1.5 py-0.5 text-xs font-medium text-[#6D28D9] transition-colors hover:text-[#5B21B6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4]"
              >
                {showPassword ? "Hide password" : "Show password"}
              </button>
            </div>
            <input
              ref={passwordInputRef}
              id={passwordInputId}
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder={isSignUp ? "Create a password" : "Enter your password"}
              autoComplete={isSignUp ? "new-password" : "current-password"}
              minLength={isSignUp ? MIN_PASSWORD_LENGTH : undefined}
              enterKeyHint="done"
              required
              value={password}
              onChange={(event) => {
                const value = event.target.value;
                setPassword(value);
                if (fieldErrors.password && !validatePassword(value, mode)) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }
              }}
              onBlur={() => {
                if (password.length > 0) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    password: validatePassword(password, mode),
                  }));
                }
              }}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={passwordDescribedBy || undefined}
              className="min-h-12 w-full rounded-md border border-[#8E899E] bg-white px-3.5 text-base text-[#1C152B] placeholder:text-[#787288] transition-colors focus-visible:border-[#7B3FE4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4] aria-invalid:border-[#C53030]"
            />
            {isSignUp ? (
              <p
                id="password-constraints"
                className="text-xs text-[#575266]"
              >
                At least {MIN_PASSWORD_LENGTH} characters.
              </p>
            ) : null}
            {fieldErrors.password ? (
              <p
                id="password-error"
                className="text-xs font-medium text-[#B91C1C]"
              >
                {fieldErrors.password}
              </p>
            ) : null}
          </div>

          {formError ? (
            <p
              role="alert"
              className="rounded-md border border-[#F5C2C0] bg-[#FDF2F2] px-3.5 py-2.5 text-sm text-[#991B1B]"
            >
              {formError}
            </p>
          ) : null}

          <button
            type="submit"
            aria-disabled={isBusy}
            aria-busy={pendingAction === "credentials"}
            className="mt-1 inline-flex min-h-12 w-full items-center justify-center rounded-md bg-[#7B3FE4] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#6A2FD3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4] aria-disabled:cursor-not-allowed aria-disabled:opacity-65"
          >
            {pendingAction === "credentials"
              ? isSignUp
                ? "Creating account..."
                : "Signing in..."
              : isSignUp
                ? "Create account"
                : "Sign in with email"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3" aria-hidden="true">
          <div className="h-px flex-1 bg-[#EAE8F0]" />
          <span className="text-xs font-medium text-[#6C667D]">or</span>
          <div className="h-px flex-1 bg-[#EAE8F0]" />
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => handleSocialSignIn("github")}
            aria-disabled={isBusy}
            aria-busy={pendingAction === "github"}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-md border border-[#D4D0DE] bg-white px-4 py-2.5 text-sm font-medium text-[#1C152B] transition-colors hover:bg-[#F8F8FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4] aria-disabled:cursor-not-allowed aria-disabled:opacity-65"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5 shrink-0 fill-[#210F37]"
            >
              <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
            </svg>
            <span>
              {pendingAction === "github"
                ? "Redirecting to GitHub..."
                : "Continue with GitHub"}
            </span>
          </button>

          {isGoogleEnabled ? (
            <button
              type="button"
              onClick={() => handleSocialSignIn("google")}
              aria-disabled={isBusy}
              aria-busy={pendingAction === "google"}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-md border border-[#D4D0DE] bg-white px-4 py-2.5 text-sm font-medium text-[#1C152B] transition-colors hover:bg-[#F8F8FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4] aria-disabled:cursor-not-allowed aria-disabled:opacity-65"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-5 w-5 shrink-0"
              >
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
                />
              </svg>
              <span>
                {pendingAction === "google"
                  ? "Redirecting to Google..."
                  : "Continue with Google"}
              </span>
            </button>
          ) : null}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 pt-1 text-sm text-[#4F4A60]">
          {isSignUp ? (
            <p>
              Already have an account?{" "}
              <Link
                href="/login"
                className="rounded font-medium text-[#6D28D9] transition-colors hover:text-[#5B21B6] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4]"
              >
                Sign in.
              </Link>
            </p>
          ) : allowPublicSignUp ? (
            <p>
              Don&apos;t have an account?{" "}
              <Link
                href="/signup"
                className="rounded font-medium text-[#6D28D9] transition-colors hover:text-[#5B21B6] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4]"
              >
                Create an account.
              </Link>
            </p>
          ) : (
            <p className="text-xs leading-relaxed text-[#575266]">
              Accounts are provisioned by your company administrators.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
