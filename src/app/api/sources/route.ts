import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, getBot } from "@/lib/bot-operations";
import { insertSource, listSources } from "@/lib/source-operations";
import { uploadKnowledgeFile } from "@/lib/storage-operations";
import { ingestSource } from "@/lib/ingest";
import { checkRateLimit } from "@/lib/rate-limit";

export const maxDuration = 60;

const FILE_TYPES = ["application/pdf", "text/plain", "text/markdown"];
const MAX_FILE = 8 * 1024 * 1024;

export async function GET(request: NextRequest) {
    try {
        const user = await getCurrentUser();
        const botId = new URL(request.url).searchParams.get("botId") ?? "";
        const bot = await getBot(user.id, botId);
        if (!bot) {
            return NextResponse.json(
                { success: false, error: "Bot not found" },
                { status: 404 }
            );
        }
        return NextResponse.json({
            success: true,
            data: await listSources(bot.id),
        });
    } catch (error: any) {
        return NextResponse.json(
            { success: false, error: error.message || "Failed to list sources" },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const user = await getCurrentUser();

        const allowed = await checkRateLimit(
            `user:${user.id}:ingest`,
            30,
            3600
        );
        if (!allowed) {
            return NextResponse.json(
                { success: false, error: "Ingestion limit reached, try again later." },
                { status: 429 }
            );
        }

        const contentType = request.headers.get("content-type") ?? "";
        let botId: string;
        let payload:
            | { kind: "file"; file: File }
            | { kind: "text"; title: string; text: string }
            | { kind: "url"; url: string };

        if (contentType.includes("multipart/form-data")) {
            const form = await request.formData();
            botId = String(form.get("botId") ?? "");
            const file = form.get("file") as File | null;
            if (!file || !FILE_TYPES.includes(file.type)) {
                return NextResponse.json(
                    { success: false, error: "Only PDF, TXT, and MD files are supported." },
                    { status: 400 }
                );
            }
            if (file.size > MAX_FILE) {
                return NextResponse.json(
                    { success: false, error: "File exceeds the 8MB limit." },
                    { status: 400 }
                );
            }
            payload = { kind: "file", file };
        } else {
            const body = await request.json();
            botId = String(body.botId ?? "");
            if (body.url) {
                payload = { kind: "url", url: String(body.url) };
            } else if (body.text && body.title) {
                if (String(body.text).length > 200_000) {
                    return NextResponse.json(
                        { success: false, error: "Pasted text exceeds 200k characters." },
                        { status: 400 }
                    );
                }
                payload = {
                    kind: "text",
                    title: String(body.title),
                    text: String(body.text),
                };
            } else {
                return NextResponse.json(
                    { success: false, error: "Provide a file, a url, or title + text." },
                    { status: 400 }
                );
            }
        }

        const bot = await getBot(user.id, botId);
        if (!bot) {
            return NextResponse.json(
                { success: false, error: "Bot not found" },
                { status: 404 }
            );
        }

        let source;
        if (payload.kind === "file") {
            source = await insertSource({
                bot_id: bot.id,
                type: "file",
                title: payload.file.name,
            });
            const bytes = Buffer.from(await payload.file.arrayBuffer());
            const path = await uploadKnowledgeFile(
                bot.id,
                source.id,
                payload.file.name,
                bytes,
                payload.file.type
            );
            const { updateSource } = await import("@/lib/source-operations");
            await updateSource(source.id, { storage_path: path });
            source = { ...source, storage_path: path };
            await ingestSource(source);
        } else if (payload.kind === "url") {
            source = await insertSource({
                bot_id: bot.id,
                type: "url",
                title: new URL(payload.url).hostname + new URL(payload.url).pathname,
                url: payload.url,
            });
            await ingestSource(source);
        } else {
            source = await insertSource({
                bot_id: bot.id,
                type: "text",
                title: payload.title,
            });
            await ingestSource(source, { pastedText: payload.text });
        }

        return NextResponse.json({ success: true, data: source });
    } catch (error: any) {
        console.error("Source creation failed:", error);
        return NextResponse.json(
            { success: false, error: error.message || "Failed to add source" },
            { status: 500 }
        );
    }
}
