import React from "react";
import Link from "next/link";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { logout } from "@/app/actions/auth";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await auth();
    if (!session?.user) redirect("/login");

    return (
        <div className="min-h-screen">
            <header className="border-b border-edge bg-night/80 backdrop-blur sticky top-0 z-20">
                <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
                    <Link href="/dashboard" className="font-display text-xl font-bold">
                        answerly<span className="text-coral">*</span>
                    </Link>
                    <div className="flex items-center gap-4">
                        <Link
                            href="/demo"
                            target="_blank"
                            className="text-sm text-mist hover:text-frost transition-colors"
                        >
                            Demo site ↗
                        </Link>
                        <span className="text-sm text-mist hidden sm:block">
                            {session.user.name || session.user.email}
                        </span>
                        <form action={logout}>
                            <button className="font-mono text-xs uppercase tracking-widest text-mist hover:text-coral transition-colors">
                                Sign out
                            </button>
                        </form>
                    </div>
                </div>
            </header>
            <main className="max-w-6xl mx-auto px-6 py-8">{children}</main>
        </div>
    );
}
