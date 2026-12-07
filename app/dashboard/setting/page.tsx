"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function setting() {
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch("https://amin-messenger-backend-1-0-1.onrender.com//auth/check", {
          method: "GET",
          credentials: "include",
        });

        if (response.ok) {
          return;
        } else {
          router.replace("/login");
        }
      } catch (error) {
        console.log("Authentication error:", error);
        router.replace("/login");
      }
    };

    checkAuth();
  }, [router]);

  return (
    <main>
      <h1>Setting</h1>
    </main>
  );
}
