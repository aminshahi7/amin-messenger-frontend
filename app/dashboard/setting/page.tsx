"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import LoadingOverlay from "@/app/components/LoadingOverlay";
import { useDashboardTheme } from "../DashboardThemeProvider";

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
    return <LoadingOverlay />;
  }

  return (
    <main className="min-h-full bg-green-200 px-4 py-8 text-slate-900 transition-colors sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-600">
            Preferences
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Settings
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Personalize how Amin Messenger looks on this device.
          </p>
        </div>

        <section
          aria-labelledby="appearance-heading"
          className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <svg
                aria-hidden="true"
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 3a9 9 0 0 0 0 18V3Z" />
              </svg>
            </span>
            <div>
              <h2 id="appearance-heading" className="text-lg font-semibold">
                Appearance
              </h2>
              <p className="mt-1 text-sm leading-6 text-slate-500">
                Choose a light or dark theme. Your preference is saved on this device.
              </p>
            </div>
          </div>

          <fieldset className="mt-7 grid gap-3 sm:grid-cols-2">
            <legend className="sr-only">Color theme</legend>
            <button
              type="button"
              aria-pressed={theme === "light"}
              onClick={() => setTheme("light")}
              className={`group rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20 ${
                theme === "light"
                  ? "border-blue-500 bg-blue-50/60 ring-2 ring-blue-500"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <span className="flex items-center justify-between">
                <span className="text-sm font-semibold">Light mode</span>
                <span
                  aria-hidden="true"
                  className={`h-4 w-4 rounded-full border-4 ${
                    theme === "light" ? "border-blue-600 bg-white" : "border-slate-300"
                  }`}
                />
              </span>
              <span className="mt-4 flex h-20 overflow-hidden rounded-xl border border-slate-200 bg-white">
                <span className="w-1/4 bg-slate-100" />
                <span className="flex flex-1 flex-col gap-2 p-3">
                  <span className="h-2 w-2/3 rounded-full bg-slate-300" />
                  <span className="h-2 w-full rounded-full bg-slate-100" />
                  <span className="h-2 w-4/5 rounded-full bg-blue-100" />
                </span>
              </span>
              <span className="mt-3 block text-xs text-slate-500">
                Bright, clean, and easy to read.
              </span>
            </button>

            <button
              type="button"
              aria-pressed={theme === "dark"}
              onClick={() => setTheme("dark")}
              className={`group rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20 ${
                theme === "dark"
                  ? "border-blue-500 bg-blue-50/60 ring-2 ring-blue-500"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <span className="flex items-center justify-between">
                <span className="text-sm font-semibold">Dark mode</span>
                <span
                  aria-hidden="true"
                  className={`h-4 w-4 rounded-full border-4 ${
                    theme === "dark" ? "border-blue-600 bg-white" : "border-slate-300"
                  }`}
                />
              </span>
              <span className="mt-4 flex h-20 overflow-hidden rounded-xl border border-slate-700 bg-slate-950">
                <span className="w-1/4 bg-slate-900" />
                <span className="flex flex-1 flex-col gap-2 p-3">
                  <span className="h-2 w-2/3 rounded-full bg-slate-600" />
                  <span className="h-2 w-full rounded-full bg-slate-800" />
                  <span className="h-2 w-4/5 rounded-full bg-blue-900" />
                </span>
              </span>
              <span className="mt-3 block text-xs text-slate-500">
                A darker look for low-light environments.
              </span>
            </button>
          </fieldset>
        </section>
      </div>
    </main>
  );
}
