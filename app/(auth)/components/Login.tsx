"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Image from "next/image";

export default function Login() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isWaitingForServer, setIsWaitingForServer] = useState(false);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isLoading) return;

    setIsLoading(true);
    setIsWaitingForServer(true);

    const formData = new FormData(event.currentTarget);

    const data = {
      email: formData.get("email"),
      password: formData.get("password"),
    };

    try {
      const response = await fetch(
        "https://amin-messenger-backend-1-1.onrender.com/api/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify(data),
        },
      );

      setIsWaitingForServer(false);
      const text = await response.text();

      const result = text ? JSON.parse(text) : null;

      console.log("HTTP-Status:", response.status);
      console.log("Response:", result);

      if (!response.ok) {
        throw new Error(result?.message || "Login failed");
      }

      console.log("Login erfolgreich:", result);

      router.push("/dashboard");
    } catch (error) {
      console.error("Login error:", error);
    } finally {
      setIsLoading(false);
      setIsWaitingForServer(false);
    }
  };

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
      <div className="flex m-15items-center justify-center  bg-green-200 px-4">
        <form
          onSubmit={onSubmit}
          className="w-full max-w-md space-y-6 rounded-2xl border  border-slate-800 bg-slate-900 p-8 shadow-2xl shadow-blue-950/30"
        >
          {/* Header */}
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-2xl font-bold text-white shadow-lg shadow-blue-600/30">
              A
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-white">
              Login
            </h1>
          </div>

          {/* Email */}
          <div className="space-y-2">
            <label
              htmlFor="email"
              className="text-sm font-medium text-slate-300"
            >
              Email
            </label>

            <input
              id="email"
              type="email"
              name="email"
              placeholder="name@example.com"
              required
              className="w-full rounded-xl border border-slate-700 bg-slate-800/          70 px-4 py-3 text-white placeholder:text-slate-500 outline-none         transition duration-200 focus:border-blue-500 focus:ring-2          focus:ring-blue-500/20"
            />
          </div>

          {/* Password */}
          <div className="space-y-2">
            <label
              htmlFor="password"
              className="text-sm font-medium text-slate-300"
            >
              Password
            </label>

            <input
              id="password"
              type="password"
              name="password"
              placeholder="Enter your password"
              required
              className="w-full rounded-xl border border-slate-700 bg-slate-800/ 70 px-4 py-3 text-white placeholder:text-slate-500 outline-none         transition duration-200 focus:border-blue-500 focus:ring-2          focus:ring-blue-500/20"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            aria-busy={isLoading}
            className="group hover:cursor-pointer flex w-full items-center justify-center gap-2          rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white shadow-lg         shadow-blue-600/20 transition duration-200 hover:bg-blue-500          hover:shadow-blue-500/30 active:scale-[0.98]"
          >
            {isLoading ? "" : "Login"}
            <span
              aria-hidden="true"
              className={
                isLoading
                  ? "h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                  : "transition-transform duration-200 group-hover:translate-x-1"
              }
            >
              {isLoading ? "" : "→"}
            </span>
          </button>
          {isWaitingForServer && (
            <p
              role="status"
              aria-live="polite"
              className="flex items-center justify-center gap-2 rounded-xl border border-blue-400/20 bg-blue-500/10 px-4 py-3 text-center text-sm text-blue-100"
            >
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-blue-400"
              />
              Wait until the server is turned on.
            </p>
          )}
        </form>
      </div>
    </main>
  );
}
