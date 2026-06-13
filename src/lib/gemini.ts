import { GoogleGenAI, Type, Schema, Part } from "@google/genai";
import { z } from "zod";

const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_GEMINI_API_KEY });

const MODEL = "gemini-2.5-flash";
const EMBEDDING_MODEL = "gemini-embedding-001";
export const EMBEDDING_DIM = 768;

/**
 * Structured-output helper: JSON-schema constrained Gemini call
 * validated with Zod, one retry.
 */
export async function generateStructured<T>(
    contents: Part[] | string,
    responseSchema: Schema,
    zodSchema: z.ZodType<T>
): Promise<T> {
    let lastError: unknown;

    for (let attempt = 0; attempt < 2; attempt++) {
        try {
            const response = await ai.models.generateContent({
                model: MODEL,
                contents,
                config: {
                    responseMimeType: "application/json",
                    responseSchema,
                },
            });

            return zodSchema.parse(JSON.parse(response.text ?? ""));
        } catch (error) {
            lastError = error;
            console.error(
                `Gemini structured generation failed (attempt ${attempt + 1}):`,
                error
            );
        }
    }

    throw lastError instanceof Error
        ? lastError
        : new Error("Gemini structured generation failed");
}

async function generateText(contents: Part[] | string): Promise<string> {
    const response = await ai.models.generateContent({
        model: MODEL,
        contents,
    });
    return (response.text ?? "").trim();
}

const l2Normalize = (values: number[]): number[] => {
    const norm = Math.sqrt(values.reduce((s, v) => s + v * v, 0)) || 1;
    return values.map(v => v / norm);
};

/**
 * Embeds texts with gemini-embedding-001 at 768 dims. Output at this
 * dimensionality is NOT pre-normalized, so vectors are L2-normalized
 * here, required for cosine distance to be meaningful.
 */
export async function embedTexts(
    texts: string[],
    taskType: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY"
): Promise<number[][]> {
    const out: number[][] = [];
    const BATCH = 50;

    for (let i = 0; i < texts.length; i += BATCH) {
        const batch = texts.slice(i, i + BATCH);
        const response = await ai.models.embedContent({
            model: EMBEDDING_MODEL,
            contents: batch,
            config: {
                taskType,
                outputDimensionality: EMBEDDING_DIM,
            },
        });
        for (const embedding of response.embeddings ?? []) {
            out.push(l2Normalize(embedding.values ?? []));
        }
    }
    return out;
}

/** Transcribes a PDF's text content as clean markdown. */
export async function transcribePdf(fileBase64: string): Promise<string> {
    return generateText([
        { inlineData: { data: fileBase64, mimeType: "application/pdf" } },
        {
            text: "Transcribe this document's full text as clean markdown. Preserve headings and tables. Output only the markdown, no commentary.",
        },
    ]);
}

/** Extracts the main readable content of a web page as markdown. */
export async function extractPageContent(html: string): Promise<string> {
    return generateText(
        `Extract the main article or documentation content from this HTML as clean markdown. Drop navigation, footers, cookie banners, and ads. Output only the markdown.\n\n${html}`
    );
}

const AnswerSchema = z.object({
    answer: z.string().min(1),
    answered: z.boolean(),
    citations: z.array(
        z.object({
            source_id: z.string(),
            source_title: z.string(),
        })
    ),
});

export type RagAnswer = z.infer<typeof AnswerSchema>;

export interface ContextChunk {
    source_id: string;
    source_title: string;
    content: string;
}

export interface ChatTurn {
    role: "user" | "assistant";
    content: string;
}

export async function answerFromContext(
    botName: string,
    chunks: ContextChunk[],
    history: ChatTurn[],
    question: string
): Promise<RagAnswer> {
    const contextBlock = chunks
        .map(
            (c, i) =>
                `[Source ${i + 1}] id=${c.source_id} title="${c.source_title}"\n${c.content}`
        )
        .join("\n\n---\n\n");

    const historyBlock = history
        .map(m => `${m.role === "user" ? "Visitor" : "Assistant"}: ${m.content}`)
        .join("\n");

    const prompt = `You are the support assistant for "${botName}". Answer the visitor's question using ONLY the context below.

Rules:
- If the context does not contain the answer, set answered=false and politely say you don't know.
- Keep answers concise and helpful (2-5 sentences), formatted as plain text.
- citations: list the source_id and source_title of each source you actually used (empty when answered=false).

Context:
${contextBlock}

${historyBlock ? `Conversation so far:\n${historyBlock}\n` : ""}
Visitor question: ${question}`;

    return generateStructured(
        prompt,
        {
            type: Type.OBJECT,
            properties: {
                answer: { type: Type.STRING },
                answered: { type: Type.BOOLEAN },
                citations: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            source_id: { type: Type.STRING },
                            source_title: { type: Type.STRING },
                        },
                        required: ["source_id", "source_title"],
                    },
                },
            },
            required: ["answer", "answered", "citations"],
        },
        AnswerSchema
    );
}
