import { auth } from "@/auth";
import { redirect, notFound } from "next/navigation";
import { getCurrentUser, getBot } from "@/lib/bot-operations";
import { listSources } from "@/lib/source-operations";
import { listConversations } from "@/lib/conversation-operations";
import { getBotAnalytics } from "@/lib/analytics-operations";
import BotDetailClient from "@/components/BotDetailClient";

export const dynamic = "force-dynamic";

export default async function BotPage({
    params,
}: {
    params: { id: string };
}) {
    const session = await auth();
    if (!session?.user) redirect("/login");

    const user = await getCurrentUser();
    const bot = await getBot(user.id, params.id);
    if (!bot) notFound();

    const [sources, conversations, analytics] = await Promise.all([
        listSources(bot.id),
        listConversations(bot.id),
        getBotAnalytics(bot.id),
    ]);

    return (
        <BotDetailClient
            bot={bot}
            initialSources={sources}
            conversations={conversations}
            analytics={analytics}
        />
    );
}
