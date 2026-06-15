"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
    getCurrentUser,
    getBot,
    insertBot,
    updateBot,
    deleteBotRow,
} from "@/lib/bot-operations";
import { deleteSourceRow, getSource } from "@/lib/source-operations";

type Result = { success: boolean; error?: string; botId?: string };

export async function createBot(name: string): Promise<Result> {
    try {
        const user = await getCurrentUser();
        const clean = name.trim().slice(0, 60);
        if (clean.length < 2) {
            return { success: false, error: "Give your bot a name (2+ characters)." };
        }
        const bot = await insertBot(user.id, clean);
        revalidatePath("/dashboard");
        return { success: true, botId: bot.id };
    } catch (error) {
        console.error("Failed to create bot:", error);
        return { success: false, error: "Failed to create bot" };
    }
}

const SettingsSchema = z.object({
    name: z.string().min(2).max(60),
    primary_color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    welcome_message: z.string().min(1).max(300),
    fallback_message: z.string().min(1).max(300),
    allowed_origins: z.array(z.string().url()).max(10),
    is_active: z.boolean(),
});

export async function updateBotSettings(
    botId: string,
    settings: z.infer<typeof SettingsSchema>
): Promise<Result> {
    try {
        const user = await getCurrentUser();
        const bot = await getBot(user.id, botId);
        if (!bot) return { success: false, error: "Bot not found" };

        const parsed = SettingsSchema.safeParse(settings);
        if (!parsed.success) {
            return {
                success: false,
                error: "Check the settings, origins must be full URLs and the color a hex value.",
            };
        }

        await updateBot(user.id, botId, parsed.data);
        revalidatePath(`/dashboard/bots/${botId}`);
        return { success: true };
    } catch (error) {
        console.error("Failed to update bot:", error);
        return { success: false, error: "Failed to save settings" };
    }
}

export async function deleteBot(botId: string): Promise<Result> {
    try {
        const user = await getCurrentUser();
        const bot = await getBot(user.id, botId);
        if (!bot) return { success: false, error: "Bot not found" };

        await deleteBotRow(user.id, botId);
        revalidatePath("/dashboard");
        return { success: true };
    } catch (error) {
        console.error("Failed to delete bot:", error);
        return { success: false, error: "Failed to delete bot" };
    }
}

export async function deleteSource(
    botId: string,
    sourceId: string
): Promise<Result> {
    try {
        const user = await getCurrentUser();
        const bot = await getBot(user.id, botId);
        if (!bot) return { success: false, error: "Bot not found" };

        const source = await getSource(bot.id, sourceId);
        if (!source) return { success: false, error: "Source not found" };

        await deleteSourceRow(sourceId);
        revalidatePath(`/dashboard/bots/${botId}`);
        return { success: true };
    } catch (error) {
        console.error("Failed to delete source:", error);
        return { success: false, error: "Failed to delete source" };
    }
}
