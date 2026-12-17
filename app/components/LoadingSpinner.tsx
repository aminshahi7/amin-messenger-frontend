type LoadingSpinnerProps = {
  size?: "sm" | "md" | "lg";
  className?: string;
};

const spinnerSizes = {
  sm: "h-4 w-4 border-2",
  md: "h-8 w-8 border-4",
  lg: "h-12 w-12 border-4",
};

export default function LoadingSpinner({
  size = "md",
  className = "",
}: LoadingSpinnerProps) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={`inline-flex items-center ${className}`}
    >
      <span
        aria-hidden="true"
        className={`${spinnerSizes[size]} shrink-0 animate-spin rounded-full border-gray-300 border-t-blue-600`}
      />
    </span>
  );
}
