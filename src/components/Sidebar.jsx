import { useState, useEffect, useCallback } from 'react';
import {
    Upload, FileText, Trash2, X, Check, AlertCircle,
    ChevronLeft, ChevronRight, Sparkles, Plus
} from 'lucide-react';
import { uploadDocument, listDocuments, deleteDocument, fetchHealth } from '../lib/api';

const QUERY_MODES = [
    { value: null, label: 'Auto', icon: '✨' },
    { value: 'document_qa', label: 'Documents', icon: '📄' },
    { value: 'web_search', label: 'Web', icon: '🌐' },
    { value: 'hybrid', label: 'Hybrid', icon: '🔀' },
];

export default function Sidebar({ queryType, setQueryType, onClearChat }) {
    const [collapsed, setCollapsed] = useState(false);
    const [documents, setDocuments] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [uploadMsg, setUploadMsg] = useState(null);
    const [health, setHealth] = useState(null);
    const [dragOver, setDragOver] = useState(false);
    const [docsError, setDocsError] = useState(null);

    const refresh = useCallback(async () => {
        const [docsResult, healthResult] = await Promise.allSettled([listDocuments(), fetchHealth()]);

        if (docsResult.status === 'fulfilled') {
            setDocuments(docsResult.value.documents || []);
            setDocsError(null);
        } else {
            console.error('Failed to load documents:', docsResult.reason);
            setDocsError('Could not load documents — check your connection');
        }

        setHealth(healthResult.status === 'fulfilled' ? healthResult.value : null);
        if (healthResult.status === 'rejected') {
            console.error('Health check failed:', healthResult.reason);
        }
    }, []);

    useEffect(() => { refresh(); }, [refresh]);

    const handleUpload = async (files) => {
        if (!files?.length) return;
        setUploading(true);
        setUploadMsg(null);
        try {
            for (const file of files) {
                await uploadDocument(file);
            }
            setUploadMsg({ type: 'success', text: `Uploaded ${files.length} file${files.length > 1 ? 's' : ''}` });
            refresh();
        } catch (err) {
            setUploadMsg({ type: 'error', text: err.message });
        } finally {
            setUploading(false);
            setTimeout(() => setUploadMsg(null), 4000);
        }
    };

    const handleDelete = async (filename) => {
        try {
            await deleteDocument(filename);
            refresh();
        } catch { /* ignore */ }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        handleUpload(Array.from(e.dataTransfer.files));
    };

    return (
        <div
            style={{ width: collapsed ? 52 : 288 }}
            className="flex flex-col border-r border-secondary/60 bg-surface/60 shrink-0 overflow-hidden
                transition-[width] duration-300 ease-in-out"
        >
            {/* Header — always visible */}
            <div className="flex items-center justify-between px-3 py-3 border-b border-secondary/60 min-h-[52px]">
                <div className={`flex items-center gap-2 overflow-hidden transition-opacity duration-200
                    ${collapsed ? 'opacity-0 w-0' : 'opacity-100'}`}>
                    <Sparkles size={18} className="text-primary shrink-0" />
                    <h1 className="text-sm font-semibold text-slate-200 whitespace-nowrap">RAG System</h1>
                </div>
                <button onClick={() => setCollapsed(c => !c)}
                    className="p-1.5 rounded-lg hover:bg-secondary text-slate-500 hover:text-slate-300 transition-colors shrink-0">
                    {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
                </button>
            </div>

            {/* Scrollable content — fades out when collapsed */}
            <div className={`flex-1 overflow-y-auto overflow-x-hidden px-3 py-3 space-y-4 transition-opacity duration-200
                ${collapsed ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
                {/* Health */}
                {health && (
                    <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-secondary/40 text-xs whitespace-nowrap">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${health.llm_connected ? 'bg-green-500' : 'bg-red-500'}`} />
                        <span className="text-slate-400">
                            {health.llm_connected ? 'Connected' : 'LLM offline'}
                            {health.documents_indexed > 0 && ` · ${health.documents_indexed} chunks`}
                        </span>
                    </div>
                )}

                {/* Query Mode */}
                <div>
                    <label className="text-[11px] uppercase tracking-wider text-slate-500 font-medium px-1">Mode</label>
                    <div className="grid grid-cols-2 gap-1.5 mt-1.5">
                        {QUERY_MODES.map(mode => (
                            <button
                                key={mode.label}
                                onClick={() => setQueryType(mode.value)}
                                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs transition-all whitespace-nowrap
                                    ${queryType === mode.value
                                        ? 'bg-primary/20 text-accent border border-primary/40'
                                        : 'bg-secondary/40 text-slate-400 border border-transparent hover:bg-secondary/70 hover:text-slate-300'
                                    }`}
                            >
                                <span>{mode.icon}</span>
                                <span>{mode.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Upload */}
                <div>
                    <label className="text-[11px] uppercase tracking-wider text-slate-500 font-medium px-1">Documents</label>
                    <div
                        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                        onDragLeave={() => setDragOver(false)}
                        onDrop={handleDrop}
                        className={`mt-1.5 rounded-xl border-2 border-dashed p-4 text-center transition-all cursor-pointer
                            ${dragOver
                                ? 'border-primary bg-primary/10'
                                : 'border-secondary/70 hover:border-primary/40 hover:bg-secondary/30'
                            }`}
                    >
                        <input
                            type="file"
                            multiple
                            accept=".pdf,.txt,.csv,.xlsx,.xls,.docx,.html,.htm,.json,.md"
                            onChange={(e) => handleUpload(Array.from(e.target.files))}
                            // onChange={(e) => handleUpload(Array.from(e.target.files))}
                            className="hidden"
                            id="file-upload"
                        />
                        <label htmlFor="file-upload" className="cursor-pointer">
                            <Upload size={20} className="mx-auto text-slate-500 mb-1.5" />
                            <p className="text-xs text-slate-400 whitespace-nowrap">
                                {/* {uploading ? 'Uploading...' : 'Currently does not support file uploading'} */}
                                {uploading ? 'Uploading...' : 'Drop files or click to upload (Max: 50 MB)'}
                            </p>
                            <p className="text-[10px] text-slate-600 mt-1 whitespace-nowrap">PDF, TXT, CSV, DOCX, XLSX, HTML, MD, JSON</p>
                            {/* <p className="text-[10px] text-slate-600 mt-1 whitespace-nowrap">Does not Support file upload</p> */}
                        </label>
                    </div>

                    {uploadMsg && (
                        <div className={`mt-2 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs animate-fade-in
                            ${uploadMsg.type === 'success' ? 'bg-green-950/40 text-green-400' : 'bg-red-950/40 text-red-400'}`}>
                            {uploadMsg.type === 'success' ? <Check size={12} /> : <AlertCircle size={12} />}
                            {uploadMsg.text}
                        </div>
                    )}
                </div>

                {docsError && (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-red-950/40 text-red-400">
                        <AlertCircle size={12} className="shrink-0" />
                        {docsError}
                    </div>
                )}

                {/* Document list */}
                {documents.length > 0 && (
                    <div className="space-y-1">
                        {documents.map(doc => (
                            <div key={doc} className="flex items-center gap-2 px-2.5 py-2 rounded-lg bg-secondary/30 group">
                                <FileText size={13} className="text-accent shrink-0" />
                                <span className="text-xs text-slate-300 truncate flex-1">{doc}</span>
                                <button
                                    onClick={() => handleDelete(doc)}
                                    className="p-1 rounded hover:bg-red-950/50 text-slate-500 hover:text-red-400 transition-colors"
                                >
                                    <Trash2 size={12} />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Footer */}
            <div className={`px-3 py-3 border-t border-secondary/60 transition-opacity duration-200
                ${collapsed ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
                <button
                    onClick={onClearChat}
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs text-black
                        bg-primary hover:bg-primary/90 font-medium hover:text-black transition-all whitespace-nowrap"
                >
                    <Plus size={14} />
                    New Chat
                </button>
            </div>
        </div>
    );
}
