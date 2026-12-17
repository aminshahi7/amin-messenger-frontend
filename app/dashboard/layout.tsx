import "../(auth)/globals.css";
import DashboardNav from "../(auth)/components/DashboardNav";
import DashboardBottomNav from "./DashboardBottomNav";
import { DashboardThemeProvider } from "./DashboardThemeProvider";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html className="bg-green-200 text-black" lang="en">
      <body className="bg-white text-black">
        <DashboardThemeProvider>
          <header>
            <DashboardNav />
          </header>

          <main className="h-[calc(100dvh-9.5rem)] flex-none overflow-y-auto pb-24">
            {children}
          </main>

          <DashboardBottomNav />
        </DashboardThemeProvider>
      </body>
    </html>
  );
}