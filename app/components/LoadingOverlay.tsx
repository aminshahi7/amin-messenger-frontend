"use client";

import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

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
      className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-400/40 backdrop-blur-sm"
    >
      <span className="flex items-center justify-center rounded-2xl bg-gray-200 p-5 shadow-lg ring-1 ring-gray-300">
        <span
          aria-hidden="true"
          className="block h-12 w-12 animate-spin rounded-full border-[5px] border-gray-400 border-t-gray-700"
        />
      </span>
    </div>,
    portalTarget,
  );
}
