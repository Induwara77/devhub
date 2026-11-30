"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  {
    href: "/",
    label: "Overview",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className="h-4.5 w-4.5 shrink-0"
      >
        <rect
          x="3"
          y="3"
          width="7.5"
          height="7.5"
          rx="1.5"
          stroke="currentColor"
          strokeWidth="1.9"
        />
        <rect
          x="13.5"
          y="3"
          width="7.5"
          height="7.5"
          rx="1.5"
          stroke="currentColor"
          strokeWidth="1.9"
        />
        <rect
          x="3"
          y="13.5"
          width="7.5"
          height="7.5"
          rx="1.5"
          stroke="currentColor"
          strokeWidth="1.9"
        />
        <rect
          x="13.5"
          y="13.5"
          width="7.5"
          height="7.5"
          rx="1.5"
          stroke="currentColor"
          strokeWidth="1.9"
        />
      </svg>
    ),
  },
  {
    href: "/projects",
    label: "Project Map",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className="h-4.5 w-4.5 shrink-0"
      >
        <path
          d="M3.75 7.5A2.25 2.25 0 0 1 6 5.25h4.243a2.25 2.25 0 0 1 1.59.659l1.008 1.007a2.25 2.25 0 0 0 1.59.659H18A2.25 2.25 0 0 1 20.25 9.825v7.925A2.25 2.25 0 0 1 18 20H6a2.25 2.25 0 0 1-2.25-2.25V7.5Z"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    href: "/docs",
    label: "Knowledge Base",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className="h-4.5 w-4.5 shrink-0"
      >
        <path
          d="M12 6.25c-1.85-1.35-4.45-1.75-7.25-1.25a.75.75 0 0 0-.625.74v11.52a.75.75 0 0 0 .88.74c2.55-.45 4.95-.05 6.995 1.25m0-13c1.85-1.35 4.45-1.75 7.25-1.25a.75.75 0 0 1 .625.74v11.52a.75.75 0 0 1-.88.74c-2.55-.45-4.95-.05-6.995 1.25m0-13v13"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    href: "/settings",
    label: "Settings",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className="h-4.5 w-4.5 shrink-0"
      >
        <path
          d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"
          stroke="currentColor"
          strokeWidth="1.9"
        />
        <path
          d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 .92-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51.92H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
] as const;

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SidebarNav({
  orientation = "vertical",
  ariaLabel = "Primary",
}: {
  orientation?: "vertical" | "horizontal";
  ariaLabel?: string;
}) {
  const pathname = usePathname();

  if (orientation === "horizontal") {
    return (
      <nav aria-label={ariaLabel} className="overflow-x-auto">
        <ul className="flex items-center gap-1.5">
          {NAV_ITEMS.map((item) => {
            const active = isRouteActive(pathname, item.href);
            return (
              <li key={item.href} className="shrink-0">
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={
                    active
                      ? "inline-flex min-h-9 items-center gap-2 rounded-lg bg-[#7B3FE4] px-3 py-1.5 text-sm font-semibold text-white shadow-[0_4px_12px_rgba(123,63,228,0.35)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B4FE]"
                      : "inline-flex min-h-9 items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-[#D7CFE8] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B4FE]"
                  }
                >
                  <span className={active ? "text-white" : "text-[#B6A9D1]"}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  return (
    <nav aria-label={ariaLabel} className="relative z-10 flex-1 px-3.5 py-5">
      <p className="mb-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-[#A99BC8]">
        Workspace
      </p>
      <ul className="flex flex-col gap-1.5">
        {NAV_ITEMS.map((item) => {
          const active = isRouteActive(pathname, item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "flex min-h-10.5 items-center gap-3 rounded-lg bg-[#7B3FE4] px-3 py-2 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(123,63,228,0.38)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B4FE]"
                    : "flex min-h-10.5 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-[#D7CFE8] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B4FE]"
                }
              >
                <span className={active ? "text-white" : "text-[#B6A9D1]"}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
