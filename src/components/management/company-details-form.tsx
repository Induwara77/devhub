"use client";

import { useActionState, useRef, useState } from "react";
import {
  updateCompanyDetails,
  type ManagementActionResult,
} from "@/app/(dashboard)/management/actions";

const GITHUB_ORG_PATTERN = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;

type ClientFieldErrors = {
  name?: string;
  githubOrg?: string;
};

function validateCompanyName(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return "Enter a company name.";
  if (trimmed.length < 2) return "Company name must be at least 2 characters.";
  if (trimmed.length > 100)
    return "Company name must be 100 characters or fewer.";
  return undefined;
}

function validateGithubOrg(value: string): string | undefined {
  const cleaned = value.trim().replace(/^@+/, "");
  if (!cleaned) return undefined;
  if (!GITHUB_ORG_PATTERN.test(cleaned)) {
    return "Use 1–39 letters, numbers, or single hyphens (cannot start or end with a hyphen).";
  }
  return undefined;
}

const INITIAL_ACTION_STATE: ManagementActionResult = {
  ok: false,
};

export function CompanyDetailsForm({
  initialName,
  initialSlug,
  initialGithubOrg,
}: {
  initialName: string;
  initialSlug: string;
  initialGithubOrg: string | null;
}) {
  const [name, setName] = useState(initialName);
  const [githubOrg, setGithubOrg] = useState(initialGithubOrg ?? "");
  const [clientErrors, setClientErrors] = useState<ClientFieldErrors>({});

  const nameInputRef = useRef<HTMLInputElement>(null);
  const githubOrgInputRef = useRef<HTMLInputElement>(null);

  const [state, formAction, isPending] = useActionState(
    async (_prevState: ManagementActionResult, formData: FormData) => {
      const result = await updateCompanyDetails(formData);
      if (result.ok) {
        const cleanedGithub = (formData.get("githubOrg")?.toString() ?? "")
          .trim()
          .replace(/^@+/, "");
        const cleanedName = (formData.get("name")?.toString() ?? "").trim();
        setName(cleanedName);
        setGithubOrg(cleanedGithub);
        setClientErrors({});
      } else if (result.fieldErrors) {
        if (result.fieldErrors.name) {
          nameInputRef.current?.focus();
        } else if (result.fieldErrors.githubOrg) {
          githubOrgInputRef.current?.focus();
        }
      }
      return result;
    },
    INITIAL_ACTION_STATE
  );

  const nameError = clientErrors.name ?? state.fieldErrors?.name;
  const githubOrgError = clientErrors.githubOrg ?? state.fieldErrors?.githubOrg;

  const isDirty =
    name.trim() !== initialName ||
    githubOrg.trim().replace(/^@+/, "") !== (initialGithubOrg ?? "");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    if (isPending) {
      event.preventDefault();
      return;
    }

    const nextErrors: ClientFieldErrors = {
      name: validateCompanyName(name),
      githubOrg: validateGithubOrg(githubOrg),
    };

    if (nextErrors.name || nextErrors.githubOrg) {
      event.preventDefault();
      setClientErrors(nextErrors);
      if (nextErrors.name) {
        nameInputRef.current?.focus();
      } else if (nextErrors.githubOrg) {
        githubOrgInputRef.current?.focus();
      }
      return;
    }

    setClientErrors({});
  }

  return (
    <section
      id="company-details"
      aria-labelledby="company-details-heading"
      className="w-full px-6 pt-6 pb-2 sm:px-10 lg:px-12"
    >
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#B84537]">
            Organization Profile
          </p>
          <h2
            id="company-details-heading"
            className="mt-1 text-xl font-bold tracking-tight text-[#1C152B]"
          >
            Company Details
          </h2>
        </div>
      </div>

      <div className="overflow-hidden rounded-[3px] bg-white">
        {/* Editorial deep-eggplant header bar matching Overview project cards */}
        <div className="relative flex flex-wrap items-center justify-between gap-3 overflow-hidden bg-[#210F37] px-6 py-4 text-white">
          <svg
            aria-hidden="true"
            viewBox="0 0 180 64"
            fill="none"
            className="pointer-events-none absolute top-0 right-0 h-full w-44 opacity-30"
          >
            <circle cx="148" cy="30" r="38" fill="#7B3FE4" />
            <circle cx="104" cy="56" r="24" fill="#DC6B5D" />
          </svg>

          <div className="relative z-10 flex items-center gap-2.5">
            <span aria-hidden="true" className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#DC6B5D]" />
              <span className="h-2 w-2 rounded-full bg-[#7B3FE4]" />
              <span className="h-2 w-2 rounded-full bg-white/70" />
            </span>
            <span className="text-xs font-medium tracking-wide text-[#D7CFE8]">
              {initialSlug}
            </span>
          </div>

          <span className="relative z-10 inline-flex items-center gap-1.5 rounded-[2px] bg-white/12 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#E6DCF8]">
            Workspace Identity
          </span>
        </div>

        <div className="grid grid-cols-1 gap-8 p-6 sm:p-8 lg:grid-cols-12">
          <div className="flex flex-col gap-3 lg:col-span-4">
            <h3 className="text-base font-bold tracking-tight text-[#1C152B]">
              Brand &amp; GitHub Identity
            </h3>
            <p className="text-sm leading-relaxed text-[#575266]">
              Changes update how your workspace appears in the sidebar, overview
              banner, and organization-scoped documentation across DevHub.
            </p>
            <div className="mt-1 rounded-[3px] bg-[#F3F2F8] px-3.5 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6C667D]">
                Organization Slug
              </p>
              <p className="mt-1 font-mono text-xs font-semibold text-[#1C152B]">
                {initialSlug}
              </p>
              <p className="mt-1 text-xs text-[#575266]">
                Fixed workspace identifier used for internal scoping.
              </p>
            </div>
          </div>

          <form
            aria-labelledby="company-details-heading"
            action={formAction}
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col gap-5 lg:col-span-8"
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="company-name"
                  className="text-xs font-semibold text-[#2E2740]"
                >
                  Company name <span aria-hidden="true">*</span>
                </label>
                <span id="company-name-hint" className="text-xs text-[#6C667D]">
                  Displayed in the navigation sidebar and workspace headers.
                </span>
                <input
                  ref={nameInputRef}
                  id="company-name"
                  name="name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="organization"
                  enterKeyHint="next"
                  value={name}
                  onChange={(event) => {
                    const nextValue = event.target.value;
                    setName(nextValue);
                    if (clientErrors.name && !validateCompanyName(nextValue)) {
                      setClientErrors((prev) => ({ ...prev, name: undefined }));
                    }
                  }}
                  onBlur={() => {
                    setClientErrors((prev) => ({
                      ...prev,
                      name: validateCompanyName(name),
                    }));
                  }}
                  aria-invalid={Boolean(nameError)}
                  aria-describedby={
                    nameError
                      ? "company-name-hint company-name-error"
                      : "company-name-hint"
                  }
                  placeholder="Vendora Global Solutions"
                  className="min-h-12 w-full rounded-md border border-[#8E899E] bg-white px-3.5 text-base text-[#1C152B] placeholder:text-[#787288] transition-colors focus-visible:border-[#7B3FE4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4] aria-invalid:border-[#C53030]"
                />
                {nameError ? (
                  <p
                    id="company-name-error"
                    className="text-xs font-medium text-[#B91C1C]"
                  >
                    {nameError}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="company-github-org"
                  className="text-xs font-semibold text-[#2E2740]"
                >
                  GitHub organization
                </label>
                <span
                  id="company-github-org-hint"
                  className="text-xs text-[#6C667D]"
                >
                  Optional handle, e.g. vendora-global-solutions.
                </span>
                <div className="relative flex items-center">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 text-sm font-semibold text-[#6C667D]"
                  >
                    @
                  </span>
                  <input
                    ref={githubOrgInputRef}
                    id="company-github-org"
                    name="githubOrg"
                    type="text"
                    maxLength={40}
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    enterKeyHint="done"
                    value={githubOrg}
                    onChange={(event) => {
                      const nextValue = event.target.value;
                      setGithubOrg(nextValue);
                      if (
                        clientErrors.githubOrg &&
                        !validateGithubOrg(nextValue)
                      ) {
                        setClientErrors((prev) => ({
                          ...prev,
                          githubOrg: undefined,
                        }));
                      }
                    }}
                    onBlur={() => {
                      if (githubOrg.length > 0) {
                        setClientErrors((prev) => ({
                          ...prev,
                          githubOrg: validateGithubOrg(githubOrg),
                        }));
                      } else {
                        setClientErrors((prev) => ({
                          ...prev,
                          githubOrg: undefined,
                        }));
                      }
                    }}
                    aria-invalid={Boolean(githubOrgError)}
                    aria-describedby={
                      githubOrgError
                        ? "company-github-org-hint company-github-org-error"
                        : "company-github-org-hint"
                    }
                    placeholder="your-github-org"
                    className="min-h-12 w-full rounded-md border border-[#8E899E] bg-white py-2 pr-3.5 pl-8 text-base text-[#1C152B] placeholder:text-[#787288] transition-colors focus-visible:border-[#7B3FE4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4] aria-invalid:border-[#C53030]"
                  />
                </div>
                {githubOrgError ? (
                  <p
                    id="company-github-org-error"
                    className="text-xs font-medium text-[#B91C1C]"
                  >
                    {githubOrgError}
                  </p>
                ) : null}
              </div>
            </div>

            {state.error ? (
              <p
                role="alert"
                className="rounded-md border border-[#F5C2C0] bg-[#FDF2F2] px-3.5 py-2.5 text-sm font-medium text-[#991B1B]"
              >
                {state.error}
              </p>
            ) : null}

            {state.ok && state.message ? (
              <p
                role="status"
                aria-live="polite"
                className="rounded-md border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-medium text-emerald-900"
              >
                {state.message}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={isPending}
                aria-busy={isPending}
                className="inline-flex min-h-11 items-center justify-center rounded-[3px] bg-[#7B3FE4] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#6A2FD3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4] disabled:cursor-not-allowed disabled:opacity-65"
              >
                {isPending ? "Saving changes..." : "Save Company Details"}
              </button>

              {isDirty ? (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => {
                    setName(initialName);
                    setGithubOrg(initialGithubOrg ?? "");
                    setClientErrors({});
                  }}
                  className="inline-flex min-h-11 items-center justify-center rounded-[3px] bg-[#F2F0F7] px-4 py-2 text-sm font-semibold text-[#1C152B] transition-colors hover:bg-[#E7E3F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4] disabled:cursor-not-allowed disabled:opacity-65"
                >
                  Discard edits
                </button>
              ) : null}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
