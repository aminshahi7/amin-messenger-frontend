"use client";

import Link from "next/link";
import UserAvatar from "@/app/components/UserAvatar";
import {
  IconChatDots,
  IconCheckCheck,
  IconChevronRight,
  IconPlus,
} from "@/app/components/icons";

export type ConversationListItem = {
  id: number;
  contactFirstName: string;
  contactProfilePictureUrl: string | null;
  contactOnline: boolean;
  lastMessageContent: string | null;
  lastMessageCreatedAt?: string | null;
  lastMessageFromContact: boolean;
  lastMessageReadAt: string | null;
  unreadCount: number;
};

function formatConversationTime(value: string | null | undefined) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();
  if (sameDay) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  const sameYear = date.getFullYear() === now.getFullYear();
  return date.toLocaleDateString(
    [],
    sameYear
      ? { month: "short", day: "numeric" }
      : { year: "numeric", month: "short", day: "numeric" },
  );
}

export function ConversationList({
  conversations,
  onOpen,
}: {
  conversations: ConversationListItem[];
  onOpen: (id: number) => void;
}) {
  return (
    <ul className="space-y-3">
      {conversations.map((conversation, index) => {
        const unread = conversation.unreadCount > 0;
        const ownLastMessage = Boolean(
          conversation.lastMessageContent && !conversation.lastMessageFromContact,
        );
        const time = formatConversationTime(conversation.lastMessageCreatedAt);

        return (
          <li
            key={conversation.id}
            className="animate-rise"
            style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
          >
            <button
              type="button"
              onClick={() => onOpen(conversation.id)}
              className="group flex w-full items-center gap-3.5 rounded-2xl border border-line bg-surface/80 p-3.5 text-left shadow-[var(--shadow-soft)] backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/35 hover:bg-surface hover:shadow-[var(--shadow-lift)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 sm:gap-4 sm:p-4"
            >
              <span className="relative shrink-0">
                <UserAvatar
                  name={conversation.contactFirstName}
                  src={conversation.contactProfilePictureUrl}
                  className="h-12 w-12 text-base sm:h-14 sm:w-14"
                />
                <span
                  aria-hidden="true"
                  className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-[2.5px] border-surface ${
                    conversation.contactOnline ? "bg-success" : "bg-faint"
                  }`}
                />
              </span>

              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-3">
                  <span className="truncate text-[0.95rem] font-semibold text-ink">
                    {conversation.contactFirstName}
                  </span>
                  {time ? (
                    <time
                      dateTime={conversation.lastMessageCreatedAt ?? undefined}
                      className={`shrink-0 font-mono text-[10.5px] ${
                        unread ? "font-semibold text-accent-ink" : "text-faint"
                      }`}
                    >
                      {time}
                    </time>
                  ) : null}
                </span>

                <span className="mt-1 flex items-center justify-between gap-3">
                  <span
                    className={`flex min-w-0 items-center gap-1.5 text-sm ${
                      unread ? "font-semibold text-ink" : "text-muted"
                    }`}
                  >
                    {ownLastMessage ? (
                      <IconCheckCheck
                        aria-label={conversation.lastMessageReadAt ? "Read" : "Delivered"}
                        className={`h-3.5 w-4 shrink-0 ${
                          conversation.lastMessageReadAt ? "text-accent" : "text-faint"
                        }`}
                      />
                    ) : null}
                    <span className="truncate">
                      {conversation.lastMessageContent ?? "No messages yet — say hello"}
                    </span>
                  </span>
                  {unread ? (
                    <span className="accent-gradient grid h-5 min-w-5 shrink-0 place-items-center rounded-full px-1.5 text-[11px] font-semibold text-white shadow-[var(--shadow-glow)]">
                      {conversation.unreadCount > 99 ? "99+" : conversation.unreadCount}
                    </span>
                  ) : null}
                </span>

                <span className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-faint">
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${
                      conversation.contactOnline ? "bg-success" : "bg-faint"
                    }`}
                  />
                  {conversation.contactOnline ? "Online now" : "Offline"}
                </span>
              </span>

              <IconChevronRight className="hidden h-4 w-4 shrink-0 text-faint transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-accent sm:block" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function ConversationListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <ul className="space-y-3" aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <li
          key={index}
          className="flex items-center gap-4 rounded-2xl border border-line bg-surface/70 p-4"
        >
          <div className="skeleton h-12 w-12 shrink-0 rounded-full sm:h-14 sm:w-14" />
          <div className="flex-1 space-y-2.5">
            <div className="flex items-center justify-between gap-4">
              <div className="skeleton h-3.5 w-1/3" />
              <div className="skeleton h-2.5 w-10" />
            </div>
            <div className="skeleton h-3 w-2/3" />
            <div className="skeleton h-2.5 w-16" />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ConversationEmptyState({
  title = "No conversations yet",
  description = "Add a contact and start your first chat — it only takes a moment.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="animate-rise flex flex-col items-center rounded-[2rem] border border-line bg-surface/80 px-6 py-14 text-center shadow-[var(--shadow-soft)] backdrop-blur-xl">
      <span className="accent-gradient grid h-14 w-14 place-items-center rounded-2xl text-white shadow-[var(--shadow-glow)]">
        <IconChatDots className="h-6 w-6" />
      </span>
      <h2 className="mt-5 text-lg font-semibold text-ink">{title}</h2>
      <p className="mt-1.5 max-w-sm text-sm leading-6 text-muted">{description}</p>
      <Link href="/dashboard/contacts" className="btn-modern btn-primary-modern mt-6 h-11 px-5">
        <IconPlus className="h-4 w-4" />
        Find contacts
      </Link>
    </div>
  );
}
