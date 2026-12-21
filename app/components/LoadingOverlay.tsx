"use client";

import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { BrandMark } from "./Brand";

const subscribeToPortalTarget = () => () => {};
const getPortalTarget = () => document.body;
const getServerPortalTarget = () => null;

export default function LoadingOverlay() {
  const portalTarget = useSyncExternalStore(
    subscribeToPortalTarget,
    getPortalTarget,
    getServerPortalTarget,
  );
  if (!portalTarget) return null;

  return createPortal(
    <div
      role="status"
      aria-label="Loading"
      aria-live="polite"
      className="animate-fade fixed inset-0 z-[100] flex items-center justify-center bg-[#05070f]/35 p-6 backdrop-blur-md"
    >
      <span className="glass-strong animate-pop flex items-center gap-3.5 rounded-2xl border border-line px-5 py-4 shadow-[var(--shadow-lift)]">
        <BrandMark className="h-10 w-10" />
        <span className="flex flex-col gap-1">
          <span className="text-sm font-semibold text-ink">Loading</span>
          <span className="flex items-center gap-2 text-xs text-muted">
            <span aria-hidden="true" className="spinner-ring h-3 w-3 text-accent" />
            Just a moment&hellip;
          </span>
        </span>
      </span>
    </div>,
    portalTarget,
  );
}
