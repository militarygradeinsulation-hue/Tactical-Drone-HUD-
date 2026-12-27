import React, { useEffect, useState } from 'react';
import { Activity, AlertTriangle, Globe, Pause, Play, Radio, Shield } from 'lucide-react';

interface ThreatBrief {
  id: string;
  source: string;
  risk: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  title: string;
  sector: string;
  lat: string;
  lon: string;
  content: string;
}

const THREAT_FEED: ThreatBrief[] = [
  {
    id: 'TI-4091',
    source: 'CISA // NVD ADVISORY',
    risk: 'CRITICAL',
    title: 'Zero-Day Telemetry Spoofing Vector in Ku-Band Uplink Gateways',
    sector: 'ORBITAL CORRIDOR 07',
    lat: '34.1802 N',
    lon: '118.2105 W',
    content:
      'Active reconnaissance probes targeting autonomous drone relay ground stations via malformed framing headers. Recommended mitigation: enforce strict mutual TLS pinning and rotate session ephemeral keys every 300 seconds.',
  },
  {
    id: 'TI-4088',
    source: 'OTX // ALIEN VAULT',
    risk: 'HIGH',
    title: 'Coordinated RF Jamming Signature Detected Near Maritime Corridor',
    sector: 'PACIFIC SECTOR 11-B',
    lat: '34.1650 N',
    lon: '118.2420 W',
    content:
      'Sweeping broadband chirp bursts observed across 2.4 GHz and 5.8 GHz telemetry bands. Adaptive frequency hopping successfully maintained 98.4% packet integrity across fleet nodes 01-06.',
  },
  {
    id: 'TI-4074',
    source: 'CERT // INFRASTRUCTURE',
    risk: 'MEDIUM',
    title: 'Substation Thermal Anomalies Correlated With BGP Route Flapping',
    sector: 'GRID QUADRANT E-4',
    lat: '34.2120 N',
    lon: '118.1880 W',
    content:
      'Automated cross-correlation linked minor BGP prefix hijacks in regional fiber rings with anomalous edge-sensor power draw spikes. Continuous passive monitoring remains active.',
  },
  {
    id: 'TI-4062',
    source: 'US-CERT // SENSOR NET',
    risk: 'LOW',
    title: 'Routine Certificate Rotation Completed Across Autonomous Mesh',
    sector: 'GLOBAL FLEET',
    lat: '00.0000 N',
    lon: '000.0000 E',
    content:
      'Scheduled cryptographic identity refresh completed across 46 active orbital and atmospheric relay nodes with zero dropped telemetry frames.',
  },
];

function riskClasses(risk: ThreatBrief['risk']): string {
  if (risk === 'CRITICAL') return 'text-red-400 bg-red-500/20 border-red-400';
  if (risk === 'HIGH') return 'text-orange-400 bg-orange-500/20 border-orange-400';
  if (risk === 'MEDIUM') return 'text-yellow-400 bg-yellow-500/20 border-yellow-400';
  return 'text-green-400 bg-green-500/20 border-green-400';
}

export const OblivionIntelHud: React.FC = () => {
  const [articleIdx, setArticleIdx] = useState(0);
  const [typedChars, setTypedChars] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(true);
  const [blink, setBlink] = useState(true);
  const [clock, setClock] = useState(() => new Date());

  const current = THREAT_FEED[articleIdx];

  useEffect(() => {
    const tClock = window.setInterval(() => setClock(new Date()), 1000);
    const tBlink = window.setInterval(() => setBlink((b) => !b), 750);
    return () => {
      window.clearInterval(tClock);
      window.clearInterval(tBlink);
    };
  }, []);

  useEffect(() => {
    setTypedChars(0);
    const typeTimer = window.setInterval(() => {
      setTypedChars((prev) => {
        if (prev >= current.content.length) {
          window.clearInterval(typeTimer);
          return prev;
        }
        return prev + 2;
      });
    }, 18);
    return () => window.clearInterval(typeTimer);
  }, [articleIdx, current.content.length]);

  useEffect(() => {
    if (!isAutoPlay) return;
    const cycleTimer = window.setInterval(() => {
      setArticleIdx((i) => (i + 1) % THREAT_FEED.length);
    }, 8500);
    return () => window.clearInterval(cycleTimer);
  }, [isAutoPlay]);

  const typingPct = Math.round((typedChars / Math.max(1, current.content.length)) * 100);

  return (
    <div className="relative w-full h-full bg-black text-white font-mono-hud flex flex-col overflow-hidden select-none">
      {/* Oversized Oblivion Cyan Corner Brackets */}
      <div className="pointer-events-none absolute top-1 left-1 w-14 h-14 border-t-2 border-l-2 border-cyan-400/55" />
      <div className="pointer-events-none absolute top-1 right-1 w-14 h-14 border-t-2 border-r-2 border-cyan-400/55" />
      <div className="pointer-events-none absolute bottom-1 left-1 w-14 h-14 border-b-2 border-l-2 border-cyan-400/55" />
      <div className="pointer-events-none absolute bottom-1 right-1 w-14 h-14 border-b-2 border-r-2 border-cyan-400/55" />

      {/* Top Glass Header */}
      <div className="shrink-0 px-4 py-2 bg-black/85 border-b border-cyan-500/40 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Shield className="w-6 h-6 text-cyan-400" />
          <div>
            <div className="text-sm font-hud font-bold tracking-[0.2em] text-cyan-300">
              OBLIVION // THREAT INTELLIGENCE CORE
            </div>
            <div className="text-[9.5px] text-cyan-400/65">
              GLOBAL CYBER &amp; RF SIGNAL RECONNAISSANCE · {clock.toUTCString()}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5 px-3 py-1 bg-cyan-500/10 border border-cyan-500/40 rounded">
            <Radio className={`w-4 h-4 text-cyan-400 transition-opacity ${blink ? 'opacity-100' : 'opacity-25'}`} />
            <div className="text-[10px]">
              <div className="text-gray-400 text-[8.5px]">LIVE FEED SOURCE</div>
              <div className="text-cyan-300 font-bold">{current.source}</div>
            </div>
            <button
              type="button"
              onClick={() => setIsAutoPlay((p) => !p)}
              className="p-1 bg-cyan-500/20 border border-cyan-400/40 rounded hover:bg-cyan-500/35 cursor-pointer"
            >
              {isAutoPlay ? <Pause className="w-3.5 h-3.5 text-cyan-300" /> : <Play className="w-3.5 h-3.5 text-cyan-300" />}
            </button>
          </div>

          <div className="w-44 px-3 py-1 bg-cyan-500/10 border border-cyan-500/40 rounded space-y-1 text-[9px]">
            <div className="flex justify-between">
              <span className="text-gray-400">STREAM DECODE</span>
              <span className="text-cyan-300 tabular-nums">{typingPct}%</span>
            </div>
            <div className="w-full h-1 bg-cyan-500/20 rounded-full overflow-hidden">
              <div className="h-full bg-cyan-400 transition-all duration-100" style={{ width: `${typingPct}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Main Threat Dashboard Grid */}
      <div className="flex-1 min-h-0 p-3 grid grid-cols-[34fr_38fr_28fr] gap-3">
        {/* Left: Active Typewriter Dossier */}
        <div className="border border-cyan-500/40 bg-[#050a10] p-3 flex flex-col justify-between min-h-0">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className={`px-2 py-0.5 border text-[9.5px] font-bold ${riskClasses(current.risk)}`}>
                {current.risk} SEVERITY
              </span>
              <span className="text-[10px] text-cyan-400/80">{current.id}</span>
            </div>
            <h2 className="font-hud text-base font-bold text-white leading-snug">{current.title}</h2>
            <div className="grid grid-cols-2 gap-2 text-[9.5px] border-y border-cyan-500/25 py-1.5 text-cyan-300/85">
              <div>SECTOR: {current.sector}</div>
              <div className="text-right tabular-nums">
                {current.lat} · {current.lon}
              </div>
            </div>
            <p className="text-[11px] leading-relaxed text-cyan-100/90 min-h-[120px]">
              {current.content.slice(0, typedChars)}
              <span className="inline-block w-2 h-3.5 bg-cyan-400 ml-0.5 animate-pulse align-middle" />
            </p>
          </div>

          <div className="border-t border-cyan-500/25 pt-2 grid grid-cols-3 gap-2 text-center text-[9.5px]">
            <div className="p-1.5 bg-cyan-500/10 border border-cyan-500/30">
              <div className="text-cyan-400 text-sm font-bold">98.4%</div>
              <div className="text-gray-400">LINK UPTIME</div>
            </div>
            <div className="p-1.5 bg-cyan-500/10 border border-cyan-500/30">
              <div className="text-orange-400 text-sm font-bold">04</div>
              <div className="text-gray-400">ACTIVE ALERTS</div>
            </div>
            <div className="p-1.5 bg-cyan-500/10 border border-cyan-500/30">
              <div className="text-green-400 text-sm font-bold">LOCKED</div>
              <div className="text-gray-400">MESH CRYPTO</div>
            </div>
          </div>
        </div>

        {/* Center: Oblivion Circular Orbital Scope + Reveal Tiles */}
        <div className="border border-cyan-500/40 bg-[#050a10] p-3 flex flex-col justify-between min-h-0">
          <div className="flex items-center justify-between text-[10px] text-cyan-400">
            <span className="flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" /> ORBITAL THREAT VECTORS
            </span>
            <span>SELECT NODE TO INSPECT</span>
          </div>

          <svg viewBox="0 0 260 210" className="w-full flex-1 my-1 hud-fuzz-cyan">
            {[28, 56, 84].map((r) => (
              <circle key={r} cx="130" cy="105" r={r} fill="none" stroke="rgba(34,211,238,0.28)" strokeWidth="0.55" />
            ))}
            <line x1="32" y1="105" x2="228" y2="105" stroke="rgba(34,211,238,0.22)" strokeWidth="0.5" />
            <line x1="130" y1="12" x2="130" y2="198" stroke="rgba(34,211,238,0.22)" strokeWidth="0.5" />
            {THREAT_FEED.map((item, idx) => {
              const ang = (idx * 90 + 35) * (Math.PI / 180);
              const rad = 36 + idx * 14;
              const px = 130 + Math.cos(ang) * rad;
              const py = 105 + Math.sin(ang) * rad;
              const active = idx === articleIdx;
              return (
                <g key={item.id} onClick={() => setArticleIdx(idx)} className="cursor-pointer">
                  <line x1="130" y1="105" x2={px} y2={py} stroke={active ? '#22d3ee' : 'rgba(34,211,238,0.25)'} strokeWidth={active ? '0.9' : '0.45'} />
                  <circle cx={px} cy={py} r={active ? 7 : 4} fill={active ? '#22d3ee' : '#083344'} stroke="#22d3ee" strokeWidth="0.7" />
                  <text x={px + 9} y={py + 3} fill={active ? '#ffffff' : '#67e8f9'} fontSize="7" fontFamily="JetBrains Mono">
                    {item.id}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="grid grid-cols-4 gap-1.5">
            {THREAT_FEED.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setArticleIdx(idx)}
                className={`p-1.5 border text-left cursor-pointer transition-colors ${
                  idx === articleIdx
                    ? 'bg-cyan-500/20 border-cyan-400 text-white'
                    : 'bg-black/60 border-cyan-500/25 text-cyan-300/70 hover:border-cyan-400'
                }`}
              >
                <div className="text-[8.5px] font-bold">{item.id}</div>
                <div className="text-[7.5px] truncate">{item.risk}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Tile Queue & Telemetry Watch */}
        <div className="border border-cyan-500/40 bg-[#050a10] p-3 flex flex-col gap-2 min-h-0">
          <div className="text-[10px] text-cyan-400 flex items-center gap-1.5 border-b border-cyan-500/25 pb-1.5">
            <Activity className="w-3.5 h-3.5" /> INTEL QUEUE
          </div>
          <div className="flex-1 overflow-y-auto hud-scroll space-y-2">
            {THREAT_FEED.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setArticleIdx(idx)}
                className={`w-full text-left p-2.5 border cursor-pointer transition-colors space-y-1 ${
                  idx === articleIdx
                    ? 'border-cyan-400 bg-cyan-500/15'
                    : 'border-cyan-500/25 bg-black/50 hover:border-cyan-400/60'
                }`}
              >
                <div className="flex items-center justify-between text-[9px]">
                  <span className="text-cyan-300 font-bold">{item.source}</span>
                  <span className={`px-1 border ${riskClasses(item.risk)}`}>{item.risk}</span>
                </div>
                <div className="text-[10.5px] text-white font-semibold leading-snug">{item.title}</div>
                <div className="flex items-center gap-1 text-[8.5px] text-gray-400">
                  <AlertTriangle className="w-2.5 h-2.5 text-cyan-400" />
                  <span>{item.sector}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
