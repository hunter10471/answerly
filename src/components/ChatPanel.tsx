"use client";

import { useEffect, useRef, useState } from "react";

interface ChatMessage {
    role: "user" | "assistant";
    content: string;
    citations?: { source_id: string; source_title: string }[];
    answered?: boolean;
}

export default function ChatPanel({
    botId,
    botName,
    color,
    welcomeMessage,
    compact = false,
}: {
    botId: string;
    botName: string;
    color: string;
    welcomeMessage: string;
    compact?: boolean;
}) {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState("");
    const [busy, setBusy] = useState(false);
    const conversationRef = useRef<string | null>(null);
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, busy]);

    const send = async () => {
        const text = input.trim();
        if (!text || busy) return;
        setInput("");
        setMessages(m => [...m, { role: "user", content: text }]);
        setBusy(true);

        try {
            const res = await fetch("/api/public/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    botId,
                    conversationId: conversationRef.current,
                    message: text,
                }),
            });
            const json = await res.json();
            if (json.success) {
                conversationRef.current = json.data.conversationId;
                setMessages(m => [
                    ...m,
                    {
                        role: "assistant",
                        content: json.data.answer,
                        citations: json.data.citations,
                        answered: json.data.answered,
                    },
                ]);
            } else {
                setMessages(m => [
                    ...m,
                    {
                        role: "assistant",
                        content: json.error ?? "Something went wrong.",
                        answered: false,
                    },
                ]);
            }
        } catch {
            setMessages(m => [
                ...m,
                {
                    role: "assistant",
                    content: "Connection hiccup, try again.",
                    answered: false,
                },
            ]);
        }
        setBusy(false);
    };

    return (
        <div
            className={`flex flex-col bg-panel ${
                compact
                    ? "h-full"
                    : "border border-edge rounded-2xl shadow-panel h-[560px]"
            }`}
        >
            <div className="px-4 py-3 border-b border-edge flex items-center gap-2 shrink-0">
                <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: color }}
                />
                <span className="font-display font-semibold text-sm">
                    {botName}
                </span>
                <span className="ml-auto font-mono text-[10px] text-mint uppercase tracking-widest">
                    ● online
                </span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 text-sm">
                <div className="bg-raised rounded-xl rounded-tl-sm px-4 py-3 max-w-[85%]">
                    {welcomeMessage}
                </div>
                {messages.map((m, i) =>
                    m.role === "user" ? (
                        <div
                            key={i}
                            className="rounded-xl rounded-tr-sm px-4 py-3 max-w-[85%] ml-auto font-medium text-night"
                            style={{ backgroundColor: color }}
                        >
                            {m.content}
                        </div>
                    ) : (
                        <div
                            key={i}
                            className={`bg-raised rounded-xl rounded-tl-sm px-4 py-3 max-w-[90%] ${
                                m.answered === false ? "text-mist" : ""
                            }`}
                        >
                            {m.content}
                            {!!m.citations?.length && (
                                <div className="flex flex-wrap gap-2 mt-3">
                                    {m.citations.map(c => (
                                        <span
                                            key={c.source_id}
                                            className="font-mono text-[10px] bg-mint-wash text-mint px-2 py-1 rounded"
                                        >
                                            ⌕ {c.source_title}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    )
                )}
                {busy && (
                    <div className="bg-raised rounded-xl rounded-tl-sm px-4 py-3 w-16 flex gap-1 justify-center">
                        <span className="typing-dot w-1.5 h-1.5 rounded-full bg-mist" />
                        <span className="typing-dot w-1.5 h-1.5 rounded-full bg-mist" />
                        <span className="typing-dot w-1.5 h-1.5 rounded-full bg-mist" />
                    </div>
                )}
                <div ref={bottomRef} />
            </div>

            <div className="border-t border-edge px-3 py-3 flex items-center gap-2 shrink-0">
                <input
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && send()}
                    maxLength={1000}
                    placeholder="Type a question..."
                    className="flex-1 bg-night border border-edge rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-coral placeholder:text-mist/60"
                />
                <button
                    onClick={send}
                    disabled={busy || !input.trim()}
                    className="w-9 h-9 rounded-lg grid place-items-center text-night font-bold disabled:opacity-50 transition-opacity"
                    style={{ backgroundColor: color }}
                >
                    ↑
                </button>
            </div>
        </div>
    );
}
