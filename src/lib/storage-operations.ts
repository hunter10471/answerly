import { createAdminClient } from "./supabase/admin";

const BUCKET = "knowledge";

export async function uploadKnowledgeFile(
    botId: string,
    sourceId: string,
    filename: string,
    bytes: Buffer,
    mimeType: string
): Promise<string> {
    const supabase = createAdminClient();
    const path = `${botId}/${sourceId}/${filename}`;

    const { error } = await supabase.storage
        .from(BUCKET)
        .upload(path, bytes, { contentType: mimeType, upsert: true });

    if (error) {
        console.error("Error uploading file:", error);
        throw new Error("Failed to upload file");
    }
    return path;
}

export async function downloadKnowledgeBase64(
    storagePath: string
): Promise<string> {
    const supabase = createAdminClient();
    const { data, error } = await supabase.storage
        .from(BUCKET)
        .download(storagePath);

    if (error || !data) {
        console.error("Error downloading file:", error);
        throw new Error("Failed to download file");
    }
    return Buffer.from(await data.arrayBuffer()).toString("base64");
}
