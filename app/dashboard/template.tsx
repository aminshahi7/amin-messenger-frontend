import { Suspense } from "react";
import DashboardPageTransition from "./DashboardPageTransition";

export default function DashboardTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<div>{children}</div>}>
      <DashboardPageTransition>{children}</DashboardPageTransition>
    </Suspense>
  );
}
