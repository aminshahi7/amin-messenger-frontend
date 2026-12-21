"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { BrandMark } from "@/app/components/Brand";
import FeedbackBanner from "@/app/components/FeedbackBanner";
import LoadingSpinner from "@/app/components/LoadingSpinner";
import ProfilePicturePicker from "@/app/components/ProfilePicturePicker";
import {
  IconArrowRight,
  IconAt,
  IconEye,
  IconEyeOff,
  IconLock,
  IconMail,
  IconShield,
  IconUser,
  IconUsers,
} from "@/app/components/icons";

const perks = [
  {
    icon: IconShield,
    title: "A profile that feels like you",
    description: "Upload a photo, crop it square, and update your details anytime.",
  },
  {
    icon: IconUsers,
    title: "Your people, one tap away",
    description: "Build a contact list and jump into a chat whenever you like.",
  },
  {
    icon: IconAt,
    title: "A simple, personal handle",
    description: "Pick a username and make Amin Messenger yours.",
  },
];

export default function Signup() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isWaitingForServer, setIsWaitingForServer] = useState(false);
  const [profilePicture, setProfilePicture] = useState<File | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isLoading) return;

    setIsLoading(true);
    setIsWaitingForServer(true);
    setError("");

    const data = new FormData(event.currentTarget);

    const user = {
      username: data.get("username"),
      firstName: data.get("firstname"),
      lastName: data.get("lastname"),
      email: data.get("email"),
      password: data.get("password"),
    };
    const requestData = new FormData();
    requestData.append(
      "user",
      new Blob([JSON.stringify(user)], { type: "application/json" }),
    );
    if (profilePicture) {
      requestData.append("profilePicture", profilePicture);
    }

    try {
      const response = await fetch("https://amin-messenger-backend-1-1.onrender.com/api/signup", {
        method: "POST",
        body: requestData,
      });

      setIsWaitingForServer(false);
      if (!response.ok) {
        let errorMessage = `Sign-up failed (HTTP ${response.status}).`;
        try {
          const result: unknown = await response.json();
          if (result && typeof result === "object") {
            const body = result as { message?: unknown; detail?: unknown };
            if (typeof body.message === "string") {
              errorMessage = body.message;
            } else if (typeof body.detail === "string") {
              errorMessage = body.detail;
            }
          }
        } catch {
          // Some backend errors, such as 401, have no response body.
        }
        setError(errorMessage);
        return;
      }

      router.push("/login");
    } catch (error) {
      console.error("Sign-up failed:", error);
      setError("Sign-up failed. Please try again.");
    } finally {
      setIsLoading(false);
      setIsWaitingForServer(false);
    }
  };

  return (
    <main className="flex flex-1 flex-col px-4 py-10 sm:px-6 lg:py-14">
      <div className="mx-auto grid w-full max-w-6xl items-start gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-8">
        {/* Form card */}
        <section className="animate-rise overflow-hidden rounded-[2rem] border border-line bg-surface/85 p-6 shadow-[var(--shadow-lift)] backdrop-blur-xl sm:p-9 lg:p-10">
          <div className="mb-8">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-accent-ink">
              Get started
            </p>
            <h1 className="mt-2.5 text-[1.9rem] font-semibold leading-tight tracking-tight text-ink sm:text-[2.15rem]">
              Create your account
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted">
              Join Amin Messenger and start connecting in under a minute.
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              {/* First Name */}
              <div className="space-y-2">
                <label
                  htmlFor="firstname"
                  className="block text-sm font-medium text-ink-soft"
                >
                  First Name
                </label>
                <div className="relative">
                  <input
                    id="firstname"
                    type="text"
                    name="firstname"
                    autoComplete="given-name"
                    placeholder="Your first name"
                    required
                    className="field peer h-12 pl-11"
                  />
                  <IconUser className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-faint transition-colors peer-focus:text-accent" />
                </div>
              </div>

              {/* Last Name */}
              <div className="space-y-2">
                <label
                  htmlFor="lastname"
                  className="block text-sm font-medium text-ink-soft"
                >
                  Last Name
                </label>
                <div className="relative">
                  <input
                    id="lastname"
                    type="text"
                    name="lastname"
                    autoComplete="family-name"
                    placeholder="Your last name"
                    required
                    className="field peer h-12 pl-11"
                  />
                  <IconUser className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-faint transition-colors peer-focus:text-accent" />
                </div>
              </div>
            </div>

            {/* Username */}
            <div className="space-y-2">
              <label
                htmlFor="username"
                className="block text-sm font-medium text-ink-soft"
              >
                Username
              </label>
              <div className="relative">
                <input
                  id="username"
                  type="text"
                  name="username"
                  autoComplete="username"
                  placeholder="Your username"
                  required
                  className="field peer h-12 pl-11"
                />
                <IconAt className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-faint transition-colors peer-focus:text-accent" />
              </div>
            </div>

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
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  minLength={8}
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
              <p className="text-xs text-faint">Use 8 characters or more.</p>
            </div>

            <div className="rounded-2xl border border-line bg-surface-2/60 p-4">
              <ProfilePicturePicker onChange={setProfilePicture} />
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
                  Creating account&hellip;
                </>
              ) : (
                <>
                  Create account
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
                Please wait for the server to start.
              </p>
            )}
          </form>

          <div className="mt-7 flex items-center gap-3">
            <span className="h-px flex-1 bg-line" />
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-faint">
              Already a member?
            </span>
            <span className="h-px flex-1 bg-line" />
          </div>

          <p className="mt-5 text-center text-sm text-muted">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-accent-ink underline-offset-4 transition-colors hover:text-accent hover:underline"
            >
              Log in
            </Link>
          </p>
        </section>

        {/* Showcase panel */}
        <aside className="animate-rise relative hidden overflow-hidden rounded-[2rem] bg-[linear-gradient(155deg,#1e1b4b_0%,#4338ca_38%,#7c3aed_68%,#c026d3_100%)] p-8 text-white shadow-[var(--shadow-lift)] lg:sticky lg:top-24 lg:block xl:p-10">
          <span
            aria-hidden="true"
            className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-fuchsia-300/30 blur-3xl"
          />
          <span
            aria-hidden="true"
            className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-indigo-300/25 blur-3xl"
          />
          <span
            aria-hidden="true"
            className="pattern-grid absolute inset-0 opacity-35 [mask-image:radial-gradient(ellipse_at_bottom_right,#000,transparent_70%)]"
          />

          <div className="relative">
            <div className="flex items-center gap-3">
              <BrandMark className="h-10 w-10 shadow-none ring-1 ring-white/25" />
              <span className="text-[1.05rem] font-semibold tracking-tight">
                Amin Messenger
              </span>
            </div>

            <h2 className="mt-10 max-w-sm text-3xl font-semibold leading-tight tracking-tight xl:text-4xl">
              A calmer place to stay close.
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-6 text-white/75">
              Everything you need to find your people and keep the conversation
              going &mdash; without the noise.
            </p>

            <ul className="mt-8 space-y-5">
              {perks.map((perk) => (
                <li key={perk.title} className="flex items-start gap-3.5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/10 text-white backdrop-blur">
                    <perk.icon className="h-4.5 w-4.5" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">{perk.title}</span>
                    <span className="mt-1 block text-xs leading-5 text-white/70">
                      {perk.description}
                    </span>
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-9 flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-xl">
              <span className="flex -space-x-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-indigo-800 bg-gradient-to-br from-amber-300 to-orange-400 text-xs font-bold text-amber-950">
                  M
                </span>
                <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-indigo-800 bg-gradient-to-br from-emerald-300 to-teal-400 text-xs font-bold text-emerald-950">
                  S
                </span>
                <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-indigo-800 bg-gradient-to-br from-sky-300 to-indigo-400 text-xs font-bold text-indigo-950">
                  A
                </span>
              </span>
              <p className="text-xs leading-5 text-white/80">
                Your contacts and conversations, together in one place.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
