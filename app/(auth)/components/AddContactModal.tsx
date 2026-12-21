"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import FeedbackBanner from "@/app/components/FeedbackBanner";
import LoadingSpinner from "@/app/components/LoadingSpinner";
import UserAvatar from "@/app/components/UserAvatar";
import {
  IconClose,
  IconPlus,
  IconSearch,
  IconUserPlus,
} from "@/app/components/icons";

type ContactType = {
  id: number;
  firstName: string;
  email: string;
  profilePictureUrl?: string | null;
};

type Props = {
  onClose: () => void;
  onAdd: () => void;
};

const subscribeToPortalTarget = () => () => {};
const getPortalTarget = () => document.body;
const getServerPortalTarget = () => null;

export default function AddContactModal({ onClose, onAdd }: Props) {
  const portalTarget = useSyncExternalStore(
    subscribeToPortalTarget,
    getPortalTarget,
    getServerPortalTarget,
  );
  const [email, setEmail] = useState("");
  const [contacts, setContacts] = useState<ContactType[]>([]);
  const [isLoadingContacts, setIsLoadingContacts] = useState(true);
  const [contactsError, setContactsError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const query = email.trim().toLocaleLowerCase();
  const filteredContacts = query
    ? contacts.filter(
        (contact) =>
          contact.firstName.toLocaleLowerCase().includes(query) ||
          contact.email.toLocaleLowerCase().includes(query),
      )
    : [];

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  useEffect(() => {
    let active = true;

    const loadContacts = async () => {
      try {
        const response = await fetch(
          "https://amin-messenger-backend-1-1.onrender.com/dashboard/contacts",
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
            credentials: "include",
          },
        );

        if (!response.ok) {
          throw new Error("Contacts could not be loaded.");
        }

        const data = (await response.json()) as ContactType[];
        if (active) setContacts(data);
      } catch (error) {
        console.error("Could not load contacts for search:", error);
        if (active) {
          setContactsError(
            error instanceof Error
              ? error.message
              : "Contacts could not be loaded.",
          );
        }
      } finally {
        if (active) setIsLoadingContacts(false);
      }
    };

    void loadContacts();

    return () => {
      active = false;
    };
  }, []);

  const handlesubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      const Response = await fetch(
        "https://amin-messenger-backend-1-1.onrender.com/dashboard/add-contact",
        {
          method: "POST",
          headers: {
            "Content-Type": "text/plain",
          },
          credentials: "include",
          body: email,
        },
      );

      if (Response.ok) {
        onAdd();
        onClose();
      } else {
        console.log("Could not add contact");
      }
    } catch (error) {
      console.log("Error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!portalTarget) return null;

  return createPortal(
    <div
      className="animate-fade fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-[#05070f]/55 p-4 backdrop-blur-md"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-contact-title"
        className="animate-pop relative my-auto flex max-h-[calc(100dvh-2rem)] w-full max-w-md flex-col overflow-hidden rounded-[1.75rem] border border-line bg-surface shadow-[var(--shadow-lift)]"
      >
        <div className="relative border-b border-line bg-surface-2/50 px-6 pb-5 pt-6">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close add contact dialog"
            className="icon-btn absolute right-4 top-4 h-8 w-8"
          >
            <IconClose className="h-4 w-4" />
          </button>

          <span className="accent-gradient grid h-11 w-11 place-items-center rounded-2xl text-white shadow-[var(--shadow-glow)]">
            <IconUserPlus className="h-5 w-5" />
          </span>
          <h2
            id="add-contact-title"
            className="mt-4 text-xl font-semibold tracking-tight text-ink"
          >
            Add a contact
          </h2>
          <p className="mt-1 max-w-xs text-sm leading-6 text-muted">
            Search for someone by name or email, then add them to your list.
          </p>
        </div>

        <form onSubmit={handlesubmit} className="space-y-4 overflow-y-auto p-6">
          <div className="relative">
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              type="text"
              placeholder="Search by name or email…"
              aria-label="Search by name or email"
              autoFocus
              className="field peer h-12 pl-10 pr-10"
            />
            <IconSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint transition-colors peer-focus:text-accent" />
            {isLoadingContacts && (
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2">
                <LoadingSpinner size="sm" />
              </span>
            )}
          </div>

          {contactsError && <FeedbackBanner tone="error">{contactsError}</FeedbackBanner>}

          {query && !isLoadingContacts && !contactsError && (
            <ul className="max-h-56 space-y-1 overflow-y-auto rounded-2xl border border-line bg-surface-2/50 p-1.5">
              {filteredContacts.length > 0 ? (
                filteredContacts.map((contact) => (
                  <li key={contact.id}>
                    <button
                      type="button"
                      onClick={() => setEmail(contact.email)}
                      className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-surface focus-visible:outline-none focus-visible:bg-surface"
                    >
                      <UserAvatar
                        name={contact.firstName}
                        src={contact.profilePictureUrl ?? null}
                        className="h-8 w-8 text-xs"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-ink">
                          {contact.firstName}
                        </span>
                        <span className="block truncate text-xs text-muted">
                          {contact.email}
                        </span>
                      </span>
                    </button>
                  </li>
                ))
              ) : (
                <li className="px-3 py-4 text-center text-sm text-muted">
                  No contacts found.
                </li>
              )}
            </ul>
          )}

          <button
            disabled={isSubmitting}
            aria-busy={isSubmitting}
            className="btn-modern btn-primary-modern h-12 w-full"
            type="submit"
          >
            {isSubmitting ? (
              <>
                <LoadingSpinner size="sm" className="text-white" />
                Adding&hellip;
              </>
            ) : (
              <>
                <IconPlus className="h-4 w-4" />
                Add contact
              </>
            )}
          </button>
        </form>
      </div>
    </div>,
    portalTarget,
  );
}
