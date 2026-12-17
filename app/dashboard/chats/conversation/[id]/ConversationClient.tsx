"use client";

import { Client, IMessage } from "@stomp/stompjs";
import { FormEvent, useEffect, useRef, useState } from "react";
import LoadingOverlay from "@/app/components/LoadingOverlay";
import UserAvatar from "@/app/components/UserAvatar";

type ChatMessage = {
  id: number;
  content: string;
  createdAt: string;
  senderId: number;
  senderEmail: string;
  senderFirstName: string;
  senderProfilePictureUrl: string | null;
  readAt: string | null;
};

type ConversationSummary = {
  id: number;
  contactFirstName: string;
  contactProfilePictureUrl: string | null;
  contactOnline: boolean;
};

function mergeMessages(current: ChatMessage[], incoming: ChatMessage[]) {
  const messages = new Map(current.map((message) => [message.id, message]));
  incoming.forEach((message) => messages.set(message.id, message));
  return [...messages.values()].sort(
    (first, second) =>
      new Date(first.createdAt).getTime() - new Date(second.createdAt).getTime()
      || first.id - second.id,
  );
}

type Props = {
  conversationId: string;
};

export default function ConversationClient({ conversationId }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentUserEmail, setCurrentUserEmail] = useState("");
  const [contactFirstName, setContactFirstName] = useState("");
  const [contactProfilePictureUrl, setContactProfilePictureUrl] = useState<string | null>(null);
  const [currentUserProfilePictureUrl, setCurrentUserProfilePictureUrl] = useState<string | null>(null);
  const [contactOnline, setContactOnline] = useState<boolean | null>(null);
  const [content, setContent] = useState("");
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const clientRef = useRef<Client | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const currentUserEmailRef = useRef("");

  useEffect(() => {
    let active = true;

    const refreshContactStatus = async () => {
      try {
        const response = await fetch(
          "https://amin-messenger-backend-1-1.onrender.com/chat/conversations",
          { credentials: "include" },
        );
        if (!response.ok) {
          throw new Error("Could not load online status.");
        }

        const conversations = (await response.json()) as ConversationSummary[];
        const conversation = conversations.find(
          (item) => item.id === Number(conversationId),
        );
        if (!conversation) {
          throw new Error("Chat not found.");
        }

        if (active) {
          setContactFirstName(conversation.contactFirstName);
          setContactProfilePictureUrl(conversation.contactProfilePictureUrl);
          setContactOnline(conversation.contactOnline);
        }
      } catch (statusError) {
        console.error("Could not load contact online status:", statusError);
        if (active) {
          setError(
            statusError instanceof Error
              ? statusError.message
              : "Could not load online status.",
          );
        }
      }
    };

    void refreshContactStatus();
    const statusRefreshInterval = window.setInterval(
      () => void refreshContactStatus(),
      15000,
    );

    return () => {
      active = false;
      window.clearInterval(statusRefreshInterval);
    };
  }, [conversationId]);

  useEffect(() => {
    let active = true;
    const markMessagesRead = async () => {
      const response = await fetch(
        `https://amin-messenger-backend-1-1.onrender.com/chat/conversations/${conversationId}/read`,
        { method: "POST", credentials: "include" },
      );
      if (!response.ok) {
        throw new Error("Could not update read messages.");
      }

      const readMessages = (await response.json()) as ChatMessage[];
      if (active) {
        setMessages((current) => mergeMessages(current, readMessages));
        window.dispatchEvent(new CustomEvent("amin-messenger:conversation-read", {
          detail: { conversationId: Number(conversationId) },
        }));
      }
    };
    const client = new Client({
      brokerURL: "wss://amin-messenger-backend-1-1.onrender.com/ws",
      reconnectDelay: 5000,
      onConnect: () => {
        if (!active) return;
        setConnected(true);
        setError("");

        client.subscribe(
          `/topic/conversations/${conversationId}`,
          (frame: IMessage) => {
            try {
              const incoming: ChatMessage = JSON.parse(frame.body);
              if (active) {
                setMessages((current) => mergeMessages(current, [incoming]));
                if (
                  currentUserEmailRef.current
                  && incoming.senderEmail !== currentUserEmailRef.current
                  && !incoming.readAt
                ) {
                  void markMessagesRead().catch((readError: unknown) => {
                    console.error("Could not mark chat messages as read:", readError);
                    if (active) {
                      setError(
                        readError instanceof Error
                          ? readError.message
                          : "Could not update read messages.",
                      );
                    }
                  });
                }
              }
            } catch (parseError) {
              console.error("Could not read incoming chat message:", parseError);
              if (active) setError("Could not read an incoming message.");
            }
          },
        );

        void Promise.all([
          fetch(
            `https://amin-messenger-backend-1-1.onrender.com/chat/conversations/${conversationId}/messages`,
            { credentials: "include" },
          ).then(async (response) => {
            if (!response.ok) throw new Error("Could not load messages.");
            return response.json() as Promise<ChatMessage[]>;
          }),
          fetch("https://amin-messenger-backend-1-1.onrender.com/dashboard", { credentials: "include" })
            .then(async (response) => {
              if (!response.ok) throw new Error("Could not load user profile.");
              return response.json() as Promise<{
                email: string;
                profilePictureUrl: string | null;
              }>;
            }),
        ])
          .then(async ([history, user]) => {
            if (!active) return;
            currentUserEmailRef.current = user.email;
            setCurrentUserEmail(user.email);
            setCurrentUserProfilePictureUrl(user.profilePictureUrl);
            setMessages((current) => mergeMessages(current, history));
            setLoading(false);
            try {
              await markMessagesRead();
            } catch (readError) {
              console.error("Could not mark chat messages as read:", readError);
              if (active) {
                setError(
                  readError instanceof Error
                    ? readError.message
                    : "Could not update read messages.",
                );
              }
            }
          })
          .catch((loadError: unknown) => {
            console.error("Could not load conversation:", loadError);
            if (!active) return;
            setError(
              loadError instanceof Error
                ? loadError.message
                : "Could not load the chat.",
            );
            setLoading(false);
          });
      },
      onDisconnect: () => {
        if (active) setConnected(false);
      },
      onWebSocketClose: () => {
        if (active) setConnected(false);
      },
      onWebSocketError: (socketError) => {
        console.error("Chat WebSocket error:", socketError);
        if (active) {
          setError("Chat connection failed. Retrying …");
          setLoading(false);
        }
      },
      onStompError: (frame) => {
        console.error("Chat STOMP error:", frame.headers.message);
        if (active) {
          setError(frame.headers.message || "The chat server rejected the connection.");
          setLoading(false);
        }
      },
    });

    clientRef.current = client;
    client.activate();

    return () => {
      active = false;
      clientRef.current = null;
      void client.deactivate();
    };
  }, [conversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedContent = content.trim();
    const client = clientRef.current;
    if (!trimmedContent || !client?.connected) return;

    client.publish({
      destination: `/app/chat/${conversationId}`,
      body: JSON.stringify({ content: trimmedContent }),
    });
    setContent("");
    setError("");
  };

  return (
    <>
    <main className="mx-auto flex h-[calc(100dvh-9.5rem)] w-full max-w-3xl flex-col p-4">
      <header className="flex items-center gap-3 border-b border-gray-200 pb-3">
        <UserAvatar
          name={contactFirstName || "Chat"}
          src={contactProfilePictureUrl}
          className="h-11 w-11"
        />
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            {contactFirstName || "Chat"}
          </h1>
          <p className="text-sm text-gray-500">
            {contactOnline === null
              ? "Loading status …"
              : contactOnline
                ? "Online"
                : "Offline"}
          </p>
        </div>
      </header>

      <section
        aria-live="polite"
        aria-label="Messages"
        className="hide-scrollbar flex-1 space-y-3 overflow-y-auto py-4"
      >
        {!loading && messages.length === 0 && (
          <p className="text-center text-sm text-gray-500">
            No messages yet. Send the first one.
          </p>
        )}
        {messages.map((message) => {
          const ownMessage = message.senderEmail === currentUserEmail;
          return (
            <div
              key={message.id}
              className={`flex w-full items-end gap-2 ${
                ownMessage ? "justify-end" : "justify-start"
              }`}
            >
              {!ownMessage && (
                <UserAvatar
                  name={message.senderFirstName}
                  src={message.senderProfilePictureUrl}
                  className="h-8 w-8"
                />
              )}
              <article
                className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                  ownMessage
                    ? "border border-blue-100 bg-blue-50 text-gray-900"
                    : "border border-gray-100 bg-white text-gray-900"
                }`}
              >
                <p className="mb-1 text-xs opacity-75">
                  {ownMessage ? "You" : message.senderFirstName}
                  {" · "}
                  {new Date(message.createdAt).toLocaleString()}
                  {ownMessage && (
                    <span
                      aria-label={message.readAt ? "Read" : "Delivered"}
                      title={message.readAt ? "Read" : "Delivered"}
                      className={`ml-2 inline-flex align-middle ${
                        message.readAt ? "text-sky-300" : "text-gray-300"
                      }`}
                    >
                      <svg aria-hidden="true" width="17" height="12" viewBox="0 0 17 12" fill="none">
                        <path d="M1 6.5 4.5 10 11 2.5M6 6.5 9.5 10 16 2.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  )}
                </p>
                <p className="whitespace-pre-wrap wrap-break-words">{message.content}</p>
              </article>
              {ownMessage && (
                <UserAvatar
                  name="You"
                  src={currentUserProfilePictureUrl}
                  className="h-8 w-8"
                />
              )}
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </section>

      {error && <p role="alert" className="pb-2 text-sm text-red-600">{error}</p>}

      <form onSubmit={sendMessage} className="flex gap-2 border-t border-gray-200 pt-3">
        <input
          value={content}
          onChange={(event) => setContent(event.target.value)}
          maxLength={10000}
          placeholder="Write a message …"
          aria-label="Message"
          className="min-w-0 flex-1 rounded-xl border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-500"
        />
        <button
          type="submit"
          disabled={!connected || !content.trim()}
          aria-label="Send message"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
          >
            <path d="M12 19V5m-7 7 7-7 7 7" />
          </svg>
        </button>
      </form>
    </main>
    {loading && <LoadingOverlay />}
    </>
  );
}

