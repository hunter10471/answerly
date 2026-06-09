-- Answerly — RAG support chatbot SaaS
-- Idempotent schema. Run via node scripts/run-sql.mjs or the SQL editor.

CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS users (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255),
    provider VARCHAR(50) DEFAULT 'credentials',
    provider_id VARCHAR(255),
    image TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bots (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    primary_color TEXT NOT NULL DEFAULT '#FF6B5E',
    welcome_message TEXT NOT NULL DEFAULT 'Hi! Ask me anything about our product.',
    fallback_message TEXT NOT NULL DEFAULT 'Sorry — I can only answer questions covered by our documentation.',
    allowed_origins TEXT[] NOT NULL DEFAULT '{}',
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sources (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    bot_id UUID NOT NULL REFERENCES bots(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('file', 'text', 'url')),
    title TEXT NOT NULL,
    url TEXT,
    storage_path TEXT,
    status TEXT NOT NULL DEFAULT 'processing' CHECK (status IN ('pending', 'processing', 'ready', 'failed')),
    error TEXT,
    char_count INTEGER NOT NULL DEFAULT 0,
    chunk_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS chunks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    bot_id UUID NOT NULL REFERENCES bots(id) ON DELETE CASCADE,
    source_id UUID NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
    chunk_index INTEGER NOT NULL,
    content TEXT NOT NULL,
    embedding vector(768)
);

CREATE TABLE IF NOT EXISTS conversations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    bot_id UUID NOT NULL REFERENCES bots(id) ON DELETE CASCADE,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_message_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    message_count INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS messages (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    answered BOOLEAN,
    citations JSONB,
    latency_ms INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_chunks_bot ON chunks(bot_id);
CREATE INDEX IF NOT EXISTS idx_chunks_source ON chunks(source_id);
CREATE INDEX IF NOT EXISTS idx_chunks_embedding ON chunks USING hnsw (embedding vector_cosine_ops);
CREATE INDEX IF NOT EXISTS idx_sources_bot ON sources(bot_id);
CREATE INDEX IF NOT EXISTS idx_conversations_bot ON conversations(bot_id, started_at);
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);

CREATE OR REPLACE FUNCTION match_chunks(
    p_bot_id UUID,
    p_query_embedding vector(768),
    p_match_count INTEGER DEFAULT 6,
    p_min_similarity FLOAT DEFAULT 0.45
) RETURNS TABLE (id UUID, source_id UUID, content TEXT, similarity FLOAT) AS $$
    SELECT c.id, c.source_id, c.content,
           1 - (c.embedding <=> p_query_embedding) AS similarity
    FROM chunks c
    WHERE c.bot_id = p_bot_id
      AND 1 - (c.embedding <=> p_query_embedding) > p_min_similarity
    ORDER BY c.embedding <=> p_query_embedding
    LIMIT p_match_count;
$$ LANGUAGE sql STABLE;

-- Fixed-window API rate limiting (text keys)
CREATE TABLE IF NOT EXISTS api_rate_limits (
    key TEXT NOT NULL,
    window_start TIMESTAMP WITH TIME ZONE NOT NULL,
    count INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (key, window_start)
);

CREATE OR REPLACE FUNCTION check_rate_limit(
    p_key TEXT,
    p_limit INTEGER,
    p_window_seconds INTEGER
) RETURNS BOOLEAN AS $$
DECLARE
    v_window_start TIMESTAMP WITH TIME ZONE;
    v_count INTEGER;
BEGIN
    v_window_start := to_timestamp(
        floor(extract(epoch FROM now()) / p_window_seconds) * p_window_seconds
    );

    INSERT INTO api_rate_limits (key, window_start, count)
    VALUES (p_key, v_window_start, 1)
    ON CONFLICT (key, window_start)
    DO UPDATE SET count = api_rate_limits.count + 1
    RETURNING count INTO v_count;

    DELETE FROM api_rate_limits WHERE window_start < now() - interval '1 day';

    RETURN v_count <= p_limit;
END;
$$ LANGUAGE plpgsql;

-- Private storage bucket for uploaded knowledge files
INSERT INTO storage.buckets (id, name, public)
VALUES ('knowledge', 'knowledge', false)
ON CONFLICT (id) DO NOTHING;
