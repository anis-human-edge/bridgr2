"use client";

import { useState, useEffect, useRef } from "react";

type Thread = {
  id: string;
  brand_id: string;
  creator_id: string;
  deal_id: string | null;
  unlock_source: string;
  updated_at: string;
  counterpartyName: string;
};

type Message = {
  id: string;
  from_user_id: string;
  to_user_id: string;
  body: string;
  sent_at: string;
  read_at: string | null;
  flagged: boolean;
};

type Props = {
  role: "brand" | "creator";
  userId: string;
  initialThreads: Thread[];
};

export function Inbox({ role, userId, initialThreads }: Props) {
  const [threads] = useState(initialThreads);
  const [activeThread, setActiveThread] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!activeThread) return;
    loadMessages(activeThread);
  }, [activeThread]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function loadMessages(threadId: string) {
    const res = await fetch(`/api/messages/${threadId}`);
    if (res.ok) {
      const data = await res.json();
      setMessages(data.messages);
    }
  }

  async function sendMessage() {
    if (!activeThread || !newMessage.trim()) return;

    const thread = threads.find((t) => t.id === activeThread);
    if (!thread) return;

    const toUserId =
      role === "brand"
        ? thread.creator_id
        : thread.brand_id;

    setSending(true);
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        threadId: activeThread,
        toUserId,
        body: newMessage.trim(),
      }),
    });

    if (res.ok) {
      setNewMessage("");
      await loadMessages(activeThread);
    }
    setSending(false);
  }

  const accentColor = role === "brand" ? "brand-red" : "creator-green";

  return (
    <div className="flex h-[calc(100vh-80px)] overflow-hidden rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card">
      <div className="w-80 flex-shrink-0 overflow-y-auto border-r border-[var(--form-border-color)]">
        {threads.length === 0 ? (
          <div className="p-6 text-center text-text-muted">
            <p>No conversations yet.</p>
            <p className="mt-1 text-sm">
              {role === "brand"
                ? "Conversations open when you create a deal or get matched at an event."
                : "Conversations open when a brand creates a deal or you get matched at an event."}
            </p>
          </div>
        ) : (
          threads.map((thread) => (
            <button
              key={thread.id}
              onClick={() => setActiveThread(thread.id)}
              className={`w-full border-b border-[var(--form-border-color)] p-4 text-left transition-colors hover:bg-bg-panel ${
                activeThread === thread.id ? "bg-bg-panel" : ""
              }`}
            >
              <p className="font-medium text-text-primary">
                {thread.counterpartyName}
              </p>
              <p className="mt-1 text-xs text-text-muted">
                {thread.unlock_source === "deal"
                  ? "Deal thread"
                  : thread.unlock_source === "match"
                    ? "Event match"
                    : "Interest signal"}
              </p>
            </button>
          ))
        )}
      </div>

      <div className="flex flex-1 flex-col">
        {!activeThread ? (
          <div className="flex flex-1 items-center justify-center">
            <p className="text-text-muted">Select a conversation</p>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-4">
              <div className="space-y-3">
                {messages.map((msg) => {
                  const isMe = msg.from_user_id === userId;
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[70%] rounded-[var(--form-radius)] px-4 py-2 ${
                          isMe
                            ? `bg-${accentColor} text-white`
                            : "bg-bg-panel text-text-primary"
                        } ${msg.flagged ? "border-2 border-brand-red/50" : ""}`}
                      >
                        <p className="text-sm">{msg.body}</p>
                        <p
                          className={`mt-1 text-xs ${isMe ? "text-white/60" : "text-text-muted"}`}
                        >
                          {new Date(msg.sent_at).toLocaleTimeString("en-GB", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                          {msg.flagged && " (flagged)"}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
            </div>

            <div className="border-t border-[var(--form-border-color)] p-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  placeholder="Type a message..."
                  maxLength={2000}
                  className="flex-1 rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-3 py-2 text-text-primary placeholder:text-text-muted focus:border-[var(--form-focus)] focus:outline-none"
                />
                <button
                  onClick={sendMessage}
                  disabled={sending || !newMessage.trim()}
                  className={`rounded-[var(--form-radius)] bg-${accentColor} px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50`}
                >
                  Send
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
