import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import { getBotForChat } from "@/lib/bot-operations";
import {
    createConversation,
    getConversation,
    listMessages,
    appendMessages,
} from "@/lib/conversation-operations";
import { answerQuestion } from "@/lib/answer";
import { checkRateLimit } from "@/lib/rate-limit";

export const maxDuration = 60;

const ipHash = (request: NextRequest): string => {
    const ip =
        request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
        "unknown";
    return createHash("sha256").update(ip).digest("hex").slice(0, 16);
};

const originAllowed = (
    request: NextRequest,
    allowedOrigins: string[]
): boolean => {
    if (allowedOrigins.length === 0) return true;
    const origin =
        request.headers.get("origin") ?? request.headers.get("referer") ?? "";
    const own = new URL(request.url).origin;
    if (origin.startsWith(own)) return true;
    return allowedOrigins.some(allowed => origin.startsWith(allowed));
};

export async function POST(request: NextRequest) {
    try {
        const { botId, conversationId, message } = await request.json();

        if (
            typeof message !== "string" ||
            !message.trim() ||
            message.length > 1000
        ) {
            return NextResponse.json(
                { success: false, error: "A message up to 1000 characters is required." },
                { status: 400 }
            );
        }

        const bot = await getBotForChat(String(botId ?? ""));
        if (!bot || !bot.is_active) {
            return NextResponse.json(
                { success: false, error: "Bot not found" },
                { status: 404 }
            );
        }

        if (!originAllowed(request, bot.allowed_origins)) {
            return NextResponse.json(
                { success: false, error: "This site is not allowed to use this bot." },
                { status: 403 }
            );
        }

        const [visitorOk, botOk] = await Promise.all([
            checkRateLimit(`chat:${bot.id}:${ipHash(request)}`, 15, 60),
            checkRateLimit(`chat:${bot.id}`, 120, 3600),
        ]);
        if (!visitorOk || !botOk) {
            return NextResponse.json(
                { success: false, error: "Too many messages, give it a minute." },
                { status: 429 }
            );
        }

        let convoId = String(conversationId ?? "");
        let history: { role: "user" | "assistant"; content: string }[] = [];
        if (convoId) {
            const convo = await getConversation(convoId, bot.id);
            if (!convo) convoId = "";
            else {
                history = (await listMessages(convoId)).map(m => ({
                    role: m.role,
                    content: m.content,
                }));
            }
        }
        if (!convoId) {
            convoId = await createConversation(bot.id);
        }

        const result = await answerQuestion(bot, history, message.trim());

        await appendMessages(convoId, [
            {
                role: "user",
                content: message.trim(),
                answered: null,
                citations: null,
                latency_ms: null,
            },
            {
                role: "assistant",
                content: result.answer,
                answered: result.answered,
                citations: result.citations,
                latency_ms: result.latencyMs,
            },
        ]);

        return NextResponse.json({
            success: true,
            data: {
                conversationId: convoId,
                answer: result.answer,
                answered: result.answered,
                citations: result.citations,
            },
        });
    } catch (error: any) {
        console.error("Public chat failed:", error);
        return NextResponse.json(
            { success: false, error: "Something went wrong, try again." },
            { status: 500 }
        );
    }
}
