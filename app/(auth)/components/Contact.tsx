"use client";

import { useState } from "react";
import LoadingSpinner from "@/app/components/LoadingSpinner";
import UserAvatar from "@/app/components/UserAvatar";
import { IconArrowRight, IconTrash } from "@/app/components/icons";

type ContactProps = {
  id: number;
  firstName: string;
  email: string;
  profilePictureUrl: string | null;
  onDelete: (email: string) => void;
  onClick: () => void;
};

export default function Contact({
  id,
  firstName,
  email,
  profilePictureUrl,
  onDelete,
  onClick,
}: ContactProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async (email: string) => {
    if (isDeleting) return;

    setIsDeleting(true);
    try {
      const response = await fetch(
        "https://amin-messenger-backend-1-1.onrender.com/dashboard/delete-contact",
        {
          method: "DELETE",
          headers: {
            "Content-Type": "text/plain",
          },
          body: email,
          credentials: "include",
        },
      );

      const data = await response.text();

      if (response.ok) {
        onDelete(email);
        console.log(email + " deleted");
        console.log(data);
      } else {
        console.log("Not deleted:", data);
      }
    } catch (error) {
      console.error("Error deleting contact:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <article
      onClick={onClick}
      data-contact-id={id}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick();
        }
      }}
      className="group relative flex cursor-pointer items-center gap-3.5 rounded-2xl border border-line bg-surface/80 p-4 text-left shadow-[var(--shadow-soft)] backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/35 hover:bg-surface hover:shadow-[var(--shadow-lift)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
    >
      <UserAvatar name={firstName} src={profilePictureUrl} className="h-12 w-12 text-base" />

      <div className="min-w-0 flex-1">
        <h2 className="truncate text-[0.95rem] font-semibold text-ink">{firstName}</h2>
        <p className="truncate text-xs text-muted">{email}</p>
        <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-accent-ink opacity-100 transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100">
          Message
          <IconArrowRight className="h-3 w-3" />
        </span>
      </div>

      <button
        type="button"
        disabled={isDeleting}
        onClick={(event) => {
          event.stopPropagation();
          void handleDelete(email);
        }}
        aria-label={isDeleting ? "Deleting contact" : `Delete ${firstName}`}
        title={isDeleting ? "Deleting contact" : "Delete contact"}
        className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-faint transition-colors hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger/40 disabled:cursor-not-allowed"
      >
        {isDeleting ? (
          <LoadingSpinner size="sm" className="text-danger" />
        ) : (
          <IconTrash className="h-4 w-4" />
        )}
      </button>
    </article>
  );
}
