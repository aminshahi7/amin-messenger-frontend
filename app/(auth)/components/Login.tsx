"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BrandMark } from "@/app/components/Brand";
import FeedbackBanner from "@/app/components/FeedbackBanner";
import LoadingSpinner from "@/app/components/LoadingSpinner";
import {
  IconArrowRight,
  IconEye,
  IconEyeOff,
  IconLock,
  IconMail,
  IconMoon,
  IconSearch,
  IconZap,
} from "@/app/components/icons";

const highlights = [
  {
    icon: IconZap,
    title: "Real-time messaging",
    description: "Messages land the instant you hit send.",
  },
  {
    icon: IconSearch,
    title: "Instant contact search",
    description: "Find anyone from the top bar in a keystroke.",
  },
  {
    icon: IconMoon,
    title: "Light & dark themes",
    description: "A look that follows you from day to night.",
  },
];

export default function Login() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isWaitingForServer, setIsWaitingForServer] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isLoading) return;

    setIsLoading(true);
    setIsWaitingForServer(true);
    setError("");

    const formData = new FormData(event.currentTarget);

    const data = {
      email: formData.get("email"),
      password: formData.get("password"),
    };

    try {
      const response = await fetch(
        "https://amin-messenger-backend-1-1.onrender.com/api/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify(data),
        },
      );

      setIsWaitingForServer(false);
      const text = await response.text();

      const result = text ? JSON.parse(text) : null;

      if (!response.ok) {
        throw new Error(result?.message || "Login failed");
      }

      router.push("/dashboard");
    } catch (error) {
      console.error("Login error:", error);
      setError(
        error instanceof Error && error.message
          ? error.message
          : "Login failed. Please try again.",
      );
    } finally {
      setIsLoading(false);
      setIsWaitingForServer(false);
    }
  };

  return (
    <main className="flex flex-1 flex-col justify-center px-4 py-10 sm:px-6 lg:py-16">
      <section className="animate-rise mx-auto grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-line bg-surface/80 shadow-[var(--shadow-lift)] backdrop-blur-xl lg:grid-cols-[1.02fr_1fr]">
        {/* Showcase panel */}
        <aside className="relative hidden overflow-hidden bg-[linear-gradient(150deg,#312e81_0%,#4338ca_34%,#7c3aed_66%,#c026d3_100%)] p-10 text-white lg:flex lg:flex-col xl:p-12">
          <span
            aria-hidden="true"
            className="absolute -left-16 -top-20 h-64 w-64 rounded-full bg-white/20 blur-3xl"
          />
          <span
            aria-hidden="true"
            className="absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-fuchsia-300/30 blur-3xl"
          />
          <span
            aria-hidden="true"
            className="pattern-grid absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_top_left,#000,transparent_70%)]"
          />

          <div className="relative flex items-center gap-3">
            <BrandMark className="h-10 w-10 shadow-none ring-1 ring-white/25" />
            <span className="text-[1.05rem] font-semibold tracking-tight">
              Amin Messenger
            </span>
          </div>

          <div className="relative mt-10 flex-1">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/90 backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
              Welcome back
            </span>
            <h2 className="mt-5 max-w-sm text-3xl font-semibold leading-tight tracking-tight xl:text-4xl">
              Conversations that feel effortless.
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-6 text-white/75">
              Your contacts, your chats, and a calm space to catch up &mdash;
              all in one beautifully simple place.
            </p>

            <ul className="mt-8 space-y-4">
              {highlights.map((item) => (
                <li key={item.title} className="flex items-start gap-3.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/10 text-white backdrop-blur">
                    <item.icon className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">
                      {item.title}
                    </span>
                    <span className="mt-0.5 block text-xs leading-5 text-white/70">
                      {item.description}
                    </span>
                  </span>
                </li>
              ))}
            </ul>

            <div className="relative mt-9 rounded-3xl border border-white/15 bg-white/10 p-4 shadow-2xl shadow-indigo-950/30 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-amber-300 to-orange-400 text-xs font-bold text-amber-950">
                  M
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">Maya</p>
                  <p className="flex items-center gap-1.5 text-[11px] text-white/70">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                    Online
                  </p>
                </div>
                <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-white/80">
                  Live
                </span>
              </div>
              <div className="mt-4 space-y-2.5">
                <div className="flex items-end gap-2">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-amber-300 to-orange-400 text-[10px] font-bold text-amber-950">
                    M
                  </span>
                  <p className="max-w-[82%] rounded-2xl rounded-bl-md bg-white/15 px-3.5 py-2 text-sm text-white/95">
                    Hey! How have you been?
                  </p>
                </div>
                <p className="ml-auto w-fit max-w-[82%] rounded-2xl rounded-br-md bg-white px-3.5 py-2 text-sm font-medium text-indigo-700 shadow-lg shadow-indigo-950/20">
                  Great, thanks! It&apos;s nice to catch up.
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* Form panel */}
        <div className="relative flex flex-col justify-center p-6 sm:p-10 lg:p-12">
          <div className="mb-8">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-accent-ink">
              Welcome back
            </p>
            <h1 className="mt-2.5 text-[1.9rem] font-semibold leading-tight tracking-tight text-ink sm:text-[2.15rem]">
              Log in to your account
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted">
              Pick up right where you left off.
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-5">
            {/* Email */}
            <div className="space-y-2">
              <label
                htmlFor="email"
                className="block text-sm font-medium text-ink-soft"
              >
                Email
              </label>
              <div className="relative">
                <input
                  id="email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  required
                  className="field peer h-12 pl-11"
                />
                <IconMail className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-faint transition-colors peer-focus:text-accent" />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-ink-soft"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  required
                  className="field peer h-12 pl-11 pr-12"
                />
                <IconLock className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-faint transition-colors peer-focus:text-accent" />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-xl text-muted transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
                >
                  {showPassword ? (
                    <IconEyeOff className="h-4.5 w-4.5" />
                  ) : (
                    <IconEye className="h-4.5 w-4.5" />
                  )}
                </button>
              </div>
            </div>

            {error && <FeedbackBanner tone="error">{error}</FeedbackBanner>}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              aria-busy={isLoading}
              className="btn-modern btn-primary-modern group h-12 w-full text-[0.95rem]"
            >
              {isLoading ? (
                <>
                  <LoadingSpinner size="sm" className="text-white" />
                  Logging in&hellip;
                </>
              ) : (
                <>
                  Log in
                  <IconArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </>
              )}
            </button>

            {isWaitingForServer && (
              <p
                role="status"
                aria-live="polite"
                className="flex items-center justify-center gap-2.5 rounded-2xl border border-accent/20 bg-accent-soft px-4 py-3 text-center text-sm text-accent-ink"
              >
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-70" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
                </span>
                Wait until the server is turned on.
              </p>
            )}
          </form>

          <div className="mt-7 flex items-center gap-3">
            <span className="h-px flex-1 bg-line" />
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-faint">
              New here?
            </span>
            <span className="h-px flex-1 bg-line" />
          </div>

          <p className="mt-5 text-center text-sm text-muted">
            Don&apos;t have an account yet?{" "}
            <Link
              href="/signup"
              className="font-semibold text-accent-ink underline-offset-4 transition-colors hover:text-accent hover:underline"
            >
              Sign up
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
