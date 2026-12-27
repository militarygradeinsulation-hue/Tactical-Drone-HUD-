import React, { useState } from 'react';
import { FileText, Send, Upload } from 'lucide-react';

export const DocAnalyzerTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<'summary' | 'extract' | 'qa'>('summary');
  const [question, setQuestion] = useState('');
  const [result, setResult] = useState<string>('');
  const [meta, setMeta] = useState<{ filename: string; bytes: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!file) {
      setError('Select a PDF, DOCX, XLSX, PPTX, CSV, or TXT document first.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('mode', mode);
      if (mode === 'qa') form.append('question', question);

      const res = await fetch('/api/docs/analyze', { method: 'POST', body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Analysis failed (${res.status})`);
      setResult(data.analysis);
      setMeta({ filename: data.filename, bytes: data.bytes });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Document analysis failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full grid grid-cols-[360px_1fr] gap-2 min-h-0">
      <div className="bg-[#0b1016] border border-[#1a2835] p-3 flex flex-col gap-3">
        <div className="border-b border-[#182430] pb-1.5 font-mono-hud text-[10px] text-[#76d4eb] uppercase tracking-widest flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5" /> ANALYZE DOCS &amp; FILES
        </div>

        <label className="p-4 border border-dashed border-[#2c4457] bg-[#070b10] hover:border-[#76d4eb] cursor-pointer text-center space-y-1.5">
          <Upload className="w-5 h-5 mx-auto text-[#76d4eb]" />
          <div className="text-[11px] font-mono-hud text-[#d6e3eb]">
            {file ? file.name : 'Drop or browse PDF, DOCX, XLSX, PPTX'}
          </div>
          <div className="text-[9px] font-mono-hud text-[#5c7282]">MAX 25 MB · MULTIMODAL DOCUMENT INGEST</div>
          <input
            type="file"
            accept=".pdf,.docx,.doc,.xlsx,.xls,.pptx,.ppt,.csv,.txt"
            className="hidden"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
        </label>

        <div className="grid grid-cols-3 gap-1">
          {(
            [
              ['summary', 'SUMMARIZE'],
              ['extract', 'EXTRACT DATA'],
              ['qa', 'ASK Q&A'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`py-1.5 text-[9.5px] font-mono-hud border cursor-pointer ${
                mode === id
                  ? 'bg-[#76d4eb] border-[#76d4eb] text-[#071017] font-bold'
                  : 'border-[#223444] text-[#8aa4b8]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {mode === 'qa' && (
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            rows={3}
            placeholder="Ask a specific question grounded in the uploaded file..."
            className="w-full bg-[#070b10] border border-[#1e2f3d] p-2 text-[11px] font-mono-hud text-[#d6e3eb] focus:outline-none focus:border-[#76d4eb]"
          />
        )}

        <button
          type="button"
          disabled={loading}
          onClick={() => void handleAnalyze()}
          className="py-2 bg-[#76d4eb] text-[#071017] font-hud font-bold text-xs tracking-wider uppercase cursor-pointer hover:bg-[#9be8fa] disabled:opacity-50 flex items-center justify-center gap-1.5"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{loading ? 'ANALYZING FILE...' : 'RUN DOCUMENT ANALYSIS'}</span>
        </button>

        {error && (
          <div className="p-2 bg-[#210b08] border border-[#e85527] text-[10px] font-mono-hud text-[#ffb199]">
            {error}
          </div>
        )}
      </div>

      <div className="bg-[#070b10] border border-[#1a2835] p-3 flex flex-col min-h-0">
        <div className="flex justify-between text-[10px] font-mono-hud text-[#6f8596] pb-2 border-b border-[#14202b]">
          <span>{meta ? `${meta.filename} (${Math.round(meta.bytes / 1024)} KB)` : 'DOCUMENT BRIEFING OUTPUT'}</span>
          <span>MODEL: gemini-helium</span>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto hud-scroll pt-3 font-mono-hud text-[11.5px] leading-relaxed text-[#d6e3eb] whitespace-pre-wrap">
          {result || 'Attach a PDF, Word, Excel, or PowerPoint file and run analysis to generate structured insights.'}
        </div>
      </div>
    </div>
  );
};
