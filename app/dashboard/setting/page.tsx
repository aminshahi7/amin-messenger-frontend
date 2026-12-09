"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import LoadingSpinner from "@/app/components/LoadingSpinner";

export default function setting() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const checkAuth = async () => {
      try {
        const response = await fetch("https://amin-messenger-backend-1-1.onrender.com/auth/check", {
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
      } finally {
        if (active) setLoading(false);
      }
    };

    void checkAuth();

    return () => {
      active = false;
    };
  }, [router]);

  if (loading) {
    return (
      <main className="flex justify-center py-10">
        <LoadingSpinner label="Einstellungen werden geladen …" />
      </main>
    );
  }

  return (
    <main>
      <h1>Setting</h1>
    </main>
  );
}
