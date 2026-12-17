"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import LoadingOverlay from "@/app/components/LoadingOverlay";
import LoadingSpinner from "@/app/components/LoadingSpinner";
import ProfilePicturePicker from "@/app/components/ProfilePicturePicker";
import UserAvatar from "@/app/components/UserAvatar";

type Profile = {
  email: string;
  firstName: string;
  lastName: string;
  username: string;
  profilePictureUrl: string | null;
};

type Feedback = {
  type: "success" | "error";
  message: string;
};

async function getErrorMessage(response: Response) {
  try {
    const body: unknown = await response.json();
    if (typeof body === "object" && body !== null) {
      const detail = "detail" in body ? body.detail : undefined;
      const message = "message" in body ? body.message : undefined;
      if (typeof detail === "string") return detail;
      if (typeof message === "string") return message;
    }
  } catch {
    // The server may return an empty or non-JSON error response.
  }

  return `Could not save your profile (HTTP ${response.status}).`;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [savedProfile, setSavedProfile] = useState<Profile | null>(null);
  const [profilePicture, setProfilePicture] = useState<File | null>(null);
  const [picturePickerVersion, setPicturePickerVersion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const router = useRouter();

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      try {
        const response = await fetch(
          "https://amin-messenger-backend-1-1.onrender.com/dashboard",
          { credentials: "include" },
        );

        if (response.status === 401) {
          router.replace("/login");
          return;
        }
        if (!response.ok) {
          throw new Error(`Could not load your profile (HTTP ${response.status}).`);
        }

        const data = (await response.json()) as Profile;
        if (active) {
          setProfile(data);
          setSavedProfile(data);
        }
      } catch (error) {
        console.error("Could not load profile:", error);
        if (active) {
          setFeedback({
            type: "error",
            message: error instanceof Error ? error.message : "Could not load your profile.",
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadProfile();
    return () => {
      active = false;
    };
  }, [router]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.currentTarget;
    setProfile((current) => current ? { ...current, [name]: value } : current);
    setFeedback(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!profile || isSaving) return;

    setIsSaving(true);
    setFeedback(null);

    const requestData = new FormData();
    requestData.append(
      "profile",
      new Blob(
        [JSON.stringify({
          username: profile.username,
          firstName: profile.firstName,
          lastName: profile.lastName,
          email: profile.email,
        })],
        { type: "application/json" },
      ),
    );
    if (profilePicture) {
      requestData.append("profilePicture", profilePicture);
    }

    try {
      const response = await fetch(
        "https://amin-messenger-backend-1-1.onrender.com/dashboard/profile",
        {
          method: "PUT",
          credentials: "include",
          body: requestData,
        },
      );

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const updatedProfile = (await response.json()) as Profile;
      const replacedExistingPicture = Boolean(profilePicture && profile.profilePictureUrl);
      setProfile(updatedProfile);
      setSavedProfile(updatedProfile);
      setProfilePicture(null);
      setPicturePickerVersion((version) => version + 1);
      window.dispatchEvent(new Event("amin-messenger:profile-updated"));
      setFeedback({
        type: "success",
        message: replacedExistingPicture
          ? "Profile updated. Your previous profile picture was deleted from Cloudinary."
          : "Your profile has been updated.",
      });
    } catch (error) {
      console.error("Could not save profile:", error);
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Could not save your profile.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const hasChanges = Boolean(
    profile
    && savedProfile
    && (
      profile.username !== savedProfile.username
      || profile.firstName !== savedProfile.firstName
      || profile.lastName !== savedProfile.lastName
      || profile.email !== savedProfile.email
      || profilePicture
    ),
  );

  const discardChanges = () => {
    setProfile(savedProfile);
    setProfilePicture(null);
    setPicturePickerVersion((version) => version + 1);
    setFeedback(null);
  };

  if (loading) return <LoadingOverlay />;

  if (!profile) {
    return (
      <main className="mx-auto max-w-3xl p-6">
        {feedback && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {feedback.message}
          </p>
        )}
      </main>
    );
  }

  const inputClassName =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

  return (
    <main className="min-h-full bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-600">
            Account
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Your profile
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Manage your personal details and profile picture.
          </p>
        </div>

        {feedback && (
          <p
            role={feedback.type === "error" ? "alert" : "status"}
            className={`mb-6 rounded-xl border px-4 py-3 text-sm ${
              feedback.type === "error"
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-emerald-200 bg-emerald-50 text-emerald-800"
            }`}
          >
            {feedback.message}
          </p>
        )}

        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-blue-800 px-6 py-7 sm:px-8">
            <div className="flex items-center gap-4">
              <UserAvatar
                name={`${profile.firstName} ${profile.lastName}`}
                src={profile.profilePictureUrl}
                className="h-16 w-16 border-2 border-white/70 text-xl"
              />
              <div className="min-w-0">
                <h2 className="truncate text-xl font-semibold text-white">
                  {profile.firstName} {profile.lastName}
                </h2>
                <p className="mt-1 truncate text-sm text-blue-100">
                  @{profile.username}
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.8fr)]">
              <section aria-labelledby="personal-details-heading">
                <div className="mb-5">
                  <h3 id="personal-details-heading" className="text-lg font-semibold text-slate-900">
                    Personal details
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Update the information associated with your account.
                  </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="block text-sm font-medium text-slate-700">
                    First name
                    <input
                      name="firstName"
                      autoComplete="given-name"
                      value={profile.firstName}
                      onChange={handleChange}
                      maxLength={100}
                      required
                      className={inputClassName}
                    />
                  </label>

                  <label className="block text-sm font-medium text-slate-700">
                    Last name
                    <input
                      name="lastName"
                      autoComplete="family-name"
                      value={profile.lastName}
                      onChange={handleChange}
                      maxLength={100}
                      required
                      className={inputClassName}
                    />
                  </label>

                  <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
                    Username
                    <input
                      name="username"
                      autoComplete="username"
                      value={profile.username}
                      onChange={handleChange}
                      maxLength={100}
                      required
                      className={inputClassName}
                    />
                  </label>

                  <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
                    Email address
                    <input
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={profile.email}
                      onChange={handleChange}
                      maxLength={254}
                      required
                      className={inputClassName}
                    />
                    <span className="mt-2 block text-xs font-normal text-slate-500">
                      You will stay signed in after changing your email.
                    </span>
                  </label>
                </div>
              </section>

              <section aria-labelledby="profile-picture-heading">
                <div className="mb-5">
                  <h3 id="profile-picture-heading" className="text-lg font-semibold text-slate-900">
                    Profile picture
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Choose a new image and apply a square crop before saving.
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-900 p-4 sm:p-5">
                  <ProfilePicturePicker
                    key={picturePickerVersion}
                    onChange={setProfilePicture}
                  />
                </div>
                <p className="mt-3 text-xs leading-5 text-slate-500">
                  JPEG, PNG, or WebP, up to 5 MB. Your previous Cloudinary image is removed when the new one is saved.
                </p>
              </section>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50 px-6 py-5 sm:flex-row sm:justify-end sm:px-8">
              <button
                type="button"
                onClick={discardChanges}
                disabled={!hasChanges || isSaving}
                className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Discard changes
              </button>
              <button
                type="submit"
                disabled={!hasChanges || isSaving}
                aria-busy={isSaving}
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSaving && <LoadingSpinner size="sm" className="text-white" />}
                {isSaving ? "Saving changes…" : "Save changes"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
