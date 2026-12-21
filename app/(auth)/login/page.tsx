import type { Metadata } from "next";
import Login from "../components/Login";

export const metadata: Metadata = {
  title: "Log in | Amin Messenger",
  description: "Log in to Amin Messenger and pick up right where you left off.",
};

export default function LoginPage() {
  return <Login />;
}
