import { createClient } from "./supabase/server";
import { embedTexts } from "./gemini";
import { Chunk } from "./chunking";

export async function replaceSourceChunks(
    botId: string,
    sourceId: string,
    chunks: Chunk[]
): Promise<number> {
    const supabase = await createClient();

    const embeddings = await embedTexts(
        chunks.map(c => c.content),
        "RETRIEVAL_DOCUMENT"
    );

    // Re-index = same path: clear old chunks first
    await supabase.from("chunks").delete().eq("source_id", sourceId);

    const rows = chunks.map((chunk, i) => ({
        bot_id: botId,
        source_id: sourceId,
        chunk_index: chunk.index,
        content: chunk.content,
        embedding: JSON.stringify(embeddings[i]),
    }));

    for (let i = 0; i < rows.length; i += 100) {
        const { error } = await supabase
            .from("chunks")
            .insert(rows.slice(i, i + 100));
        if (error) {
            console.error("Error inserting chunks:", error);
            throw new Error("Failed to store chunks");
        }
    }
    return rows.length;
}

export interface MatchedChunk {
    id: string;
    source_id: string;
    content: string;
    similarity: number;
}

export async function matchChunks(
    botId: string,
    query: string,
    matchCount = 6
): Promise<MatchedChunk[]> {
    const supabase = await createClient();
    const [embedding] = await embedTexts([query], "RETRIEVAL_QUERY");

    const { data, error } = await supabase.rpc("match_chunks", {
        p_bot_id: botId,
        p_query_embedding: JSON.stringify(embedding),
        p_match_count: matchCount,
    });

    if (error) {
        console.error("Error matching chunks:", error);
        throw new Error("Failed to search knowledge base");
    }
    return data ?? [];
}
