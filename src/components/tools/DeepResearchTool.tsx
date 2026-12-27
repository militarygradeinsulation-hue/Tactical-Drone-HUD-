import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, Microscope } from 'lucide-react';

interface Citation {
  title?: string;
  url: string;
}

export const DeepResearchTool: React.FC = () => {
  const [topic, setTopic] = useState(
    'Compare solid-state LiDAR vs synthetic aperture radar (SAR) for autonomous low-altitude UAV obstacle avoidance in dense fog'
  );
  const [jobId, setJobId] = useState<string | null>(null);
  const [status, setStatus] = useState<string>('idle');
  const [thoughts, setThoughts] = useState<string[]>([]);
  const [report, setReport] = useState<string>('');
  const [sources, setSources] = useState<Citation[]>([]);
  const [error, setError] = useState<string | null>(null);
  const pollRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (pollRef.current) window.clearInterval(pollRef.current);
    };
  }, []);

  const pollStatus = async (id: string) => {
    try {
      const res = await fetch(`/api/research/${encodeURIComponent(id)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Poll failed (${res.status})`);
      setStatus(data.status || 'running');
      if (Array.isArray(data.thoughts)) setThoughts(data.thoughts);
      if (data.report) setReport(data.report);
      if (Array.isArray(data.sources)) setSources(data.sources);
      if (data.status === 'completed' || data.status === 'failed' || data.status === 'cancelled') {
        if (pollRef.current) {
          window.clearInterval(pollRef.current);
          pollRef.current = null;
        }
        if (data.error) setError(String(data.error));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Polling failed');
      if (pollRef.current) {
        window.clearInterval(pollRef.current);
        pollRef.current = null;
      }
    }
  };

  const startResearch = async () => {
    if (pollRef.current) window.clearInterval(pollRef.current);
    setError(null);
    setThoughts([]);
    setReport('');
    setSources([]);
    setStatus('starting');

    try {
      const res = await fetch('/api/research/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Research start failed (${res.status})`);
      setJobId(data.id);
      setStatus(data.status || 'in_progress');
      pollRef.current = window.setInterval(() => {
        void pollStatus(data.id);
      }, 3500);
    } catch (e) {
      setStatus('error');
      setError(e instanceof Error ? e.message : 'Failed to start deep research');
    }
  };

  return (
    <div className="h-full grid grid-cols-[360px_1fr] gap-2 min-h-0">
      <div className="bg-[#0b1016] border border-[#1a2835] p-3 flex flex-col gap-2.5 min-h-0">
        <div className="flex items-center justify-between border-b border-[#182430] pb-1.5">
          <span className="font-mono-hud text-[10px] text-[#76d4eb] uppercase tracking-widest flex items-center gap-1.5">
            <Microscope className="w-3.5 h-3.5" /> DEEP RESEARCH AGENT
          </span>
          <span className="text-[9px] font-mono-hud text-[#e8c68e] uppercase">{status}</span>
        </div>

        <textarea
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          rows={4}
          className="w-full bg-[#070b10] border border-[#1e2f3d] p-2 text-[11px] font-mono-hud text-[#d6e3eb] focus:outline-none focus:border-[#76d4eb]"
        />

        <button
          type="button"
          disabled={status === 'starting' || status === 'in_progress'}
          onClick={() => void startResearch()}
          className="py-2 bg-[#76d4eb] text-[#071017] font-hud font-bold text-xs tracking-wider uppercase cursor-pointer hover:bg-[#9be8fa] disabled:opacity-50"
        >
          {status === 'in_progress' || status === 'starting' ? 'RESEARCHING...' : 'LAUNCH DEEP RESEARCH'}
        </button>

        {error && (
          <div className="p-2 bg-[#210b08] border border-[#e85527] text-[10px] font-mono-hud text-[#ffb199]">
            {error}
          </div>
        )}

        <div className="border-t border-[#182430] pt-2 flex-1 min-h-0 overflow-y-auto hud-scroll space-y-1.5">
          <div className="text-[9.5px] font-mono-hud text-[#6f8596]">
            AGENT REASONING LOG {jobId ? `(${jobId.slice(0, 10)})` : ''}
          </div>
          {thoughts.length === 0 ? (
            <div className="text-[10px] font-mono-hud text-[#5c7282]">
              Progress reasoning steps will stream here once the background investigation begins.
            </div>
          ) : (
            thoughts.map((th, i) => (
              <div key={i} className="p-1.5 bg-[#080d12] border border-[#182634] text-[10px] font-mono-hud text-[#9fc8d9]">
                {th}
              </div>
            ))
          )}
        </div>
      </div>

      <div className="bg-[#070b10] border border-[#1a2835] p-3 flex flex-col min-h-0">
        <div className="flex justify-between text-[10px] font-mono-hud text-[#6f8596] pb-2 border-b border-[#14202b]">
          <span>SYNTHESIZED INTELLIGENCE DOSSIER</span>
          <span>AGENT: deep-research-preview-04-2026</span>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto hud-scroll pt-3 space-y-4">
          <div className="font-mono-hud text-[11.5px] leading-relaxed text-[#d6e3eb] whitespace-pre-wrap">
            {report || 'Launch a multi-step investigation to gather cited web research and synthesize a report.'}
          </div>

          {sources.length > 0 && (
            <div className="border-t border-[#182430] pt-2 space-y-1">
              <div className="text-[9.5px] font-mono-hud text-[#76d4eb]">VERIFIED CITATIONS ({sources.length})</div>
              {sources.map((s) => (
                <a
                  key={s.url}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-[10px] font-mono-hud text-[#9fc8d9] hover:text-[#76d4eb]"
                >
                  <ExternalLink className="w-3 h-3 shrink-0" />
                  <span className="truncate">{s.title || s.url}</span>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
