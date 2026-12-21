import Link from "next/link";

export function BrandMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <span
      className={`accent-gradient relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[30%] text-white shadow-[0_10px_24px_-10px_rgba(99,102,241,0.85)] ${className}`}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_28%_18%,rgba(255,255,255,0.5),transparent_55%)]"
      />
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="relative h-[58%] w-[58%]"
      >
        <path d="M20.5 11.5a8.5 8.5 0 0 1-12.2 7.6L3.5 21l1.9-5.3a8.5 8.5 0 1 1 15.1-4.2Z" />
        <path d="M8.5 12h.01M12 12h.01M15.5 12h.01" strokeWidth="2.6" />
      </svg>
    </span>
  );
}

export default function Brand({
  href = "/",
  className = "",
  wordmarkClassName = "",
}: {
  href?: string;
  className?: string;
  wordmarkClassName?: string;
}) {
  return (
    <Link
      href={href}
      aria-label="Amin Messenger home"
      className={`group inline-flex shrink-0 items-center gap-2.5 ${className}`}
    >
      <BrandMark className="h-9 w-9 transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105" />
      <span
        className={`whitespace-nowrap text-[1.04rem] font-semibold tracking-tight text-ink ${wordmarkClassName}`}
      >
        Amin <span className="font-medium text-muted">Messenger</span>
      </span>
    </Link>
  );
}
