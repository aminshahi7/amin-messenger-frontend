import Image from "next/image";
import { Metadata } from "next";
import Link from "next/link";
import Login from "./components/Login";

export const metadata: Metadata = {
  title: "Amin Messenger Homepage",
  description: "Ein neuer Messenger, wo man miteinander chatten kann.",
};

export default function Home() {

  return (
      <main>
        <div className="flex justify-center">
          <div className="text-6xl text-blue-600">
            <Image
             loading="eager"
              src="/messenger-logo.png"
              alt="AminMessenger Logo"
              width={160}
              height={160}
            />
          </div>
        </div>

        <div>
          <Login />
        </div>

        <Link href="/signup " className="flex justify-center mt-4 text-blue-600 hover:underline">
          Noch kein Konto? Registrieren
        </Link>

      </main>
  );
}
