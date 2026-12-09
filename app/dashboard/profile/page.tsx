"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import LoadingSpinner from "@/app/components/LoadingSpinner";
import LoadingOverlay from "@/app/components/LoadingOverlay";

interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  username: string;
}

export default function profile() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const router = useRouter();

  useEffect(() => {
    let active = true;

    const getUser = async () => {
      try {
        const authResponse = await fetch("https://amin-messenger-backend-1-1.onrender.com/auth/check", {
          method: "GET",
          credentials: "include",
        });

        if (!authResponse.ok) {
          router.replace("/login");
          return;
        }

        const response = await fetch("https://amin-messenger-backend-1-1.onrender.com/dashboard", {
          method: "GET",
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("User konnte nicht geladen werden");
        }

        const data: User = await response.json();
        if (active) setUser(data);
      } catch (error) {
        console.error(error);
        router.replace("/login");
      } finally {
        if (active) setLoading(false);
      }
    };

    void getUser();

    return () => {
      active = false;
    };
  }, [router]);

  // Input-Felder aktualisieren
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setUser((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        [name]: value,
      };
    });
  };

  // Formular absenden
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!user) return;

    setIsSaving(true);
    try {
      const response = await fetch("https://amin-messenger-backend-1-1.onrender.com/dashboard", {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(user),
      });

      if (!response.ok) {
        throw new Error("User konnte nicht aktualisiert werden");
      }

      alert("Profile erfolgreich aktualisiert!");
    } catch (error) {
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return <LoadingOverlay label="Profil wird geladen …" />;
  }

  if (!user) {
    return <p className="text-center mt-10">User nicht gefunden.</p>;
  }

  return (
    <>
    <main>
      <div className="max-w-lg mx-auto mt-10 p-6 bg-white rounded-2xl shadow-md">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Profile</h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>

            <input
              type="email"
              name="email"
              value={user.email}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              First Name
            </label>

            <input
              type="text"
              name="firstName"
              value={user.firstName}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Last Name
            </label>

            <input
              type="text"
              name="lastName"
              value={user.lastName}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Username
            </label>

            <input
              type="text"
              name="username"
              value={user.username}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={isSaving}
            aria-busy={isSaving}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 font-semibold text-white transition duration-200 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSaving ? (
              <LoadingSpinner
                label="Profil wird gespeichert"
                size="sm"
                compact
                className="text-white"
              />
            ) : null}
            {isSaving ? "Speichern …" : "Save Changes"}
          </button>
        </form>
      </div>
    </main>
    {isSaving && <LoadingOverlay label="Profil wird gespeichert …" />}
    </>
  );
}
