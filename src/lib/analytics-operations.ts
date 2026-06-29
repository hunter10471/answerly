import { createClient } from "./supabase/server";

export interface BotAnalytics {
    conversationsPerDay: { date: string; count: number }[];
    answeredCount: number;
    fallbackCount: number;
    totalConversations: number;
    recentQuestions: { content: string; answered: boolean; created_at: string }[];
    avgLatencyMs: number;
}

export async function getBotAnalytics(botId: string): Promise<BotAnalytics> {
    const supabase = await createClient();
    const since = new Date(Date.now() - 30 * 864e5).toISOString();

    const [{ data: convos }, { data: assistantMsgs }, { data: userMsgs }] =
        await Promise.all([
            supabase
                .from("conversations")
                .select("id, started_at")
                .eq("bot_id", botId)
                .gte("started_at", since),
            supabase
                .from("messages")
                .select("answered, latency_ms, conversations!inner(bot_id)")
                .eq("conversations.bot_id", botId)
                .eq("role", "assistant")
                .gte("created_at", since),
            supabase
                .from("messages")
                .select("content, created_at, conversations!inner(bot_id)")
                .eq("conversations.bot_id", botId)
                .eq("role", "user")
                .order("created_at", { ascending: false })
                .limit(12),
        ]);

    const perDay = new Map<string, number>();
    for (let d = 29; d >= 0; d--) {
        perDay.set(
            new Date(Date.now() - d * 864e5).toISOString().slice(0, 10),
            0
        );
    }
    for (const convo of convos ?? []) {
        const day = convo.started_at.slice(0, 10);
        if (perDay.has(day)) perDay.set(day, (perDay.get(day) ?? 0) + 1);
    }

    const answered = (assistantMsgs ?? []).filter(
        m => m.answered === true
    ).length;
    const fallback = (assistantMsgs ?? []).filter(
        m => m.answered === false
    ).length;
    const latencies = (assistantMsgs ?? [])
        .map(m => m.latency_ms)
        .filter((v): v is number => typeof v === "number");

    return {
        conversationsPerDay: Array.from(perDay, ([date, count]) => ({
            date,
            count,
        })),
        answeredCount: answered,
        fallbackCount: fallback,
        totalConversations: convos?.length ?? 0,
        recentQuestions: (userMsgs ?? []).map(m => ({
            content: m.content,
            answered: true,
            created_at: m.created_at,
        })),
        avgLatencyMs: latencies.length
            ? Math.round(
                  latencies.reduce((a, b) => a + b, 0) / latencies.length
              )
            : 0,
    };
}
