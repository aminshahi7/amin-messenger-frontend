"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import PageHeader from "@/app/components/PageHeader";
import { useDashboardTheme } from "../DashboardThemeProvider";
import {
  IconChat,
  IconCheck,
  IconChevronRight,
  IconMoon,
  IconPalette,
  IconSun,
  IconUser,
  IconUsers,
} from "@/app/components/icons";

const quickLinks = [
  {
    href: "/dashboard/profile",
    label: "Profile",
    description: "Personal details & photo",
    icon: IconUser,
  },
  {
    href: "/dashboard/contacts",
    label: "Contacts",
    description: "People you can chat with",
    icon: IconUsers,
  },
  {
    href: "/dashboard/chats",
    label: "Chats",
    description: "Jump back into your inbox",
    icon: IconChat,
  },
];

export default function SettingPage() {
  const router = useRouter();
  const { theme, setTheme } = useDashboardTheme();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const checkAuth = async () => {
      try {
        const response = await fetch("https://amin-messenger-backend-1-1.onrender.com/auth/check", {
          method: "GET",
          credentials: "include",
        });

        if (response.ok) {
          return;
        } else {
          router.replace("/login");
        }
      } catch (error) {
        console.log("Authentication error:", error);
        router.replace("/login");
      } finally {
        if (active) setLoading(false);
      }
    };

    void checkAuth();

    return () => {
      active = false;
    };
  }, [router]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-3xl flex-1 px-4 pb-32 pt-6 sm:px-6 sm:pt-8">
        <div className="mb-8 space-y-3" aria-hidden="true">
          <div className="skeleton h-3 w-24" />
          <div className="skeleton h-9 w-48" />
          <div className="skeleton h-3.5 w-72 max-w-full" />
        </div>
        <div
          className="rounded-[2rem] border border-line bg-surface/80 p-6 sm:p-8"
          aria-hidden="true"
        >
          <div className="flex items-center gap-4">
            <div className="skeleton h-12 w-12 shrink-0 rounded-2xl" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-4 w-32" />
              <div className="skeleton h-3 w-56 max-w-full" />
            </div>
          </div>
          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            <div className="skeleton h-56 w-full rounded-2xl" />
            <div className="skeleton h-56 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-4 pb-32 pt-6 sm:px-6 sm:pt-8">
      <PageHeader
        eyebrow="Preferences"
        title="Settings"
        description="Personalize how Amin Messenger looks on this device."
      />

      <section
        aria-labelledby="appearance-heading"
        className="rounded-[2rem] border border-line bg-surface/85 p-6 shadow-[var(--shadow-soft)] backdrop-blur-xl sm:p-8"
      >
        <div className="flex items-start gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent-ink">
            <IconPalette className="h-5 w-5" />
          </span>
          <div>
            <h2 id="appearance-heading" className="text-lg font-semibold text-ink">
              Appearance
            </h2>
            <p className="mt-1 text-sm leading-6 text-muted">
              Choose a light or dark theme. Your preference is saved on this device.
            </p>
          </div>
        </div>

        <fieldset className="mt-7 grid gap-4 sm:grid-cols-2">
          <legend className="sr-only">Color theme</legend>

          {/* Light mode */}
          <button
            type="button"
            aria-pressed={theme === "light"}
            onClick={() => setTheme("light")}
            className={`group rounded-2xl border p-4 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/25 ${
              theme === "light"
                ? "border-accent/60 bg-accent-soft shadow-[var(--shadow-lift)] ring-2 ring-accent/50"
                : "border-line bg-surface-2/40 hover:-translate-y-0.5 hover:border-line-strong hover:bg-surface-2"
            }`}
          >
            <span className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2.5">
                <span
                  className={`grid h-8 w-8 place-items-center rounded-lg transition-colors ${
                    theme === "light"
                      ? "accent-gradient text-white shadow-[var(--shadow-glow)]"
                      : "bg-surface text-muted"
                  }`}
                >
                  <IconSun className="h-4 w-4" />
                </span>
                <span className="text-sm font-semibold text-ink">Light mode</span>
              </span>
              <span
                aria-hidden="true"
                className={`grid h-5 w-5 place-items-center rounded-full border transition-colors ${
                  theme === "light"
                    ? "accent-gradient border-transparent text-white"
                    : "border-line-strong bg-surface text-transparent"
                }`}
              >
                <IconCheck className="h-3 w-3" />
              </span>
            </span>

            <span
              aria-hidden="true"
              className="mt-4 block overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
            >
              <span className="flex h-5 items-center gap-1 border-b border-slate-100 bg-slate-50 px-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate-200" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate-200" />
              </span>
              <span className="flex h-24">
                <span className="flex w-10 flex-col gap-1.5 border-r border-slate-100 bg-slate-50 p-2">
                  <span className="h-1.5 w-full rounded-full bg-indigo-400" />
                  <span className="h-1.5 w-full rounded-full bg-slate-200" />
                  <span className="h-1.5 w-3/4 rounded-full bg-slate-200" />
                </span>
                <span className="flex flex-1 flex-col justify-center gap-1.5 p-2.5">
                  <span className="h-2.5 w-2/3 rounded-full rounded-bl-sm bg-slate-200" />
                  <span className="ml-auto h-2.5 w-1/2 rounded-full rounded-br-sm bg-gradient-to-r from-indigo-500 to-fuchsia-500" />
                  <span className="h-2.5 w-3/5 rounded-full rounded-bl-sm bg-slate-200" />
                </span>
              </span>
            </span>

            <span className="mt-3 block text-xs leading-5 text-muted">
              Bright, clean, and easy to read.
            </span>
          </button>

          {/* Dark mode */}
          <button
            type="button"
            aria-pressed={theme === "dark"}
            onClick={() => setTheme("dark")}
            className={`group rounded-2xl border p-4 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/25 ${
              theme === "dark"
                ? "border-accent/60 bg-accent-soft shadow-[var(--shadow-lift)] ring-2 ring-accent/50"
                : "border-line bg-surface-2/40 hover:-translate-y-0.5 hover:border-line-strong hover:bg-surface-2"
            }`}
          >
            <span className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2.5">
                <span
                  className={`grid h-8 w-8 place-items-center rounded-lg transition-colors ${
                    theme === "dark"
                      ? "accent-gradient text-white shadow-[var(--shadow-glow)]"
                      : "bg-surface text-muted"
                  }`}
                >
                  <IconMoon className="h-4 w-4" />
                </span>
                <span className="text-sm font-semibold text-ink">Dark mode</span>
              </span>
              <span
                aria-hidden="true"
                className={`grid h-5 w-5 place-items-center rounded-full border transition-colors ${
                  theme === "dark"
                    ? "accent-gradient border-transparent text-white"
                    : "border-line-strong bg-surface text-transparent"
                }`}
              >
                <IconCheck className="h-3 w-3" />
              </span>
            </span>

            <span
              aria-hidden="true"
              className="mt-4 block overflow-hidden rounded-xl border border-slate-800 bg-[#070b14] shadow-sm"
            >
              <span className="flex h-5 items-center gap-1 border-b border-white/5 bg-[#0c1220] px-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-slate-600" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate-700" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate-700" />
              </span>
              <span className="flex h-24">
                <span className="flex w-10 flex-col gap-1.5 border-r border-white/5 bg-[#0c1220] p-2">
                  <span className="h-1.5 w-full rounded-full bg-indigo-400" />
                  <span className="h-1.5 w-full rounded-full bg-slate-700" />
                  <span className="h-1.5 w-3/4 rounded-full bg-slate-700" />
                </span>
                <span className="flex flex-1 flex-col justify-center gap-1.5 p-2.5">
                  <span className="h-2.5 w-2/3 rounded-full rounded-bl-sm bg-slate-700" />
                  <span className="ml-auto h-2.5 w-1/2 rounded-full rounded-br-sm bg-gradient-to-r from-indigo-500 to-fuchsia-500" />
                  <span className="h-2.5 w-3/5 rounded-full rounded-bl-sm bg-slate-700" />
                </span>
              </span>
            </span>

            <span className="mt-3 block text-xs leading-5 text-muted">
              A darker look for low-light environments.
            </span>
          </button>
        </fieldset>
      </section>

      <section
        aria-labelledby="shortcuts-heading"
        className="mt-6 rounded-[2rem] border border-line bg-surface/85 p-6 shadow-[var(--shadow-soft)] backdrop-blur-xl sm:p-8"
      >
        <div className="mb-5">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-accent-ink">
            Shortcuts
          </p>
          <h2 id="shortcuts-heading" className="mt-2 text-lg font-semibold text-ink">
            Jump back in
          </h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {quickLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="group flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-soft)] transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/35 hover:shadow-[var(--shadow-lift)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-ink transition-transform duration-200 group-hover:scale-105">
                <link.icon className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1 text-sm font-semibold text-ink">
                  {link.label}
                  <IconChevronRight className="h-3.5 w-3.5 text-faint transition-transform duration-200 group-hover:translate-x-0.5" />
                </span>
                <span className="mt-0.5 block text-xs leading-5 text-muted">
                  {link.description}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
