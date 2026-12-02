"use client";

import { useState, useTransition } from "react";
import { deleteCompanyRole } from "@/app/(dashboard)/management/actions";
import {
  PERMISSION_DEFINITIONS,
  type PermissionTone,
} from "@/lib/permission-definitions";
import {
  RoleFormModal,
  type ManagedCompanyRole,
} from "@/components/management/role-form-modal";

function getPermissionBadgeClass(tone: PermissionTone): string {
  switch (tone) {
    case "governance":
      return "rounded-[2px] bg-[#F3EEFD] px-2.5 py-0.5 text-xs font-semibold text-[#6D28D9]";
    case "security":
      return "rounded-[2px] bg-[#FDF1EF] px-2.5 py-0.5 text-xs font-semibold text-[#B84537]";
    case "workspace":
    default:
      return "rounded-[2px] bg-[#F3F2F8] px-2.5 py-0.5 text-xs font-medium text-[#2E2740]";
  }
}

export function RolesManager({
  roles,
  currentUserRoleId,
  totalMembers,
}: {
  roles: ManagedCompanyRole[];
  currentUserRoleId: string;
  totalMembers: number;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalSession, setModalSession] = useState(0);
  const [editingRole, setEditingRole] = useState<ManagedCompanyRole | null>(
    null
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingRoleId, setDeletingRoleId] = useState<string | null>(null);
  const [roleErrors, setRoleErrors] = useState<Record<string, string>>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isDeletePending, startDeleteTransition] = useTransition();

  function openCreateModal() {
    setStatusMessage(null);
    setEditingRole(null);
    setModalSession((prev) => prev + 1);
    setModalOpen(true);
  }

  function openEditModal(role: ManagedCompanyRole) {
    setStatusMessage(null);
    setConfirmDeleteId(null);
    setEditingRole(role);
    setModalSession((prev) => prev + 1);
    setModalOpen(true);
  }

  function executeDelete(roleId: string) {
    setStatusMessage(null);
    setDeletingRoleId(roleId);
    setRoleErrors((prev) => {
      const next = { ...prev };
      delete next[roleId];
      return next;
    });

    startDeleteTransition(async () => {
      const result = await deleteCompanyRole(roleId);
      setDeletingRoleId(null);

      if (result.ok) {
        setConfirmDeleteId(null);
        setStatusMessage(result.message ?? "Role deleted.");
      } else {
        setConfirmDeleteId(null);
        setRoleErrors((prev) => ({
          ...prev,
          [roleId]: result.error ?? "Unable to delete this role.",
        }));
      }
    });
  }

  return (
    <section
      id="roles-permissions"
      aria-labelledby="roles-permissions-heading"
      className="w-full flex-1 px-6 pt-6 pb-12 sm:px-10 lg:px-12"
    >
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6D28D9]">
            Access Control
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h2
              id="roles-permissions-heading"
              className="text-xl font-bold tracking-tight text-[#1C152B]"
            >
              Roles &amp; Permissions
            </h2>
            <span className="rounded-[2px] bg-white px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[#575266]">
              {roles.length} {roles.length === 1 ? "role" : "roles"} &middot;{" "}
              {totalMembers} {totalMembers === 1 ? "member" : "members"}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-[3px] bg-[#7B3FE4] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#6A2FD3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4]"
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
          <span>Create Custom Role</span>
        </button>
      </div>

      {statusMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="mb-4 flex items-center justify-between gap-3 rounded-[3px] border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
        >
          <span>{statusMessage}</span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            aria-label="Dismiss status message"
            className="rounded px-2 py-0.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {roles.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {roles.map((role, index) => {
            const activePermissions = PERMISSION_DEFINITIONS.filter(
              (permission) => role[permission.flag]
            );
            const isCurrentUserRole = role.id === currentUserRoleId;
            const roleError = roleErrors[role.id];
            const isConfirmingDelete = confirmDeleteId === role.id;
            const isDeletingThis =
              isDeletePending && deletingRoleId === role.id;
            const useSoftLilacHeader = !role.isSystem && index % 2 === 0;

            return (
              <article
                key={role.id}
                className="flex flex-col justify-between overflow-hidden rounded-[3px] bg-white"
              >
                {/* Editorial card top strip matching DevHub dashboard */}
                <div
                  className={
                    role.isSystem
                      ? "relative flex items-center justify-between gap-3 overflow-hidden bg-[#210F37] px-5 py-3.5 text-white"
                      : useSoftLilacHeader
                        ? "relative flex items-center justify-between gap-3 overflow-hidden bg-[#F3EEFD] px-5 py-3.5 text-[#210F37]"
                        : "relative flex items-center justify-between gap-3 overflow-hidden bg-[#FDF1EF] px-5 py-3.5 text-[#210F37]"
                  }
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 180 64"
                    fill="none"
                    className="pointer-events-none absolute top-0 right-0 h-full w-36 opacity-25"
                  >
                    <circle
                      cx="148"
                      cy="30"
                      r="36"
                      fill={
                        role.isSystem
                          ? "#7B3FE4"
                          : useSoftLilacHeader
                            ? "#7B3FE4"
                            : "#DC6B5D"
                      }
                    />
                    <circle
                      cx="104"
                      cy="56"
                      r="22"
                      fill={role.isSystem ? "#DC6B5D" : "#210F37"}
                    />
                  </svg>

                  <div className="relative z-10 flex min-w-0 items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="flex shrink-0 items-center gap-1.5"
                    >
                      <span className="h-2 w-2 rounded-full bg-[#DC6B5D]" />
                      <span className="h-2 w-2 rounded-full bg-[#7B3FE4]" />
                      <span
                        className={
                          role.isSystem
                            ? "h-2 w-2 rounded-full bg-white/70"
                            : "h-2 w-2 rounded-full bg-[#210F37]"
                        }
                      />
                    </span>
                    <span
                      className={
                        role.isSystem
                          ? "truncate font-mono text-xs font-medium text-[#D7CFE8]"
                          : "truncate font-mono text-xs font-medium text-[#575266]"
                      }
                    >
                      {role.slug}
                    </span>
                  </div>

                  <div className="relative z-10 flex shrink-0 items-center gap-1.5">
                    {isCurrentUserRole ? (
                      <span
                        className={
                          role.isSystem
                            ? "rounded-[2px] bg-white/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-white"
                            : "rounded-[2px] bg-[#210F37] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-white"
                        }
                      >
                        Your Role
                      </span>
                    ) : null}

                    {role.isSystem ? (
                      <span className="inline-flex items-center gap-1 rounded-[2px] bg-[#DC6B5D]/25 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#FFC4BC]">
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 16 16"
                          fill="none"
                          className="h-3 w-3 shrink-0"
                        >
                          <path
                            d="M5 7V5.25a3 3 0 1 1 6 0V7m-7.25 0h8.5c.414 0 .75.336.75.75v5.5a.75.75 0 0 1-.75.75h-8.5a.75.75 0 0 1-.75-.75v-5.5c0-.414.336-.75.75-.75Z"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span>System</span>
                      </span>
                    ) : (
                      <span className="rounded-[2px] bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#210F37]">
                        Editable
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <h3 className="text-lg font-bold tracking-tight text-[#1C152B]">
                        {role.name}
                      </h3>

                      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#F3F2F8] px-3 py-1 text-xs font-semibold tabular-nums text-[#2E2740]">
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 16 16"
                          fill="none"
                          className="h-3.5 w-3.5 text-[#6D28D9]"
                        >
                          <path
                            d="M10.75 13v-.667a2.667 2.667 0 0 0-2.667-2.666H4.917A2.667 2.667 0 0 0 2.25 12.333V13m8.833-9.913a2.333 2.333 0 0 1 0 4.52M13.75 13v-.667a2.667 2.667 0 0 0-2-2.58M8.833 5.333a2.333 2.333 0 1 1-4.666 0 2.333 2.333 0 0 1 4.666 0Z"
                            stroke="currentColor"
                            strokeWidth="1.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span>
                          {role.memberCount}{" "}
                          {role.memberCount === 1 ? "member" : "members"}
                        </span>
                      </span>
                    </div>

                    <p className="mt-2 text-sm leading-relaxed text-[#575266]">
                      {role.description ??
                        "No description provided for this role."}
                    </p>

                    <div className="mt-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6C667D]">
                        Active Permissions ({activePermissions.length}/
                        {PERMISSION_DEFINITIONS.length})
                      </p>

                      {activePermissions.length > 0 ? (
                        <ul className="mt-2 flex flex-wrap gap-1.5">
                          {activePermissions.map((permission) => (
                            <li
                              key={permission.flag}
                              className={getPermissionBadgeClass(
                                permission.tone
                              )}
                            >
                              {permission.label}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-2 inline-flex rounded-[2px] bg-[#F3F2F8] px-2.5 py-0.5 text-xs font-medium text-[#575266]">
                          Standard Staff Access (All-Staff Docs)
                        </p>
                      )}
                    </div>

                    {roleError ? (
                      <p
                        role="alert"
                        className="mt-4 rounded-md border border-[#F5C2C0] bg-[#FDF2F2] px-3.5 py-2.5 text-xs font-medium leading-relaxed text-[#991B1B]"
                      >
                        {roleError}
                      </p>
                    ) : null}
                  </div>

                  {/* Card Footer */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F0EEF5] pt-4">
                    {role.isSystem ? (
                      <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6C667D]">
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 16 16"
                          fill="none"
                          className="h-3.5 w-3.5 shrink-0 text-[#B84537]"
                        >
                          <path
                            d="M5 7V5.25a3 3 0 1 1 6 0V7m-7.25 0h8.5c.414 0 .75.336.75.75v5.5a.75.75 0 0 1-.75.75h-8.5a.75.75 0 0 1-.75-.75v-5.5c0-.414.336-.75.75-.75Z"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span>
                          Protected system role &mdash; cannot be edited or
                          deleted
                        </span>
                      </p>
                    ) : isConfirmingDelete ? (
                      <div className="flex w-full flex-wrap items-center justify-between gap-2.5">
                        <p className="text-xs font-semibold text-[#991B1B]">
                          Delete &ldquo;{role.name}&rdquo;?
                        </p>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isDeletingThis}
                            onClick={() => executeDelete(role.id)}
                            className="inline-flex min-h-9 items-center justify-center rounded-[3px] bg-[#B91C1C] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#991B1B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C] disabled:opacity-65"
                          >
                            {isDeletingThis ? "Deleting..." : "Confirm Delete"}
                          </button>
                          <button
                            type="button"
                            disabled={isDeletingThis}
                            onClick={() => setConfirmDeleteId(null)}
                            className="inline-flex min-h-9 items-center justify-center rounded-[3px] bg-[#F2F0F7] px-3.5 py-1.5 text-xs font-semibold text-[#1C152B] transition-colors hover:bg-[#E7E3F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4] disabled:opacity-65"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex w-full flex-wrap items-center justify-between gap-2.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(role)}
                          disabled={isDeletingThis}
                          className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-[3px] bg-[#F2F0F7] px-3.5 py-1.5 text-xs font-semibold text-[#1C152B] transition-colors hover:bg-[#E7E3F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B3FE4] disabled:opacity-60"
                        >
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 16 16"
                            fill="none"
                            className="h-3.5 w-3.5 shrink-0"
                          >
                            <path
                              d="M11.333 2.667a1.886 1.886 0 0 1 2.667 2.666L5.667 13.667 2 14.333l.667-3.666 8.666-8Z"
                              stroke="currentColor"
                              strokeWidth="1.4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                          <span>Edit Role</span>
                        </button>

                        <button
                          type="button"
                          disabled={isDeletingThis}
                          aria-busy={isDeletingThis}
                          onClick={() => {
                            if (role.memberCount > 0) {
                              executeDelete(role.id);
                            } else {
                              setRoleErrors((prev) => {
                                const next = { ...prev };
                                delete next[role.id];
                                return next;
                              });
                              setConfirmDeleteId(role.id);
                            }
                          }}
                          className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-[3px] bg-[#FDF2F2] px-3.5 py-1.5 text-xs font-semibold text-[#991B1B] transition-colors hover:bg-[#FCE3E3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C] disabled:opacity-60"
                        >
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 16 16"
                            fill="none"
                            className="h-3.5 w-3.5 shrink-0"
                          >
                            <path
                              d="M2.667 4.667h10.666M6 4.667V3.333c0-.368.299-.666.667-.666h2.666c.368 0 .667.298.667.666v1.334m1.333 0-.48 7.674a1.333 1.333 0 0 1-1.33 1.259H6.477a1.333 1.333 0 0 1-1.33-1.259l-.48-7.674"
                              stroke="currentColor"
                              strokeWidth="1.4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                          <span>{isDeletingThis ? "Checking..." : "Delete"}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-[3px] bg-white p-6 text-sm text-[#575266]">
          No roles configured yet. Create your first custom role to define
          workspace permissions.
        </div>
      )}

      <RoleFormModal
        open={modalOpen}
        sessionKey={modalSession}
        role={editingRole}
        isCurrentUserRole={editingRole?.id === currentUserRoleId}
        onClose={() => setModalOpen(false)}
        onSuccess={(message) => {
          setModalOpen(false);
          setStatusMessage(message);
        }}
      />
    </section>
  );
}
