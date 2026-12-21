type LoadingSpinnerProps = {
  size?: "sm" | "md" | "lg";
  className?: string;
};

const spinnerSizes = {
  sm: "h-4 w-4 border-2",
  md: "h-7 w-7 border-[3px]",
  lg: "h-11 w-11 border-4",
};

export default function LoadingSpinner({
  size = "md",
  className = "",
}: LoadingSpinnerProps) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={`inline-flex items-center justify-center ${className || "text-accent"}`}
    >
      <span aria-hidden="true" className={`spinner-ring ${spinnerSizes[size]}`} />
    </span>
  );
}
