import Image from "next/image";
import { Metadata } from "next";
import Link from "next/link";
import Login from "./components/Login";

export const metadata: Metadata = {
  title: "Amin Messenger Homepage",
  description: "A new messenger where you can chat with each other.",
};

export default function Home() {

  return (
      <main>
        <div>
          <Login />
        </div>

        <Link href="/signup " className="flex justify-center mt-4 text-blue-600 hover:underline">
          Don&apos;t have an account yet? Sign up
        </Link>

      </main>
  );
}
