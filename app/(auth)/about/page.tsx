import type { Metadata } from "next";
import Link from "next/link";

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
    icon: (
      <>
        <circle cx="9" cy="8" r="3" />
        <path d="M3.5 19a5.5 5.5 0 0 1 11 0m2-8a3 3 0 0 0 0-6m1 8a5 5 0 0 1 3 4.5" />
      </>
    ),
  },
  {
    number: "02",
    title: "Conversations that keep flowing",
    description:
      "Pick up where you left off, see when a contact is online, and keep track of the latest messages.",
    icon: (
      <>
        <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-6.5A7.5 7.5 0 1 1 20 11.5Z" />
        <path d="M8 11h.01M12 11h.01M16 11h.01" />
      </>
    ),
  },
  {
    number: "03",
    title: "A look that feels like yours",
    description:
      "Choose light or dark mode and make the messenger comfortable to use, day or night.",
    icon: (
      <>
        <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
        <path d="m16 3 .6 1.4L18 5l-1.4.6L16 7l-.6-1.4L14 5l1.4-.6L16 3Z" />
      </>
    ),
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-full bg-green-200 px-4 pb-24 pt-10 text-slate-900 sm:px-6 sm:pt-14 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <section className="grid items-center gap-12 pb-16 pt-6 md:grid-cols-[1.05fr_0.95fr] md:gap-16 md:pb-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/70 px-4 py-2 text-sm font-semibold text-emerald-900 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              A little more connected
            </p>
            <h1 className="mt-6 max-w-2xl text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Good conversations deserve a space of their own.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-700 sm:text-lg sm:leading-8">
              Amin Messenger brings your contacts and conversations together in
              one simple place. Find your people, say hello, and pick up where
              you left off.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/signup"
                className="rounded-xl bg-emerald-900 px-6 py-3 font-semibold text-white shadow-lg shadow-emerald-950/15 transition hover:-translate-y-0.5 hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-900/20"
              >
                Get started
              </Link>
              <Link
                href="/login"
                className="rounded-xl border border-emerald-950/15 bg-white/70 px-6 py-3 font-semibold text-emerald-950 transition hover:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-900/20"
              >
                Log in
              </Link>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="relative mx-auto w-full max-w-lg"
          >
            <div className="absolute -left-5 top-10 h-24 w-24 rounded-full bg-lime-300/80 blur-2xl sm:-left-8" />
            <div className="absolute -right-4 bottom-8 h-32 w-32 rounded-full bg-emerald-400/40 blur-2xl" />
            <div className="relative rounded-[2rem] border border-white/80 bg-white/75 p-4 shadow-2xl shadow-emerald-950/10 backdrop-blur sm:p-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-lg font-bold text-emerald-800">
                    A
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">Your chats</p>
                    <p className="text-xs text-slate-500">
                      Good to see you again
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  Online
                </span>
              </div>

              <div className="space-y-3 py-5">
                <div className="flex items-end gap-2">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-sm font-bold text-amber-800">
                    M
                  </div>
                  <div className="max-w-[78%] rounded-2xl rounded-bl-md bg-slate-100 px-4 py-3 text-sm text-slate-700">
                    Hey! How have you been?
                  </div>
                </div>
                <div className="ml-auto max-w-[78%] rounded-2xl rounded-br-md bg-emerald-800 px-4 py-3 text-sm text-white">
                  Great, thanks! It&apos;s nice to catch up.
                </div>
                <div className="flex items-end gap-2">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-800">
                    M
                  </div>
                  <div className="max-w-[78%] rounded-2xl rounded-bl-md bg-slate-100 px-4 py-3 text-sm text-slate-700">
                    Likewise. Talk soon?
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-sm">
                <span className="flex-1 text-sm text-slate-400">
                  Write a message...
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-800 text-white">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="h-4 w-4"
                  >
                    <path
                      d="m21 3-7.2 18-3.5-7.3L3 10.2 21 3Z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path d="M10.3 13.7 15 9" strokeLinecap="round" />
                  </svg>
                </span>
              </div>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="about-features-heading"
          className="rounded-[2rem] border border-white/80 bg-white/70 p-6 shadow-sm backdrop-blur sm:p-10 lg:p-12"
        >
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-emerald-800">
              Made for everyday
            </p>
            <h2
              id="about-features-heading"
              className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl"
            >
              The essentials, thoughtfully brought together.
            </h2>
          </div>

          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {features.map((feature) => (
              <article
                key={feature.number}
                className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-6 w-6"
                    >
                      {feature.icon}
                    </svg>
                  </span>
                  <span className="text-sm font-semibold text-slate-300">
                    {feature.number}
                  </span>
                </div>
                <h3 className="mt-6 text-lg font-bold text-slate-900">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {feature.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="py-16 text-center sm:py-20">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-emerald-800">
            Start with a hello
          </p>
          <h2 className="mx-auto mt-3 max-w-2xl text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Your next good conversation is just around the corner.
          </h2>
          <Link
            href="/signup"
            className="mt-7 inline-flex rounded-xl bg-slate-950 px-6 py-3 font-semibold text-white shadow-lg shadow-slate-950/15 transition hover:-translate-y-0.5 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-950/20"
          >
            Join Amin Messenger
          </Link>
        </section>
      </div>
    </main>
  );
}
