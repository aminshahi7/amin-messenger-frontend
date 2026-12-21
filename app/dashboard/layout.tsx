import "../(auth)/globals.css";
import { Geist, Geist_Mono } from "next/font/google";
import DashboardNav from "../(auth)/components/DashboardNav";
import DashboardBottomNav from "./DashboardBottomNav";
import { DashboardThemeProvider } from "./DashboardThemeProvider";
import AmbientBackground from "@/app/components/AmbientBackground";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const themeInitScript = `(function(){try{if(window.localStorage.getItem("amin-messenger-theme")==="dark"){document.documentElement.dataset.theme="dark";}}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="relative flex min-h-dvh flex-col">
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <DashboardThemeProvider>
          <AmbientBackground />
          <header className="sticky top-0 z-40">
            <DashboardNav />
          </header>

          <main className="flex flex-1 flex-col">{children}</main>

          <DashboardBottomNav />
        </DashboardThemeProvider>
      </body>
    </html>
  );
}
