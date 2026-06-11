"use client";

import { useFormState, useFormStatus } from "react-dom";
import Link from "next/link";
import { authenticate, signup, loginWithGoogle } from "@/app/actions/auth";

function SubmitButton({ label }: { label: string }) {
    const { pending } = useFormStatus();
    return (
        <button
            type="submit"
            disabled={pending}
            className="w-full bg-coral text-night py-2.5 rounded-lg font-semibold hover:bg-coral-deep transition-colors disabled:opacity-60"
        >
            {pending ? "One moment..." : label}
        </button>
    );
}

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
    const action = mode === "login" ? authenticate : signup;
    const [error, formAction] = useFormState(action, undefined);

    const inputClass =
        "w-full border border-edge bg-night rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-coral placeholder:text-mist/60";

    return (
        <main className="min-h-screen flex items-center justify-center px-6">
            <div className="w-full max-w-sm rise">
                <Link href="/" className="font-display text-2xl font-bold">
                    answerly<span className="text-coral">*</span>
                </Link>
                <h1 className="font-display text-3xl font-bold mt-8">
                    {mode === "login" ? "Welcome back" : "Create your account"}
                </h1>
                <p className="text-sm text-mist mt-2">
                    {mode === "login" ? (
                        <>
                            New here?{" "}
                            <Link href="/signup" className="text-coral underline">
                                Create an account
                            </Link>
                        </>
                    ) : (
                        <>
                            Already registered?{" "}
                            <Link href="/login" className="text-coral underline">
                                Sign in
                            </Link>
                        </>
                    )}
                </p>

                <form action={formAction} className="mt-8 space-y-4">
                    {mode === "signup" && (
                        <div>
                            <label className="block text-sm font-medium mb-1">
                                Name
                            </label>
                            <input
                                name="name"
                                required
                                className={inputClass}
                                placeholder="Ada Lovelace"
                            />
                        </div>
                    )}
                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Email
                        </label>
                        <input
                            name="email"
                            type="email"
                            required
                            className={inputClass}
                            placeholder="you@company.com"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Password
                        </label>
                        <input
                            name="password"
                            type="password"
                            required
                            minLength={8}
                            className={inputClass}
                            placeholder="••••••••"
                        />
                    </div>
                    {error && (
                        <p className="text-sm text-coral bg-coral-wash rounded-lg px-3 py-2">
                            {error}
                        </p>
                    )}
                    <SubmitButton
                        label={mode === "login" ? "Sign in" : "Create account"}
                    />
                </form>

                <div className="flex items-center gap-3 my-6">
                    <div className="h-px bg-edge flex-1" />
                    <span className="font-mono text-[10px] uppercase tracking-widest text-mist">
                        or
                    </span>
                    <div className="h-px bg-edge flex-1" />
                </div>

                <form action={loginWithGoogle}>
                    <button
                        type="submit"
                        className="w-full border border-edge bg-panel py-2.5 rounded-lg font-medium text-sm hover:border-mist transition-colors"
                    >
                        Continue with Google
                    </button>
                </form>

                {mode === "login" && (
                    <p className="mt-6 text-center font-mono text-xs text-mist">
                        Demo: demo@answerly.app / Demo123!
                    </p>
                )}
            </div>
        </main>
    );
}
