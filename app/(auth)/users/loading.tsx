export default function Loading() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-24">
      <span role="status" aria-label="Loading" className="spinner-ring h-10 w-10 border-4 text-accent" />
      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">
        Loading
      </p>
    </div>
  );
}
