"use client";

import { IconCookie } from "@/app/components/icons";

const Users = () => {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6">
      <div className="animate-rise w-full max-w-xl rounded-[2rem] border border-line bg-surface/85 p-6 shadow-[var(--shadow-lift)] backdrop-blur-xl sm:p-8">
        <div className="flex flex-col items-start gap-4 sm:flex-row">
          <span className="accent-gradient grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white shadow-[var(--shadow-glow)]">
            <IconCookie className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-accent-ink">
              Cookies
            </p>
            <h1 className="mt-1.5 text-xl font-semibold tracking-tight text-ink">
              A quick heads-up
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted">
              We use cookies for no reason.
            </p>
          </div>
        </div>

        <div
          role="alert"
          className="mt-6 flex flex-col gap-3 rounded-2xl border border-line bg-surface-2/70 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="flex items-center gap-2 text-sm text-ink-soft">
            <IconCookie className="h-4 w-4 text-accent" />
            Choose how you&apos;d like to continue.
          </p>
          <div className="flex gap-2">
            <button type="button" className="btn-modern btn-ghost-modern h-10 px-5">
              Deny
            </button>
            <button type="button" className="btn-modern btn-primary-modern h-10 px-5">
              Accept
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Users;
