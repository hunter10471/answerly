export interface Chunk {
    content: string;
    index: number;
}

const TARGET = 1200;
const OVERLAP = 150;

/**
 * Splits markdown into ~TARGET-char chunks along heading and paragraph
 * boundaries, with a character overlap between consecutive chunks. Each
 * chunk is prefixed with `sourceTitle > nearest heading` so retrieved
 * chunks carry their provenance into the prompt and citations.
 */
export function chunkMarkdown(sourceTitle: string, markdown: string): Chunk[] {
    const lines = markdown.split("\n");
    const blocks: { heading: string; text: string }[] = [];
    let heading = "";
    let buffer: string[] = [];

    const flush = () => {
        const text = buffer.join("\n").trim();
        if (text) blocks.push({ heading, text });
        buffer = [];
    };

    for (const line of lines) {
        const h = line.match(/^#{1,4}\s+(.*)/);
        if (h) {
            flush();
            heading = h[1].trim();
        } else {
            buffer.push(line);
        }
    }
    flush();

    const chunks: Chunk[] = [];
    let current = "";
    let currentHeading = "";

    const push = () => {
        const body = current.trim();
        if (!body) return;
        const prefix = currentHeading
            ? `${sourceTitle} > ${currentHeading}`
            : sourceTitle;
        chunks.push({
            content: `${prefix}\n\n${body}`,
            index: chunks.length,
        });
    };

    for (const block of blocks) {
        const paragraphs = block.text.split(/\n{2,}/);
        for (const para of paragraphs) {
            const p = para.trim();
            if (!p) continue;

            if (current && current.length + p.length + 2 > TARGET) {
                push();
                current = current.slice(-OVERLAP);
            }
            if (!current) currentHeading = block.heading;
            current = current ? `${current}\n\n${p}` : p;

            // Hard-split single paragraphs that exceed the target
            while (current.length > TARGET * 1.5) {
                const head = current.slice(0, TARGET);
                const rest = current.slice(TARGET - OVERLAP);
                current = head;
                push();
                current = rest;
            }
        }
    }
    push();

    return chunks;
}
