import { answerFromContext, ChatTurn, RagAnswer } from "./gemini";
import { matchChunks } from "./chunk-operations";
import { createClient } from "./supabase/server";
import { Bot } from "./types";

export interface AnswerResult extends RagAnswer {
    latencyMs: number;
}

/**
 * Full RAG pipeline: embed query → vector search → grounded answer.
 * Zero matches short-circuits to the bot's fallback message without
 * spending a generation call.
 */
export async function answerQuestion(
    bot: Bot,
    history: ChatTurn[],
    question: string
): Promise<AnswerResult> {
    const started = Date.now();

    const matches = await matchChunks(bot.id, question);
    if (matches.length === 0) {
        return {
            answer: bot.fallback_message,
            answered: false,
            citations: [],
            latencyMs: Date.now() - started,
        };
    }

    // Resolve source titles for citations
    const supabase = await createClient();
    const sourceIds = Array.from(new Set(matches.map(m => m.source_id)));
    const { data: sources } = await supabase
        .from("sources")
        .select("id, title")
        .in("id", sourceIds);
    const titles = new Map((sources ?? []).map(s => [s.id, s.title]));

    const result = await answerFromContext(
        bot.name,
        matches.map(m => ({
            source_id: m.source_id,
            source_title: titles.get(m.source_id) ?? "Knowledge base",
            content: m.content,
        })),
        history.slice(-6),
        question
    );

    // Keep only citations that reference real sources
    const citations = result.answered
        ? result.citations.filter(c => titles.has(c.source_id))
        : [];

    return {
        answer: result.answered ? result.answer : bot.fallback_message,
        answered: result.answered,
        citations,
        latencyMs: Date.now() - started,
    };
}
