"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Bot, Source, Conversation } from "@/lib/types";
import { BotAnalytics } from "@/lib/analytics-operations";
import ChatPanel from "@/components/ChatPanel";
import KnowledgeTab from "@/components/KnowledgeTab";
import SettingsTab from "@/components/SettingsTab";
import ConversationsTab from "@/components/ConversationsTab";
import AnalyticsTab from "@/components/AnalyticsTab";

const TABS = [
    "knowledge",
    "test chat",
    "conversations",
    "analytics",
    "settings",
] as const;
type Tab = (typeof TABS)[number];

export default function BotDetailClient({
    bot,
    initialSources,
    conversations,
    analytics,
}: {
    bot: Bot;
    initialSources: Source[];
    conversations: Conversation[];
    analytics: BotAnalytics;
}) {
    const router = useRouter();
    const [tab, setTab] = useState<Tab>("knowledge");
    const [sources, setSources] = useState(initialSources);

    const refreshSources = useCallback(async () => {
        try {
            const res = await fetch(`/api/sources?botId=${bot.id}`);
            const json = await res.json();
            if (json.success) setSources(json.data);
        } catch {
            /* transient */
        }
    }, [bot.id]);

    const hasProcessing = sources.some(
        s => s.status === "processing" || s.status === "pending"
    );
    useEffect(() => {
        if (!hasProcessing) return;
        const timer = setInterval(refreshSources, 3000);
        return () => clearInterval(timer);
    }, [hasProcessing, refreshSources]);

    return (
        <div>
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <Link
                        href="/dashboard"
                        className="font-mono text-xs text-mist hover:text-frost transition-colors"
                    >
                        ← Bots
                    </Link>
                    <div className="flex items-center gap-3 mt-1">
                        <span
                            className="w-9 h-9 rounded-lg grid place-items-center font-display font-bold text-night"
                            style={{ backgroundColor: bot.primary_color }}
                        >
                            {bot.name.slice(0, 1).toUpperCase()}
                        </span>
                        <h1 className="font-display text-3xl font-bold">
                            {bot.name}
                        </h1>
                        {!bot.is_active && (
                            <span className="font-mono text-[10px] uppercase tracking-widest bg-gold-wash text-gold px-2 py-1 rounded">
                                paused
                            </span>
                        )}
                    </div>
                </div>
                <button
                    onClick={() => {
                        navigator.clipboard.writeText(
                            `<script src="${window.location.origin}/embed.js" data-bot-id="${bot.id}" async></script>`
                        );
                        toast.success("Embed snippet copied");
                    }}
                    className="border border-edge bg-panel px-4 py-2 rounded-lg text-sm hover:border-coral/60 transition-colors font-mono text-xs"
                >
                    ⧉ Copy embed snippet
                </button>
            </div>

            <div className="flex gap-1 mt-8 border-b border-edge overflow-x-auto">
                {TABS.map(t => (
                    <button
                        key={t}
                        onClick={() => setTab(t)}
                        className={`px-4 py-2.5 text-sm font-medium capitalize whitespace-nowrap border-b-2 -mb-px transition-colors ${
                            tab === t
                                ? "border-coral text-frost"
                                : "border-transparent text-mist hover:text-frost"
                        }`}
                    >
                        {t}
                    </button>
                ))}
            </div>

            <div className="mt-6">
                {tab === "knowledge" && (
                    <KnowledgeTab
                        bot={bot}
                        sources={sources}
                        onChanged={refreshSources}
                    />
                )}
                {tab === "test chat" && (
                    <div className="max-w-xl">
                        <p className="text-sm text-mist mb-4">
                            This talks to the same public API your embedded
                            widget uses, test chats appear in Conversations.
                        </p>
                        <ChatPanel
                            botId={bot.id}
                            botName={bot.name}
                            color={bot.primary_color}
                            welcomeMessage={bot.welcome_message}
                        />
                    </div>
                )}
                {tab === "conversations" && (
                    <ConversationsTab botId={bot.id} conversations={conversations} />
                )}
                {tab === "analytics" && <AnalyticsTab analytics={analytics} />}
                {tab === "settings" && (
                    <SettingsTab
                        bot={bot}
                        onSaved={() => router.refresh()}
                    />
                )}
            </div>
        </div>
    );
}
