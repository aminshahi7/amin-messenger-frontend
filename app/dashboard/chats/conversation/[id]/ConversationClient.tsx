"use client";

import { Client, IMessage } from "@stomp/stompjs";
import Link from "next/link";
import { Fragment, FormEvent, useEffect, useRef, useState } from "react";
import FeedbackBanner from "@/app/components/FeedbackBanner";
import LoadingOverlay from "@/app/components/LoadingOverlay";
import UserAvatar from "@/app/components/UserAvatar";
import {
  IconArrowLeft,
  IconChatDots,
  IconCheckCheck,
  IconSend,
} from "@/app/components/icons";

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

function formatMessageTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function getDayKey(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "unknown";
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function formatDayLabel(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const thatDay = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const dayDifference = Math.round((today - thatDay) / 86400000);

  if (dayDifference === 0) return "Today";
  if (dayDifference === 1) return "Yesterday";
  return date.toLocaleDateString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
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

  const renderedMessages = messages.map((message, index) => {
    const dayKey = getDayKey(message.createdAt);
    const dayLabel = formatDayLabel(message.createdAt);
    const previousDayKey =
      index > 0 ? getDayKey(messages[index - 1].createdAt) : null;
    return {
      message,
      dayLabel,
      showDay: Boolean(dayLabel) && dayKey !== previousDayKey,
    };
  });

  return (
    <>
      <main className="mx-auto flex h-[calc(100dvh-4rem)] w-full max-w-4xl flex-col px-3 pb-[calc(5.75rem+env(safe-area-inset-bottom))] pt-3 sm:px-6 sm:pt-5">
        <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[1.75rem] border border-line bg-surface/80 shadow-[var(--shadow-lift)] backdrop-blur-xl">
          <header className="flex items-center gap-3 border-b border-line bg-surface/60 px-3 py-3 sm:px-5">
            <Link
              href="/dashboard"
              aria-label="Back to chats"
              className="icon-btn h-9 w-9 shrink-0"
            >
              <IconArrowLeft className="h-4 w-4" />
            </Link>

            <span className="relative shrink-0">
              <UserAvatar
                name={contactFirstName || "Chat"}
                src={contactProfilePictureUrl}
                className="h-11 w-11 text-sm"
              />
              <span
                aria-hidden="true"
                className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-surface ${
                  contactOnline ? "bg-success" : "bg-faint"
                }`}
              />
            </span>

            <div className="min-w-0 flex-1">
              <h1 className="truncate text-base font-semibold text-ink">
                {contactFirstName || "Chat"}
              </h1>
              <p
                className={`flex items-center gap-1.5 text-xs ${
                  contactOnline ? "font-medium text-success" : "text-muted"
                }`}
              >
                {contactOnline && (
                  <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-success" />
                )}
                {contactOnline === null
                  ? "Loading status…"
                  : contactOnline
                    ? "Online"
                    : "Offline"}
              </p>
            </div>

            {!loading &&
              (connected ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-success/25 bg-success/10 px-2.5 py-1 text-[11px] font-semibold text-success">
                  <span className="h-1.5 w-1.5 rounded-full bg-success" />
                  Live
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-warn/25 bg-warn/10 px-2.5 py-1 text-[11px] font-semibold text-warn">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-warn" />
                  Connecting
                </span>
              ))}
          </header>

          <section
            aria-live="polite"
            aria-label="Messages"
            className="hide-scrollbar flex-1 space-y-3 overflow-y-auto px-4 py-5 sm:px-6"
          >
            {!loading && messages.length === 0 && (
              <div className="flex h-full flex-col items-center justify-center px-6 py-10 text-center">
                <span className="accent-gradient grid h-14 w-14 place-items-center rounded-2xl text-white shadow-[var(--shadow-glow)]">
                  <IconChatDots className="h-6 w-6" />
                </span>
                <p className="mt-4 text-base font-semibold text-ink">No messages yet</p>
                <p className="mt-1 max-w-xs text-sm leading-6 text-muted">
                  Send the first message
                  {contactFirstName ? ` and say hi to ${contactFirstName}` : ""}.
                </p>
              </div>
            )}

            {renderedMessages.map(({ message, dayLabel, showDay }) => {
              const ownMessage = message.senderEmail === currentUserEmail;

              return (
                <Fragment key={message.id}>
                  {showDay && (
                    <div className="flex items-center gap-3 py-1">
                      <span className="h-px flex-1 bg-line" />
                      <span className="rounded-full border border-line bg-surface-2/80 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-faint">
                        {dayLabel}
                      </span>
                      <span className="h-px flex-1 bg-line" />
                    </div>
                  )}

                  <div
                    className={`message-enter flex w-full items-end gap-2.5 ${
                      ownMessage ? "justify-end" : "justify-start"
                    }`}
                  >
                    {!ownMessage && (
                      <UserAvatar
                        name={message.senderFirstName}
                        src={message.senderProfilePictureUrl}
                        className="h-8 w-8 shrink-0 text-xs"
                      />
                    )}

                    <article
                      className={`max-w-[82%] px-4 py-2.5 shadow-[var(--shadow-soft)] sm:max-w-[74%] ${
                        ownMessage
                          ? "accent-gradient rounded-[1.35rem] rounded-br-md text-white shadow-[var(--shadow-glow)]"
                          : "rounded-[1.35rem] rounded-bl-md border border-line bg-surface text-ink"
                      }`}
                    >
                      <div
                        className={`mb-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-medium ${
                          ownMessage ? "text-white/75" : "text-faint"
                        }`}
                      >
                        <span className="font-semibold">
                          {ownMessage ? "You" : message.senderFirstName}
                        </span>
                        <span aria-hidden="true">&middot;</span>
                        <time dateTime={message.createdAt}>
                          {formatMessageTime(message.createdAt)}
                        </time>
                        {ownMessage && (
                          <span
                            aria-label={message.readAt ? "Read" : "Delivered"}
                            title={message.readAt ? "Read" : "Delivered"}
                            className={`ml-1 inline-flex items-center ${
                              message.readAt ? "text-white" : "text-white/55"
                            }`}
                          >
                            <IconCheckCheck className="h-3.5 w-4" />
                          </span>
                        )}
                      </div>
                      <p className="whitespace-pre-wrap break-words text-[0.925rem] leading-relaxed">
                        {message.content}
                      </p>
                    </article>

                    {ownMessage && (
                      <UserAvatar
                        name="You"
                        src={currentUserProfilePictureUrl}
                        className="h-8 w-8 shrink-0 text-xs"
                      />
                    )}
                  </div>
                </Fragment>
              );
            })}
            <div ref={messagesEndRef} />
          </section>

          {error && (
            <div className="px-4 pb-2 sm:px-6">
              <FeedbackBanner tone="error">{error}</FeedbackBanner>
            </div>
          )}

          <form
            onSubmit={sendMessage}
            className="flex items-center gap-2 border-t border-line bg-surface/70 p-3 sm:p-4"
          >
            <input
              value={content}
              onChange={(event) => setContent(event.target.value)}
              maxLength={10000}
              placeholder={connected ? "Write a message…" : "Connecting to chat…"}
              aria-label="Message"
              className="field h-12 min-w-0 flex-1 rounded-full pl-5 pr-4"
            />
            <button
              type="submit"
              disabled={!connected || !content.trim()}
              aria-label="Send message"
              title="Send message"
              className="btn-modern btn-primary-modern h-12 w-12 shrink-0 rounded-full p-0"
            >
              <IconSend className="h-5 w-5" />
            </button>
          </form>
        </section>
      </main>
      {loading && <LoadingOverlay />}
    </>
  );
}
