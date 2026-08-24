// In local dev:   Vite proxy rewrites /api → http://127.0.0.1:8011  (no env var needed)
// In production:  VITE_API_URL = https://our-backend.onrender.com  (set in Vercel dashboard)
const BASE = import.meta.env.VITE_API_URL || '/api';

export async function fetchHealth() {
    const res = await fetch(`${BASE}/health`, { cache: 'no-store' });
    return res.json();
}

export async function uploadDocument(file) {
    const form = new FormData();
    form.append('file', file);
    const res = await fetch(`${BASE}/documents/upload`, { method: 'POST', body: form });
    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || 'Upload failed');
    }
    return res.json();
}

export async function listDocuments() {
    const res = await fetch(`${BASE}/documents/`, { cache: 'no-store' });
    return res.json();
}

export async function deleteDocument(filename) {
    const res = await fetch(`${BASE}/documents/${encodeURIComponent(filename)}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Delete failed');
    return res.json();
}

export async function* streamChat(query, queryType, conversationId) {
    const res = await fetch(`${BASE}/chat/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            query,
            query_type: queryType || null,
            conversation_id: conversationId || null,
        }),
    });

    if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: 'Request failed' }));
        throw new Error(err.detail || `HTTP ${res.status}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith('data: ')) continue;
            const data = trimmed.slice(6);
            if (data === '[DONE]') return;

            try {
                yield JSON.parse(data);
            } catch {
                // skip malformed events
            }
        }
    }
}