"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import LoadingSpinner from "@/app/components/LoadingSpinner";
import ProfilePicturePicker from "@/app/components/ProfilePicturePicker";


export default function Signup(){

    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [isWaitingForServer, setIsWaitingForServer] = useState(false);
    const [profilePicture, setProfilePicture] = useState<File | null>(null);

    const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (isLoading) return;

        setIsLoading(true);
        setIsWaitingForServer(true);
        
        const data = new FormData(event.currentTarget);

        const user = {
            username: data.get("username"),
            firstName: data.get("firstname"),
            lastName: data.get("lastname"),
            email: data.get("email"),
            password: data.get("password"),
        };
        const requestData = new FormData();
        requestData.append(
            "user",
            new Blob([JSON.stringify(user)], { type: "application/json" }),
        );
        if (profilePicture) {
            requestData.append("profilePicture", profilePicture);
        }

        try {
            const response = await fetch("https://amin-messenger-backend-1-1.onrender.com/api/signup", {
                method: "POST",
                body: requestData
            });

            setIsWaitingForServer(false);
            if (!response.ok) {
                let errorMessage = `Sign-up failed (HTTP ${response.status}).`;
                try {
                    const result: unknown = await response.json();
                    if (result && typeof result === "object") {
                        const body = result as { message?: unknown; detail?: unknown };
                        if (typeof body.message === "string") {
                            errorMessage = body.message;
                        } else if (typeof body.detail === "string") {
                            errorMessage = body.detail;
                        }
                    }
                } catch {
                    // Some backend errors, such as 401, have no response body.
                }
                alert(errorMessage);
                return;
            }

            router.push("/login");
            console.log("Sign-up successful");
        } catch (error) {
            console.error("Sign-up failed:", error);
            alert("Sign-up failed. Please try again.");
        } finally {
            setIsLoading(false);
            setIsWaitingForServer(false);
        }
    }

    return(

        <main>
          <div className="flex m-10 min-h-screen items-center justify-center  bg-green-200 px-4">

            <form
                onSubmit={onSubmit}
                className="w-full max-w-sm space-y-6 rounded-2xl border  border-slate-800 bg-slate-900 p-8 shadow-2xl shadow-blue-950/30"
            >

                {/* Header */}
                <div className="text-center">
                    <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 text-2xl font-bold text-white shadow-lg shadow-blue-600/30">
                    A
                    </div>

                    <h1 className="text-2xl font-bold tracking-tight text-white">
                    Create Account
                    </h1>

                    <p className="mt-2 text-xs text-slate-400">
                    Create your AminMessenger account
                    </p>
                </div>

                {/* Username */}
                <div className="space-y-2">
                    <label
                        htmlFor="username"
                        className="text-sm font-medium text-slate-300"
                    >
                    Username
                    </label>

                    <input
                        id="username"
                        type="text"
                        name="username"
                        placeholder="Your username"
                        required
                        className="w-full rounded-xl border border-slate-700 bg-slate-800/          70 px-4 py-3 text-white placeholder:text-slate-500 outline-none         transition duration-200 focus:border-blue-500 focus:ring-2          focus:ring-blue-500/20"
                    />
                </div>

                {/* First Name */}
                <div className="space-y-2">
                    <label
                        htmlFor="firstname"
                        className="text-sm font-medium text-slate-300"
                    >
                    First Name
                    </label>

                    <input
                        id="firstname"
                        type="text"
                        name="firstname"
                        placeholder="Your first name"
                        required
                        className="w-full rounded-xl border border-slate-700 bg-slate-800/          70 px-4 py-3 text-white placeholder:text-slate-500 outline-none         transition duration-200 focus:border-blue-500 focus:ring-2          focus:ring-blue-500/20"
                    />
                </div>

                {/* Last Name */}
                <div className="space-y-2">
                    <label
                        htmlFor="lastname"
                        className="text-sm font-medium text-slate-300"
                    >
                    Last Name
                    </label>

                    <input
                        id="lastname"
                        type="text"
                        name="lastname"
                        placeholder="Your last name"
                        required
                        className="w-full rounded-xl border border-slate-700 bg-slate-800/          70 px-4 py-3 text-white placeholder:text-slate-500 outline-none         transition duration-200 focus:border-blue-500 focus:ring-2          focus:ring-blue-500/20"
                    />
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
                        placeholder="At least 8 characters"
                        minLength={8}
                        required
                        className="w-full rounded-xl border border-slate-700 bg-slate-800/          70 px-4 py-3 text-white placeholder:text-slate-500 outline-none         transition duration-200 focus:border-blue-500 focus:ring-2          focus:ring-blue-500/20"
                    />
                </div>
                <ProfilePicturePicker onChange={setProfilePicture} />

                {/* Submit Button */}
                <button
                type="submit"
                disabled={isLoading}
                aria-busy={isLoading}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white shadow-lg shadow-blue-600/20 transition duration-200 hover:bg-blue-500 hover:shadow-blue-500/30 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
                >
                {isLoading ? (
                  <LoadingSpinner
                    size="sm"
                    className="text-white"
                  />
                ) : (
                  <>
                    Sign up
                    <span className="transition-transform duration-200 group-hover:translate-x-1">
                      →
                    </span>
                  </>
                )}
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
                        Please wait for the server to start.
                    </p>
                )}

                {/* Footer */}
                <p className="text-center text-sm text-slate-400">
                Already have an account?{" "}
                <a
                    href="/login"
                    className="font-medium text-blue-400 transition             hover:text-blue-300"
                >
                    Log in
                </a>
                </p>

            </form>
          </div>

        </main>
    )
}