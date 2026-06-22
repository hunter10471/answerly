import { createClient } from "./supabase/server";
import { Conversation, Message } from "./types";

export async function createConversation(botId: string): Promise<string> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from("conversations")
        .insert([{ bot_id: botId }])
        .select("id")
        .single();

    if (error) {
        console.error("Error creating conversation:", error);
        throw new Error("Failed to create conversation");
    }
    return data.id;
}

export async function getConversation(
    conversationId: string,
    botId: string
): Promise<Conversation | null> {
    const supabase = await createClient();
    const { data } = await supabase
        .from("conversations")
        .select("*")
        .eq("id", conversationId)
        .eq("bot_id", botId)
        .maybeSingle();
    return data;
}

export async function listConversations(
    botId: string,
    limit = 50
): Promise<Conversation[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from("conversations")
        .select("*")
        .eq("bot_id", botId)
        .order("last_message_at", { ascending: false })
        .limit(limit);

    if (error) {
        console.error("Error listing conversations:", error);
        return [];
    }
    return data ?? [];
}

export async function listMessages(
    conversationId: string
): Promise<Message[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true });

    if (error) {
        console.error("Error listing messages:", error);
        return [];
    }
    return data ?? [];
}

export async function appendMessages(
    conversationId: string,
    messages: Omit<Message, "id" | "conversation_id" | "created_at">[]
): Promise<void> {
    const supabase = await createClient();

    const { error } = await supabase
        .from("messages")
        .insert(
            messages.map(m => ({ ...m, conversation_id: conversationId }))
        );
    if (error) {
        console.error("Error inserting messages:", error);
        throw new Error("Failed to store messages");
    }

    const { data: convo } = await supabase
        .from("conversations")
        .select("message_count")
        .eq("id", conversationId)
        .single();

    await supabase
        .from("conversations")
        .update({
            last_message_at: new Date().toISOString(),
            message_count: (convo?.message_count ?? 0) + messages.length,
        })
        .eq("id", conversationId);
}
