"use client";

import { useActionState, useId, useRef, useState, useTransition } from "react";
import {
  addTeamMember,
  toggleMemberSuspension,
  updateMemberRole,
  type ManagementActionResult,
} from "@/app/(dashboard)/management/actions";

export interface TeamRoleOption {
  id: string;
  name: string;
  slug: string;
  isSystem: boolean;
}

export interface ManagedTeamMember {
  id: string;
  userId: string;
  name: string | null;
  email: string;
  isSuspended: boolean;
  companyRoleId: string | null;
  companyRoleName: string | null;
  companyRoleIsSystem: boolean;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

type AddFieldErrors = {
  name?: string;
  email?: string;
  initialPassword?: string;
  companyRoleId?: string;
};

function getInitials(name: string | null, email: string): string {
  const source = name?.trim() || email;
  const parts = source.split(/[\s@._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function getDefaultRoleId(roles: TeamRoleOption[]): string {
  const developer = roles.find((r) => r.slug === "developer");
  if (developer) return developer.id;
  const nonSystem = roles.find((r) => !r.isSystem);
  if (nonSystem) return nonSystem.id;
  return roles[0]?.id ?? "";
}

function validateMemberName(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return "Enter the employee's full name.";
  if (trimmed.length < 2) return "Name must be at least 2 characters.";
  if (trimmed.length > 100) return "Name must be 100 characters or fewer.";
  return undefined;
}

function validateMemberEmail(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return "Enter the employee's email address.";
  if (!EMAIL_PATTERN.test(trimmed)) return "Enter a valid email address.";
  return undefined;
}

function validateInitialPassword(value: string): string | undefined {
  if (!value) return "Enter an initial password.";
  if (value.length < MIN_PASSWORD_LENGTH) {
    return `Initial password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  if (value.length > 128) {
    return "Initial password must be 128 characters or fewer.";
  }
  return undefined;
}

function validateRoleId(value: string): string | undefined {
  if (!value.trim()) return "Select a role for this employee.";
  return undefined;
}

const INITIAL_ACTION_STATE: ManagementActionResult = { ok: false };

export function TeamMembersManager({
  members,
  roles,
  currentMembershipId,
}: {
  members: ManagedTeamMember[];
  roles: TeamRoleOption[];
  currentMembershipId: string;
}) {
  const formId = useId();
  const defaultRoleId = getDefaultRoleId(roles);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [initialPassword, setInitialPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [companyRoleId, setCompanyRoleId] = useState(defaultRoleId);
  const [clientErrors, setClientErrors] = useState<AddFieldErrors>({});

  const [tableStatus, setTableStatus] = useState<string | null>(null);
  const [tableError, setTableError] = useState<string | null>(null);
  const [busyMemberId, setBusyMemberId] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<"role" | "suspend" | null>(null);
  const [isMutatingRow, startRowTransition] = useTransition();

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const roleRef = useRef<HTMLSelectElement>(null);

  const [addState, addFormAction, isAdding] = useActionState(
    async (_prevState: ManagementActionResult, formData: FormData) => {
      const result = await addTeamMember(formData);
      if (result.ok) {
        setName("");
        setEmail("");
        setInitialPassword("");
        setShowPassword(false);
        setCompanyRoleId(defaultRoleId);
        setClientErrors({});
        setTableError(null);
      } else if (result.fieldErrors) {
        if (result.fieldErrors.name) {
          nameRef.current?.focus();
        } else if (result.fieldErrors.email) {
          emailRef.current?.focus();
        } else if (result.fieldErrors.initialPassword) {
          passwordRef.current?.focus();
        } else if (result.fieldErrors.companyRoleId) {
          roleRef.current?.focus();
        }
      }
      return result;
    },
    INITIAL_ACTION_STATE
  );

  const nameError = clientErrors.name ?? addState.fieldErrors?.name;
  const emailError = clientErrors.email ?? addState.fieldErrors?.email;
  const passwordError =
    clientErrors.initialPassword ?? addState.fieldErrors?.initialPassword;
  const roleError =
    clientErrors.companyRoleId ?? addState.fieldErrors?.companyRoleId;

  const activeCount = members.filter((m) => !m.isSuspended).length;
  const suspendedCount = members.length - activeCount;
  const activeSystemOwnerCount = members.filter(
    (m) => !m.isSuspended && m.companyRoleIsSystem
  ).length;

  function handleAddSubmit(event: React.FormEvent<HTMLFormElement>) {
    if (isAdding) {
      event.preventDefault();
      return;
    }

    const nextErrors: AddFieldErrors = {
      name: validateMemberName(name),
      email: validateMemberEmail(email),
      initialPassword: validateInitialPassword(initialPassword),
      companyRoleId: validateRoleId(companyRoleId),
    };

    if (
      nextErrors.name ||
      nextErrors.email ||
      nextErrors.initialPassword ||
      nextErrors.companyRoleId
    ) {
      event.preventDefault();
      setClientErrors(nextErrors);
      if (nextErrors.name) {
        nameRef.current?.focus();
      } else if (nextErrors.email) {
        emailRef.current?.focus();
      } else if (nextErrors.initialPassword) {
        passwordRef.current?.focus();
      } else if (nextErrors.companyRoleId) {
        roleRef.current?.focus();
      }
      return;
    }

    setClientErrors({});
  }

  function handleRoleChange(membershipId: string, nextRoleId: string) {
    setTableError(null);
    setTableStatus(null);
    setBusyMemberId(membershipId);
    setBusyAction("role");

    startRowTransition(async () => {
      const result = await updateMemberRole(membershipId, nextRoleId);
      setBusyMemberId(null);
      setBusyAction(null);

      if (result.ok) {
        setTableStatus(result.message ?? "Updated member role.");
      } else {
        setTableError(result.error ?? "Unable to update member role.");
      }
    });
  }

  function handleSuspensionToggle(
    membershipId: string,
    nextSuspended: boolean
  ) {
    setTableError(null);
    setTableStatus(null);
    setBusyMemberId(membershipId);
    setBusyAction("suspend");

    startRowTransition(async () => {
      const result = await toggleMemberSuspension(membershipId, nextSuspended);
      setBusyMemberId(null);
      setBusyAction(null);

      if (result.ok) {
        setTableStatus(
          result.message ??
            (nextSuspended ? "Member suspended." : "Member reactivated.")
        );
      } else {
        setTableError(result.error ?? "Unable to update member status.");
      }
    });
  }

  return (
    <section
      id="team-members"
      aria-labelledby="team-members-heading"
      className="w-full px-6 pt-6 pb-2 sm:px-10 lg:px-12"
    >
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#B84537]">
            Directory &amp; Provisioning
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h2
              id="team-members-heading"
              className="text-xl font-bold tracking-tight text-[#1C152B]"
            >
              Team Members
            </h2>
            <span className="rounded-[2px] bg-white px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[#575266]">
              {activeCount} active
              {suspendedCount > 0 ? ` · ${suspendedCount} suspended` : ""}
            </span>
          </div>
        </div>
      </div>

      {/* Add Employee Card */}
      <div className="overflow-hidden rounded-[3px] bg-white">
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
              add-employee
            </span>
          </div>

          <span className="relative z-10 inline-flex items-center rounded-[2px] bg-[#DC6B5D]/25 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#FFC4BC]">
            Account Provisioning
          </span>
        </div>

        <div className="grid grid-cols-1 gap-8 p-6 sm:p-8 lg:grid-cols-12">
          <div className="flex flex-col gap-3 lg:col-span-4">
            <h3
              id="add-employee-heading"
              className="text-base font-bold tracking-tight text-[#1C152B]"
            >
              Add Employee
            </h3>
            <p className="text-sm leading-relaxed text-[#575266]">
              Provision a new team member with an initial password and role.
              Public self-signup is disabled once your organization has active
              members.
            </p>
            <div className="mt-1 rounded-[3px] bg-[#F3F2F8] px-3.5 py-3 text-xs leading-relaxed text-[#575266]">
              Your current session stays signed in while new accounts are
              created. Share the initial password securely so the employee can
              sign in at <span className="font-mono text-[#1C152B]">/login</span>.
            </div>
          </div>

          <form
            aria-labelledby="add-employee-heading"
            action={addFormAction}
            onSubmit={handleAddSubmit}
            noValidate
            className="flex flex-col gap-5 lg:col-span-8"
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {/* Name */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor={`${formId}-name`}
                  className="text-xs font-semibold text-[#2E2740]"
                >
                  Full name <span aria-hidden="true">*</span>
                </label>
                <input
                  ref={nameRef}
                  id={`${formId}-name`}
                  name="name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="off"
                  enterKeyHint="next"
                  value={name}
                  onChange={(event) => {
                    const nextValue = event.target.value;
                    setName(nextValue);
                    if (clientErrors.name && !validateMemberName(nextValue)) {
                      setClientErrors((prev) => ({ ...prev, name: undefined }));
                    }
                  }}
                  onBlur={() => {
                    if (name.length > 0) {
                      setClientErrors((prev) => ({
                        ...prev,
                        name: validateMemberName(name),
                      }));
                    }
                  }}
                  aria-invalid={Boolean(nameError)}
                  aria-describedby={
                    nameError ? `${formId}-name-error` : undefined
                  }
                  placeholder="Alex Morgan"
                  className="min-h-12 w-full rounded-md border border-[#8E899E] bg-white px-3.5 text-base text-[#1C152B] placeholder:text-[#787288] transition-colors focus-visible:border-[#7B3FE4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4] aria-invalid:border-[#C53030]"
                />
                {nameError ? (
                  <p
                    id={`${formId}-name-error`}
                    className="text-xs font-medium text-[#B91C1C]"
                  >
                    {nameError}
                  </p>
                ) : null}
              </div>

              {/* Email */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor={`${formId}-email`}
                  className="text-xs font-semibold text-[#2E2740]"
                >
                  Work email <span aria-hidden="true">*</span>
                </label>
                <input
                  ref={emailRef}
                  id={`${formId}-email`}
                  name="email"
                  type="email"
                  required
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="next"
                  value={email}
                  onChange={(event) => {
                    const nextValue = event.target.value;
                    setEmail(nextValue);
                    if (clientErrors.email && !validateMemberEmail(nextValue)) {
                      setClientErrors((prev) => ({
                        ...prev,
                        email: undefined,
                      }));
                    }
                  }}
                  onBlur={() => {
                    if (email.length > 0) {
                      setClientErrors((prev) => ({
                        ...prev,
                        email: validateMemberEmail(email),
                      }));
                    }
                  }}
                  aria-invalid={Boolean(emailError)}
                  aria-describedby={
                    emailError ? `${formId}-email-error` : undefined
                  }
                  placeholder="alex@company.com"
                  className="min-h-12 w-full rounded-md border border-[#8E899E] bg-white px-3.5 text-base text-[#1C152B] placeholder:text-[#787288] transition-colors focus-visible:border-[#7B3FE4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4] aria-invalid:border-[#C53030]"
                />
                {emailError ? (
                  <p
                    id={`${formId}-email-error`}
                    className="text-xs font-medium text-[#B91C1C]"
                  >
                    {emailError}
                  </p>
                ) : null}
              </div>

              {/* Initial password */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={`${formId}-password`}
                    className="text-xs font-semibold text-[#2E2740]"
                  >
                    Initial password <span aria-hidden="true">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-pressed={showPassword}
                    className="rounded px-1.5 py-0.5 text-xs font-semibold text-[#6D28D9] transition-colors hover:text-[#5B21B6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4]"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
                <input
                  ref={passwordRef}
                  id={`${formId}-password`}
                  name="initialPassword"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={MIN_PASSWORD_LENGTH}
                  maxLength={128}
                  autoComplete="new-password"
                  enterKeyHint="next"
                  value={initialPassword}
                  onChange={(event) => {
                    const nextValue = event.target.value;
                    setInitialPassword(nextValue);
                    if (
                      clientErrors.initialPassword &&
                      !validateInitialPassword(nextValue)
                    ) {
                      setClientErrors((prev) => ({
                        ...prev,
                        initialPassword: undefined,
                      }));
                    }
                  }}
                  onBlur={() => {
                    if (initialPassword.length > 0) {
                      setClientErrors((prev) => ({
                        ...prev,
                        initialPassword:
                          validateInitialPassword(initialPassword),
                      }));
                    }
                  }}
                  aria-invalid={Boolean(passwordError)}
                  aria-describedby={
                    passwordError
                      ? `${formId}-password-hint ${formId}-password-error`
                      : `${formId}-password-hint`
                  }
                  placeholder="At least 8 characters"
                  className="min-h-12 w-full rounded-md border border-[#8E899E] bg-white px-3.5 text-base text-[#1C152B] placeholder:text-[#787288] transition-colors focus-visible:border-[#7B3FE4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4] aria-invalid:border-[#C53030]"
                />
                <span
                  id={`${formId}-password-hint`}
                  className="text-xs text-[#6C667D]"
                >
                  Minimum {MIN_PASSWORD_LENGTH} characters.
                </span>
                {passwordError ? (
                  <p
                    id={`${formId}-password-error`}
                    className="text-xs font-medium text-[#B91C1C]"
                  >
                    {passwordError}
                  </p>
                ) : null}
              </div>

              {/* Role */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor={`${formId}-role`}
                  className="text-xs font-semibold text-[#2E2740]"
                >
                  Company role <span aria-hidden="true">*</span>
                </label>
                <div className="relative">
                  <select
                    ref={roleRef}
                    id={`${formId}-role`}
                    name="companyRoleId"
                    required
                    value={companyRoleId}
                    onChange={(event) => {
                      const nextValue = event.target.value;
                      setCompanyRoleId(nextValue);
                      if (
                        clientErrors.companyRoleId &&
                        !validateRoleId(nextValue)
                      ) {
                        setClientErrors((prev) => ({
                          ...prev,
                          companyRoleId: undefined,
                        }));
                      }
                    }}
                    aria-invalid={Boolean(roleError)}
                    aria-describedby={
                      roleError ? `${formId}-role-error` : undefined
                    }
                    className="min-h-12 w-full appearance-none rounded-md border border-[#8E899E] bg-white py-2 pr-10 pl-3.5 text-base text-[#1C152B] transition-colors focus-visible:border-[#7B3FE4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4] aria-invalid:border-[#C53030]"
                  >
                    {roles.length === 0 ? (
                      <option value="">No roles available</option>
                    ) : (
                      roles.map((roleOption) => (
                        <option key={roleOption.id} value={roleOption.id}>
                          {roleOption.name}
                          {roleOption.isSystem ? " (System)" : ""}
                        </option>
                      ))
                    )}
                  </select>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="none"
                    className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#575266]"
                  >
                    <path
                      d="m6 8 4 4 4-4"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                {roleError ? (
                  <p
                    id={`${formId}-role-error`}
                    className="text-xs font-medium text-[#B91C1C]"
                  >
                    {roleError}
                  </p>
                ) : null}
              </div>
            </div>

            {addState.error ? (
              <p
                role="alert"
                className="rounded-md border border-[#F5C2C0] bg-[#FDF2F2] px-3.5 py-2.5 text-sm font-medium text-[#991B1B]"
              >
                {addState.error}
              </p>
            ) : null}

            {addState.ok && addState.message ? (
              <p
                role="status"
                aria-live="polite"
                className="rounded-md border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-medium text-emerald-900"
              >
                {addState.message}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={isAdding || roles.length === 0}
                aria-busy={isAdding}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[3px] bg-[#7B3FE4] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#6A2FD3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4] disabled:cursor-not-allowed disabled:opacity-65"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  fill="none"
                  className="h-4 w-4 shrink-0"
                >
                  <path
                    d="M8 3.25v9.5M3.25 8h9.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
                <span>{isAdding ? "Adding Employee..." : "Add Employee"}</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Members Directory Table */}
      <div className="mt-4 overflow-hidden rounded-[3px] bg-white">
        <div className="relative flex flex-wrap items-center justify-between gap-3 overflow-hidden bg-[#FDF1EF] px-6 py-4 text-[#210F37]">
          <svg
            aria-hidden="true"
            viewBox="0 0 180 64"
            fill="none"
            className="pointer-events-none absolute top-0 right-0 h-full w-40 opacity-25"
          >
            <circle cx="148" cy="30" r="36" fill="#DC6B5D" />
            <circle cx="104" cy="56" r="22" fill="#210F37" />
          </svg>

          <div className="relative z-10 flex items-center gap-2.5">
            <span aria-hidden="true" className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#DC6B5D]" />
              <span className="h-2 w-2 rounded-full bg-[#7B3FE4]" />
              <span className="h-2 w-2 rounded-full bg-[#210F37]" />
            </span>
            <span className="text-xs font-medium tracking-wide text-[#575266]">
              workspace-members
            </span>
          </div>

          <span className="relative z-10 inline-flex items-center rounded-[2px] bg-white px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] tabular-nums text-[#210F37]">
            {members.length} {members.length === 1 ? "Member" : "Members"}
          </span>
        </div>

        {tableError ? (
          <div
            role="alert"
            className="mx-6 mt-4 flex items-center justify-between gap-3 rounded-md border border-[#F5C2C0] bg-[#FDF2F2] px-4 py-3 text-sm font-medium text-[#991B1B]"
          >
            <span>{tableError}</span>
            <button
              type="button"
              onClick={() => setTableError(null)}
              aria-label="Dismiss error message"
              className="rounded px-2 py-0.5 text-xs font-semibold text-[#991B1B] transition-colors hover:bg-[#FCE3E3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
            >
              Dismiss
            </button>
          </div>
        ) : null}

        {tableStatus ? (
          <div
            role="status"
            aria-live="polite"
            className="mx-6 mt-4 flex items-center justify-between gap-3 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
          >
            <span>{tableStatus}</span>
            <button
              type="button"
              onClick={() => setTableStatus(null)}
              aria-label="Dismiss status message"
              className="rounded px-2 py-0.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            >
              Dismiss
            </button>
          </div>
        ) : null}

        {members.length > 0 ? (
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="team-members-table-caption"
            className="management-table-wrapper focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#7B3FE4]"
          >
            <table className="management-table w-full text-left">
              <caption id="team-members-table-caption" className="sr-only">
                Organization team members and access controls
              </caption>
              <thead>
                <tr className="border-b border-[#EAE8F0] bg-[#FAF9FD] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6C667D]">
                  <th scope="col" className="px-6 py-3.5">
                    Member
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Role
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3.5 text-right">
                    Access
                  </th>
                </tr>
              </thead>
              <tbody>
                {members.map((member) => {
                  const displayName = member.name?.trim() || member.email;
                  const initials = getInitials(member.name, member.email);
                  const isSelf = member.id === currentMembershipId;
                  const isLastActiveOwner =
                    !member.isSuspended &&
                    member.companyRoleIsSystem &&
                    activeSystemOwnerCount <= 1;
                  const isRowBusy = isMutatingRow && busyMemberId === member.id;
                  const selectId = `${formId}-member-role-${member.id}`;

                  return (
                    <tr
                      key={member.id}
                      className={
                        member.isSuspended
                          ? "border-b border-[#F0EEF5] bg-[#FCFBFE] last:border-b-0"
                          : "border-b border-[#F0EEF5] bg-white last:border-b-0"
                      }
                    >
                      <th scope="row" className="px-6 py-4 font-normal">
                        <div className="flex items-center gap-3">
                          <span
                            aria-hidden="true"
                            className={
                              member.isSuspended
                                ? "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#D4D0DE] text-xs font-bold text-[#4F4A60]"
                                : "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#210F37] text-xs font-bold text-white"
                            }
                          >
                            {initials}
                          </span>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={
                                  member.isSuspended
                                    ? "truncate text-sm font-semibold text-[#6C667D]"
                                    : "truncate text-sm font-semibold text-[#1C152B]"
                                }
                              >
                                {displayName}
                              </span>

                              {isSelf ? (
                                <span className="rounded-[2px] bg-[#F3EEFD] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6D28D9]">
                                  You
                                </span>
                              ) : null}

                              {isLastActiveOwner ? (
                                <span className="rounded-[2px] bg-[#FDF1EF] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#B84537]">
                                  Sole Owner
                                </span>
                              ) : null}
                            </div>
                            <p className="truncate text-xs text-[#6C667D]">
                              {member.email}
                            </p>
                          </div>
                        </div>
                      </th>

                      <td className="px-6 py-4 align-middle">
                        <label htmlFor={selectId} className="sr-only">
                          Role for {displayName}
                        </label>
                        <div className="relative inline-flex w-full max-w-[230px] items-center">
                          <select
                            id={selectId}
                            value={member.companyRoleId ?? ""}
                            disabled={isRowBusy || roles.length === 0}
                            aria-busy={isRowBusy && busyAction === "role"}
                            onChange={(event) =>
                              handleRoleChange(member.id, event.target.value)
                            }
                            className="min-h-10 w-full appearance-none rounded-md border border-[#D4D0DE] bg-white py-1.5 pr-9 pl-3 text-sm font-medium text-[#1C152B] transition-colors hover:border-[#8E899E] focus-visible:border-[#7B3FE4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4] disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {!member.companyRoleId ? (
                              <option value="" disabled>
                                Unassigned
                              </option>
                            ) : null}
                            {roles.map((roleOption) => (
                              <option key={roleOption.id} value={roleOption.id}>
                                {roleOption.name}
                                {roleOption.isSystem ? " (System)" : ""}
                              </option>
                            ))}
                          </select>
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 20 20"
                            fill="none"
                            className="pointer-events-none absolute right-2.5 h-4 w-4 text-[#575266]"
                          >
                            <path
                              d="m6 8 4 4 4-4"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </div>
                        {isRowBusy && busyAction === "role" ? (
                          <span className="mt-1 block text-[11px] font-medium text-[#6D28D9]">
                            Updating role...
                          </span>
                        ) : null}
                      </td>

                      <td className="px-6 py-4 align-middle">
                        {member.isSuspended ? (
                          <span className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#FDF2F2] px-2.5 py-1 text-xs font-semibold text-[#991B1B]">
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 rounded-full bg-[#DC6B5D]"
                            />
                            <span>Suspended</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-[2px] bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                            />
                            <span>Active</span>
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4 align-middle md:text-right">
                        {isSelf ? (
                          <span className="inline-flex min-h-9 items-center rounded-[3px] bg-[#F3F2F8] px-3 py-1.5 text-xs font-semibold text-[#6C667D]">
                            Current account
                          </span>
                        ) : member.isSuspended ? (
                          <button
                            type="button"
                            disabled={isRowBusy}
                            aria-busy={isRowBusy && busyAction === "suspend"}
                            onClick={() =>
                              handleSuspensionToggle(member.id, false)
                            }
                            className="inline-flex min-h-9 items-center justify-center rounded-[3px] bg-[#F3EEFD] px-3.5 py-1.5 text-xs font-semibold text-[#6D28D9] transition-colors hover:bg-[#7B3FE4] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4] disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {isRowBusy && busyAction === "suspend"
                              ? "Reactivating..."
                              : "Reactivate"}
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={isRowBusy}
                            aria-busy={isRowBusy && busyAction === "suspend"}
                            onClick={() =>
                              handleSuspensionToggle(member.id, true)
                            }
                            className="inline-flex min-h-9 items-center justify-center rounded-[3px] bg-[#FDF2F2] px-3.5 py-1.5 text-xs font-semibold text-[#991B1B] transition-colors hover:bg-[#FCE3E3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C] disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {isRowBusy && busyAction === "suspend"
                              ? "Suspending..."
                              : "Suspend"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6 text-sm text-[#575266]">
            No team members found in this workspace yet.
          </div>
        )}
      </div>
    </section>
  );
}
