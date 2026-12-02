"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import {
  createCompanyRole,
  updateCompanyRole,
  type ManagementActionResult,
} from "@/app/(dashboard)/management/actions";
import {
  PERMISSION_DEFINITIONS,
  type PermissionFlag,
  type RolePermissionFlags,
} from "@/lib/permission-definitions";

export interface ManagedCompanyRole extends RolePermissionFlags {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  isSystem: boolean;
  memberCount: number;
}

function previewSlug(name: string): string {
  const normalized = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

  return normalized || "custom-role";
}

function validateRoleName(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return "Enter a role name.";
  if (trimmed.length < 2) return "Role name must be at least 2 characters.";
  if (trimmed.length > 60) return "Role name must be 60 characters or fewer.";
  return undefined;
}

function validateDescription(value: string): string | undefined {
  if (value.trim().length > 240) {
    return "Description must be 240 characters or fewer.";
  }
  return undefined;
}

function getInitialFlags(role: ManagedCompanyRole | null): RolePermissionFlags {
  return {
    canManageCompany: role?.canManageCompany ?? false,
    canManageRoles: role?.canManageRoles ?? false,
    canManageMembers: role?.canManageMembers ?? false,
    canManageProjects: role?.canManageProjects ?? false,
    canManageDocs: role?.canManageDocs ?? false,
    canViewAllRestricted: role?.canViewAllRestricted ?? false,
  };
}

const INITIAL_ACTION_STATE: ManagementActionResult = { ok: false };

function RoleModalForm({
  role,
  isCurrentUserRole,
  titleId,
  onClose,
  onSuccess,
}: {
  role: ManagedCompanyRole | null;
  isCurrentUserRole: boolean;
  titleId: string;
  onClose: () => void;
  onSuccess: (message: string) => void;
}) {
  const isEdit = role !== null;
  const formId = useId();
  const [name, setName] = useState(role?.name ?? "");
  const [description, setDescription] = useState(role?.description ?? "");
  const [flags, setFlags] = useState<RolePermissionFlags>(() =>
    getInitialFlags(role)
  );
  const [clientErrors, setClientErrors] = useState<{
    name?: string;
    description?: string;
  }>({});

  const nameInputRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);

  const [state, formAction, isPending] = useActionState(
    async (_prevState: ManagementActionResult, formData: FormData) => {
      const result = role
        ? await updateCompanyRole(role.id, formData)
        : await createCompanyRole(formData);

      if (result.ok) {
        onSuccess(
          result.message ?? (role ? "Role updated." : "Custom role created.")
        );
      } else if (result.fieldErrors) {
        if (result.fieldErrors.name) {
          nameInputRef.current?.focus();
        } else if (result.fieldErrors.description) {
          descriptionRef.current?.focus();
        }
      }

      return result;
    },
    INITIAL_ACTION_STATE
  );

  const nameError = clientErrors.name ?? state.fieldErrors?.name;
  const descriptionError =
    clientErrors.description ?? state.fieldErrors?.description;

  const activePermissionCount = Object.values(flags).filter(Boolean).length;

  function toggleFlag(flag: PermissionFlag) {
    if (isCurrentUserRole && flag === "canManageRoles") {
      return;
    }
    setFlags((prev) => ({
      ...prev,
      [flag]: !prev[flag],
    }));
  }

  function setAllFlags(enabled: boolean) {
    setFlags({
      canManageCompany: enabled,
      canManageRoles: isCurrentUserRole ? true : enabled,
      canManageMembers: enabled,
      canManageProjects: enabled,
      canManageDocs: enabled,
      canViewAllRestricted: enabled,
    });
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    if (isPending) {
      event.preventDefault();
      return;
    }

    const nextErrors = {
      name: validateRoleName(name),
      description: validateDescription(description),
    };

    if (nextErrors.name || nextErrors.description) {
      event.preventDefault();
      setClientErrors(nextErrors);
      if (nextErrors.name) {
        nameInputRef.current?.focus();
      } else if (nextErrors.description) {
        descriptionRef.current?.focus();
      }
      return;
    }

    setClientErrors({});
  }

  return (
    <div className="flex max-h-[88vh] flex-col overflow-hidden bg-white">
      <div aria-hidden="true" className="h-1.5 w-full shrink-0 bg-[#DC6B5D]" />

      {/* Modal Header */}
      <div className="flex items-start justify-between gap-4 bg-[#210F37] px-6 py-5 text-white">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FFB5AA]">
            {isEdit ? `Editing · ${role.slug}` : "Custom Role"}
          </p>
          <h1
            id={titleId}
            className="mt-1 text-xl font-bold tracking-tight text-white"
          >
            {isEdit ? `Edit ${role.name}` : "Create Custom Role"}
          </h1>
        </div>

        <button
          type="button"
          onClick={onClose}
          disabled={isPending}
          aria-label="Close modal"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-white/10 text-[#D7CFE8] transition-colors hover:bg-white/20 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B4FE] disabled:opacity-50"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            className="h-4.5 w-4.5"
          >
            <path
              d="M5.5 5.5 14.5 14.5M14.5 5.5 5.5 14.5"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>

      {/* Modal Form Body */}
      <form
        aria-labelledby={titleId}
        action={formAction}
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-1 flex-col overflow-y-auto"
      >
        <div className="flex flex-col gap-5 p-6">
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor={`${formId}-name`}
                className="text-xs font-semibold text-[#2E2740]"
              >
                Role name <span aria-hidden="true">*</span>
              </label>
              {!isEdit ? (
                <span className="rounded-[2px] bg-[#F3F2F8] px-2 py-0.5 font-mono text-[11px] font-medium text-[#575266]">
                  slug: {previewSlug(name)}
                </span>
              ) : null}
            </div>
            <input
              ref={nameInputRef}
              id={`${formId}-name`}
              name="name"
              type="text"
              required
              autoFocus
              minLength={2}
              maxLength={60}
              enterKeyHint="next"
              value={name}
              onChange={(event) => {
                const nextValue = event.target.value;
                setName(nextValue);
                if (clientErrors.name && !validateRoleName(nextValue)) {
                  setClientErrors((prev) => ({ ...prev, name: undefined }));
                }
              }}
              onBlur={() => {
                setClientErrors((prev) => ({
                  ...prev,
                  name: validateRoleName(name),
                }));
              }}
              aria-invalid={Boolean(nameError)}
              aria-describedby={nameError ? `${formId}-name-error` : undefined}
              placeholder="e.g. QA Lead, Security Reviewer, Operations"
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

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={`${formId}-description`}
                className="text-xs font-semibold text-[#2E2740]"
              >
                Description
              </label>
              <span className="text-[11px] tabular-nums text-[#6C667D]">
                {description.trim().length}/240
              </span>
            </div>
            <textarea
              ref={descriptionRef}
              id={`${formId}-description`}
              name="description"
              rows={2}
              maxLength={240}
              value={description}
              onChange={(event) => {
                const nextValue = event.target.value;
                setDescription(nextValue);
                if (
                  clientErrors.description &&
                  !validateDescription(nextValue)
                ) {
                  setClientErrors((prev) => ({
                    ...prev,
                    description: undefined,
                  }));
                }
              }}
              onBlur={() => {
                setClientErrors((prev) => ({
                  ...prev,
                  description: validateDescription(description),
                }));
              }}
              aria-invalid={Boolean(descriptionError)}
              aria-describedby={
                descriptionError ? `${formId}-description-error` : undefined
              }
              placeholder="Summarize what members with this role are responsible for."
              className="min-h-20 w-full rounded-md border border-[#8E899E] bg-white px-3.5 py-2.5 text-base text-[#1C152B] placeholder:text-[#787288] transition-colors focus-visible:border-[#7B3FE4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4] aria-invalid:border-[#C53030]"
            />
            {descriptionError ? (
              <p
                id={`${formId}-description-error`}
                className="text-xs font-medium text-[#B91C1C]"
              >
                {descriptionError}
              </p>
            ) : null}
          </div>

          <fieldset className="flex flex-col gap-3">
            <legend className="text-xs font-semibold uppercase tracking-[0.1em] text-[#2E2740]">
              Permissions ({activePermissionCount} of{" "}
              {PERMISSION_DEFINITIONS.length} active)
            </legend>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-[#575266]">
                Select the workspace capabilities granted to members with this
                role.
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAllFlags(true)}
                  className="rounded px-2 py-0.5 text-xs font-semibold text-[#6D28D9] transition-colors hover:bg-[#F3EEFD] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4]"
                >
                  Select all
                </button>
                <span aria-hidden="true" className="text-[#C8C3D6]">
                  /
                </span>
                <button
                  type="button"
                  onClick={() => setAllFlags(false)}
                  className="rounded px-2 py-0.5 text-xs font-semibold text-[#575266] transition-colors hover:bg-[#F3F2F8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4]"
                >
                  Clear all
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {PERMISSION_DEFINITIONS.map((permission) => {
                const checkboxId = `${formId}-${permission.flag}`;
                const checked = flags[permission.flag];
                const isLockedSelfPermission =
                  isCurrentUserRole && permission.flag === "canManageRoles";

                return (
                  <div
                    key={permission.flag}
                    className={
                      checked
                        ? "flex items-start gap-3 rounded-md border border-[#7B3FE4]/45 bg-[#FAF8FF] p-3.5 transition-colors"
                        : "flex items-start gap-3 rounded-md border border-[#EAE8F0] bg-[#FCFCFE] p-3.5 transition-colors hover:border-[#D4D0DE]"
                    }
                  >
                    <input
                      id={checkboxId}
                      name={permission.flag}
                      type="checkbox"
                      checked={checked}
                      aria-disabled={isLockedSelfPermission || undefined}
                      onChange={() => toggleFlag(permission.flag)}
                      aria-describedby={`${checkboxId}-desc`}
                      className="mt-0.5 h-4.5 w-4.5 shrink-0 cursor-pointer rounded border-[#8E899E] accent-[#7B3FE4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4] aria-disabled:cursor-not-allowed aria-disabled:opacity-70"
                    />
                    <label
                      htmlFor={checkboxId}
                      className={
                        isLockedSelfPermission
                          ? "flex flex-1 cursor-not-allowed flex-col gap-0.5"
                          : "flex flex-1 cursor-pointer flex-col gap-0.5"
                      }
                    >
                      <span className="text-sm font-semibold text-[#1C152B]">
                        {permission.label}
                      </span>
                      <span
                        id={`${checkboxId}-desc`}
                        className="text-xs leading-relaxed text-[#575266]"
                      >
                        {permission.description}
                        {isLockedSelfPermission
                          ? " Required on your active role."
                          : ""}
                      </span>
                    </label>
                  </div>
                );
              })}
            </div>
          </fieldset>

          {state.error ? (
            <p
              role="alert"
              className="rounded-md border border-[#F5C2C0] bg-[#FDF2F2] px-3.5 py-2.5 text-sm font-medium text-[#991B1B]"
            >
              {state.error}
            </p>
          ) : null}
        </div>

        {/* Sticky Modal Footer */}
        <div className="mt-auto flex flex-wrap items-center justify-end gap-3 border-t border-[#EAE8F0] bg-[#F8F8FA] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="inline-flex min-h-10 items-center justify-center rounded-[3px] bg-white px-4 py-2 text-sm font-semibold text-[#1C152B] ring-1 ring-[#D4D0DE] transition-colors hover:bg-[#F2F0F7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4] disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            aria-busy={isPending}
            className="inline-flex min-h-10 items-center justify-center rounded-[3px] bg-[#7B3FE4] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#6A2FD3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4] disabled:cursor-not-allowed disabled:opacity-65"
          >
            {isPending
              ? isEdit
                ? "Saving role..."
                : "Creating role..."
              : isEdit
                ? "Save Changes"
                : "Create Role"}
          </button>
        </div>
      </form>
    </div>
  );
}

export function RoleFormModal({
  open,
  sessionKey,
  role,
  isCurrentUserRole,
  onClose,
  onSuccess,
}: {
  open: boolean;
  sessionKey: number;
  role: ManagedCompanyRole | null;
  isCurrentUserRole: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Fallback for browsers without native <dialog closedby="any"> light-dismiss (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (
      typeof HTMLDialogElement === "undefined" ||
      "closedBy" in HTMLDialogElement.prototype
    ) {
      return;
    }

    const isOutside = (event: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    let pressedOutside = false;

    const handlePointerDown = (event: PointerEvent) => {
      pressedOutside = isOutside(event);
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (pressedOutside && isOutside(event) && dialog.open) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);

    return () => {
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={() => {
        if (dialogRef.current) {
          dialogRef.current.returnValue = "";
        }
        onClose();
      }}
      {...({ closedby: "any" } as Record<string, string>)}
      className="m-auto w-[min(94vw,42rem)] max-w-none overflow-hidden rounded-[6px] border-0 bg-white p-0 text-[#1C152B] shadow-[0_28px_64px_rgba(33,15,55,0.28)]"
    >
      {open ? (
        <RoleModalForm
          key={`${role?.id ?? "create"}-${sessionKey}`}
          role={role}
          isCurrentUserRole={isCurrentUserRole}
          titleId={titleId}
          onClose={() => dialogRef.current?.close()}
          onSuccess={(message) => {
            dialogRef.current?.close();
            onSuccess(message);
          }}
        />
      ) : null}
    </dialog>
  );
}
