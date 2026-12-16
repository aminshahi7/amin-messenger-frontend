import "../(auth)/globals.css";
import DashboardNav from "../(auth)/components/DashboardNav";
import DashboardBottomNav from "./DashboardBottomNav";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html className="bg-green-200 text-black" lang="de">
      <body className="bg-white text-black">

        <header>
          <DashboardNav />
        </header>

        <main className="h-[calc(100dvh-9.5rem)] flex-none overflow-y-auto">
          {children}
        </main>

        <DashboardBottomNav />
      </body>
    </html>
  );
}