"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import LoadingOverlay from "@/app/components/LoadingOverlay";
import UserAvatar from "@/app/components/UserAvatar";

type ConversationSummary = {
  id: number;
  contactFirstName: string;
  contactProfilePictureUrl: string | null;
  contactOnline: boolean;
  lastMessageContent: string | null;
  lastMessageCreatedAt: string | null;
  lastMessageFromContact: boolean;
  lastMessageReadAt: string | null;
  unreadCount: number;
};

export default function ChatsPage() {
  const router = useRouter();
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadConversations = async () => {
      try {
        const authResponse = await fetch("https://amin-messenger-backend-1-1.onrender.com/auth/check", {
          method: "GET",
          credentials: "include",
        });

        if (!authResponse.ok) {
          router.replace("/login");
          return;
        }

        const response = await fetch("https://amin-messenger-backend-1-1.onrender.com/chat/conversations", {
          method: "GET",
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("Chats konnten nicht geladen werden.");
        }

        const data = (await response.json()) as ConversationSummary[];
        if (active) {
          setConversations(data);
          setError("");
        }
      } catch (error) {
        console.error("Could not load conversations:", error);
        if (active) {
          setError(
            error instanceof Error
              ? error.message
              : "Chats konnten nicht geladen werden.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    const handleConversationRead = (event: Event) => {
      const { conversationId } = (event as CustomEvent<{ conversationId: number }>).detail;
      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === conversationId
            ? { ...conversation, unreadCount: 0 }
            : conversation,
        ),
      );
    };
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") void loadConversations();
    };
    const unreadRefreshInterval = window.setInterval(() => {
      if (document.visibilityState === "visible") void loadConversations();
    }, 15000);

    void loadConversations();
    window.addEventListener("amin-messenger:conversation-read", handleConversationRead);
    window.addEventListener("focus", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);

    return () => {
      active = false;
      window.clearInterval(unreadRefreshInterval);
      window.removeEventListener("amin-messenger:conversation-read", handleConversationRead);
      window.removeEventListener("focus", refreshWhenVisible);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [router]);

  return (
    <main className="mx-auto w-full max-w-3xl p-4">
      {loading && <LoadingOverlay />}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {!loading && !error && conversations.length === 0 && (
        <p className="text-sm text-gray-500">Noch keine Chats vorhanden.</p>
      )}
      <ul>
        {conversations.map((conversation) => (
          <li key={conversation.id}>
            <button
              type="button"
              onClick={() =>
                router.push(`/dashboard/chats/conversation/${conversation.id}`)
              }
              className="mx-auto mt-4 flex w-full max-w-xs items-center gap-3 rounded-xl border border-gray-200 bg-white p-3 text-left shadow-sm transition-all duration-200 hover:border-blue-300 hover:bg-blue-50 hover:shadow-md"
            >
              <UserAvatar
                name={conversation.contactFirstName}
                src={conversation.contactProfilePictureUrl}
              />

              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-gray-800">
                  {conversation.contactFirstName}
                </span>
                <span
                  className={`mt-1 flex min-w-0 items-center gap-1 text-xs ${
                    conversation.lastMessageFromContact
                      ? "font-bold text-gray-900"
                      : "text-gray-600"
                  }`}
                >
                  <span className="truncate">
                    {conversation.lastMessageContent ?? "Noch keine Nachrichten"}
                  </span>
                  {conversation.lastMessageContent && !conversation.lastMessageFromContact && (
                    <span
                      aria-label={conversation.lastMessageReadAt ? "Gelesen" : "Zugestellt"}
                      title={conversation.lastMessageReadAt ? "Gelesen" : "Zugestellt"}
                      className={`inline-flex shrink-0 ${
                        conversation.lastMessageReadAt ? "text-sky-500" : "text-gray-400"
                      }`}
                    >
                      <svg aria-hidden="true" width="17" height="12" viewBox="0 0 17 12" fill="none">
                        <path d="M1 6.5 4.5 10 11 2.5M6 6.5 9.5 10 16 2.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  )}
                </span>
                {conversation.lastMessageCreatedAt && (
                  <time className="mt-1 block truncate text-xs text-gray-400">
                    {new Date(conversation.lastMessageCreatedAt).toLocaleString()}
                  </time>
                )}
                <span className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 rounded-full ${
                      conversation.contactOnline ? "bg-green-500" : "bg-gray-400"
                    }`}
                  />
                  {conversation.contactOnline ? "Online" : "Offline"}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
