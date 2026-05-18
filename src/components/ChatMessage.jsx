import ReactMarkdown from 'react-markdown';
import { FileText, Globe, ChevronDown, ChevronUp } from 'lucide-react';
import { useState, useEffect } from 'react';

const THINKING_PHRASES = [
    { text: 'Thinking', icon: '✦' },
    { text: 'Brewing', icon: '◎' },
    { text: 'Getting things ready', icon: '⟡' },
    { text: 'Searching', icon: '◈' },
    { text: 'Analyzing', icon: '△' },
    { text: 'Piecing it together', icon: '❖' },
];

function ThinkingIndicator() {
    const [index, setIndex] = useState(0);
    const [fade, setFade] = useState(true);

    useEffect(() => {
        const interval = setInterval(() => {
            setFade(false);
            setTimeout(() => {
                setIndex(i => (i + 1) % THINKING_PHRASES.length);
                setFade(true);
            }, 250);
        }, 2800);
        return () => clearInterval(interval);
    }, []);

    const phrase = THINKING_PHRASES[index];

    return (
        <div className="flex items-center gap-3 py-1">
            {/* Animated orb */}
            <div className="relative w-6 h-6 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full bg-primary/20 animate-ping" style={{ animationDuration: '2s' }} />
                <div className="relative w-4 h-4 rounded-full bg-gradient-to-br from-primary to-accent thinking-orbit" />
            </div>
            {/* Rotating phrase */}
            <span className={`text-sm text-slate-400 transition-all duration-300 ${fade ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-1'}`}>
                <span className="text-accent mr-1.5">{phrase.icon}</span>
                {phrase.text}
                <span className="thinking-dots" />
            </span>
        </div>
    );
}

const TYPE_LABELS = {
    document_qa: { icon: '📄', label: 'Documents', color: 'text-accent' },
    web_search: { icon: '🌐', label: 'Web', color: 'text-[#d1ceff]' },
    hybrid: { icon: '🔀', label: 'Hybrid', color: 'text-amber-400' },
    general: { icon: '💬', label: 'General', color: 'text-slate-400' },
};

function Sources({ sources, webSources }) {
    const [open, setOpen] = useState(false);
    const hasSources = sources?.length > 0 || webSources?.length > 0;
    if (!hasSources) return null;

    return (
        <div className="mt-3">
            <button
                onClick={() => setOpen(!open)}
                className="flex items-center gap-1.5 text-xs text-accent hover:text-primary transition-colors"
            >
                {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                {sources?.length > 0 && `${sources.length} document source${sources.length > 1 ? 's' : ''}`}
                {sources?.length > 0 && webSources?.length > 0 && ' · '}
                {webSources?.length > 0 && `${webSources.length} web source${webSources.length > 1 ? 's' : ''}`}
            </button>

            {open && (
                <div className="mt-2 space-y-2 animate-fade-in">
                    {sources?.map((s, i) => (
                        <div key={i} className="flex items-start gap-2 p-2.5 rounded-lg bg-secondary/40 border border-primary/15">
                            <FileText size={14} className="text-accent mt-0.5 shrink-0" />
                            <div className="min-w-0">
                                <div className="text-xs font-medium text-accent truncate">{s.source}</div>
                                {s.page != null && <span className="text-[10px] text-slate-500">Page {s.page}</span>}
                                <p className="text-xs text-slate-400 mt-1 line-clamp-2">{s.content}</p>
                            </div>
                            {s.score != null && (
                                <span className="text-[10px] text-primary shrink-0">{(s.score * 100).toFixed(0)}%</span>
                            )}
                        </div>
                    ))}

                    {webSources?.map((w, i) => (
                        <div key={i} className="flex items-start gap-2 p-2.5 rounded-lg bg-blue-950/30 border border-blue-900/30">
                            <Globe size={14} className="text-blue-400 mt-0.5 shrink-0" />
                            <div className="min-w-0">
                                <a href={w.url} target="_blank" rel="noopener noreferrer"
                                    className="text-xs font-medium text-blue-300 hover:text-blue-200 truncate block">
                                    {w.title}
                                </a>
                                <p className="text-xs text-slate-400 mt-1 line-clamp-2">{w.snippet}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function ChatMessage({ message }) {
    const isUser = message.role === 'user';

    if (isUser) {
        return (
            <div className="flex justify-end animate-fade-in">
                <div className="max-w-[80%] px-4 py-2 rounded-2xl rounded-tr-sm bg-primary text-black text-sm message-div">
                    {message.content}
                </div>
            </div>
        );
    }

    const typeInfo = TYPE_LABELS[message.queryType] || TYPE_LABELS.general;

    return (
        <div className="animate-fade-in">
            <div className="max-w-[100%]">
                {message.queryType && (
                    <span className={`px-1.5 items-center w-auto gap-1 text-[11px] mb-1.5 ${typeInfo.color} opacity-70 border border-primary/40 rounded-lg`}>
                        {/* {typeInfo.icon}  */}
                        {typeInfo.label}
                    </span>
                )}

                <div className={`px-3 py-2 rounded-2xl text-sm
          ${message.isError
                        ? 'bg-red-950/50 border border-red-900/50 text-red-300'
                        : 'text-[#d1ceff]'
                    }`}
                >
                    <div className={`prose-chat ${message.isStreaming && !message.content ? '' : ''}`}>
                        {message.content ? (
                            <span className={message.isStreaming ? 'typing-cursor' : ''}>
                                <ReactMarkdown>{message.content}</ReactMarkdown>
                            </span>
                        ) : (
                            <ThinkingIndicator />
                        )}
                    </div>

                    <Sources sources={message.sources} webSources={message.webSources} />
                </div>
            </div>
        </div>
    );
}
