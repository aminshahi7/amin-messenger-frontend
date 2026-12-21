"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Brand from "@/app/components/Brand";
import LoadingOverlay from "@/app/components/LoadingOverlay";
import UserAvatar from "@/app/components/UserAvatar";
import { useDashboardTheme } from "@/app/dashboard/DashboardThemeProvider";
import {
  IconChat,
  IconChevronRight,
  IconClose,
  IconLogout,
  IconMoon,
  IconSearch,
  IconSettings,
  IconSun,
  IconUser,
  IconUsers,
} from "@/app/components/icons";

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

const menuItems = [
  {
    href: "/dashboard/profile",
    label: "Profile",
    description: "Your personal details",
    icon: IconUser,
  },
  {
    href: "/dashboard/chats",
    label: "Chats",
    description: "Open your inbox",
    icon: IconChat,
  },
  {
    href: "/dashboard/contacts",
    label: "Contacts",
    description: "Manage your people",
    icon: IconUsers,
  },
  {
    href: "/dashboard/setting",
    label: "Settings",
    description: "Theme & preferences",
    icon: IconSettings,
  },
];

export default function DashboardNav() {
  const router = useRouter();
  const { theme, setTheme } = useDashboardTheme();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [search, setSearch] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openingContact, setOpeningContact] = useState(false);
  const [error, setError] = useState("");
  const [currentUser, setCurrentUser] = useState<CurrentUser>({
    firstName: "A",
    profilePictureUrl: null,
  });
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchTriggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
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

  useEffect(() => {
    if (!isMenuOpen) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping = Boolean(
        target &&
          (target.tagName === "INPUT" ||
            target.tagName === "TEXTAREA" ||
            target.tagName === "SELECT" ||
            target.isContentEditable),
      );
      const isSlash =
        event.key === "/" && !isTyping && !event.metaKey && !event.ctrlKey && !event.altKey;
      const isCommandK = event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey);

      if (isSlash || isCommandK) {
        event.preventDefault();
        setIsSearchOpen(true);
      }
    };

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const closeSearch = () => {
    setSearch("");
    setIsSearchOpen(false);
    searchTriggerRef.current?.focus();
  };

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

  const searchTriggerLabel = "Open contact search";

  return (
    <>
      <div className="glass-strong border-b border-line">
        <div className="relative mx-auto flex h-16 max-w-6xl items-center gap-2 px-3 sm:gap-3 sm:px-6">
          {/* Brand */}
          <div className={`items-center ${isSearchOpen ? "hidden sm:flex" : "flex"}`}>
            <Brand href="/dashboard" wordmarkClassName="hidden sm:inline" />
          </div>

          {/* Search */}
          <div className="flex min-w-0 flex-1 items-center justify-center px-1 sm:px-4">
            <div
              className={`relative h-10 transition-[width] duration-300 ease-out motion-reduce:transition-none ${
                isSearchOpen ? "w-full max-w-xl" : "w-10 sm:w-44 md:w-56"
              }`}
            >
              <button
                ref={searchTriggerRef}
                type="button"
                aria-label={searchTriggerLabel}
                aria-expanded={isSearchOpen}
                aria-controls="navbar-contact-search"
                tabIndex={isSearchOpen ? -1 : 0}
                onClick={() => setIsSearchOpen(true)}
                className={`absolute inset-0 flex items-center justify-center gap-2 rounded-full border border-line bg-surface-2/70 px-3 text-sm text-muted transition-all duration-200 hover:border-line-strong hover:bg-surface-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/45 sm:justify-start ${
                  isSearchOpen ? "pointer-events-none opacity-0" : "opacity-100"
                }`}
              >
                <IconSearch className="h-4 w-4 shrink-0" />
                <span className="hidden truncate sm:inline">Search people</span>
                <kbd className="ml-auto hidden rounded-md border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] leading-none text-faint md:inline">
                  /
                </kbd>
              </button>

              <div
                className={`absolute inset-0 transition-opacity duration-200 motion-reduce:transition-none ${
                  isSearchOpen ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
              >
                <IconSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-accent" />
                <input
                  ref={searchInputRef}
                  id="navbar-contact-search"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") closeSearch();
                  }}
                  placeholder="Search contacts by name or email…"
                  aria-label="Search contacts"
                  aria-controls="navbar-contact-results"
                  aria-hidden={!isSearchOpen}
                  tabIndex={isSearchOpen ? 0 : -1}
                  className="h-10 w-full rounded-full border border-line-strong bg-surface pl-10 pr-10 text-sm text-ink outline-none transition-all duration-200 placeholder:text-faint focus:border-accent focus:shadow-[0_0_0_4px_var(--accent-soft)]"
                />
                <button
                  type="button"
                  aria-label="Close contact search"
                  tabIndex={isSearchOpen ? 0 : -1}
                  aria-hidden={!isSearchOpen}
                  onClick={closeSearch}
                  className={`absolute right-1.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/45 ${
                    isSearchOpen ? "opacity-100" : "pointer-events-none opacity-0"
                  }`}
                >
                  <IconClose className="h-3.5 w-3.5" />
                </button>
              </div>

              {isSearchOpen && query && (
                <div
                  id="navbar-contact-results"
                  className="animate-pop absolute left-0 right-0 top-full z-[60] mt-2 overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-lift)]"
                >
                  {error ? (
                    <p role="alert" className="p-4 text-sm font-medium text-danger">
                      {error}
                    </p>
                  ) : results.length > 0 ? (
                    <div>
                      <p className="border-b border-line px-4 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-faint">
                        Contacts &middot; {results.length}
                      </p>
                      <ul className="max-h-72 overflow-y-auto p-1.5">
                        {results.map((contact) => (
                          <li key={contact.id}>
                            <button
                              type="button"
                              disabled={openingContact}
                              onClick={() => void openConversation(contact)}
                              className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:bg-surface-2 disabled:opacity-60"
                            >
                              <UserAvatar
                                name={contact.firstName}
                                src={contact.profilePictureUrl}
                                className="h-9 w-9 text-xs"
                              />
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-semibold text-ink">
                                  {contact.firstName}
                                </span>
                                <span className="block truncate text-xs text-muted">
                                  {contact.email}
                                </span>
                              </span>
                              <IconChat className="h-4 w-4 shrink-0 text-faint" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center px-4 py-6 text-center">
                      <IconSearch className="h-5 w-5 text-faint" />
                      <p className="mt-2 text-sm font-medium text-ink-soft">
                        No contacts found
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        Try a different name or email.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div
            className={`items-center gap-1.5 sm:gap-2 ${
              isSearchOpen ? "hidden sm:flex" : "flex"
            }`}
          >
            <button
              type="button"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
              title={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
              className="icon-btn h-10 w-10"
            >
              {theme === "dark" ? (
                <IconSun className="h-4.5 w-4.5" />
              ) : (
                <IconMoon className="h-4.5 w-4.5" />
              )}
            </button>

            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setIsMenuOpen((open) => !open)}
                aria-haspopup="menu"
                aria-expanded={isMenuOpen}
                aria-label="Open account menu"
                className="flex items-center gap-1 rounded-full border border-line bg-surface-2/60 p-1 pr-1.5 transition-all duration-200 hover:border-line-strong hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/45"
              >
                <UserAvatar
                  name={currentUser.firstName}
                  src={currentUser.profilePictureUrl}
                  className="h-8 w-8 text-xs"
                />
                <IconChevronRight
                  className={`h-3.5 w-3.5 text-faint transition-transform duration-200 ${
                    isMenuOpen ? "-rotate-90" : "rotate-90"
                  }`}
                />
              </button>

              {isMenuOpen && (
                <div
                  role="menu"
                  className="animate-pop absolute right-0 top-full z-[60] mt-2 w-64 origin-top-right overflow-hidden rounded-2xl border border-line bg-surface p-1.5 shadow-[var(--shadow-lift)]"
                >
                  <div className="flex items-center gap-3 border-b border-line px-3 pb-3 pt-2">
                    <UserAvatar
                      name={currentUser.firstName}
                      src={currentUser.profilePictureUrl}
                      className="h-10 w-10 text-sm"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">
                        {currentUser.firstName}
                      </p>
                      <p className="truncate text-xs text-muted">Signed in</p>
                    </div>
                  </div>

                  <div className="py-1.5">
                    {menuItems.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        role="menuitem"
                        onClick={() => setIsMenuOpen(false)}
                        className="group flex items-center gap-3 rounded-xl px-3 py-2 transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:bg-surface-2"
                      >
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent-ink transition-transform duration-200 group-hover:scale-105">
                          <item.icon className="h-4 w-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium text-ink">
                            {item.label}
                          </span>
                          <span className="block truncate text-[11px] text-muted">
                            {item.description}
                          </span>
                        </span>
                      </Link>
                    ))}
                  </div>

                  <div className="border-t border-line pt-1.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium text-muted transition-colors hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:bg-danger/10"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-surface-2">
                        <IconLogout className="h-4 w-4" />
                      </span>
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {openingContact && <LoadingOverlay />}
    </>
  );
}
