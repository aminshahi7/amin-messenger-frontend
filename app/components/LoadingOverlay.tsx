export default function LoadingOverlay() {
  return (
    <div
      role="status"
      aria-label="Laden"
      aria-live="polite"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/25 backdrop-blur-[1px]"
    >
      <span
        aria-hidden="true"
        className="h-20 w-20 animate-spin rounded-full border-8 border-gray-300 border-t-blue-600"
      />
    </div>
  );
}
