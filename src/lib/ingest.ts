import { chunkMarkdown } from "./chunking";
import { transcribePdf, extractPageContent } from "./gemini";
import { replaceSourceChunks } from "./chunk-operations";
import { updateSource } from "./source-operations";
import { Source } from "./types";
import { downloadKnowledgeBase64 } from "./storage-operations";
import { lookup } from "dns/promises";

const MAX_TEXT = 200_000;

const PRIVATE_HOST =
    /^(localhost|127\.|0\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/;

async function assertPublicUrl(raw: string): Promise<URL> {
    const url = new URL(raw);
    if (!["http:", "https:"].includes(url.protocol)) {
        throw new Error("Only http(s) URLs are supported");
    }
    if (PRIVATE_HOST.test(url.hostname)) {
        throw new Error("URL is not publicly reachable");
    }
    try {
        const { address } = await lookup(url.hostname);
        if (PRIVATE_HOST.test(address)) {
            throw new Error("URL is not publicly reachable");
        }
    } catch {
        throw new Error("Could not resolve that URL");
    }
    return url;
}

async function fetchUrlText(raw: string): Promise<string> {
    const url = await assertPublicUrl(raw);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10_000);
    try {
        const res = await fetch(url, {
            signal: controller.signal,
            headers: { "User-Agent": "AnswerlyBot/1.0 (+knowledge indexing)" },
        });
        if (!res.ok) throw new Error(`Fetch failed with status ${res.status}`);
        const html = (await res.text()).slice(0, 1_000_000);
        return extractPageContent(html);
    } finally {
        clearTimeout(timer);
    }
}

/**
 * Acquires a source's text, chunks it, embeds the chunks, and stores
 * them, flipping the source's status when done. Runs synchronously
 * inside the API route; the dashboard polls source status.
 */
export async function ingestSource(
    source: Source,
    options: { pastedText?: string } = {}
): Promise<void> {
    try {
        let markdown: string;

        if (source.type === "text") {
            markdown = options.pastedText ?? "";
        } else if (source.type === "url") {
            if (!source.url) throw new Error("Source is missing its URL");
            markdown = await fetchUrlText(source.url);
        } else {
            if (!source.storage_path)
                throw new Error("Source is missing its file");
            if (source.storage_path.endsWith(".pdf")) {
                markdown = await transcribePdf(
                    await downloadKnowledgeBase64(source.storage_path)
                );
            } else {
                markdown = Buffer.from(
                    await downloadKnowledgeBase64(source.storage_path),
                    "base64"
                ).toString("utf8");
            }
        }

        markdown = markdown.trim().slice(0, MAX_TEXT);
        if (!markdown) throw new Error("No readable text found in the source");

        const chunks = chunkMarkdown(source.title, markdown);
        const chunkCount = await replaceSourceChunks(
            source.bot_id,
            source.id,
            chunks
        );

        await updateSource(source.id, {
            status: "ready",
            char_count: markdown.length,
            chunk_count: chunkCount,
            error: null,
        });
    } catch (error) {
        console.error("Ingestion failed:", error);
        await updateSource(source.id, {
            status: "failed",
            error: error instanceof Error ? error.message : "Ingestion failed",
        });
    }
}
