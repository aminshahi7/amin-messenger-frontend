import { Metadata } from "next";
import Login from "./components/Login";

export const metadata: Metadata = {
  title: "Amin Messenger Homepage",
  description: "A new messenger where you can chat with each other.",
};

export default function Home() {
  return <Login />;
}
