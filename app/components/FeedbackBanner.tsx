import type { ReactNode } from "react";
import { IconAlert, IconCheckCircle, IconInfo } from "./icons";

type Tone = "error" | "success" | "info";

const toneStyles: Record<Tone, string> = {
  error: "border-danger/25 bg-danger/10 text-danger",
  success: "border-success/25 bg-success/10 text-success",
  info: "border-accent/25 bg-accent-soft text-accent-ink",
};

export default function FeedbackBanner({
  tone,
  children,
  className = "",
}: {
  tone: Tone;
  children: ReactNode;
  className?: string;
}) {
  const Icon = tone === "error" ? IconAlert : tone === "success" ? IconCheckCircle : IconInfo;

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium ${toneStyles[tone]} ${className}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span className="min-w-0 leading-5">{children}</span>
    </div>
  );
}
