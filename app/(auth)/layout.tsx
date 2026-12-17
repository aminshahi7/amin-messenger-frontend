import type { Metadata } from "next";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import './globals.css'

export const metadata: Metadata = {
  title: "Amin Messenger Homepage",
  description: "A new messenger where you can chat with each other.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html className="bg-green-200" lang="en">
      <body>
        <header>
          <Navbar />
        </header>

        <main>{children}</main>

          <Footer />
        
      </body>
    </html>
  );
}
