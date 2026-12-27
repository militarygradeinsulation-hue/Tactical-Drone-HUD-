import React, { useState } from 'react';
import { ExternalLink, Globe, Search } from 'lucide-react';

interface GroundSource {
  title?: string;
  url: string;
}

export const SearchGroundTool: React.FC = () => {
  const [query, setQuery] = useState('Latest FAA Part 108 BVLOS autonomous drone regulations and radar corridor standards');
  const [answer, setAnswer] = useState('');
  const [sources, setSources] = useState<GroundSource[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/search/grounding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Search failed (${res.status})`);
      setAnswer(data.text || '');
      setSources(Array.isArray(data.sources) ? data.sources : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Google Search grounding failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col gap-2 min-h-0 bg-[#0b1016] border border-[#1a2835] p-3">
      <div className="flex items-center justify-between border-b border-[#182430] pb-1.5">
        <span className="font-mono-hud text-[10px] text-[#76d4eb] uppercase tracking-widest flex items-center gap-1.5">
          <Globe className="w-3.5 h-3.5" /> GOOGLE SEARCH GROUNDED INTELLIGENCE
        </span>
        <span className="text-[9px] font-mono-hud text-[#6f8596]">MODEL: gemini-helium + google_search</span>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') void runSearch();
          }}
          placeholder="Ask about current events, aviation regulations, telemetry benchmarks, weather..."
          className="flex-1 bg-[#070b10] border border-[#1e2f3d] px-3 py-2 text-[11.5px] font-mono-hud text-[#d6e3eb] focus:outline-none focus:border-[#76d4eb]"
        />
        <button
          type="button"
          disabled={loading}
          onClick={() => void runSearch()}
          className="px-4 py-2 bg-[#76d4eb] text-[#071017] font-hud font-bold text-xs tracking-wider uppercase cursor-pointer hover:bg-[#9be8fa] disabled:opacity-50 flex items-center gap-1.5"
        >
          <Search className="w-3.5 h-3.5" />
          <span>{loading ? 'SEARCHING WEB...' : 'QUERY GOOGLE'}</span>
        </button>
      </div>

      {error && (
        <div className="p-2 bg-[#210b08] border border-[#e85527] text-[10px] font-mono-hud text-[#ffb199]">
          {error}
        </div>
      )}

      <div className="flex-1 min-h-0 grid grid-cols-[1fr_320px] gap-2">
        <div className="bg-[#070b10] border border-[#14202b] p-3 overflow-y-auto hud-scroll font-mono-hud text-[11.5px] leading-relaxed text-[#d6e3eb] whitespace-pre-wrap">
          {answer || 'Enter a query to retrieve live Google Search-grounded intelligence with verified source links.'}
        </div>
        <div className="bg-[#070b10] border border-[#14202b] p-3 overflow-y-auto hud-scroll space-y-2">
          <div className="text-[9.5px] font-mono-hud text-[#76d4eb]">WEB CITATION SOURCES ({sources.length})</div>
          {sources.length === 0 ? (
            <div className="text-[10px] font-mono-hud text-[#5c7282]">Citations will appear here after querying.</div>
          ) : (
            sources.map((s) => (
              <a
                key={s.url}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block p-2 bg-[#0b1016] border border-[#1b2c3a] hover:border-[#76d4eb] text-[10px] font-mono-hud text-[#9fc8d9]"
              >
                <div className="flex items-center gap-1.5 text-[#76d4eb]">
                  <ExternalLink className="w-3 h-3 shrink-0" />
                  <span className="truncate font-semibold">{s.title || 'Source Link'}</span>
                </div>
                <div className="text-[8.5px] text-[#5c7282] truncate mt-0.5">{s.url}</div>
              </a>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
