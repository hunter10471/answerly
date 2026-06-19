"use client";

import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { Bot, Source, SourceStatus } from "@/lib/types";
import { deleteSource } from "@/app/actions/bots";

const STATUS_STYLES: Record<SourceStatus, string> = {
    pending: "bg-gold-wash text-gold",
    processing: "bg-gold-wash text-gold",
    ready: "bg-mint-wash text-mint",
    failed: "bg-coral-wash text-coral",
};

const TYPE_ICONS: Record<Source["type"], string> = {
    file: "▤",
    text: "¶",
    url: "⌁",
};

export default function KnowledgeTab({
    bot,
    sources,
    onChanged,
}: {
    bot: Bot;
    sources: Source[];
    onChanged: () => void;
}) {
    const [mode, setMode] = useState<"file" | "text" | "url" | null>(null);
    const [busy, setBusy] = useState(false);
    const [title, setTitle] = useState("");
    const [text, setText] = useState("");
    const [url, setUrl] = useState("");
    const fileInput = useRef<HTMLInputElement>(null);

    const submitJson = async (body: Record<string, string>) => {
        setBusy(true);
        try {
            const res = await fetch("/api/sources", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ botId: bot.id, ...body }),
            });
            const json = await res.json();
            if (json.success) {
                toast.success("Source indexed");
                setMode(null);
                setTitle("");
                setText("");
                setUrl("");
            } else {
                toast.error(json.error);
            }
        } catch {
            toast.error("Failed to add source");
        }
        setBusy(false);
        onChanged();
    };

    const submitFile = async (file: File) => {
        setBusy(true);
        const form = new FormData();
        form.append("botId", bot.id);
        form.append("file", file);
        try {
            const res = await fetch("/api/sources", {
                method: "POST",
                body: form,
            });
            const json = await res.json();
            if (json.success) {
                toast.success(`${file.name} indexed`);
                setMode(null);
            } else {
                toast.error(json.error);
            }
        } catch {
            toast.error("Upload failed");
        }
        setBusy(false);
        onChanged();
    };

    const reindex = async (source: Source) => {
        toast("Re-indexing...", { icon: "⟳" });
        const res = await fetch(`/api/sources/${source.id}/reindex`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ botId: bot.id }),
        });
        const json = await res.json();
        if (json.success) toast.success("Re-indexed");
        else toast.error(json.error);
        onChanged();
    };

    const remove = async (source: Source) => {
        if (!window.confirm(`Remove "${source.title}" from the knowledge base?`))
            return;
        const result = await deleteSource(bot.id, source.id);
        if (result.success) toast.success("Source removed");
        else toast.error(result.error ?? "Failed to remove source");
        onChanged();
    };

    const inputClass =
        "w-full border border-edge bg-night rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-coral placeholder:text-mist/60";

    return (
        <div>
            <div className="flex flex-wrap gap-2">
                <button
                    onClick={() => fileInput.current?.click()}
                    disabled={busy}
                    className="bg-coral text-night px-4 py-2 rounded-lg text-sm font-semibold hover:bg-coral-deep transition-colors disabled:opacity-60"
                >
                    {busy ? "Indexing..." : "+ Upload file"}
                </button>
                <input
                    ref={fileInput}
                    type="file"
                    accept=".pdf,.txt,.md"
                    className="hidden"
                    onChange={e =>
                        e.target.files?.[0] && submitFile(e.target.files[0])
                    }
                />
                <button
                    onClick={() => setMode(mode === "text" ? null : "text")}
                    className="border border-edge bg-panel px-4 py-2 rounded-lg text-sm hover:border-mist transition-colors"
                >
                    ¶ Paste text
                </button>
                <button
                    onClick={() => setMode(mode === "url" ? null : "url")}
                    className="border border-edge bg-panel px-4 py-2 rounded-lg text-sm hover:border-mist transition-colors"
                >
                    ⌁ Fetch URL
                </button>
            </div>

            {mode === "text" && (
                <div className="mt-4 bg-panel border border-edge rounded-2xl p-4 space-y-3">
                    <input
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                        placeholder="Source title (e.g. Billing FAQ)"
                        className={inputClass}
                    />
                    <textarea
                        value={text}
                        onChange={e => setText(e.target.value)}
                        placeholder="Paste your documentation, FAQ, or policies..."
                        rows={8}
                        className={inputClass}
                    />
                    <button
                        onClick={() => submitJson({ title, text })}
                        disabled={busy || !title.trim() || !text.trim()}
                        className="bg-coral text-night px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-50"
                    >
                        {busy ? "Indexing..." : "Index text"}
                    </button>
                </div>
            )}

            {mode === "url" && (
                <div className="mt-4 bg-panel border border-edge rounded-2xl p-4 flex gap-2">
                    <input
                        value={url}
                        onChange={e => setUrl(e.target.value)}
                        placeholder="https://docs.example.com/getting-started"
                        className={inputClass}
                    />
                    <button
                        onClick={() => submitJson({ url })}
                        disabled={busy || !url.trim()}
                        className="bg-coral text-night px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-50 whitespace-nowrap"
                    >
                        {busy ? "Fetching..." : "Fetch & index"}
                    </button>
                </div>
            )}

            <div className="mt-6 bg-panel border border-edge rounded-2xl shadow-panel overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b border-edge text-left">
                            {["Source", "Status", "Chunks", "Added", ""].map(
                                (h, i) => (
                                    <th
                                        key={i}
                                        className="px-4 py-3 font-mono text-[10px] uppercase tracking-widest text-mist font-medium"
                                    >
                                        {h}
                                    </th>
                                )
                            )}
                        </tr>
                    </thead>
                    <tbody>
                        {sources.length === 0 && (
                            <tr>
                                <td
                                    colSpan={5}
                                    className="px-4 py-10 text-center text-mist"
                                >
                                    The knowledge base is empty, add a file,
                                    text, or URL above.
                                </td>
                            </tr>
                        )}
                        {sources.map(source => (
                            <tr
                                key={source.id}
                                className="border-b border-edge last:border-0 hover:bg-raised/50 transition-colors"
                            >
                                <td className="px-4 py-3">
                                    <span className="text-mist mr-2">
                                        {TYPE_ICONS[source.type]}
                                    </span>
                                    {source.title}
                                    {source.error && (
                                        <p className="text-xs text-coral mt-1">
                                            {source.error}
                                        </p>
                                    )}
                                </td>
                                <td className="px-4 py-3">
                                    <span
                                        className={`inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest px-2 py-1 rounded ${STATUS_STYLES[source.status]}`}
                                    >
                                        {source.status === "processing" && (
                                            <span className="w-1.5 h-1.5 rounded-full bg-gold blink" />
                                        )}
                                        {source.status}
                                    </span>
                                </td>
                                <td className="px-4 py-3 font-mono text-xs text-mist">
                                    {source.chunk_count || "n/a"}
                                </td>
                                <td className="px-4 py-3 font-mono text-xs text-mist">
                                    {new Date(
                                        source.created_at
                                    ).toLocaleDateString()}
                                </td>
                                <td className="px-4 py-3 text-right whitespace-nowrap">
                                    {source.type !== "text" && (
                                        <button
                                            onClick={() => reindex(source)}
                                            className="font-mono text-[10px] uppercase tracking-widest text-mist hover:text-mint transition-colors mr-4"
                                        >
                                            Re-index
                                        </button>
                                    )}
                                    <button
                                        onClick={() => remove(source)}
                                        className="font-mono text-[10px] uppercase tracking-widest text-mist hover:text-coral transition-colors"
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
