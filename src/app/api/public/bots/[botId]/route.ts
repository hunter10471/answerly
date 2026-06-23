import { NextRequest, NextResponse } from "next/server";
import { getBotPublic } from "@/lib/bot-operations";

export async function GET(
    _request: NextRequest,
    { params }: { params: { botId: string } }
) {
    const bot = await getBotPublic(params.botId);
    if (!bot || !bot.is_active) {
        return NextResponse.json(
            { success: false, error: "Bot not found" },
            { status: 404 }
        );
    }
    return NextResponse.json({
        success: true,
        data: {
            name: bot.name,
            primary_color: bot.primary_color,
            welcome_message: bot.welcome_message,
        },
    });
}
