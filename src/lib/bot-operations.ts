import { createClient } from "./supabase/server";
import { auth } from "@/auth";
import { Bot } from "./types";

export async function getCurrentUser() {
    const session = await auth();
    if (!session?.user?.email) {
        throw new Error("User not authenticated");
    }

    const supabase = await createClient();
    const { data: user, error } = await supabase
        .from("users")
        .select("*")
        .eq("email", session.user.email)
        .single();

    if (error || !user) {
        throw new Error("User not found");
    }
    return user;
}

export async function listBots(userId: string): Promise<Bot[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from("bots")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Error listing bots:", error);
        throw new Error("Failed to list bots");
    }
    return data ?? [];
}

export async function getBot(
    userId: string,
    botId: string
): Promise<Bot | null> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from("bots")
        .select("*")
        .eq("id", botId)
        .eq("user_id", userId)
        .maybeSingle();

    if (error) {
        console.error("Error fetching bot:", error);
        throw new Error("Failed to fetch bot");
    }
    return data;
}

/** Public widget config, never expose owner data here. */
export async function getBotPublic(botId: string): Promise<Pick<
    Bot,
    "id" | "name" | "primary_color" | "welcome_message" | "is_active"
> | null> {
    const supabase = await createClient();
    const { data } = await supabase
        .from("bots")
        .select("id, name, primary_color, welcome_message, is_active")
        .eq("id", botId)
        .maybeSingle();
    return data;
}

export async function getBotForChat(botId: string): Promise<Bot | null> {
    const supabase = await createClient();
    const { data } = await supabase
        .from("bots")
        .select("*")
        .eq("id", botId)
        .maybeSingle();
    return data;
}

export async function insertBot(
    userId: string,
    name: string
): Promise<Bot> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from("bots")
        .insert([{ user_id: userId, name }])
        .select()
        .single();

    if (error) {
        console.error("Error creating bot:", error);
        throw new Error("Failed to create bot");
    }
    return data;
}

export async function updateBot(
    userId: string,
    botId: string,
    updates: Partial<Bot>
): Promise<Bot> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from("bots")
        .update(updates)
        .eq("id", botId)
        .eq("user_id", userId)
        .select()
        .single();

    if (error) {
        console.error("Error updating bot:", error);
        throw new Error("Failed to update bot");
    }
    return data;
}

export async function deleteBotRow(
    userId: string,
    botId: string
): Promise<void> {
    const supabase = await createClient();
    const { error } = await supabase
        .from("bots")
        .delete()
        .eq("id", botId)
        .eq("user_id", userId);

    if (error) {
        console.error("Error deleting bot:", error);
        throw new Error("Failed to delete bot");
    }
}
