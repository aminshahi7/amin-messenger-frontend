import type { Metadata } from "next";
import Signup from "../components/Signup";

export const metadata: Metadata = {
  title: "Sign up | Amin Messenger",
  description: "Create your Amin Messenger account and start connecting.",
};

export default function SignupPage() {
  return <Signup />;
}
