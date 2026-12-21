"use client";

type ContactType = {
  id: number;
  firstName: string;
  email: string;
  profilePictureUrl: string | null;
};

import AddContactModal from "@/app/(auth)/components/AddContactModal";
import Contact from "@/app/(auth)/components/Contact";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import LoadingOverlay from "@/app/components/LoadingOverlay";
import PageHeader from "@/app/components/PageHeader";
import { IconPlus, IconSearch, IconUsers } from "@/app/components/icons";

function ContactsSkeleton() {
  return (
    <div className="grid gap-3 sm:grid-cols-2" aria-hidden="true">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-3.5 rounded-2xl border border-line bg-surface/70 p-4"
        >
          <div className="skeleton h-12 w-12 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2.5">
            <div className="skeleton h-3.5 w-1/2" />
            <div className="skeleton h-3 w-3/4" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ContactsPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [contacts, setContacts] = useState<ContactType[]>([]);
  const [count, setCount] = useState(0);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [loadedContactsForCount, setLoadedContactsForCount] = useState<number | null>(null);
  const [openingConversationId, setOpeningConversationId] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const isLoadingContacts = loadedContactsForCount !== count;

  const router = useRouter();

  const filteredContacts = query.trim()
    ? contacts.filter((contact) => {
        const search = query.trim().toLocaleLowerCase();
        return (
          contact.firstName.toLocaleLowerCase().includes(search) ||
          contact.email.toLocaleLowerCase().includes(search)
        );
      })
    : contacts;

  const increaseCount = () => {
    setCount((prevCount) => prevCount + 1);
  };

  const removeContact = (email: string) => {
    setContacts((prevContacts) =>
      prevContacts.filter((contact) => contact.email !== email),
    );
  };

  const openConversation = async (contactId: number) => {
    setOpeningConversationId(contactId);
    try {
      const response = await fetch(
        `https://amin-messenger-backend-1-1.onrender.com/chat/conversations/${contactId}`,
        {
          method: "POST",
          credentials: "include",
        },
      );

      if (!response.ok) {
        throw new Error("Could not open conversation");
      }

      const conversation: { id: number } = await response.json();
      router.push(`/dashboard/chats/conversation/${conversation.id}`);
    } catch (error) {
      console.error("Could not open conversation:", error);
    } finally {
      setOpeningConversationId(null);
    }
  };

  useEffect(() => {
    let active = true;

    const checkAuth = async () => {
      try {
        const response = await fetch("https://amin-messenger-backend-1-1.onrender.com/auth/check", {
          method: "GET",
          credentials: "include",
        });

        if (response.ok) {
          return;
        } else {
          router.replace("/login");
        }
      } catch (error) {
        console.log("Authentication error:", error);
        router.replace("/login");
      } finally {
        if (active) setIsCheckingAuth(false);
      }
    };

    void checkAuth();

    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    let active = true;

    const getContacts = async () => {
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
          throw new Error("Failed to fetch contacts");
        }

        const contact = await response.json();
        if (active) setContacts(contact);
      } catch (error) {
        console.log("Some errors in contacts fetching:", error);
      } finally {
        if (active) setLoadedContactsForCount(count);
      }
    };

    void getContacts();

    return () => {
      active = false;
    };
  }, [count]);

  const showSkeleton = isCheckingAuth || isLoadingContacts;

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 px-4 pb-32 pt-6 sm:px-6 sm:pt-8">
      <PageHeader
        eyebrow="People"
        title="Contacts"
        description="Everyone you can start a conversation with."
        action={
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="btn-modern btn-primary-modern h-11 px-5"
          >
            <IconPlus className="h-4 w-4" />
            Add contact
          </button>
        }
      />

      {isOpen && (
        <AddContactModal
          onClose={() => setIsOpen(false)}
          onAdd={increaseCount}
        />
      )}

      {openingConversationId !== null && <LoadingOverlay />}

      {showSkeleton ? (
        <ContactsSkeleton />
      ) : contacts.length === 0 ? (
        <div className="animate-rise flex flex-col items-center rounded-[2rem] border border-line bg-surface/80 px-6 py-14 text-center shadow-[var(--shadow-soft)] backdrop-blur-xl">
          <span className="accent-gradient grid h-14 w-14 place-items-center rounded-2xl text-white shadow-[var(--shadow-glow)]">
            <IconUsers className="h-6 w-6" />
          </span>
          <h2 className="mt-5 text-lg font-semibold text-ink">No contacts yet</h2>
          <p className="mt-1.5 max-w-sm text-sm leading-6 text-muted">
            Add someone by name or email and they&apos;ll show up here, ready to chat.
          </p>
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="btn-modern btn-primary-modern mt-6 h-11 px-5"
          >
            <IconPlus className="h-4 w-4" />
            Add your first contact
          </button>
        </div>
      ) : (
        <>
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="relative w-full max-w-xs">
              <IconSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Filter contacts…"
                aria-label="Filter contacts"
                className="field h-10 pl-9 text-sm"
              />
            </div>
            <span className="chip shrink-0">
              {filteredContacts.length}
              {query.trim() ? ` / ${contacts.length}` : ""}{" "}
              {contacts.length === 1 && !query.trim() ? "contact" : "contacts"}
            </span>
          </div>

          {filteredContacts.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {filteredContacts.map((contact) => (
                <Contact
                  key={contact.id}
                  id={contact.id}
                  firstName={contact.firstName}
                  email={contact.email}
                  profilePictureUrl={contact.profilePictureUrl}
                  onDelete={removeContact}
                  onClick={() => openConversation(contact.id)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-line bg-surface/75 px-6 py-10 text-center shadow-[var(--shadow-soft)]">
              <IconSearch className="mx-auto h-5 w-5 text-faint" />
              <p className="mt-2 text-sm font-medium text-ink-soft">No contacts found</p>
              <p className="mt-1 text-xs text-muted">
                Nothing matches &ldquo;{query.trim()}&rdquo;.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
