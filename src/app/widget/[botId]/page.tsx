import { notFound } from "next/navigation";
import { getBotPublic } from "@/lib/bot-operations";
import ChatPanel from "@/components/ChatPanel";

export const dynamic = "force-dynamic";

export default async function WidgetPage({
    params,
}: {
    params: { botId: string };
}) {
    const bot = await getBotPublic(params.botId);
    if (!bot || !bot.is_active) notFound();

    return (
        <div className="h-screen">
            <ChatPanel
                botId={bot.id}
                botName={bot.name}
                color={bot.primary_color}
                welcomeMessage={bot.welcome_message}
                compact
            />
        </div>
    );
}
