import { useState, useRef, useCallback } from 'react';
import { streamChat } from '../lib/api';

export function useChat() {
    const [messages, setMessages] = useState([]);
    const [isStreaming, setIsStreaming] = useState(false);
    const [conversationId, setConversationId] = useState(null);
    const abortRef = useRef(false);

    const sendMessage = useCallback(async (query, queryType) => {
        if (!query.trim() || isStreaming) return;

        abortRef.current = false;

        // Add user message
        const userMsg = { role: 'user', content: query };
        const assistantMsg = {
            role: 'assistant',
            content: '',
            queryType: null,
            sources: [],
            webSources: [],
            isStreaming: true,
        };

        setMessages(prev => [...prev, userMsg, assistantMsg]);
        setIsStreaming(true);

        try {
            for await (const event of streamChat(query, queryType, conversationId)) {
                if (abortRef.current) break;

                if (event.type === 'metadata') {
                    setConversationId(event.conversation_id);
                    setMessages(prev => {
                        const updated = [...prev];
                        const last = { ...updated[updated.length - 1] };
                        last.queryType = event.query_type;
                        updated[updated.length - 1] = last;
                        return updated;
                    });
                } else if (event.type === 'token') {
                    setMessages(prev => {
                        const updated = [...prev];
                        const last = { ...updated[updated.length - 1] };
                        last.content += event.content;
                        updated[updated.length - 1] = last;
                        return updated;
                    });
                } else if (event.type === 'sources') {
                    setMessages(prev => {
                        const updated = [...prev];
                        const last = { ...updated[updated.length - 1] };
                        last.sources = event.sources || [];
                        last.webSources = event.web_sources || [];
                        updated[updated.length - 1] = last;
                        return updated;
                    });
                }
            }
        } catch (err) {
            setMessages(prev => {
                const updated = [...prev];
                const last = { ...updated[updated.length - 1] };
                last.content = `Error: ${err.message}`;
                last.isError = true;
                updated[updated.length - 1] = last;
                return updated;
            });
        } finally {
            setMessages(prev => {
                const updated = [...prev];
                const last = { ...updated[updated.length - 1] };
                last.isStreaming = false;
                updated[updated.length - 1] = last;
                return updated;
            });
            setIsStreaming(false);
        }
    }, [isStreaming, conversationId]);

    const clearChat = useCallback(() => {
        abortRef.current = true;
        setMessages([]);
        setConversationId(null);
        setIsStreaming(false);
    }, []);

    return { messages, isStreaming, sendMessage, clearChat, conversationId };
}
