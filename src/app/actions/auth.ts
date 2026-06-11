"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { createClient } from "@/lib/supabase/server";
import { hashPassword } from "@/lib/auth-server";
import { z } from "zod";

const SignupSchema = z.object({
    name: z.string().min(2).max(100),
    email: z.string().email(),
    password: z.string().min(8).max(100),
});

export async function signup(
    _prev: string | undefined,
    formData: FormData
): Promise<string | undefined> {
    const parsed = SignupSchema.safeParse({
        name: formData.get("name"),
        email: formData.get("email"),
        password: formData.get("password"),
    });
    if (!parsed.success) {
        return "Enter a valid name, email, and password (8+ characters).";
    }
    const { name, email, password } = parsed.data;

    const supabase = await createClient();
    const { data: existing } = await supabase
        .from("users")
        .select("id")
        .eq("email", email)
        .maybeSingle();
    if (existing) {
        return "An account with this email already exists.";
    }

    const { error } = await supabase.from("users").insert([
        {
            name,
            email,
            password: await hashPassword(password),
            provider: "credentials",
        },
    ]);
    if (error) {
        console.error("Signup failed:", error);
        return "Could not create your account, try again.";
    }

    await signIn("credentials", { email, password, redirectTo: "/dashboard" });
}

export async function authenticate(
    _prev: string | undefined,
    formData: FormData
): Promise<string | undefined> {
    try {
        await signIn("credentials", {
            email: formData.get("email"),
            password: formData.get("password"),
            redirectTo: "/dashboard",
        });
    } catch (error) {
        if (error instanceof AuthError) {
            return "Invalid email or password.";
        }
        throw error;
    }
}

export async function loginWithGoogle() {
    await signIn("google", { redirectTo: "/dashboard" });
}

export async function logout() {
    await signOut({ redirectTo: "/" });
}
