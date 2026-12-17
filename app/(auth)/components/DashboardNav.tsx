"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import LoadingOverlay from "@/app/components/LoadingOverlay";
import UserAvatar from "@/app/components/UserAvatar";

type Contact = {
  id: number;
  firstName: string;
  email: string;
  profilePictureUrl: string | null;
};

type CurrentUser = {
  firstName: string;
  profilePictureUrl: string | null;
};

export default function DashboardNav() {
  const router = useRouter();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [search, setSearch] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [openingContact, setOpeningContact] = useState(false);
  const [error, setError] = useState("");
  const [currentUser, setCurrentUser] = useState<CurrentUser>({
    firstName: "A",
    profilePictureUrl: null,
  });
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchTriggerRef = useRef<HTMLButtonElement>(null);
  const query = search.trim().toLocaleLowerCase();
  const results = query
    ? contacts.filter(
        (contact) =>
          contact.firstName.toLocaleLowerCase().includes(query) ||
          contact.email.toLocaleLowerCase().includes(query),
      )
    : [];

  useEffect(() => {
    if (isSearchOpen) {
      searchInputRef.current?.focus();
    }
  }, [isSearchOpen]);

  useEffect(() => {
    let active = true;

    const loadContacts = async () => {
      try {
        const response = await fetch(
          "https://amin-messenger-backend-1-1.onrender.com/dashboard/contacts",
          { credentials: "include" },
        );

        if (!response.ok) {
          throw new Error("Contacts could not be loaded.");
        }


        const data = (await response.json()) as Contact[];
        if (active) setContacts(data);
      } catch (loadError) {
        console.error("Could not load contacts for navbar search:", loadError);
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Contacts could not be loaded.",
          );
        }
      }
    };

    void loadContacts();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    const loadCurrentUser = async () => {
      try {
        const response = await fetch(
          "https://amin-messenger-backend-1-1.onrender.com/dashboard",
          { credentials: "include" },
        );
        if (!response.ok) {
          throw new Error("User profile could not be loaded.");
        }

        const user = (await response.json()) as CurrentUser;
        if (active) setCurrentUser(user);
      } catch (loadError) {
        console.error("Could not load current user profile picture:", loadError);
      }
    };

    const handleProfileUpdated = () => void loadCurrentUser();

    void loadCurrentUser();
    window.addEventListener("amin-messenger:profile-updated", handleProfileUpdated);

    return () => {
      active = false;
      window.removeEventListener("amin-messenger:profile-updated", handleProfileUpdated);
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
        throw new Error("Could not open the chat.");
      }

      const conversation = (await response.json()) as { id: number };
      setSearch("");
      setIsSearchOpen(false);
      searchTriggerRef.current?.focus();
      router.push(`/dashboard/chats/conversation/${conversation.id}`);
    } catch (openError) {
      console.error("Could not open conversation:", openError);
      setError(
        openError instanceof Error
          ? openError.message
          : "Could not open the chat.",
      );
    } finally {
      setOpeningContact(false);
    }
  };

  return (
    <>
      <div className="navbar bg-white text-black shadow-sm">
        <div className="flex-1" aria-hidden="true" />
        <div className="navbar-center flex-1 justify-center px-4">
          <div
            className={`relative h-10 transition-[width] duration-300 ease-out motion-reduce:transition-none ${
              isSearchOpen ? "w-full max-w-xl" : "w-28"
            }`}
          >
            <button
              ref={searchTriggerRef}
              type="button"
              aria-label="Open contact search"
              aria-expanded={isSearchOpen}
              aria-controls="navbar-contact-search"
              tabIndex={isSearchOpen ? -1 : 0}
              onClick={() => setIsSearchOpen(true)}
              className={`absolute inset-0 flex items-center justify-center gap-2 border-b border-slate-300 bg-transparent text-sm text-slate-500 transition-[opacity,color,border-color] duration-200 hover:border-slate-500 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 motion-reduce:transition-none ${
                isSearchOpen
                  ? "pointer-events-none opacity-0"
                  : "opacity-100"
              }`}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-4 w-4"
              >
                <circle cx="11" cy="11" r="6.5" />
                <path d="m16 16 4 4" />
              </svg>
              Search
            </button>
            <input
              ref={searchInputRef}
              id="navbar-contact-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search"
              aria-label="Search contacts"
              aria-controls="navbar-contact-results"
              aria-hidden={!isSearchOpen}
              tabIndex={isSearchOpen ? 0 : -1}
              className={`absolute inset-0 h-10 w-full rounded-none border-0 border-b border-slate-300 bg-transparent py-2 pl-1 pr-9 text-sm text-slate-900 outline-none placeholder:text-slate-400 transition-[opacity,border-color] duration-200 focus:border-blue-500 focus:ring-0 motion-reduce:transition-none ${
                isSearchOpen ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            />
            <button
              type="button"
              aria-label="Close contact search"
              tabIndex={isSearchOpen ? 0 : -1}
              aria-hidden={!isSearchOpen}
              onClick={() => {
                setSearch("");
                setIsSearchOpen(false);
                searchTriggerRef.current?.focus();
              }}
              className={`absolute right-0 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 transition-opacity duration-200 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 motion-reduce:transition-none ${
                isSearchOpen
                  ? "opacity-100"
                  : "pointer-events-none opacity-0"
              }`}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-4 w-4"
              >
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
            {isSearchOpen && query && (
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
                          className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-blue-50 disabled:opacity-60"
                        >
                          <UserAvatar
                            name={contact.firstName}
                            src={contact.profilePictureUrl}
                            className="h-9 w-9"
                          />
                          <span className="min-w-0">
                            <span className="block truncate font-medium">
                              {contact.firstName}
                            </span>
                            <span className="block truncate text-sm text-gray-500">
                              {contact.email}
                            </span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="p-3 text-sm text-gray-500">
                    No contacts found.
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
              <UserAvatar
                name={currentUser.firstName}
                src={currentUser.profilePictureUrl}
                className="h-10 w-10"
              />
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
      {openingContact && <LoadingOverlay />}
    </>
  );
}
