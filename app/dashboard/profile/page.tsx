"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import FeedbackBanner from "@/app/components/FeedbackBanner";
import LoadingSpinner from "@/app/components/LoadingSpinner";
import PageHeader from "@/app/components/PageHeader";
import ProfilePicturePicker from "@/app/components/ProfilePicturePicker";
import UserAvatar from "@/app/components/UserAvatar";
import {
  IconAt,
  IconCamera,
  IconMail,
  IconUser,
} from "@/app/components/icons";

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

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-5xl flex-1 px-4 pb-32 pt-6 sm:px-6 sm:pt-8">
        <div className="mb-8 space-y-3" aria-hidden="true">
          <div className="skeleton h-3 w-20" />
          <div className="skeleton h-9 w-56" />
          <div className="skeleton h-3.5 w-72 max-w-full" />
        </div>
        <div
          className="overflow-hidden rounded-[2rem] border border-line bg-surface/80"
          aria-hidden="true"
        >
          <div className="skeleton h-36 rounded-none" />
          <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-2">
            <div className="space-y-4">
              <div className="skeleton h-4 w-36" />
              <div className="skeleton h-12 w-full" />
              <div className="skeleton h-12 w-full" />
              <div className="skeleton h-12 w-full" />
            </div>
            <div className="space-y-4">
              <div className="skeleton h-4 w-36" />
              <div className="skeleton h-44 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        {feedback && <FeedbackBanner tone="error">{feedback.message}</FeedbackBanner>}
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 px-4 pb-32 pt-6 sm:px-6 sm:pt-8">
      <PageHeader
        eyebrow="Account"
        title={
          <>
            Your <span className="text-gradient">profile</span>
          </>
        }
        description="Manage your personal details and profile picture."
      />

      {feedback && (
        <FeedbackBanner tone={feedback.type} className="mb-6">
          {feedback.message}
        </FeedbackBanner>
      )}

      <section className="overflow-hidden rounded-[2rem] border border-line bg-surface/85 shadow-[var(--shadow-lift)] backdrop-blur-xl">
        {/* Cover */}
        <div className="accent-gradient relative h-32 overflow-hidden sm:h-40">
          <span
            aria-hidden="true"
            className="pattern-grid absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_top_left,#000,transparent_75%)]"
          />
          <span
            aria-hidden="true"
            className="absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/20 blur-3xl"
          />
          <span
            aria-hidden="true"
            className="absolute -bottom-24 left-1/4 h-48 w-48 rounded-full bg-fuchsia-200/30 blur-3xl"
          />
        </div>

        {/* Identity */}
        <div className="px-6 sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <UserAvatar
                name={`${profile.firstName} ${profile.lastName}`}
                src={profile.profilePictureUrl}
                className="-mt-10 h-20 w-20 border-4 border-surface text-2xl shadow-[var(--shadow-lift)] sm:-mt-12 sm:h-24 sm:w-24"
              />
              <div className="min-w-0 pb-1">
                <h2 className="truncate text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                  {profile.firstName} {profile.lastName}
                </h2>
                <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-muted">
                  <IconAt className="h-3.5 w-3.5 shrink-0 text-accent" />
                  {profile.username}
                </p>
              </div>
            </div>
            <span className="chip mb-1 hidden w-fit sm:inline-flex">
              <IconMail className="h-3.5 w-3.5 text-accent" />
              <span className="max-w-56 truncate">{profile.email}</span>
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(290px,0.82fr)]">
            <section aria-labelledby="personal-details-heading">
              <div className="mb-5 flex items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-ink">
                  <IconUser className="h-5 w-5" />
                </span>
                <div>
                  <h3
                    id="personal-details-heading"
                    className="text-base font-semibold text-ink"
                  >
                    Personal details
                  </h3>
                  <p className="mt-0.5 text-sm text-muted">
                    Update the information associated with your account.
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block text-sm font-medium text-ink-soft">
                  First name
                  <input
                    name="firstName"
                    autoComplete="given-name"
                    value={profile.firstName}
                    onChange={handleChange}
                    maxLength={100}
                    required
                    className="field mt-2 h-12"
                  />
                </label>

                <label className="block text-sm font-medium text-ink-soft">
                  Last name
                  <input
                    name="lastName"
                    autoComplete="family-name"
                    value={profile.lastName}
                    onChange={handleChange}
                    maxLength={100}
                    required
                    className="field mt-2 h-12"
                  />
                </label>

                <label className="block text-sm font-medium text-ink-soft sm:col-span-2">
                  Username
                  <div className="relative mt-2">
                    <input
                      name="username"
                      autoComplete="username"
                      value={profile.username}
                      onChange={handleChange}
                      maxLength={100}
                      required
                      className="field peer h-12 pl-10"
                    />
                    <IconAt className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint transition-colors peer-focus:text-accent" />
                  </div>
                </label>

                <label className="block text-sm font-medium text-ink-soft sm:col-span-2">
                  Email address
                  <div className="relative mt-2">
                    <input
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={profile.email}
                      onChange={handleChange}
                      maxLength={254}
                      required
                      className="field peer h-12 pl-10"
                    />
                    <IconMail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint transition-colors peer-focus:text-accent" />
                  </div>
                  <span className="mt-2 block text-xs font-normal text-muted">
                    You will stay signed in after changing your email.
                  </span>
                </label>
              </div>
            </section>

            <section aria-labelledby="profile-picture-heading">
              <div className="mb-5 flex items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-ink">
                  <IconCamera className="h-5 w-5" />
                </span>
                <div>
                  <h3
                    id="profile-picture-heading"
                    className="text-base font-semibold text-ink"
                  >
                    Profile picture
                  </h3>
                  <p className="mt-0.5 text-sm text-muted">
                    Choose a new image and apply a square crop before saving.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-line bg-surface-2/60 p-4 sm:p-5">
                <ProfilePicturePicker
                  key={picturePickerVersion}
                  onChange={setProfilePicture}
                />
              </div>
              <p className="mt-3 text-xs leading-5 text-muted">
                JPEG, PNG, or WebP, up to 5 MB. Your previous Cloudinary image is removed
                when the new one is saved.
              </p>
            </section>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-line bg-surface-2/60 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p className="flex items-center gap-2 text-xs font-medium text-muted">
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${hasChanges ? "bg-warn" : "bg-success"}`}
              />
              {hasChanges ? "You have unsaved changes" : "Everything is up to date"}
            </p>
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={discardChanges}
                disabled={!hasChanges || isSaving}
                className="btn-modern btn-ghost-modern h-11 px-5"
              >
                Discard changes
              </button>
              <button
                type="submit"
                disabled={!hasChanges || isSaving}
                aria-busy={isSaving}
                className="btn-modern btn-primary-modern h-11 px-6"
              >
                {isSaving && <LoadingSpinner size="sm" className="text-white" />}
                {isSaving ? "Saving changes…" : "Save changes"}
              </button>
            </div>
          </div>
        </form>
      </section>
    </div>
  );
}
