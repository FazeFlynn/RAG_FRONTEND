import { useState, useRef } from 'react';
import { Send, Loader2 } from 'lucide-react';

export default function ChatInput({ onSend, isStreaming }) {
    const [query, setQuery] = useState('');
    const [focused, setFocused] = useState(false);
    const textareaRef = useRef(null);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!query.trim() || isStreaming) return;
        onSend(query.trim());
        setQuery('');
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    const handleInput = (e) => {
        setQuery(e.target.value);
        const ta = e.target;
        ta.style.height = 'auto';
        ta.style.height = Math.min(ta.scrollHeight, 160) + 'px';
    };

    return (
        <form onSubmit={handleSubmit} className="relative">
            {/* Glow effect behind input */}
            <div className={`absolute -inset-1 rounded-3xl bg-transparent blur-xl transition-opacity duration-500 pointer-events-none
                ${focused ? 'opacity-100' : 'opacity-0'}`} />

            <div className={`relative flex items-end gap-3 px-1.5 py-1 rounded-2xl backdrop-blur-sm
                bg-surface/90 border transition-all duration-300 shadow-lg shadow-black/20
                ${focused ? 'border-primary/50 shadow-primary/5' : 'border-secondary/50'}`}>
                <textarea
                    ref={textareaRef}
                    value={query}
                    onChange={handleInput}
                    onKeyDown={handleKeyDown}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    placeholder="Ask anything..."
                    rows={1}
                    className="flex-1 bg-transparent text-sm text-slate-200 placeholder-slate-500 resize-none
                        px-2 py-1 focus:outline-none max-h-70 leading-relaxed"
                />
                <button
                    type="submit"
                    disabled={!query.trim() || isStreaming}
                    className={`shrink-0 p-2 rounded-xl text-white transition-all duration-300 active:scale-90
                        ${!query.trim() || isStreaming
                            ? 'bg-secondary/90 opacity-80 cursor-not-allowed'
                            : 'bg-primary hover:shadow-md hover:shadow-primary/25 hover:brightness-100'}`}
                >
                    {isStreaming
                        ? <Loader2 size={18} className="animate-spin" />
                        : <Send size={18} />
                    }
                </button>
            </div>
        </form>
    );
}
