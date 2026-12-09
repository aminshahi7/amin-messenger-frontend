"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import LoadingOverlay from "@/app/components/LoadingOverlay";

type Contact = {
  id: number;
  firstName: string;
  email: string;
};

export default function DashboardNav() {
  const router = useRouter();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [search, setSearch] = useState("");
  const [isLoadingContacts, setIsLoadingContacts] = useState(true);
  const [openingContact, setOpeningContact] = useState(false);
  const [error, setError] = useState("");
  const query = search.trim().toLocaleLowerCase();
  const results = query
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
          { credentials: "include" },
        );

        if (!response.ok) {
          throw new Error("Kontakte konnten nicht geladen werden.");
        }


        const data = (await response.json()) as Contact[];
        if (active) setContacts(data);
      } catch (loadError) {
        console.error("Could not load contacts for navbar search:", loadError);
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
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

  const openConversation = async (contact: Contact) => {
    setOpeningContact(true);
    setError("");

    try {
      const response = await fetch(
        `https://amin-messenger-backend-1-1.onrender.com/chat/conversations/${contact.id}`,
        {
          method: "POST",
          credentials: "include",
        },
      );

      if (!response.ok) {
        throw new Error("Der Chat konnte nicht geöffnet werden.");
      }

      const conversation = (await response.json()) as { id: number };
      router.push(`/dashboard/chats/conversation/${conversation.id}`);
    } catch (openError) {
      console.error("Could not open conversation:", openError);
      setError(
        openError instanceof Error
          ? openError.message
          : "Der Chat konnte nicht geöffnet werden.",
      );
    } finally {
      setOpeningContact(false);
    }
  };

  return (
    <>
      <div className="navbar bg-white text-black shadow-sm">
        <div className="flex-1">
          <a className="btn btn-ghost text-xl text-black">AminMessenger</a>
        </div>
        <div className="navbar-center flex-1 justify-center px-4">
          <div className="relative w-full max-w-2xl">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Kontakte suchen"
              aria-label="Kontakte suchen"
              aria-controls="navbar-contact-results"
              className="input w-full border-black bg-white text-black placeholder:text-black"
            />
            {query && (
              <div
                id="navbar-contact-results"
                className="absolute left-0 right-0 top-full z-[60] mt-1 max-h-72 overflow-y-auto rounded-lg border border-gray-200 bg-white text-black shadow-lg"
              >
                {error ? (
                  <p role="alert" className="p-3 text-sm text-red-600">
                    {error}
                  </p>
                ) : results.length > 0 ? (
                  <ul>
                    {results.map((contact) => (
                      <li key={contact.id}>
                        <button
                          type="button"
                          disabled={openingContact}
                          onClick={() => void openConversation(contact)}
                          className="w-full px-4 py-3 text-left hover:bg-blue-50 disabled:opacity-60"
                        >
                          <span className="block font-medium">
                            {contact.firstName}
                          </span>
                          <span className="block text-sm text-gray-500">
                            {contact.email}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="p-3 text-sm text-gray-500">
                    Keine Kontakte gefunden.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
        <div className="flex flex-1 justify-end gap-2">
          <div className="dropdown dropdown-end">
            <div
              tabIndex={0}
              role="button"
              className="btn btn-ghost btn-circle avatar text-black"
            >
              <div className="w-10 rounded-full">
                <img
                  alt="Tailwind CSS Navbar component"
                  src="https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp"
                />
              </div>
            </div>
            <ul
              tabIndex={-1}
              className="menu menu-sm dropdown-content rounded-box z-1 mt-3 w-52 bg-white p-2 text-black shadow"
            >
              <li>
                <a href="/dashboard/profile">Profile 👤</a>
              </li>
              <li>
                <a href="/dashboard/contacts">Contacts 👥</a>
              </li>
              <li>
                <a href="/dashboard/setting">Settings ⚙️</a>
              </li>
              <li>
                <a href="/dashboard/chats">Chats 💬</a>
              </li>
              <li>
                <a>Logout 🚪</a>
              </li>
            </ul>
          </div>
        </div>
      </div>
      {(isLoadingContacts || openingContact) && <LoadingOverlay />}
    </>
  );
}
