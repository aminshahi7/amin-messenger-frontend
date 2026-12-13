"use client";

import Link from "next/link";
import { Suspense } from "react";
import { usePathname } from "next/navigation";

const iconClassName = "h-6 w-6";
const linkClassName =
  "relative z-10 flex h-14 flex-col items-center justify-center gap-1 rounded-xl text-gray-600 transition-colors duration-300 ease-out hover:text-gray-900 active:scale-95 motion-reduce:transition-none";

function BottomNav({ pathname }: { pathname: string | null }) {
  const isActive = (href: string) =>
    pathname !== null &&
    (pathname === href ||
      (href !== "/dashboard" && pathname.startsWith(`${href}/`)));

  const activeIndex = isActive("/dashboard/contacts")
    ? 0
    : isActive("/dashboard")
      ? 1
      : isActive("/dashboard/setting")
        ? 2
        : null;

  const activeClassName = (href: string) =>
    isActive(href) ? "font-medium text-gray-900" : "";

  return (
    <nav
      aria-label="Dashboard-Navigation"
      className="fixed bottom-3 left-1/2 z-50 w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 rounded-2xl border border-gray-200 bg-white/95 p-2 shadow-lg backdrop-blur"
    >
      <div className="relative grid grid-cols-3 gap-2">
        {activeIndex !== null && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 rounded-xl bg-gray-200 shadow-sm transition-transform duration-300 ease-in-out motion-reduce:transition-none"
            style={{
              width: "calc((100% - 1rem) / 3)",
              transform: `translateX(calc(${activeIndex * 100}% + ${activeIndex * 0.5}rem))`,
            }}
          />
        )}
        <Link
          href="/dashboard/contacts"
          aria-label="Kontakte"
          aria-current={isActive("/dashboard/contacts") ? "page" : undefined}
          className={`${linkClassName} ${activeClassName("/dashboard/contacts")}`}
        >
          <svg
            aria-hidden="true"
            className={iconClassName}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m12 0v-2a4 4 0 0 0-3-3.87M14 3.13a4 4 0 0 1 0 7.75M14 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"
            />
          </svg>
          <span className="whitespace-nowrap text-[11px]">Kontakte</span>
        </Link>

        <Link
          href="/dashboard"
          aria-label="Home"
          aria-current={isActive("/dashboard") ? "page" : undefined}
          className={`${linkClassName} ${activeClassName("/dashboard")}`}
        >
          <svg
            aria-hidden="true"
            className={iconClassName}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m3 10 9-7 9 7M5 9v11h5v-6h4v6h5V9"
            />
          </svg>
          <span className="whitespace-nowrap text-[11px]">Home</span>
        </Link>

        <Link
          href="/dashboard/setting"
          aria-label="Einstellungen"
          aria-current={isActive("/dashboard/setting") ? "page" : undefined}
          className={`${linkClassName} ${activeClassName("/dashboard/setting")}`}
        >
          <svg
            aria-hidden="true"
            className={iconClassName}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9.5 3.5h5l.6 2.1a7 7 0 0 1 1.6.9l2-.7 2.5 4.3-1.5 1.5a7 7 0 0 1 0 1.8l1.5 1.5-2.5 4.3-2-.7a7 7 0 0 1-1.6.9l-.6 2.1h-5l-.6-2.1a7 7 0 0 1-1.6-.9l-2 .7-2.5-4.3 1.5-1.5a7 7 0 0 1 0-1.8l-1.5-1.5 2.5-4.3 2 .7a7 7 0 0 1 1.6-.9l.6-2.1Z"
            />
            <circle cx="12" cy="12.5" r="2.5" />
          </svg>
          <span className="whitespace-nowrap text-[11px]">Einstellungen</span>
        </Link>
      </div>
    </nav>
  );
}

function ActiveBottomNav() {
  const pathname = usePathname();
  return <BottomNav pathname={pathname} />;
}

export default function DashboardBottomNav() {
  return (
    <Suspense fallback={<BottomNav pathname={null} />}>
      <ActiveBottomNav />
    </Suspense>
  );
}
