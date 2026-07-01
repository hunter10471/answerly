import Link from "next/link";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

const metrics = [
    { value: "1 tag", label: "to install on any site" },
    { value: "6", label: "chunks retrieved per answer" },
    { value: "0", label: "answers without a source" },
    { value: "~2s", label: "median response time" },
];

const features = [
    {
        icon: "▤",
        title: "Feed it anything",
        body: "PDFs, pasted text, or a URL, everything is chunked and embedded into a private vector index per bot.",
    },
    {
        icon: "⌕",
        title: "Citations on every answer",
        body: "Replies name the exact source documents they came from, so visitors (and you) can trust them.",
    },
    {
        icon: "◍",
        title: "Refuses to make things up",
        body: "No relevant context, no answer, the bot says so instead of inventing a refund policy.",
    },
    {
        icon: "❐",
        title: "Matches your brand",
        body: "Name, color, welcome and fallback messages, configured in the dashboard, live everywhere instantly.",
    },
    {
        icon: "▦",
        title: "Analytics that matter",
        body: "Conversations per day, answered-vs-fallback rate, and the exact questions your docs failed to cover.",
    },
    {
        icon: "⛨",
        title: "Locked-down public API",
        body: "Origin allowlists, per-visitor and per-bot rate limits, and a kill switch, abuse never reaches your quota.",
    },
];

const steps = [
    {
        cmd: "answerly ingest ./docs",
        title: "Feed it your docs",
        body: "Upload files, paste text, or point it at a URL. Content is chunked along headings and embedded into pgvector.",
    },
    {
        cmd: "answerly ask \"How do I export?\"",
        title: "It answers with receipts",
        body: "Questions retrieve the closest chunks; the model answers only from them and cites which sources it used.",
    },
    {
        cmd: "<script src=\".../embed.js\">",
        title: "Embed it anywhere",
        body: "One script tag drops a branded chat bubble onto any website. Conversations stream into your dashboard.",
    },
];

const faqs = [
    {
        q: "How is this different from pasting docs into ChatGPT?",
        a: "Answerly is a system, not a session: your knowledge is permanently indexed, answers cite their sources, off-topic questions are refused, and the whole thing lives on your website answering customers while you sleep.",
    },
    {
        q: "What stops it from hallucinating?",
        a: "Retrieval-augmented generation with a hard gate: if no chunk of your content is similar enough to the question, the bot returns your fallback message without ever calling the model. When it does answer, it's constrained to the retrieved context and must cite it.",
    },
    {
        q: "Can I control which sites can use my bot?",
        a: "Yes, set an origin allowlist and the public chat API rejects every other website. Bot ids are unguessable, and per-visitor rate limits stop abuse.",
    },
    {
        q: "What happens when my docs change?",
        a: "Re-index the source with one click, old chunks are replaced atomically and the next answer uses the new content. Delete a source and its knowledge is unanswerable immediately.",
    },
];

export default async function Landing() {
    const session = await auth();
    if (session?.user) redirect("/dashboard");

    return (
        <main className="min-h-screen">
            <header className="max-w-6xl mx-auto flex items-center justify-between px-6 py-6">
                <span className="font-display text-2xl font-bold">
                    answerly<span className="text-coral">*</span>
                </span>
                <nav className="flex items-center gap-6 text-sm">
                    <Link
                        href="/demo"
                        className="text-mist hover:text-frost transition-colors"
                    >
                        Live demo
                    </Link>
                    <Link
                        href="/login"
                        className="text-mist hover:text-frost transition-colors"
                    >
                        Sign in
                    </Link>
                    <Link
                        href="/signup"
                        className="bg-coral text-night px-4 py-2 rounded-lg font-semibold hover:bg-coral-deep transition-colors"
                    >
                        Get started
                    </Link>
                </nav>
            </header>

            {/* Hero: 2-col with chat mock */}
            <section className="max-w-6xl mx-auto px-6 pt-16 pb-20 grid lg:grid-cols-2 gap-16 items-center">
                <div className="rise">
                    <p className="font-mono text-xs uppercase tracking-[0.25em] text-mint mb-6">
                        ● RAG support chatbot
                    </p>
                    <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.0]">
                        Your docs.
                        <br />
                        <span className="text-coral">Now answering.</span>
                    </h1>
                    <p className="mt-6 text-lg text-mist max-w-md leading-relaxed">
                        Train an AI support agent on your documentation and
                        embed it on any site with one script tag. Every answer
                        comes from your content and names its source. If the
                        docs don&apos;t cover it, the bot says so.
                    </p>
                    <div className="mt-10 flex items-center gap-4">
                        <Link
                            href="/signup"
                            className="bg-coral text-night px-6 py-3 rounded-lg font-semibold hover:bg-coral-deep transition-colors shadow-glow"
                        >
                            Build your bot free
                        </Link>
                        <Link
                            href="/demo"
                            className="px-6 py-3 rounded-lg font-medium border border-edge hover:border-mist transition-colors"
                        >
                            Try the live demo
                        </Link>
                    </div>
                    <p className="mt-4 font-mono text-xs text-mist">
                        demo@answerly.app / Demo123!
                    </p>
                </div>

                <div className="relative rise" style={{ animationDelay: "0.15s" }}>
                    <div className="bg-panel border border-edge rounded-2xl shadow-panel overflow-hidden">
                        <div className="px-4 py-3 border-b border-edge flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-coral" />
                            <span className="font-display font-semibold text-sm">
                                CloudCanvas Support
                            </span>
                            <span className="ml-auto font-mono text-[10px] text-mint uppercase tracking-widest">
                                ● online
                            </span>
                        </div>
                        <div className="p-4 space-y-3 text-sm">
                            <div className="bg-coral text-night rounded-xl rounded-tr-sm px-4 py-3 max-w-[85%] ml-auto font-medium">
                                How do I export a board as PDF?
                            </div>
                            <div className="bg-raised rounded-xl rounded-tl-sm px-4 py-3 max-w-[90%]">
                                Open your board menu → Export → PDF. Free plans
                                export at 150 DPI; Pro plans add print-quality
                                300 DPI with layers preserved.
                                <div className="flex gap-2 mt-3">
                                    <span className="font-mono text-[10px] bg-mint-wash text-mint px-2 py-1 rounded">
                                        ⌕ Exporting boards
                                    </span>
                                    <span className="font-mono text-[10px] bg-mint-wash text-mint px-2 py-1 rounded">
                                        ⌕ Plans & billing
                                    </span>
                                </div>
                            </div>
                            <div className="bg-coral text-night rounded-xl rounded-tr-sm px-4 py-3 max-w-[85%] ml-auto font-medium">
                                Write me a poem about cats
                            </div>
                            <div className="bg-raised rounded-xl rounded-tl-sm px-4 py-3 max-w-[90%] text-mist">
                                Sorry, I can only answer questions covered by
                                our documentation.
                            </div>
                        </div>
                    </div>
                    <div className="absolute -bottom-5 right-8 font-mono text-[10px] text-mist bg-panel border border-edge rounded-full px-3 py-1.5">
                        &lt;script src=&quot;.../embed.js&quot; data-bot-id=&quot;...&quot;&gt;
                    </div>
                </div>
            </section>

            {/* Metrics strip */}
            <section className="border-y border-edge bg-panel/50">
                <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-2 lg:grid-cols-4 gap-8">
                    {metrics.map(metric => (
                        <div key={metric.label} className="text-center">
                            <p className="font-display text-4xl font-bold text-coral">
                                {metric.value}
                            </p>
                            <p className="mt-1 text-sm text-mist">
                                {metric.label}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Features grid */}
            <section className="max-w-6xl mx-auto px-6 py-20">
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-center">
                    Support that knows your product
                </h2>
                <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {features.map((feature, i) => (
                        <div
                            key={feature.title}
                            className="bg-panel border border-edge rounded-2xl p-6 shadow-panel hover:border-coral/40 transition-colors rise"
                            style={{ animationDelay: `${i * 0.05}s` }}
                        >
                            <span className="text-2xl text-coral">
                                {feature.icon}
                            </span>
                            <h3 className="font-display text-lg font-semibold mt-3">
                                {feature.title}
                            </h3>
                            <p className="mt-2 text-sm text-mist leading-relaxed">
                                {feature.body}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Console-style steps */}
            <section className="border-y border-edge bg-panel/50">
                <div className="max-w-6xl mx-auto px-6 py-20">
                    <h2 className="font-display text-3xl sm:text-4xl font-bold text-center mb-12">
                        Live in three steps
                    </h2>
                    <div className="grid md:grid-cols-3 gap-4">
                        {steps.map((step, i) => (
                            <div
                                key={step.title}
                                className="bg-night border border-edge rounded-2xl overflow-hidden rise"
                                style={{ animationDelay: `${i * 0.08}s` }}
                            >
                                <div className="px-4 py-2.5 border-b border-edge flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-coral/60" />
                                    <span className="w-2 h-2 rounded-full bg-gold/60" />
                                    <span className="w-2 h-2 rounded-full bg-mint/60" />
                                    <span className="ml-2 font-mono text-[10px] text-mist">
                                        step {i + 1}
                                    </span>
                                </div>
                                <div className="p-5">
                                    <p className="font-mono text-xs text-mint break-all">
                                        $ {step.cmd}
                                    </p>
                                    <h3 className="font-display text-lg font-semibold mt-4">
                                        {step.title}
                                    </h3>
                                    <p className="mt-2 text-sm text-mist leading-relaxed">
                                        {step.body}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <pre className="mt-12 mx-auto w-fit max-w-full text-left bg-night border border-edge rounded-xl px-6 py-4 font-mono text-sm text-mint overflow-x-auto">
                        {`<script src="https://answerly-liard.vercel.app/embed.js"\n        data-bot-id="your-bot-id" async></script>`}
                    </pre>
                </div>
            </section>

            {/* FAQ */}
            <section className="max-w-3xl mx-auto px-6 py-20">
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-center mb-10">
                    Fair questions
                </h2>
                <div className="space-y-3">
                    {faqs.map(faq => (
                        <details
                            key={faq.q}
                            className="group bg-panel border border-edge rounded-xl px-5 py-4"
                        >
                            <summary className="flex items-center justify-between cursor-pointer list-none font-medium">
                                {faq.q}
                                <span className="font-mono text-mist group-open:rotate-45 transition-transform ml-4">
                                    +
                                </span>
                            </summary>
                            <p className="mt-3 text-sm text-mist leading-relaxed">
                                {faq.a}
                            </p>
                        </details>
                    ))}
                </div>
            </section>

            {/* CTA band */}
            <section className="max-w-6xl mx-auto px-6 pb-20">
                <div className="bg-coral text-night rounded-3xl px-8 py-14 text-center shadow-glow">
                    <h2 className="font-display text-3xl sm:text-4xl font-bold">
                        Ship a support agent this afternoon
                    </h2>
                    <p className="mt-2 font-medium opacity-80">
                        Upload your docs, copy one script tag, done.
                    </p>
                    <div className="mt-8 flex justify-center gap-4">
                        <Link
                            href="/signup"
                            className="bg-night text-frost px-6 py-3 rounded-lg font-semibold hover:bg-raised transition-colors"
                        >
                            Build your bot free
                        </Link>
                        <Link
                            href="/demo"
                            className="border border-night/30 px-6 py-3 rounded-lg font-semibold hover:bg-night/10 transition-colors"
                        >
                            See it working
                        </Link>
                    </div>
                </div>
            </section>

            <footer className="border-t border-edge">
                <div className="max-w-6xl mx-auto px-6 py-8 flex items-center justify-between text-sm text-mist">
                    <span className="font-display font-bold">
                        answerly<span className="text-coral">*</span>
                    </span>
                    <span className="font-mono text-xs">
                        Next.js · Supabase pgvector · Gemini
                    </span>
                </div>
            </footer>
        </main>
    );
}
