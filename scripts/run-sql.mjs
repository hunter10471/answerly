/**
 * Runs database_setup.sql against the Supabase project over the
 * session pooler, probing regions automatically.
 *
 *   SUPABASE_DB_PASSWORD=... SUPABASE_REF=... node scripts/run-sql.mjs
 * (falls back to SUPABASE_REF derived from NEXT_PUBLIC_SUPABASE_URL in .env.local)
 */
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import pg from "pg";

const root = dirname(fileURLToPath(import.meta.url));
const env = readFileSync(join(root, "../.env.local"), "utf8");
const get = (key) =>
    env
        .match(new RegExp(`^${key}=(.*)$`, "m"))?.[1]
        ?.trim()
        .replace(/^["']|["']$/g, "");

const ref =
    process.env.SUPABASE_REF ??
    get("NEXT_PUBLIC_SUPABASE_URL")?.match(/https:\/\/([^.]+)\./)?.[1];
const password =
    process.env.SUPABASE_DB_PASSWORD ?? get("SUPABASE_DB_PASSWORD");

if (!ref || !password) {
    console.error("Need SUPABASE_REF + SUPABASE_DB_PASSWORD (env or .env.local)");
    process.exit(1);
}

const REGIONS = [
    "eu-central-1", "us-east-1", "us-east-2", "us-west-1", "us-west-2",
    "eu-west-1", "eu-west-2", "eu-west-3", "eu-north-1", "ap-southeast-1",
    "ap-southeast-2", "ap-south-1", "ap-northeast-1", "sa-east-1", "ca-central-1",
];

const sql = readFileSync(join(root, "../database_setup.sql"), "utf8");

for (const region of REGIONS) {
    const client = new pg.Client({
        host: `aws-0-${region}.pooler.supabase.com`,
        port: 5432,
        user: `postgres.${ref}`,
        password,
        database: "postgres",
        ssl: { rejectUnauthorized: false },
        connectionTimeoutMillis: 8000,
    });
    try {
        await client.connect();
        console.log(`Connected via ${region}`);
        await client.query(sql);
        const t = await client.query(
            "select table_name from information_schema.tables where table_schema='public' order by 1"
        );
        console.log("TABLES:", t.rows.map((r) => r.table_name).join(", "));
        await client.end();
        process.exit(0);
    } catch (e) {
        if (!/tenant|not found/i.test(e.message)) {
            console.error(`${region}: ${e.message}`);
        }
        try {
            await client.end();
        } catch {}
    }
}
console.error("No pooler region matched, check the ref and password.");
process.exit(1);
