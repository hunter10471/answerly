import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, getBot } from "@/lib/bot-operations";
import { getSource, updateSource } from "@/lib/source-operations";
import { ingestSource } from "@/lib/ingest";
import { checkRateLimit } from "@/lib/rate-limit";

export const maxDuration = 60;

export async function POST(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const user = await getCurrentUser();

        const allowed = await checkRateLimit(`user:${user.id}:ingest`, 30, 3600);
        if (!allowed) {
            return NextResponse.json(
                { success: false, error: "Ingestion limit reached, try again later." },
                { status: 429 }
            );
        }

        const { botId } = await request.json();
        const bot = await getBot(user.id, String(botId ?? ""));
        if (!bot) {
            return NextResponse.json(
                { success: false, error: "Bot not found" },
                { status: 404 }
            );
        }

        const source = await getSource(bot.id, params.id);
        if (!source) {
            return NextResponse.json(
                { success: false, error: "Source not found" },
                { status: 404 }
            );
        }
        if (source.type === "text") {
            return NextResponse.json(
                { success: false, error: "Pasted text sources cannot be re-indexed, delete and re-add instead." },
                { status: 400 }
            );
        }

        await updateSource(source.id, { status: "processing", error: null });
        await ingestSource(source);

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error("Re-index failed:", error);
        return NextResponse.json(
            { success: false, error: error.message || "Re-index failed" },
            { status: 500 }
        );
    }
}
