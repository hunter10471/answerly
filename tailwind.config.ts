import type { Config } from "tailwindcss";

const config: Config = {
    content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
    theme: {
        extend: {
            colors: {
                night: "#0B1220",
                panel: "#111A2C",
                raised: "#16213A",
                edge: "#243044",
                frost: "#E8EDF7",
                mist: "#8A97AC",
                coral: {
                    DEFAULT: "#FF6B5E",
                    deep: "#E5493B",
                    wash: "rgba(255,107,94,0.12)",
                },
                mint: {
                    DEFAULT: "#43D9A3",
                    wash: "rgba(67,217,163,0.12)",
                },
                gold: {
                    DEFAULT: "#F2B950",
                    wash: "rgba(242,185,80,0.12)",
                },
            },
            fontFamily: {
                display: ["var(--font-display)", "sans-serif"],
                sans: ["var(--font-body)", "sans-serif"],
                mono: ["var(--font-mono)", "monospace"],
            },
            boxShadow: {
                glow: "0 0 0 1px rgba(255,107,94,0.25), 0 8px 40px rgba(255,107,94,0.12)",
                panel: "0 1px 0 rgba(255,255,255,0.04) inset, 0 8px 24px rgba(0,0,0,0.35)",
            },
        },
    },
    plugins: [],
};
export default config;
