type LoadingOverlayProps = {
  label: string;
};

export default function LoadingOverlay({ label }: LoadingOverlayProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-5 bg-gray-900/25 backdrop-blur-[1px]"
    >
      <span
        aria-hidden="true"
        className="h-20 w-20 animate-spin rounded-full border-8 border-gray-300 border-t-blue-600"
      />
      <span className="rounded-lg bg-white/90 px-5 py-3 text-lg font-medium text-gray-800 shadow-lg">
        {label}
      </span>
    </div>
  );
}
