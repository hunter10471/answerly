"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { createBot } from "@/app/actions/bots";

export default function CreateBotButton() {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [name, setName] = useState("");
    const [busy, setBusy] = useState(false);

    const submit = async () => {
        if (busy) return;
        setBusy(true);
        const result = await createBot(name);
        setBusy(false);
        if (result.success && result.botId) {
            toast.success("Bot created, feed it some docs");
            setOpen(false);
            setName("");
            router.push(`/dashboard/bots/${result.botId}`);
        } else {
            toast.error(result.error ?? "Failed to create bot");
        }
    };

    return (
        <>
            <button
                onClick={() => setOpen(true)}
                className="bg-coral text-night px-4 py-2 rounded-lg text-sm font-semibold hover:bg-coral-deep transition-colors"
            >
                + New bot
            </button>
            {open && (
                <div
                    className="fixed inset-0 z-50 bg-night/80 backdrop-blur-sm grid place-items-center px-6"
                    onClick={() => setOpen(false)}
                >
                    <div
                        className="bg-panel border border-edge rounded-2xl p-6 w-full max-w-sm shadow-panel"
                        onClick={e => e.stopPropagation()}
                    >
                        <h2 className="font-display text-xl font-bold">
                            Name your bot
                        </h2>
                        <p className="text-sm text-mist mt-1">
                            Visitors see this in the chat header.
                        </p>
                        <input
                            autoFocus
                            value={name}
                            onChange={e => setName(e.target.value)}
                            onKeyDown={e => e.key === "Enter" && submit()}
                            placeholder="Acme Support"
                            className="mt-4 w-full border border-edge bg-night rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-coral"
                        />
                        <div className="flex justify-end gap-2 mt-5">
                            <button
                                onClick={() => setOpen(false)}
                                className="px-4 py-2 rounded-lg text-sm border border-edge hover:border-mist transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={submit}
                                disabled={busy || name.trim().length < 2}
                                className="bg-coral text-night px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-50"
                            >
                                {busy ? "Creating..." : "Create bot"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
