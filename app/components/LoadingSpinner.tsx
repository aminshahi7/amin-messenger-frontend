type LoadingSpinnerProps = {
  label: string;
  size?: "sm" | "md" | "lg";
  compact?: boolean;
  className?: string;
};

const spinnerSizes = {
  sm: "h-4 w-4 border-2",
  md: "h-8 w-8 border-4",
  lg: "h-12 w-12 border-4",
};

export default function LoadingSpinner({
  label,
  size = "md",
  compact = false,
  className = "",
}: LoadingSpinnerProps) {
  return (
    <span role="status" className={`inline-flex items-center gap-2 ${className}`}>
      <span
        aria-hidden="true"
        className={`${spinnerSizes[size]} shrink-0 animate-spin rounded-full border-gray-300 border-t-blue-600`}
      />
      <span className={compact ? "sr-only" : ""}>{label}</span>
    </span>
  );
}
