"use server";

import { getCurrentUser, getBot } from "@/lib/bot-operations";
import {
    getConversation,
    listMessages,
} from "@/lib/conversation-operations";
import { Message } from "@/lib/types";

export async function getConversationMessages(
    botId: string,
    conversationId: string
): Promise<Message[]> {
    try {
        const user = await getCurrentUser();
        const bot = await getBot(user.id, botId);
        if (!bot) return [];

        const convo = await getConversation(conversationId, bot.id);
        if (!convo) return [];

        return await listMessages(conversationId);
    } catch (error) {
        console.error("Failed to load conversation:", error);
        return [];
    }
}
