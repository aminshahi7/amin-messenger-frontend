"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import FeedbackBanner from "@/app/components/FeedbackBanner";
import PageHeader from "@/app/components/PageHeader";
import {
  ConversationEmptyState,
  ConversationList,
  ConversationListSkeleton,
  type ConversationListItem,
} from "@/app/components/ConversationList";
import { IconChatDots } from "@/app/components/icons";

export default function DashboardHomePage() {
  const router = useRouter();
  const [conversations, setConversations] = useState<ConversationListItem[]>([]);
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
          throw new Error("Chats could not be loaded.");
        }

        const data = (await response.json()) as ConversationListItem[];
        if (active) setConversations(data);
      } catch (error) {
        console.error("Could not load conversations:", error);
        if (active) {
          setError(
            error instanceof Error
              ? error.message
              : "Chats could not be loaded.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") void loadConversations();
    };
    const unreadRefreshInterval = window.setInterval(() => {
      if (document.visibilityState === "visible") void loadConversations();
    }, 15000);

    void loadConversations();
    window.addEventListener("focus", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);

    return () => {
      active = false;
      window.clearInterval(unreadRefreshInterval);
      window.removeEventListener("focus", refreshWhenVisible);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [router]);

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-4 pb-32 pt-6 sm:px-6 sm:pt-8">
      <PageHeader
        eyebrow="Inbox"
        title="Messages"
        description="Pick up right where you left off."
        action={
          !loading && !error && conversations.length > 0 ? (
            <span className="chip">
              <IconChatDots className="h-3.5 w-3.5 text-accent" />
              {conversations.length} {conversations.length === 1 ? "chat" : "chats"}
            </span>
          ) : undefined
        }
      />

      {error && <FeedbackBanner tone="error" className="mb-5">{error}</FeedbackBanner>}

      {loading ? (
        <ConversationListSkeleton />
      ) : !error && conversations.length === 0 ? (
        <ConversationEmptyState />
      ) : (
        <ConversationList
          conversations={conversations}
          onOpen={(id) => router.push(`/dashboard/chats/conversation/${id}`)}
        />
      )}
    </div>
  );
}
