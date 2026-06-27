import Link from "next/link";
import Script from "next/script";
import { DEMO_BOT_ID } from "@/lib/demo";

export const metadata = {
    title: "CloudCanvas, Answerly live demo",
};

const features = [
    {
        title: "Infinite boards",
        body: "Sketch, diagram, and plan on a canvas that never runs out of room.",
    },
    {
        title: "Real-time cursors",
        body: "See your whole team thinking together, live, with zero lag.",
    },
    {
        title: "Template library",
        body: "Retros, user journeys, sprint planning, start from 120+ templates.",
    },
];

export default function DemoPage() {
    return (
        <main className="min-h-screen bg-[#F6F7FB] text-[#101828]">
            <div className="bg-[#101828] text-white text-center text-sm py-2 px-4">
                This is a fake customer website demonstrating the{" "}
                <Link href="/" className="underline font-semibold text-[#FF6B5E]">
                    Answerly
                </Link>{" "}
                widget. Click the chat bubble in the corner and ask about
                CloudCanvas.
            </div>

            <header className="max-w-5xl mx-auto flex items-center justify-between px-6 py-5">
                <span className="text-xl font-bold tracking-tight">
                    ☁️ CloudCanvas
                </span>
                <nav className="flex gap-6 text-sm text-[#475467]">
                    <span>Product</span>
                    <span>Pricing</span>
                    <span>Docs</span>
                    <span className="bg-[#101828] text-white px-4 py-1.5 rounded-lg">
                        Sign up
                    </span>
                </nav>
            </header>

            <section className="max-w-5xl mx-auto px-6 pt-16 pb-20 text-center">
                <h1 className="text-5xl font-bold tracking-tight leading-tight">
                    The collaborative whiteboard
                    <br />
                    your team will actually use
                </h1>
                <p className="mt-5 text-lg text-[#475467] max-w-xl mx-auto">
                    Brainstorm, plan, and ship together on an infinite canvas,
                    with real-time collaboration built in.
                </p>
                <div className="mt-8 flex justify-center gap-3">
                    <span className="bg-[#2E5BFF] text-white px-6 py-3 rounded-lg font-semibold">
                        Start free
                    </span>
                    <span className="border border-[#D0D5DD] px-6 py-3 rounded-lg font-medium">
                        Watch demo
                    </span>
                </div>
                <p className="mt-4 text-sm text-[#475467]">
                    Try asking the chat: &quot;What&apos;s included in the free
                    plan?&quot; or &quot;How do I export a board?&quot;
                </p>
            </section>

            <section className="max-w-5xl mx-auto px-6 pb-24 grid md:grid-cols-3 gap-6">
                {features.map(f => (
                    <div
                        key={f.title}
                        className="bg-white border border-[#EAECF0] rounded-2xl p-6 shadow-sm"
                    >
                        <h3 className="font-semibold text-lg">{f.title}</h3>
                        <p className="mt-2 text-sm text-[#475467] leading-relaxed">
                            {f.body}
                        </p>
                    </div>
                ))}
            </section>

            <footer className="border-t border-[#EAECF0] py-8 text-center text-sm text-[#475467]">
                CloudCanvas is a fictional product ·{" "}
                <Link href="/" className="underline">
                    Built to demo Answerly
                </Link>
            </footer>

            <Script
                src="/embed.js"
                data-bot-id={DEMO_BOT_ID}
                strategy="afterInteractive"
            />
        </main>
    );
}
