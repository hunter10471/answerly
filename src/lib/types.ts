export interface Bot {
    id: string;
    user_id: string;
    name: string;
    primary_color: string;
    welcome_message: string;
    fallback_message: string;
    allowed_origins: string[];
    is_active: boolean;
    created_at: string;
}

export type SourceStatus = "pending" | "processing" | "ready" | "failed";

export interface Source {
    id: string;
    bot_id: string;
    type: "file" | "text" | "url";
    title: string;
    url: string | null;
    storage_path: string | null;
    status: SourceStatus;
    error: string | null;
    char_count: number;
    chunk_count: number;
    created_at: string;
}

export interface Conversation {
    id: string;
    bot_id: string;
    started_at: string;
    last_message_at: string;
    message_count: number;
}

export interface Message {
    id: string;
    conversation_id: string;
    role: "user" | "assistant";
    content: string;
    answered: boolean | null;
    citations: { source_id: string; source_title: string }[] | null;
    latency_ms: number | null;
    created_at: string;
}
