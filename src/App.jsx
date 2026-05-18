import { useState, useRef, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatMessage from './components/ChatMessage';
import ChatInput from './components/ChatInput';
import WelcomeScreen from './components/WelcomeScreen';
import { useChat } from './hooks/useChat';

export default function App() {
    const { messages, isStreaming, sendMessage, clearChat } = useChat();
    const [queryType, setQueryType] = useState(null);
    const bottomRef = useRef(null);

    // Auto-scroll to bottom on new messages
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = (query) => {
        sendMessage(query, queryType);
    };

    return (
        <div className="h-screen flex overflow-hidden">
            <Sidebar
                queryType={queryType}
                setQueryType={setQueryType}
                onClearChat={clearChat}
            />

            <div className="flex-1 flex flex-col min-w-0">
                {messages.length === 0 ? (
                    <WelcomeScreen onSend={handleSend} />
                ) : (
                    <div className="flex-1 overflow-y-auto px-4 py-6 pb-[300px]">
                        <div className="max-w-3xl mx-auto space-y-4">
                            {messages.map((msg, i) => (
                                <ChatMessage key={i} message={msg} />
                            ))}
                            <div ref={bottomRef} />
                        </div>
                    </div>
                )}

                {/* Input area */}
                <div className="backdrop-blur-md">
                    <div className="max-w-3xl mx-auto px-4 py-1">
                        <ChatInput onSend={handleSend} isStreaming={isStreaming} />
                        <p className="text-center text-[10px] text-slate-600 mt-2">
                            RAG System — Responses may be inaccurate. Verify important information.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
