/**
 * Seeds the CloudCanvas demo bot: real embeddings over the fixture
 * knowledge base plus 30 days of realistic conversations so analytics
 * render populated. Idempotent. Requires SUPABASE_SECRET_KEY and
 * GOOGLE_GEMINI_API_KEY in .env.local.
 *
 *   node scripts/seed-demo.mjs
 *
 * Demo login: demo@answerly.app / Demo123!
 */
import { createClient } from "@supabase/supabase-js";
import { GoogleGenAI } from "@google/genai";
import bcrypt from "bcryptjs";
import { readFileSync, readdirSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join, basename } from "path";

const root = dirname(fileURLToPath(import.meta.url));
const env = readFileSync(join(root, "../.env.local"), "utf8");
const get = (key) =>
    env
        .match(new RegExp(`^${key}=(.*)$`, "m"))?.[1]
        ?.trim()
        .replace(/^["']|["']$/g, "");

const supabase = createClient(
    get("NEXT_PUBLIC_SUPABASE_URL"),
    get("SUPABASE_SECRET_KEY"),
    { auth: { persistSession: false } }
);
const ai = new GoogleGenAI({ apiKey: get("GOOGLE_GEMINI_API_KEY") });

const DEMO_EMAIL = "demo@answerly.app";
const DEMO_BOT_ID = "c1a0dca5-0000-4000-8000-000000000001";

const TITLES = {
    "getting-started.md": "Getting started",
    "billing-and-plans.md": "Plans & billing",
    "integrations.md": "Integrations",
    "troubleshooting.md": "Troubleshooting",
    "security-and-privacy.md": "Security & privacy",
    "keyboard-shortcuts.md": "Keyboard shortcuts",
};

// --- chunking (mirror of src/lib/chunking.ts, simplified) ---
function chunkMarkdown(title, markdown) {
    const sections = markdown.split(/^#{1,4}\s+/m).filter(Boolean);
    const chunks = [];
    for (const section of sections) {
        const [headingLine, ...rest] = section.split("\n");
        const body = rest.join("\n").trim();
        if (!body) continue;
        chunks.push({
            index: chunks.length,
            content: `${title} > ${headingLine.trim()}\n\n${body}`.slice(0, 1800),
        });
    }
    return chunks;
}

const l2 = (v) => {
    const n = Math.sqrt(v.reduce((s, x) => s + x * x, 0)) || 1;
    return v.map((x) => x / n);
};

async function embed(texts, taskType) {
    const out = [];
    for (let i = 0; i < texts.length; i += 50) {
        const res = await ai.models.embedContent({
            model: "gemini-embedding-001",
            contents: texts.slice(i, i + 50),
            config: { taskType, outputDimensionality: 768 },
        });
        for (const e of res.embeddings ?? []) out.push(l2(e.values ?? []));
    }
    return out;
}

// --- conversation corpus: [question, answer, answered, citationTitle] ---
const QA = [
    ["How do I export a board as PDF?", "Open the board menu and choose Export, you can pick PDF or PNG. Free plans export at 150 DPI, while Pro and Business unlock 300 DPI print quality with layers preserved.", true, "Getting started"],
    ["What's included in the free plan?", "The Free plan includes 3 boards, up to 5 workspace members, 150 DPI exports, and community support.", true, "Plans & billing"],
    ["How much is Pro?", "Pro costs $10 per member per month, with unlimited boards and members, 300 DPI exports, 90 days of version history, and priority support. Annual billing gives two months free.", true, "Plans & billing"],
    ["Do you support SSO?", "Yes, SAML SSO (Okta, Azure AD, Google Workspace) is available on the Business plan, along with enforced 2FA.", true, "Security & privacy"],
    ["My board won't sync, what do I do?", "Real-time sync needs a WebSocket connection; firewalls and VPNs sometimes block it. Ask IT to allow wss://sync.cloudcanvas.app on port 443, a yellow reconnecting banner means changes are saved locally and will sync once reconnected.", true, "Troubleshooting"],
    ["Can I connect Slack?", "Yes, connect Slack from Settings → Integrations for live board previews, comment notifications, and a /cloudcanvas slash command.", true, "Integrations"],
    ["How do I recover a deleted board?", "Check Recently deleted in the workspace sidebar, deleted boards stay recoverable for 30 days on all plans.", true, "Troubleshooting"],
    ["Is my data encrypted?", "Yes. All traffic uses TLS 1.2+ and board content is encrypted at rest with AES-256 in AWS data centers in the EU and US.", true, "Security & privacy"],
    ["What's the shortcut for a sticky note?", "Press N for a new sticky note. Press / any time to open the command palette.", true, "Keyboard shortcuts"],
    ["Do students get a discount?", "Verified students get Pro at 50% off, email billing@cloudcanvas.app from your school address with proof of status.", true, "Plans & billing"],
    ["Can I embed Figma files?", "Yes, paste any Figma frame link onto a board and it renders as a live embed, no setup needed. Figma's own sharing permissions still apply.", true, "Integrations"],
    ["How do I cancel my subscription?", "Workspace admins can cancel from Settings → Billing. The cancellation takes effect at the end of the current billing period and you keep paid features until then.", true, "Plans & billing"],
    ["Is CloudCanvas HIPAA compliant?", "No, CloudCanvas is SOC 2 Type II certified and GDPR compliant, but not HIPAA compliant, so protected health information shouldn't be stored on boards.", true, "Security & privacy"],
    ["How do I create tickets in Jira from a board?", "Select a sticky note, click Send to..., and pick your Jira project. The ticket links back to the exact spot on the board. Two-way status sync needs the Business plan.", true, "Integrations"],
    ["Does the API have rate limits?", "Yes, the REST API is limited to 120 requests per minute per personal access token, available on Pro and Business plans.", true, "Integrations"],
    ["Where is version history?", "Open the board menu → Version history, hover a snapshot to preview, and click Restore. It's included on Pro (90 days) and Business (unlimited); the Free plan doesn't have it.", true, "Troubleshooting"],
    ["What's the best pizza in town?", "Sorry, I can only answer questions covered by our documentation.", false, null],
    ["Can you write my homework essay?", "Sorry, I can only answer questions covered by our documentation.", false, null],
    ["Do you integrate with Notion?", "Sorry, I can only answer questions covered by our documentation.", false, null],
    ["What's your CEO's email?", "Sorry, I can only answer questions covered by our documentation.", false, null],
];

async function main() {
    // Ensure demo user
    let { data: user } = await supabase
        .from("users")
        .select("id")
        .eq("email", DEMO_EMAIL)
        .maybeSingle();

    if (!user) {
        const password = await bcrypt.hash("Demo123!", 10);
        const { data, error } = await supabase
            .from("users")
            .insert([
                {
                    name: "Sam Rivera",
                    email: DEMO_EMAIL,
                    password,
                    provider: "credentials",
                },
            ])
            .select("id")
            .single();
        if (error) throw new Error(`user: ${error.message}`);
        user = data;
        console.log("Created demo user");
    }

    // Recreate demo bot (cascades sources/chunks/conversations)
    await supabase.from("bots").delete().eq("id", DEMO_BOT_ID);
    const { error: botErr } = await supabase.from("bots").insert([
        {
            id: DEMO_BOT_ID,
            user_id: user.id,
            name: "CloudCanvas Support",
            primary_color: "#2E5BFF",
            welcome_message:
                "Hi! I'm the CloudCanvas assistant, ask me about boards, plans, integrations, or troubleshooting.",
            fallback_message:
                "Sorry, I can only answer questions covered by our documentation.",
        },
    ]);
    if (botErr) throw new Error(`bot: ${botErr.message}`);
    console.log("Created demo bot");

    // Ingest fixtures with real embeddings
    const sourceIdByTitle = new Map();
    const kbDir = join(root, "fixtures/kb");
    for (const file of readdirSync(kbDir)) {
        const title = TITLES[basename(file)] ?? basename(file, ".md");
        const markdown = readFileSync(join(kbDir, file), "utf8");
        const chunks = chunkMarkdown(title, markdown);
        const embeddings = await embed(
            chunks.map((c) => c.content),
            "RETRIEVAL_DOCUMENT"
        );

        const { data: source, error: srcErr } = await supabase
            .from("sources")
            .insert([
                {
                    bot_id: DEMO_BOT_ID,
                    type: "file",
                    title,
                    status: "ready",
                    char_count: markdown.length,
                    chunk_count: chunks.length,
                },
            ])
            .select("id")
            .single();
        if (srcErr) throw new Error(`source: ${srcErr.message}`);
        sourceIdByTitle.set(title, source.id);

        const { error: chunkErr } = await supabase.from("chunks").insert(
            chunks.map((c, i) => ({
                bot_id: DEMO_BOT_ID,
                source_id: source.id,
                chunk_index: c.index,
                content: c.content,
                embedding: JSON.stringify(embeddings[i]),
            }))
        );
        if (chunkErr) throw new Error(`chunks: ${chunkErr.message}`);
        console.log(`Indexed "${title}" (${chunks.length} chunks)`);
    }

    // 30 days of conversations
    let convoCount = 0;
    for (let day = 29; day >= 0; day--) {
        const perDay = 2 + ((day * 7) % 5); // 2-6 per day
        for (let k = 0; k < perDay; k++) {
            const started = new Date(
                Date.now() - day * 864e5 - k * 47 * 60e3 - 36e5
            );
            const nPairs = 1 + ((convoCount + k) % 3);
            const { data: convo, error: convoErr } = await supabase
                .from("conversations")
                .insert([
                    {
                        bot_id: DEMO_BOT_ID,
                        started_at: started.toISOString(),
                        last_message_at: new Date(
                            started.getTime() + nPairs * 90e3
                        ).toISOString(),
                        message_count: nPairs * 2,
                    },
                ])
                .select("id")
                .single();
            if (convoErr) throw new Error(`convo: ${convoErr.message}`);

            const rows = [];
            for (let p = 0; p < nPairs; p++) {
                const [q, a, answered, citeTitle] =
                    QA[(convoCount * 3 + p * 7 + k) % QA.length];
                const at = new Date(started.getTime() + p * 90e3);
                rows.push({
                    conversation_id: convo.id,
                    role: "user",
                    content: q,
                    created_at: at.toISOString(),
                });
                rows.push({
                    conversation_id: convo.id,
                    role: "assistant",
                    content: a,
                    answered,
                    citations:
                        answered && citeTitle
                            ? [
                                  {
                                      source_id:
                                          sourceIdByTitle.get(citeTitle) ?? "",
                                      source_title: citeTitle,
                                  },
                              ]
                            : [],
                    latency_ms: 1400 + ((convoCount * 331 + p * 97) % 1900),
                    created_at: new Date(at.getTime() + 4e3).toISOString(),
                });
            }
            const { error: msgErr } = await supabase
                .from("messages")
                .insert(rows);
            if (msgErr) throw new Error(`messages: ${msgErr.message}`);
            convoCount++;
        }
    }
    console.log(`Seeded ${convoCount} conversations`);
    console.log(`Demo login: ${DEMO_EMAIL} / Demo123!`);
    console.log(`Demo bot id: ${DEMO_BOT_ID}`);
}

main().catch((e) => {
    console.error(e);
    process.exit(1);
});
