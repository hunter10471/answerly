"use client";

import { useState } from "react";
import { Conversation, Message } from "@/lib/types";
import { getConversationMessages } from "@/app/actions/conversations";

export default function ConversationsTab({
    botId,
    conversations,
}: {
    botId: string;
    conversations: Conversation[];
}) {
    const [selected, setSelected] = useState<string | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(false);

    const open = async (id: string) => {
        setSelected(id);
        setLoading(true);
        const result = await getConversationMessages(botId, id);
        setMessages(result);
        setLoading(false);
    };

    return (
        <div className="grid lg:grid-cols-[320px_1fr] gap-4">
            <div className="bg-panel border border-edge rounded-2xl shadow-panel overflow-hidden max-h-[600px] overflow-y-auto">
                {conversations.length === 0 && (
                    <p className="p-6 text-sm text-mist">
                        No conversations yet, try the test chat or the demo
                        page.
                    </p>
                )}
                {conversations.map(convo => (
                    <button
                        key={convo.id}
                        onClick={() => open(convo.id)}
                        className={`w-full text-left px-4 py-3 border-b border-edge last:border-0 transition-colors ${
                            selected === convo.id
                                ? "bg-raised"
                                : "hover:bg-raised/50"
                        }`}
                    >
                        <p className="text-sm font-medium">
                            {new Date(convo.started_at).toLocaleString()}
                        </p>
                        <p className="font-mono text-[10px] uppercase tracking-widest text-mist mt-1">
                            {convo.message_count} messages
                        </p>
                    </button>
                ))}
            </div>

            <div className="bg-panel border border-edge rounded-2xl shadow-panel p-4 max-h-[600px] overflow-y-auto">
                {!selected && (
                    <p className="text-sm text-mist p-4">
                        Select a conversation to read its transcript.
                    </p>
                )}
                {loading && (
                    <p className="text-sm text-mist p-4 blink">Loading...</p>
                )}
                {!loading && selected && (
                    <div className="space-y-3 text-sm">
                        {messages.map(m =>
                            m.role === "user" ? (
                                <div
                                    key={m.id}
                                    className="bg-coral text-night rounded-xl rounded-tr-sm px-4 py-3 max-w-[85%] ml-auto font-medium"
                                >
                                    {m.content}
                                </div>
                            ) : (
                                <div
                                    key={m.id}
                                    className="bg-raised rounded-xl rounded-tl-sm px-4 py-3 max-w-[90%]"
                                >
                                    {m.content}
                                    <div className="flex flex-wrap items-center gap-2 mt-2">
                                        {m.answered != null && (
                                            <span
                                                className={`font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 rounded ${
                                                    m.answered
                                                        ? "bg-mint-wash text-mint"
                                                        : "bg-gold-wash text-gold"
                                                }`}
                                            >
                                                {m.answered
                                                    ? "answered"
                                                    : "fallback"}
                                            </span>
                                        )}
                                        {(m.citations ?? []).map(c => (
                                            <span
                                                key={c.source_id}
                                                className="font-mono text-[10px] bg-mint-wash text-mint px-2 py-0.5 rounded"
                                            >
                                                ⌕ {c.source_title}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
