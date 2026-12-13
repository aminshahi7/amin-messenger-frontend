"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import LoadingSpinner from "@/app/components/LoadingSpinner";
import LoadingOverlay from "@/app/components/LoadingOverlay";

type ContactType = {
  id: number;
  firstName: string;
  email: string;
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
          throw new Error("Kontakte konnten nicht geladen werden.");
        }

        const data = (await response.json()) as ContactType[];
        if (active) setContacts(data);
      } catch (error) {
        console.error("Could not load contacts for search:", error);
        if (active) {
          setContactsError(
            error instanceof Error
              ? error.message
              : "Kontakte konnten nicht geladen werden.",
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
        console.log("Contact konnte nicht hinzugefügt werden");
      }
    } catch (error) {
      console.log("Fehler:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!portalTarget) return null;

  return createPortal(
    <>
    <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-contact-title"
        className="relative my-auto max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
      >
        <button type="button" onClick={onClose} className="absolute right-4 top-4">
          ✕
        </button>

        <h2 id="add-contact-title" className="mb-4 text-xl font-bold">Add Contact</h2>

        <form onSubmit={handlesubmit}>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="text"
            placeholder="search e-mail..."
            className="w-full rounded-lg border p-3"
          />

          {contactsError && (
            <p role="alert" className="mt-2 text-sm text-red-600">
              {contactsError}
            </p>
          )}

          {query && !isLoadingContacts && !contactsError && (
            <ul className="mt-2 max-h-48 overflow-y-auto rounded-lg border border-gray-200">
              {filteredContacts.length > 0 ? (
                filteredContacts.map((contact) => (
                  <li key={contact.id}>
                    <button
                      type="button"
                      onClick={() => setEmail(contact.email)}
                      className="w-full px-3 py-2 text-left hover:bg-blue-50"
                    >
                      <span className="block font-medium text-gray-800">
                        {contact.firstName}
                      </span>
                      <span className="block text-sm text-gray-500">
                        {contact.email}
                      </span>
                    </button>
                  </li>
                ))
              ) : (
                <li className="px-3 py-2 text-sm text-gray-500">
                  Keine Kontakte gefunden.
                </li>
              )}
            </ul>
          )}

          <button
            disabled={isSubmitting}
            aria-busy={isSubmitting}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 p-3 text-white disabled:cursor-not-allowed disabled:opacity-70"
            type="submit"
          >
            {isSubmitting ? (
              <>
                <LoadingSpinner
                  size="sm"
                  className="text-white"
                />
              </>
            ) : (
              "Add"
            )}
          </button>
        </form>
      </div>
    </div>
    {(isLoadingContacts || isSubmitting) && <LoadingOverlay />}
    </>,
    portalTarget,
  );
}
