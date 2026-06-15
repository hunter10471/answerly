import Link from "next/link";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getCurrentUser, listBots } from "@/lib/bot-operations";
import { createClient } from "@/lib/supabase/server";
import CreateBotButton from "@/components/CreateBotButton";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
    const session = await auth();
    if (!session?.user) redirect("/login");

    const user = await getCurrentUser();
    const bots = await listBots(user.id);

    const supabase = await createClient();
    const since = new Date(Date.now() - 7 * 864e5).toISOString();
    const enriched = await Promise.all(
        bots.map(async bot => {
            const [{ count: sources }, { count: convos }] = await Promise.all([
                supabase
                    .from("sources")
                    .select("id", { count: "exact", head: true })
                    .eq("bot_id", bot.id),
                supabase
                    .from("conversations")
                    .select("id", { count: "exact", head: true })
                    .eq("bot_id", bot.id)
                    .gte("started_at", since),
            ]);
            return { ...bot, sources: sources ?? 0, convos: convos ?? 0 };
        })
    );

    return (
        <div>
            <div className="flex items-end justify-between">
                <div>
                    <h1 className="font-display text-3xl font-bold">
                        Your bots
                    </h1>
                    <p className="text-sm text-mist mt-1">
                        Each bot has its own knowledge base and embed snippet.
                    </p>
                </div>
                <CreateBotButton />
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
                {enriched.length === 0 && (
                    <div className="col-span-full border border-dashed border-edge rounded-2xl p-12 text-center text-mist">
                        No bots yet, create your first one and feed it some
                        docs.
                    </div>
                )}
                {enriched.map((bot, i) => (
                    <Link
                        key={bot.id}
                        href={`/dashboard/bots/${bot.id}`}
                        className="bg-panel border border-edge rounded-2xl p-5 shadow-panel hover:border-coral/50 transition-colors rise"
                        style={{ animationDelay: `${i * 0.06}s` }}
                    >
                        <div className="flex items-center gap-3">
                            <span
                                className="w-9 h-9 rounded-lg grid place-items-center font-display font-bold text-night"
                                style={{ backgroundColor: bot.primary_color }}
                            >
                                {bot.name.slice(0, 1).toUpperCase()}
                            </span>
                            <div className="min-w-0">
                                <h2 className="font-display font-semibold truncate">
                                    {bot.name}
                                </h2>
                                <p className="font-mono text-[10px] uppercase tracking-widest text-mist">
                                    {bot.is_active ? (
                                        <span className="text-mint">● live</span>
                                    ) : (
                                        "○ paused"
                                    )}
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-6 mt-5 text-sm">
                            <div>
                                <p className="font-display text-2xl font-bold">
                                    {bot.sources}
                                </p>
                                <p className="text-xs text-mist">sources</p>
                            </div>
                            <div>
                                <p className="font-display text-2xl font-bold">
                                    {bot.convos}
                                </p>
                                <p className="text-xs text-mist">
                                    chats this week
                                </p>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
