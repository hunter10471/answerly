import { createClient } from "./supabase/server";
import { Source } from "./types";

export async function listSources(botId: string): Promise<Source[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from("sources")
        .select("*")
        .eq("bot_id", botId)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Error listing sources:", error);
        throw new Error("Failed to list sources");
    }
    return data ?? [];
}

export async function getSource(
    botId: string,
    sourceId: string
): Promise<Source | null> {
    const supabase = await createClient();
    const { data } = await supabase
        .from("sources")
        .select("*")
        .eq("id", sourceId)
        .eq("bot_id", botId)
        .maybeSingle();
    return data;
}

export async function insertSource(row: {
    bot_id: string;
    type: "file" | "text" | "url";
    title: string;
    url?: string | null;
    storage_path?: string | null;
}): Promise<Source> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from("sources")
        .insert([{ ...row, status: "processing" }])
        .select()
        .single();

    if (error) {
        console.error("Error creating source:", error);
        throw new Error("Failed to create source");
    }
    return data;
}

export async function updateSource(
    sourceId: string,
    updates: Partial<Source>
): Promise<void> {
    const supabase = await createClient();
    const { error } = await supabase
        .from("sources")
        .update(updates)
        .eq("id", sourceId);

    if (error) {
        console.error("Error updating source:", error);
        throw new Error("Failed to update source");
    }
}

export async function deleteSourceRow(sourceId: string): Promise<void> {
    const supabase = await createClient();
    const { error } = await supabase
        .from("sources")
        .delete()
        .eq("id", sourceId);

    if (error) {
        console.error("Error deleting source:", error);
        throw new Error("Failed to delete source");
    }
}
