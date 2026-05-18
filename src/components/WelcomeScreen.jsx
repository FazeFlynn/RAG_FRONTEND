import { Sparkles } from 'lucide-react';

const SUGGESTIONS = [
    'What is machine learning?',
    'Summarize my uploaded documents',
    'What are the latest AI trends?',
    'Explain quantum computing simply',
];

export default function WelcomeScreen({ onSend }) {
    return (
        <div className="flex-1 flex flex-col items-center justify-center px-6 animate-fade-in">
            <div className="w-14 h-14 rounded-2xl bg-primary/15 border border-primary/30 flex items-center justify-center mb-5">
                <Sparkles size={28} className="text-primary" />
            </div>
            <h2 className="text-xl font-semibold text-slate-200 mb-1">RAG System</h2>
            <p className="text-sm text-slate-500 mb-8 text-center max-w-md">
                Upload documents, search the web, or ask anything. Responses stream in real-time.
            </p>
            <div className="grid grid-cols-2 gap-2.5 max-w-lg w-full">
                {SUGGESTIONS.map((s) => (
                    <button
                        key={s}
                        onClick={() => onSend(s)}
                        className="p-3 rounded-xl text-left text-xs text-slate-400 bg-surface border border-secondary/50
              hover:bg-secondary/60 hover:text-slate-300 hover:border-primary/30 transition-all"
                    >
                        {s}
                    </button>
                ))}
            </div>
        </div>
    );
}
