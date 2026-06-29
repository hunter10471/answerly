"use client";

import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    Tooltip,
    PieChart,
    Pie,
    Cell,
} from "recharts";
import { BotAnalytics } from "@/lib/analytics-operations";

const CORAL = "#FF6B5E";
const MINT = "#43D9A3";
const GOLD = "#F2B950";
const MIST = "#8A97AC";

export default function AnalyticsTab({
    analytics,
}: {
    analytics: BotAnalytics;
}) {
    const total = analytics.answeredCount + analytics.fallbackCount;
    const answeredRate = total
        ? Math.round((analytics.answeredCount / total) * 100)
        : 0;

    const donut = [
        { name: "Answered", value: analytics.answeredCount },
        { name: "Fallback", value: analytics.fallbackCount },
    ];

    const tiles = [
        { label: "Conversations (30d)", value: analytics.totalConversations },
        { label: "Answer rate", value: `${answeredRate}%` },
        { label: "Fallbacks", value: analytics.fallbackCount },
        {
            label: "Avg. response",
            value: analytics.avgLatencyMs
                ? `${(analytics.avgLatencyMs / 1000).toFixed(1)}s`
                : "n/a",
        },
    ];

    return (
        <div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {tiles.map(tile => (
                    <div
                        key={tile.label}
                        className="bg-panel border border-edge rounded-2xl p-5 shadow-panel"
                    >
                        <p className="font-mono text-[10px] uppercase tracking-widest text-mist">
                            {tile.label}
                        </p>
                        <p className="font-display text-4xl font-bold mt-2">
                            {tile.value}
                        </p>
                    </div>
                ))}
            </div>

            <div className="grid lg:grid-cols-[1fr_320px] gap-4 mt-4">
                <div className="bg-panel border border-edge rounded-2xl p-5 shadow-panel">
                    <h2 className="font-display text-lg font-semibold mb-4">
                        Conversations per day
                    </h2>
                    <ResponsiveContainer width="100%" height={220}>
                        <AreaChart data={analytics.conversationsPerDay}>
                            <defs>
                                <linearGradient id="convGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={CORAL} stopOpacity={0.5} />
                                    <stop offset="95%" stopColor={CORAL} stopOpacity={0.02} />
                                </linearGradient>
                            </defs>
                            <XAxis
                                dataKey="date"
                                tick={{ fill: MIST, fontSize: 10 }}
                                tickFormatter={d => d.slice(5)}
                                stroke="#243044"
                                interval={6}
                            />
                            <YAxis
                                tick={{ fill: MIST, fontSize: 10 }}
                                stroke="#243044"
                                allowDecimals={false}
                                width={28}
                            />
                            <Tooltip
                                contentStyle={{
                                    background: "#16213A",
                                    border: "1px solid #243044",
                                    borderRadius: 8,
                                    fontSize: 12,
                                }}
                                labelStyle={{ color: MIST }}
                            />
                            <Area
                                type="monotone"
                                dataKey="count"
                                stroke={CORAL}
                                strokeWidth={2}
                                fill="url(#convGrad)"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                <div className="bg-panel border border-edge rounded-2xl p-5 shadow-panel">
                    <h2 className="font-display text-lg font-semibold mb-4">
                        Answered vs fallback
                    </h2>
                    <ResponsiveContainer width="100%" height={180}>
                        <PieChart>
                            <Pie
                                data={donut}
                                innerRadius={50}
                                outerRadius={75}
                                paddingAngle={3}
                                dataKey="value"
                                stroke="none"
                            >
                                <Cell fill={MINT} />
                                <Cell fill={GOLD} />
                            </Pie>
                            <Tooltip
                                contentStyle={{
                                    background: "#16213A",
                                    border: "1px solid #243044",
                                    borderRadius: 8,
                                    fontSize: 12,
                                }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="flex justify-center gap-5 text-xs">
                        <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-mint" />
                            Answered
                        </span>
                        <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-gold" />
                            Fallback
                        </span>
                    </div>
                </div>
            </div>

            <div className="bg-panel border border-edge rounded-2xl p-5 shadow-panel mt-4">
                <h2 className="font-display text-lg font-semibold mb-3">
                    Recent questions
                </h2>
                {analytics.recentQuestions.length === 0 && (
                    <p className="text-sm text-mist">
                        Visitor questions will appear here.
                    </p>
                )}
                <div className="divide-y divide-edge">
                    {analytics.recentQuestions.map((q, i) => (
                        <div
                            key={i}
                            className="py-2.5 flex items-center justify-between gap-4"
                        >
                            <p className="text-sm truncate">{q.content}</p>
                            <span className="font-mono text-[10px] text-mist whitespace-nowrap">
                                {new Date(q.created_at).toLocaleDateString()}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
