import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import AmbientBackground from "@/app/components/AmbientBackground";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const themeInitScript = `(function(){try{if(window.localStorage.getItem("amin-messenger-theme")==="dark"){document.documentElement.dataset.theme="dark";}}catch(e){}})();`;

export const metadata: Metadata = {
  title: "Amin Messenger Homepage",
  description: "A new messenger where you can chat with each other.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="relative flex min-h-dvh flex-col">
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <AmbientBackground />
        <header className="sticky top-0 z-40">
          <Navbar />
        </header>

        <div className="flex flex-1 flex-col">{children}</div>

        <Footer />
      </body>
    </html>
  );
}
