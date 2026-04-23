"use client";

import { useState, useRef, useEffect } from "react";
import { Bot, X, Send, Loader2 } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export function ProductChatbot({ productId }: { productId: string }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage() {
    const question = input.trim();
    if (!question || streaming) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: question }]);
    setStreaming(true);

    try {
      const res = await fetch(`/api/products/${productId}/chatbot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          conversationHistory: messages.slice(-10),
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Something went wrong." }));
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: err.error || "Something went wrong. Please try again." },
        ]);
        setStreaming(false);
        return;
      }

      const reader = res.body?.getReader();
      if (!reader) return;

      const decoder = new TextDecoder();
      let accumulated = "";

      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = { role: "assistant", content: accumulated };
          return updated;
        });
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Connection error. Please try again." },
      ]);
    } finally {
      setStreaming(false);
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed right-6 bottom-6 z-40 flex items-center gap-2 rounded-full bg-ai-purple px-4 py-3 text-sm font-medium text-text-primary shadow-lg transition-opacity hover:opacity-90"
      >
        <Bot className="h-5 w-5" />
        Ask about this product
      </button>
    );
  }

  return (
    <div className="fixed right-6 bottom-6 z-40 flex h-[400px] w-[320px] flex-col overflow-hidden rounded-2xl border border-ai-purple/30 bg-bg-panel shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[var(--form-border-color)] bg-ai-purple/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <Bot className="h-4 w-4 text-ai-purple" />
          <span className="text-sm font-medium text-text-primary">Product Assistant</span>
        </div>
        <button
          onClick={() => setOpen(false)}
          className="text-text-muted hover:text-text-primary"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3">
        {messages.length === 0 && (
          <div className="flex h-full items-center justify-center text-center">
            <p className="text-xs text-text-muted">
              Ask anything about this product: ingredients, suitability, price, where to buy.
            </p>
          </div>
        )}
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`mb-3 ${msg.role === "user" ? "text-right" : "text-left"}`}
          >
            <div
              className={`inline-block max-w-[85%] rounded-xl px-3 py-2 text-sm ${
                msg.role === "user"
                  ? "bg-bg-card text-text-primary"
                  : "border border-ai-purple/20 bg-ai-purple/5 text-text-secondary"
              }`}
            >
              {msg.role === "assistant" && (
                <span className="mr-1 text-ai-purple">&#10022;</span>
              )}
              {msg.content || (streaming && i === messages.length - 1 ? "" : "")}
              {streaming && i === messages.length - 1 && !msg.content && (
                <Loader2 className="inline h-3 w-3 animate-spin text-ai-purple" />
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-[var(--form-border-color)] p-3">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            placeholder="Ask a question..."
            disabled={streaming}
            className="flex-1 rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-ai-purple focus:outline-none disabled:opacity-50"
          />
          <button
            onClick={sendMessage}
            disabled={streaming || !input.trim()}
            className="flex items-center justify-center rounded-[var(--form-radius)] bg-ai-purple px-3 py-2 text-text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
