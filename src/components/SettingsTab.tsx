"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Bot } from "@/lib/types";
import { updateBotSettings, deleteBot } from "@/app/actions/bots";

export default function SettingsTab({
    bot,
    onSaved,
}: {
    bot: Bot;
    onSaved: () => void;
}) {
    const router = useRouter();
    const [name, setName] = useState(bot.name);
    const [color, setColor] = useState(bot.primary_color);
    const [welcome, setWelcome] = useState(bot.welcome_message);
    const [fallback, setFallback] = useState(bot.fallback_message);
    const [origins, setOrigins] = useState(bot.allowed_origins.join("\n"));
    const [active, setActive] = useState(bot.is_active);
    const [busy, setBusy] = useState(false);

    const save = async () => {
        setBusy(true);
        const result = await updateBotSettings(bot.id, {
            name: name.trim(),
            primary_color: color,
            welcome_message: welcome.trim(),
            fallback_message: fallback.trim(),
            allowed_origins: origins
                .split("\n")
                .map(s => s.trim())
                .filter(Boolean),
            is_active: active,
        });
        setBusy(false);
        if (result.success) {
            toast.success("Settings saved");
            onSaved();
        } else {
            toast.error(result.error ?? "Failed to save");
        }
    };

    const remove = async () => {
        if (
            !window.confirm(
                `Delete "${bot.name}" and its entire knowledge base? This cannot be undone.`
            )
        )
            return;
        const result = await deleteBot(bot.id);
        if (result.success) {
            toast.success("Bot deleted");
            router.push("/dashboard");
        } else {
            toast.error(result.error ?? "Failed to delete");
        }
    };

    const inputClass =
        "w-full border border-edge bg-night rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-coral placeholder:text-mist/60";

    return (
        <div className="grid lg:grid-cols-2 gap-6 max-w-4xl">
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium mb-1">
                        Bot name
                    </label>
                    <input
                        value={name}
                        onChange={e => setName(e.target.value)}
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">
                        Brand color
                    </label>
                    <div className="flex items-center gap-3">
                        <input
                            type="color"
                            value={color}
                            onChange={e => setColor(e.target.value)}
                            className="w-10 h-10 rounded-lg border border-edge bg-night cursor-pointer"
                        />
                        <span className="font-mono text-sm text-mist">
                            {color}
                        </span>
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">
                        Welcome message
                    </label>
                    <textarea
                        value={welcome}
                        onChange={e => setWelcome(e.target.value)}
                        rows={2}
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">
                        Fallback message
                        <span className="text-mist font-normal">
                            {" "}
                           , shown when the docs don&apos;t cover a question
                        </span>
                    </label>
                    <textarea
                        value={fallback}
                        onChange={e => setFallback(e.target.value)}
                        rows={2}
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">
                        Allowed origins
                        <span className="text-mist font-normal">
                            {" "}
                           , one URL per line; empty allows every site
                        </span>
                    </label>
                    <textarea
                        value={origins}
                        onChange={e => setOrigins(e.target.value)}
                        rows={3}
                        placeholder={"https://yoursite.com"}
                        className={`${inputClass} font-mono text-xs`}
                    />
                </div>
                <label className="flex items-center gap-3 text-sm">
                    <input
                        type="checkbox"
                        checked={active}
                        onChange={e => setActive(e.target.checked)}
                        className="w-4 h-4 accent-[#FF6B5E]"
                    />
                    Bot is live, uncheck to pause the widget everywhere
                </label>
                <div className="flex items-center justify-between pt-2">
                    <button
                        onClick={save}
                        disabled={busy}
                        className="bg-coral text-night px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-coral-deep transition-colors disabled:opacity-60"
                    >
                        {busy ? "Saving..." : "Save settings"}
                    </button>
                    <button
                        onClick={remove}
                        className="font-mono text-xs uppercase tracking-widest text-mist hover:text-coral transition-colors"
                    >
                        Delete bot
                    </button>
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium mb-1">
                    Embed snippet
                </label>
                <p className="text-sm text-mist mb-3">
                    Paste before the closing <code>&lt;/body&gt;</code> tag of
                    any page.
                </p>
                <pre className="bg-night border border-edge rounded-xl p-4 font-mono text-xs text-mint whitespace-pre-wrap break-all">
                    {`<script src="${typeof window !== "undefined" ? window.location.origin : ""}/embed.js"\n        data-bot-id="${bot.id}" async></script>`}
                </pre>
                <button
                    onClick={() => {
                        navigator.clipboard.writeText(
                            `<script src="${window.location.origin}/embed.js" data-bot-id="${bot.id}" async></script>`
                        );
                        toast.success("Copied");
                    }}
                    className="mt-3 border border-edge bg-panel px-4 py-2 rounded-lg text-sm hover:border-coral/60 transition-colors"
                >
                    ⧉ Copy snippet
                </button>
            </div>
        </div>
    );
}
