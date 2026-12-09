"use client";

import { Client, IMessage } from "@stomp/stompjs";
import { FormEvent, useEffect, useRef, useState } from "react";
import LoadingSpinner from "@/app/components/LoadingSpinner";

type ChatMessage = {
  id: number;
  content: string;
  createdAt: string;
  senderId: number;
  senderEmail: string;
  senderFirstName: string;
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
  const [content, setContent] = useState("");
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const clientRef = useRef<Client | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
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
              }
            } catch (parseError) {
              console.error("Could not read incoming chat message:", parseError);
              if (active) setError("Eine empfangene Nachricht konnte nicht gelesen werden.");
            }
          },
        );

        void Promise.all([
          fetch(
            `https://amin-messenger-backend-1-1.onrender.com/chat/conversations/${conversationId}/messages`,
            { credentials: "include" },
          ).then(async (response) => {
            if (!response.ok) throw new Error("Nachrichten konnten nicht geladen werden.");
            return response.json() as Promise<ChatMessage[]>;
          }),
          fetch("https://amin-messenger-backend-1-1.onrender.com/dashboard", { credentials: "include" })
            .then(async (response) => {
              if (!response.ok) throw new Error("Benutzerprofil konnte nicht geladen werden.");
              return response.json() as Promise<{ email: string }>;
            }),
        ])
          .then(([history, user]) => {
            if (!active) return;
            setMessages((current) => mergeMessages(current, history));
            setCurrentUserEmail(user.email);
            setLoading(false);
          })
          .catch((loadError: unknown) => {
            console.error("Could not load conversation:", loadError);
            if (!active) return;
            setError(
              loadError instanceof Error
                ? loadError.message
                : "Der Chat konnte nicht geladen werden.",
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
          setError("Verbindung zum Chat fehlgeschlagen. Erneuter Versuch läuft …");
          setLoading(false);
        }
      },
      onStompError: (frame) => {
        console.error("Chat STOMP error:", frame.headers.message);
        if (active) {
          setError(frame.headers.message || "Der Chatserver hat die Verbindung abgelehnt.");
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
    <main className="mx-auto flex h-[calc(100vh-5rem)] w-full max-w-3xl flex-col p-4">
      <header className="border-b border-gray-200 pb-3">
        <h1 className="text-xl font-semibold text-gray-900">Chat</h1>
        <p className="text-sm text-gray-500">
          {connected ? "Verbunden" : "Verbindung wird hergestellt …"}
        </p>
      </header>

      <section
        aria-live="polite"
        aria-label="Nachrichten"
        className="flex-1 space-y-3 overflow-y-auto py-4"
      >
        {loading && (
          <div className="flex justify-center py-8">
            <LoadingSpinner label="Nachrichten werden geladen …" />
          </div>
        )}
        {!loading && messages.length === 0 && (
          <p className="text-center text-sm text-gray-500">
            Noch keine Nachrichten. Schreib die erste Nachricht.
          </p>
        )}
        {messages.map((message) => {
          const ownMessage = message.senderEmail === currentUserEmail;
          return (
            <article
              key={message.id}
              className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                ownMessage
                  ? "ml-auto bg-blue-600 text-white"
                  : "mr-auto bg-gray-100 text-gray-900"
              }`}
            >
              <p className="mb-1 text-xs opacity-75">
                {ownMessage ? "Du" : message.senderFirstName}
                {" · "}
                {new Date(message.createdAt).toLocaleString()}
              </p>
              <p className="whitespace-pre-wrap break-words">{message.content}</p>
            </article>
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
          placeholder="Nachricht schreiben …"
          aria-label="Nachricht"
          className="min-w-0 flex-1 rounded-xl border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-500"
        />
        <button
          type="submit"
          disabled={!connected || !content.trim()}
          className="rounded-xl bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Senden
        </button>
      </form>
    </main>
  );
}

