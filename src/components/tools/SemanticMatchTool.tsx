import React, { useState } from 'react';
import { Radar, Search, Upload } from 'lucide-react';

interface CorpusItem {
  id: string;
  title: string;
  tag: string;
  content: string;
}

const DEFAULT_CORPUS: CorpusItem[] = [
  {
    id: 'REC-01',
    title: 'Acoustic Rotor Cavitation Anomaly',
    tag: 'PROPULSION',
    content: 'High-frequency whine at 4.8 kHz detected on starboard rotor #3 during crosswind gust maneuvers over ridge.',
  },
  {
    id: 'REC-02',
    title: 'S-Band Telemetry Uplink Dropout',
    tag: 'COMMS',
    content: 'Packet loss spikes above 18% when UAV banking angle exceeds 42 degrees behind granite escarpment.',
  },
  {
    id: 'REC-03',
    title: 'Thermal Hot-Spot Signature — Transformer Yard',
    tag: 'EO/IR',
    content: 'Infrared pod logged 92°C radiant core emission inside restricted sector B-09 grid square.',
  },
  {
    id: 'REC-04',
    title: 'LiDAR Fog Scattering Threshold',
    tag: 'NAVIGATION',
    content: 'Point-cloud density drops below 40% in marine mist below 320m AGL; switching to radar altimeter fusion.',
  },
  {
    id: 'REC-05',
    title: 'LiPo Cell Voltage Sag Under Climb',
    tag: 'POWER',
    content: 'Cell C-3 dipped to 3.41V during emergency 18 m/s vertical ascent to clear restricted airspace ceiling.',
  },
  {
    id: 'REC-06',
    title: 'Coastal Wind Shear Vector 34.18N',
    tag: 'METEO',
    content: 'Headwind shifted 245 deg at 38 kts causing inertial drift compensation spike in autopilot PID loop.',
  },
];

interface RankedResult extends CorpusItem {
  score: number;
}

export const SemanticMatchTool: React.FC = () => {
  const [query, setQuery] = useState('motor vibration sound and power supply voltage drop during climb');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [results, setResults] = useState<RankedResult[] | null>(null);
  const [dims, setDims] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runMatch = async () => {
    setLoading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append('query', query);
      form.append('items', JSON.stringify(DEFAULT_CORPUS));
      if (mediaFile) form.append('media', mediaFile);

      const res = await fetch('/api/embeddings/match', { method: 'POST', body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Match failed (${res.status})`);
      setResults(data.results || []);
      setDims(data.dimensions || null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Semantic matching failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full grid grid-cols-[360px_1fr] gap-2 min-h-0">
      <div className="bg-[#0b1016] border border-[#1a2835] p-3 flex flex-col gap-3">
        <div className="border-b border-[#182430] pb-1.5 font-mono-hud text-[10px] text-[#76d4eb] uppercase tracking-widest flex items-center gap-1.5">
          <Radar className="w-3.5 h-3.5" /> SMART SEARCH &amp; MATCH
        </div>

        <div className="space-y-1">
          <label className="text-[9.5px] font-mono-hud text-[#6f8596]">TEXT QUERY</label>
          <textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            rows={3}
            placeholder="Describe what you want to match across logs..."
            className="w-full bg-[#070b10] border border-[#1e2f3d] p-2 text-[11px] font-mono-hud text-[#d6e3eb] focus:outline-none focus:border-[#76d4eb]"
          />
        </div>

        <label className="p-2.5 bg-[#070b10] border border-[#1e2f3d] hover:border-[#76d4eb] cursor-pointer flex items-center gap-2 text-[10px] font-mono-hud text-[#9fc8d9]">
          <Upload className="w-3.5 h-3.5 text-[#76d4eb] shrink-0" />
          <span className="truncate">
            {mediaFile ? `Media: ${mediaFile.name}` : 'Optional: Attach Image or Audio Clip'}
          </span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,audio/mpeg,audio/wav,audio/webm"
            className="hidden"
            onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
          />
        </label>

        <button
          type="button"
          disabled={loading}
          onClick={() => void runMatch()}
          className="py-2 bg-[#76d4eb] text-[#071017] font-hud font-bold text-xs tracking-wider uppercase cursor-pointer hover:bg-[#9be8fa] disabled:opacity-50 flex items-center justify-center gap-1.5"
        >
          <Search className="w-3.5 h-3.5" />
          <span>{loading ? 'COMPUTING EMBEDDINGS...' : 'RANK SEMANTIC MATCHES'}</span>
        </button>

        {error && (
          <div className="p-2 bg-[#210b08] border border-[#e85527] text-[10px] font-mono-hud text-[#ffb199]">
            {error}
          </div>
        )}
      </div>

      <div className="bg-[#070b10] border border-[#1a2835] p-3 flex flex-col min-h-0">
        <div className="flex justify-between text-[10px] font-mono-hud text-[#6f8596] pb-2 border-b border-[#14202b]">
          <span>MISSION INCIDENT CORPUS {dims ? `(${dims}-DIM COSINE SIMILARITY)` : ''}</span>
          <span>MODEL: gemini-embedding-2</span>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto hud-scroll pt-2 space-y-2">
          {(results || DEFAULT_CORPUS.map((c) => ({ ...c, score: 0 }))).map((item, idx) => (
            <div key={item.id} className="p-2.5 bg-[#0a1016] border border-[#1a2936] flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 text-[10px] font-mono-hud">
                  <span className="text-[#76d4eb] font-bold">{item.id}</span>
                  <span className="px-1 py-[1px] bg-[#13222e] text-[#9fc8d9] text-[8.5px]">{item.tag}</span>
                  <span className="text-[#e6f1f7] font-semibold truncate">{item.title}</span>
                </div>
                <p className="text-[10.5px] font-mono-hud text-[#7f96a6]">{item.content}</p>
              </div>
              {results && (
                <div className="shrink-0 text-right font-mono-hud">
                  <div className={`text-[13px] font-bold ${idx === 0 ? 'text-[#76d4eb]' : 'text-[#d6e3eb]'}`}>
                    {(item.score * 100).toFixed(1)}%
                  </div>
                  <div className="text-[8px] text-[#5c7282]">MATCH</div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
