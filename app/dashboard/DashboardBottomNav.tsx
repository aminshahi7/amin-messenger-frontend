"use client";

import Link from "next/link";
import { Suspense } from "react";
import { usePathname } from "next/navigation";
import {
  IconHome,
  IconSettings,
  IconUsers,
} from "@/app/components/icons";

const items = [
  { href: "/dashboard/contacts", label: "Contacts", icon: IconUsers },
  { href: "/dashboard", label: "Home", icon: IconHome },
  { href: "/dashboard/setting", label: "Settings", icon: IconSettings },
];

function BottomNav({ pathname }: { pathname: string | null }) {
  const isActive = (href: string) => {
    if (pathname === null) return false;
    if (href === "/dashboard") {
      return pathname === "/dashboard" || pathname.startsWith("/dashboard/chats");
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const foundIndex = items.findIndex((item) => isActive(item.href));
  const activeIndex = foundIndex >= 0 ? foundIndex : null;

  return (
    <nav
      aria-label="Dashboard navigation"
      className="fixed bottom-[max(0.9rem,env(safe-area-inset-bottom))] left-1/2 z-50 w-[calc(100%-1.5rem)] max-w-sm -translate-x-1/2"
    >
      <div className="glass-strong relative grid grid-cols-3 gap-1 rounded-[1.65rem] border border-line p-1.5 shadow-[var(--shadow-lift)]">
        {activeIndex !== null && (
          <span
            aria-hidden="true"
            className="accent-gradient pointer-events-none absolute bottom-1.5 left-1.5 top-1.5 rounded-[1.2rem] shadow-[var(--shadow-glow)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            style={{
              width: "calc((100% - 1.25rem) / 3)",
              transform: `translateX(calc(${activeIndex} * (100% + 0.25rem)))`,
            }}
          />
        )}

        {items.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
              className={`relative z-10 flex h-14 flex-col items-center justify-center gap-1 rounded-[1.2rem] text-[11px] font-medium transition-colors duration-300 active:scale-95 motion-reduce:transition-none ${
                active ? "text-white" : "text-muted hover:text-ink"
              }`}
            >
              <item.icon className="h-5 w-5" />
              <span className="whitespace-nowrap">{item.label}</span>
            </Link>
          );
        })}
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
