import type { Metadata } from "next";
import Link from "next/link";
import { BrandMark } from "@/app/components/Brand";
import {
  IconArrowRight,
  IconCheck,
  IconCheckCheck,
  IconMoon,
  IconSend,
  IconSparkles,
  IconUsers,
  IconZap,
} from "@/app/components/icons";

export const metadata: Metadata = {
  title: "About | Amin Messenger",
  description:
    "Get to know Amin Messenger, a simple place to find your people and keep conversations going.",
};

const features = [
  {
    number: "01",
    title: "Your people, within reach",
    description:
      "Find your contacts and open a conversation without getting in the way of what matters: catching up.",
    icon: IconUsers,
  },
  {
    number: "02",
    title: "Conversations that keep flowing",
    description:
      "Pick up where you left off, see when a contact is online, and keep track of the latest messages.",
    icon: IconZap,
  },
  {
    number: "03",
    title: "A look that feels like yours",
    description:
      "Choose light or dark mode and make the messenger comfortable to use, day or night.",
    icon: IconMoon,
  },
];

const essentials = [
  "Real-time messaging",
  "Contact search",
  "Read receipts",
  "Light & dark mode",
];

export default function AboutPage() {
  return (
    <main className="relative flex-1 px-4 pb-20 pt-8 text-ink sm:px-6 sm:pt-12 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <section className="grid items-center gap-12 pb-16 pt-4 md:grid-cols-[1.05fr_0.95fr] md:gap-14 md:pb-24">
          <div className="animate-rise">
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-4 py-1.5 text-xs font-semibold text-ink-soft shadow-[var(--shadow-soft)] backdrop-blur">
              <IconSparkles className="h-3.5 w-3.5 text-accent" />
              A little more connected
            </p>
            <h1 className="mt-6 max-w-2xl text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[3.5rem]">
              Good conversations deserve a{" "}
              <span className="text-gradient">space of their own.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-muted sm:text-lg sm:leading-8">
              Amin Messenger brings your contacts and conversations together in
              one simple place. Find your people, say hello, and pick up where
              you left off.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/signup"
                className="btn-modern btn-primary-modern h-12 px-6 text-[0.95rem]"
              >
                Get started
                <IconArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="btn-modern btn-ghost-modern h-12 px-6 text-[0.95rem]"
              >
                Log in
              </Link>
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2.5">
              {essentials.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-1.5 text-xs font-medium text-muted"
                >
                  <span className="grid h-4 w-4 place-items-center rounded-full bg-accent-soft text-accent-ink">
                    <IconCheck className="h-3 w-3" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Chat preview */}
          <div
            aria-hidden="true"
            className="relative mx-auto w-full max-w-lg animate-rise"
            style={{ animationDelay: "120ms" }}
          >
            <div className="absolute -left-6 top-10 h-28 w-28 rounded-full bg-indigo-400/40 blur-3xl" />
            <div className="absolute -right-4 bottom-10 h-36 w-36 rounded-full bg-fuchsia-400/35 blur-3xl" />

            <div className="relative rounded-[2rem] border border-line bg-surface/80 p-4 shadow-[var(--shadow-lift)] backdrop-blur-xl sm:p-5">
              <div className="flex items-center justify-between border-b border-line pb-4">
                <div className="flex items-center gap-3">
                  <BrandMark className="h-11 w-11" />
                  <div>
                    <p className="text-sm font-semibold text-ink">Your chats</p>
                    <p className="text-xs text-muted">Good to see you again</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-success/25 bg-success/10 px-3 py-1 text-[11px] font-semibold text-success">
                  <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-success" />
                  Online
                </span>
              </div>

              <div className="space-y-3.5 py-5">
                <div className="flex items-end gap-2.5">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-xs font-semibold text-white">
                    M
                  </span>
                  <div className="max-w-[78%] rounded-2xl rounded-bl-md border border-line bg-surface-2 px-4 py-2.5 text-sm text-ink-soft">
                    Hey! How have you been?
                  </div>
                </div>
                <div className="ml-auto max-w-[78%] rounded-2xl rounded-br-md accent-gradient px-4 py-2.5 text-sm font-medium text-white shadow-[var(--shadow-glow)]">
                  Great, thanks! It&apos;s nice to catch up.
                </div>
                <div className="flex items-end gap-2.5">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-violet-400 to-fuchsia-500 text-xs font-semibold text-white">
                    M
                  </span>
                  <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-line bg-surface-2 px-4 py-3">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-faint [animation-delay:-0.3s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-faint [animation-delay:-0.15s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-faint" />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface-2/70 px-4 py-2.5">
                <span className="flex-1 text-sm text-faint">Write a message...</span>
                <span className="accent-gradient grid h-9 w-9 place-items-center rounded-xl text-white shadow-[var(--shadow-glow)]">
                  <IconSend className="h-4 w-4" />
                </span>
              </div>
            </div>

            {/* Floating accents */}
            <div className="glass animate-float absolute -right-3 top-16 hidden items-center gap-2 rounded-2xl border border-line px-3 py-2 shadow-[var(--shadow-lift)] sm:flex">
              <IconCheckCheck className="h-4 w-4 text-accent" />
              <span className="text-xs font-semibold text-ink">Read</span>
            </div>
            <div
              className="glass animate-float absolute -bottom-9 -left-3 hidden items-center gap-2 rounded-2xl border border-line px-3 py-2 shadow-[var(--shadow-lift)] sm:flex"
              style={{ animationDelay: "1.2s" }}
            >
              <span className="grid h-7 w-7 place-items-center rounded-full bg-accent-soft text-accent-ink">
                <IconUsers className="h-3.5 w-3.5" />
              </span>
              <span className="text-xs font-semibold text-ink">Stay connected</span>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="about-features-heading"
          className="rounded-[2rem] border border-line bg-surface/75 p-6 shadow-[var(--shadow-soft)] backdrop-blur-xl sm:p-10 lg:p-12"
        >
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-accent-ink">
              Made for everyday
            </p>
            <h2
              id="about-features-heading"
              className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
            >
              The essentials, thoughtfully brought together.
            </h2>
          </div>

          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {features.map((feature) => (
              <article
                key={feature.number}
                className="group relative overflow-hidden rounded-3xl border border-line bg-surface p-6 shadow-[var(--shadow-soft)] transition-all duration-300 hover:-translate-y-1 hover:border-accent/35 hover:shadow-[var(--shadow-lift)]"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-accent/15 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
                />
                <div className="relative flex items-center justify-between">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-accent-soft text-accent-ink transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105">
                    <feature.icon className="h-6 w-6" />
                  </span>
                  <span className="font-mono text-xs font-semibold text-faint">
                    {feature.number}
                  </span>
                </div>
                <h3 className="relative mt-6 text-lg font-semibold text-ink">
                  {feature.title}
                </h3>
                <p className="relative mt-2 text-sm leading-6 text-muted">
                  {feature.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="pt-16 sm:pt-20">
          <div className="relative overflow-hidden rounded-[2.5rem] bg-[linear-gradient(135deg,#312e81_0%,#4f46e5_40%,#7c3aed_68%,#c026d3_100%)] px-6 py-14 text-center text-white shadow-[var(--shadow-lift)] sm:px-12 sm:py-16">
            <span
              aria-hidden="true"
              className="absolute -left-16 -top-20 h-64 w-64 rounded-full bg-white/15 blur-3xl"
            />
            <span
              aria-hidden="true"
              className="absolute -bottom-24 -right-10 h-72 w-72 rounded-full bg-fuchsia-300/25 blur-3xl"
            />
            <span
              aria-hidden="true"
              className="pattern-grid absolute inset-0 opacity-30 [mask-image:radial-gradient(ellipse_at_center,#000,transparent_75%)]"
            />

            <p className="relative font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-white/70">
              Start with a hello
            </p>
            <h2 className="relative mx-auto mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
              Your next good conversation is just around the corner.
            </h2>
            <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/signup"
                className="btn-modern h-12 rounded-2xl bg-white px-6 text-[0.95rem] text-indigo-950 shadow-xl shadow-indigo-950/25 hover:-translate-y-0.5 hover:bg-white/90"
              >
                Join Amin Messenger
                <IconArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="btn-modern h-12 rounded-2xl border border-white/25 bg-white/10 px-6 text-[0.95rem] text-white backdrop-blur hover:-translate-y-0.5 hover:bg-white/20"
              >
                Log in
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
