import { createClient } from "./supabase/server";

/**
 * Fixed-window rate limiter backed by the `check_rate_limit` Postgres
 * function (see database_setup.sql). Keys are free-form text, e.g.
 * `user:{id}:upload`. Fails open so a broken limiter never takes the
 * API down.
 */
export async function checkRateLimit(
    key: string,
    limit: number,
    windowSeconds: number
): Promise<boolean> {
    try {
        const supabase = await createClient();
        const { data, error } = await supabase.rpc("check_rate_limit", {
            p_key: key,
            p_limit: limit,
            p_window_seconds: windowSeconds,
        });

        if (error) {
            console.error("Rate limit check failed:", error);
            return true;
        }

        return data === true;
    } catch (error) {
        console.error("Rate limit check failed:", error);
        return true;
    }
}
