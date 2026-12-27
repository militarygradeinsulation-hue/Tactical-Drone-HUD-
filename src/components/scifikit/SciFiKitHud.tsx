import React, { useEffect, useState } from 'react';

type SciFiPresetKey = 'cyan' | 'magenta' | 'amber' | 'emerald';
type RadarLook = 'clean' | 'tactical' | 'crt';
type GaugeStyle = 'dial' | 'ring' | 'burst';
type ProgressStyle = 'slab' | 'cells' | 'hatch';

interface SciFiPreset {
  label: string;
  accent: string;
  secondary: string;
  danger: string;
  text: string;
  dim: string;
  bg: string;
  panel: string;
}

const SCIFI_PRESETS: Record<SciFiPresetKey, SciFiPreset> = {
  cyan: {
    label: 'AETHER CYAN',
    accent: '#00E5FF',
    secondary: '#FF2D6F',
    danger: '#FF2D6F',
    text: '#E8FDFF',
    dim: '#7FB8C4',
    bg: '#05080C',
    panel: '#081018',
  },
  magenta: {
    label: 'PULSE MAGENTA',
    accent: '#FF2D6F',
    secondary: '#00E5FF',
    danger: '#FFB020',
    text: '#FFEBF2',
    dim: '#B8768C',
    bg: '#09040A',
    panel: '#120814',
  },
  amber: {
    label: 'REACTOR AMBER',
    accent: '#FFB020',
    secondary: '#00E5FF',
    danger: '#FF3B3B',
    text: '#FFF6E0',
    dim: '#B8955A',
    bg: '#090704',
    panel: '#140F08',
  },
  emerald: {
    label: 'GHOST EMERALD',
    accent: '#28FF6E',
    secondary: '#00E5FF',
    danger: '#FF3B5C',
    text: '#E6FFF0',
    dim: '#62A87A',
    bg: '#040A06',
    panel: '#07140B',
  },
};

const GLITCH_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+-/<>';

export const SciFiKitHud: React.FC = () => {
  const [presetKey, setPresetKey] = useState<SciFiPresetKey>('cyan');
  const [radarLook, setRadarLook] = useState<RadarLook>('tactical');
  const [gaugeStyle, setGaugeStyle] = useState<GaugeStyle>('dial');
  const [progressStyle, setProgressStyle] = useState<ProgressStyle>('cells');
  const [t, setT] = useState(0);
  const [burstTick, setBurstTick] = useState(0);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setT((prev) => prev + dt);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const pal = SCIFI_PRESETS[presetKey];

  // GlitchText simulation
  const targetTitle = 'SCIFIKIT // HUD MATRIX V0.12';
  const glitchedTitle = targetTitle
    .split('')
    .map((ch, idx) => {
      if (ch === ' ') return ' ';
      const pulse = Math.sin(t * 9 + idx * 1.7 + burstTick * 3);
      if (pulse > 0.94) {
        return GLITCH_CHARS[Math.floor((t * 30 + idx * 7) % GLITCH_CHARS.length)];
      }
      return ch;
    })
    .join('');

  // Traveling border light offset
  const travelerPct = (t * 28) % 100;

  // Sparkline points
  const sparkData = Array.from({ length: 32 }, (_, i) => {
    return 0.48 + Math.sin(t * 2.8 + i * 0.42) * 0.28 + Math.cos(t * 7.5 + i * 1.1) * 0.14;
  });

  const gaugeValues = [
    { label: 'REACTOR', value: 0.78 + Math.sin(t * 1.3) * 0.12, unit: 'GW', warn: false },
    { label: 'SHIELD', value: 0.91 + Math.cos(t * 0.9) * 0.06, unit: '%', warn: false },
    { label: 'THERMAL', value: 0.84 + Math.sin(t * 2.2) * 0.13, unit: '°C', warn: true },
  ];

  const radarAngle = (t * 68) % 360;
  const contacts = [
    { id: 'TGT-01', angle: 42, dist: 0.56, hostile: true },
    { id: 'UAV-04', angle: 138, dist: 0.72, hostile: false },
    { id: 'SIG-09', angle: 245, dist: 0.42, hostile: false },
    { id: 'HST-02', angle: 312, dist: 0.82, hostile: true },
  ];

  return (
    <div
      className="w-full h-full flex flex-col overflow-hidden hud-scanlines select-none transition-colors duration-200"
      style={{ backgroundColor: pal.bg, color: pal.text }}
    >
      {/* Top SciFiKit Control Header */}
      <div
        className="shrink-0 px-2.5 py-1 flex items-center justify-between gap-3 border-b text-[10px] font-mono-hud"
        style={{ backgroundColor: pal.panel, borderColor: `${pal.accent}44` }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            onClick={() => setBurstTick((b) => b + 1)}
            className="relative font-hud font-bold tracking-[0.16em] text-[12px] cursor-pointer whitespace-nowrap"
            title="Click to trigger GlitchText RGB burst"
          >
            <span style={{ color: pal.accent, textShadow: `-1px 0 ${pal.secondary}, 1px 0 ${pal.accent}` }}>
              {glitchedTitle}
            </span>
          </div>
          <span
            className="px-1.5 py-[1px] text-[8px] border uppercase tracking-widest"
            style={{ borderColor: pal.accent, color: pal.accent, backgroundColor: `${pal.accent}18` }}
          >
            ONLINE · PULSE
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {(Object.keys(SCIFI_PRESETS) as SciFiPresetKey[]).map((key) => {
            const active = key === presetKey;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setPresetKey(key)}
                className="px-2 py-0.5 text-[8.5px] font-semibold uppercase border cursor-pointer transition-colors"
                style={{
                  borderColor: active ? SCIFI_PRESETS[key].accent : `${pal.dim}55`,
                  backgroundColor: active ? SCIFI_PRESETS[key].accent : 'transparent',
                  color: active ? '#05080C' : pal.text,
                }}
              >
                {SCIFI_PRESETS[key].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main SciFiKit Showcase Grid */}
      <div className="flex-1 min-h-0 p-2 grid grid-cols-[34fr_33fr_33fr] gap-2">
        {/* LEFT COLUMN: HoloRadar + NeonBadges + NeonButtons */}
        <div className="flex flex-col gap-2 min-h-0">
          {/* HudFrame: HoloRadar */}
          <div
            className="relative flex-1 min-h-0 border p-2 flex flex-col justify-between"
            style={{
              backgroundColor: pal.panel,
              borderColor: `${pal.accent}55`,
              clipPath: 'polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)',
            }}
          >
            {/* Orbiting Traveler Segment */}
            <div
              className="pointer-events-none absolute top-0 h-[1.5px] w-14"
              style={{
                left: `${travelerPct}%`,
                background: `linear-gradient(90deg, transparent, ${pal.accent}, transparent)`,
              }}
            />

            <div className="flex items-center justify-between text-[9px] font-mono-hud">
              <span style={{ color: pal.accent }}>HOLORADAR // {radarLook.toUpperCase()}</span>
              <div className="flex gap-1">
                {(['clean', 'tactical', 'crt'] as RadarLook[]).map((look) => (
                  <button
                    key={look}
                    type="button"
                    onClick={() => setRadarLook(look)}
                    className="px-1.5 py-[1px] text-[7.5px] uppercase border cursor-pointer"
                    style={{
                      borderColor: radarLook === look ? pal.accent : `${pal.dim}44`,
                      color: radarLook === look ? '#05080C' : pal.dim,
                      backgroundColor: radarLook === look ? pal.accent : 'transparent',
                    }}
                  >
                    {look}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 min-h-0 flex items-center justify-center py-1">
              <svg
                viewBox="0 0 220 220"
                className="w-full h-full max-h-[300px]"
                style={{ filter: `drop-shadow(0 0 2.5px ${pal.accent}88)` }}
              >
                <defs>
                  <linearGradient id="scifiSweep" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor={pal.accent} stopOpacity="0.02" />
                    <stop offset="100%" stopColor={pal.accent} stopOpacity="0.34" />
                  </linearGradient>
                </defs>
                {[30, 60, 90].map((r) => (
                  <circle
                    key={r}
                    cx="110"
                    cy="110"
                    r={r}
                    fill="none"
                    stroke={pal.dim}
                    strokeWidth="0.45"
                    strokeDasharray={radarLook === 'tactical' && r === 60 ? '3 3' : undefined}
                  />
                ))}
                <line x1="18" y1="110" x2="202" y2="110" stroke={pal.dim} strokeWidth="0.4" />
                <line x1="110" y1="18" x2="110" y2="202" stroke={pal.dim} strokeWidth="0.4" />

                {/* CRT Scanlines inside scope */}
                {radarLook === 'crt' &&
                  Array.from({ length: 18 }, (_, i) => (
                    <line key={i} x1="20" y1={24 + i * 10} x2="200" y2={24 + i * 10} stroke={pal.accent} strokeWidth="0.3" strokeOpacity="0.18" />
                  ))}

                {/* Sweep Sector */}
                {(() => {
                  const aEnd = ((radarAngle - 90) * Math.PI) / 180;
                  const aStart = ((radarAngle - 132) * Math.PI) / 180;
                  const x1 = 110 + Math.cos(aStart) * 90;
                  const y1 = 110 + Math.sin(aStart) * 90;
                  const x2 = 110 + Math.cos(aEnd) * 90;
                  const y2 = 110 + Math.sin(aEnd) * 90;
                  return (
                    <>
                      <path
                        d={`M 110,110 L ${x1.toFixed(1)},${y1.toFixed(1)} A 90,90 0 0 1 ${x2.toFixed(1)},${y2.toFixed(1)} Z`}
                        fill="url(#scifiSweep)"
                      />
                      <line x1="110" y1="110" x2={x2} y2={y2} stroke={pal.text} strokeWidth="0.65" />
                    </>
                  );
                })()}

                {/* Contacts with Ping Rings */}
                {contacts.map((c) => {
                  const rad = ((c.angle - 90) * Math.PI) / 180;
                  const px = 110 + Math.cos(rad) * c.dist * 90;
                  const py = 110 + Math.sin(rad) * c.dist * 90;
                  const delta = (radarAngle - c.angle + 360) % 360;
                  const ping = delta < 50 ? 1 - delta / 50 : 0.25;
                  const col = c.hostile ? pal.danger : pal.accent;
                  return (
                    <g key={c.id} style={{ opacity: 0.35 + ping * 0.65 }}>
                      <circle cx={px} cy={py} r={5 + ping * 4} fill="none" stroke={col} strokeWidth="0.45" />
                      <circle cx={px} cy={py} r="2" fill={col} />
                      <text x={px + 6} y={py + 2} fill={col} fontSize="6" fontFamily="JetBrains Mono">
                        {c.id}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="flex items-center justify-between text-[8px] font-mono-hud border-t pt-1" style={{ borderColor: `${pal.dim}33` }}>
              <span>SWEEP {String(Math.round(radarAngle)).padStart(3, '0')}°</span>
              <span style={{ color: pal.secondary }}>2 HOSTILE · 2 ALLY</span>
            </div>
          </div>

          {/* NeonButton Deck */}
          <div className="border p-2 shrink-0 flex flex-col gap-1.5" style={{ backgroundColor: pal.panel, borderColor: `${pal.accent}44` }}>
            <div className="text-[8.5px] font-mono-hud" style={{ color: pal.dim }}>
              NEONBUTTON // ACTION TRIGGERS
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {['OUTLINE ACT', 'SOLID LOCK', 'CHARGE BURST'].map((lbl, idx) => (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => setBurstTick((b) => b + 1)}
                  className="px-2 py-1.5 text-[8.5px] font-mono-hud font-semibold uppercase tracking-wider border cursor-pointer transition-all hover:brightness-125"
                  style={{
                    borderColor: idx === 2 ? pal.secondary : pal.accent,
                    backgroundColor: idx === 1 ? pal.accent : `${pal.accent}14`,
                    color: idx === 1 ? '#05080C' : pal.text,
                    clipPath: 'polygon(7px 0, 100% 0, 100% calc(100% - 7px), calc(100% - 7px) 100%, 0 100%, 0 7px)',
                  }}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* CENTER COLUMN: NeonGauge Dials + NeonProgress Meters */}
        <div className="flex flex-col gap-2 min-h-0">
          {/* NeonGauge Card */}
          <div className="border p-2 flex flex-col gap-2 shrink-0" style={{ backgroundColor: pal.panel, borderColor: `${pal.accent}55` }}>
            <div className="flex items-center justify-between text-[9px] font-mono-hud">
              <span style={{ color: pal.accent }}>NEONGAUGE // {gaugeStyle.toUpperCase()}</span>
              <div className="flex gap-1">
                {(['dial', 'ring', 'burst'] as GaugeStyle[]).map((gs) => (
                  <button
                    key={gs}
                    type="button"
                    onClick={() => setGaugeStyle(gs)}
                    className="px-1.5 py-[1px] text-[7.5px] uppercase border cursor-pointer"
                    style={{
                      borderColor: gaugeStyle === gs ? pal.accent : `${pal.dim}44`,
                      color: gaugeStyle === gs ? '#05080C' : pal.dim,
                      backgroundColor: gaugeStyle === gs ? pal.accent : 'transparent',
                    }}
                  >
                    {gs}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {gaugeValues.map((g) => {
                const col = g.warn ? pal.secondary : pal.accent;
                const arcLen = Math.round(g.value * 188);
                return (
                  <div key={g.label} className="border p-1.5 flex flex-col items-center" style={{ borderColor: `${pal.dim}33`, backgroundColor: pal.bg }}>
                    <svg viewBox="0 0 90 90" className="w-24 h-24" style={{ filter: `drop-shadow(0 0 2px ${col}99)` }}>
                      <circle cx="45" cy="45" r="34" fill="none" stroke={`${pal.dim}33`} strokeWidth={gaugeStyle === 'ring' ? '6' : '3'} strokeDasharray="188 250" transform="rotate(135 45 45)" />
                      {gaugeStyle === 'burst' &&
                        Array.from({ length: 18 }, (_, i) => {
                          const a = ((-225 + i * 15) * Math.PI) / 180;
                          const active = i / 17 <= g.value;
                          return (
                            <line
                              key={i}
                              x1={45 + Math.cos(a) * 28}
                              y1={45 + Math.sin(a) * 28}
                              x2={45 + Math.cos(a) * 38}
                              y2={45 + Math.sin(a) * 38}
                              stroke={active ? col : `${pal.dim}44`}
                              strokeWidth="1.2"
                            />
                          );
                        })}
                      {gaugeStyle !== 'burst' && (
                        <circle
                          cx="45"
                          cy="45"
                          r="34"
                          fill="none"
                          stroke={col}
                          strokeWidth={gaugeStyle === 'ring' ? '5' : '2.2'}
                          strokeDasharray={`${arcLen} 250`}
                          transform="rotate(135 45 45)"
                        />
                      )}
                      <text x="45" y="47" textAnchor="middle" fill={pal.text} fontSize="13" fontFamily="Chakra Petch" fontWeight="700">
                        {Math.round(g.value * 100)}
                      </text>
                      <text x="45" y="59" textAnchor="middle" fill={col} fontSize="6" fontFamily="JetBrains Mono">
                        {g.unit}
                      </text>
                    </svg>
                    <div className="text-[8px] font-mono-hud mt-0.5" style={{ color: pal.dim }}>
                      [{g.label}]
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* NeonProgress Data Bars */}
          <div className="flex-1 min-h-0 border p-2 flex flex-col justify-between" style={{ backgroundColor: pal.panel, borderColor: `${pal.accent}55` }}>
            <div className="flex items-center justify-between text-[9px] font-mono-hud">
              <span style={{ color: pal.accent }}>NEONPROGRESS // {progressStyle.toUpperCase()}</span>
              <div className="flex gap-1">
                {(['slab', 'cells', 'hatch'] as ProgressStyle[]).map((ps) => (
                  <button
                    key={ps}
                    type="button"
                    onClick={() => setProgressStyle(ps)}
                    className="px-1.5 py-[1px] text-[7.5px] uppercase border cursor-pointer"
                    style={{
                      borderColor: progressStyle === ps ? pal.accent : `${pal.dim}44`,
                      color: progressStyle === ps ? '#05080C' : pal.dim,
                      backgroundColor: progressStyle === ps ? pal.accent : 'transparent',
                    }}
                  >
                    {ps}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 flex flex-col justify-around py-1">
              {[
                { name: 'CORE BUS', val: 0.86 + Math.sin(t * 1.4) * 0.08, warn: false },
                { name: 'FLUX CAPACITOR', val: 0.64 + Math.cos(t * 1.9) * 0.14, warn: false },
                { name: 'ION THRUSTER', val: 0.91 + Math.sin(t * 2.3) * 0.07, warn: true },
                { name: 'UPLINK CRYPT', val: 0.52 + Math.cos(t * 1.1) * 0.12, warn: false },
              ].map((bar) => {
                const col = bar.warn ? pal.secondary : pal.accent;
                const pct = Math.min(99, Math.max(10, Math.round(bar.val * 100)));
                return (
                  <div key={bar.name} className="space-y-1">
                    <div className="flex justify-between text-[8px] font-mono-hud">
                      <span>[ {bar.name} ]</span>
                      <span style={{ color: col }}>{pct}%</span>
                    </div>
                    <div className="h-3 border px-0.5 flex items-center" style={{ borderColor: `${pal.dim}55`, backgroundColor: pal.bg }}>
                      {progressStyle === 'cells' ? (
                        <div className="w-full h-1.5 grid grid-cols-16 gap-[2px]">
                          {Array.from({ length: 16 }, (_, ci) => (
                            <div
                              key={ci}
                              style={{
                                backgroundColor: ci / 16 < bar.val ? col : `${pal.dim}22`,
                              }}
                            />
                          ))}
                        </div>
                      ) : (
                        <div
                          className="h-1.5 transition-all duration-100"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: col,
                            backgroundImage:
                              progressStyle === 'hatch'
                                ? 'repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(0,0,0,0.45) 4px, rgba(0,0,0,0.45) 8px)'
                                : undefined,
                          }}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: SparklineHud + SciFiCards + NeonAlert */}
        <div className="flex flex-col gap-2 min-h-0">
          {/* SparklineHud Telemetry Graph */}
          <div className="flex-1 min-h-0 border p-2 flex flex-col justify-between" style={{ backgroundColor: pal.panel, borderColor: `${pal.accent}55` }}>
            <div className="flex items-center justify-between text-[9px] font-mono-hud">
              <span style={{ color: pal.accent }}>SPARKLINE HUD // TELEMETRY</span>
              <span>{(sparkData[sparkData.length - 1] * 100).toFixed(1)} HZ</span>
            </div>
            <svg viewBox="0 0 260 110" preserveAspectRatio="none" className="w-full flex-1 my-1" style={{ filter: `drop-shadow(0 0 2px ${pal.accent}88)` }}>
              {[25, 55, 85].map((y) => (
                <line key={y} x1="0" y1={y} x2="260" y2={y} stroke={`${pal.dim}44`} strokeWidth="0.45" />
              ))}
              {/* Warning Threshold */}
              <line x1="0" y1="22" x2="260" y2="22" stroke={pal.danger} strokeWidth="0.5" strokeDasharray="3 3" />
              {(() => {
                const pts = sparkData
                  .map((v, i) => `${((i / (sparkData.length - 1)) * 260).toFixed(1)},${(100 - v * 88).toFixed(1)}`)
                  .join(' ');
                const lastY = 100 - sparkData[sparkData.length - 1] * 88;
                return (
                  <>
                    <polygon points={`0,110 ${pts} 260,110`} fill={pal.accent} fillOpacity="0.14" />
                    <polyline points={pts} fill="none" stroke={pal.accent} strokeWidth="0.65" />
                    <circle cx="258" cy={lastY} r="3" fill={pal.text} stroke={pal.accent} strokeWidth="1" />
                  </>
                );
              })()}
            </svg>
          </div>

          {/* NeonAlert Notification Deck */}
          <div className="border p-2 space-y-1.5 shrink-0" style={{ backgroundColor: pal.panel, borderColor: `${pal.accent}44` }}>
            <div className="text-[8.5px] font-mono-hud" style={{ color: pal.dim }}>
              NEONALERT // SEVERITY CHANNELS
            </div>
            {[
              { sev: 'DANGER', msg: 'SECTOR 07 SHIELD HARMONICS UNSTABLE', col: pal.danger },
              { sev: 'WARNING', msg: 'THERMAL LOAD EXCEEDING 84% NOMINAL', col: '#FFB020' },
              { sev: 'INFO', msg: 'QUANTUM TELEMETRY STREAM CALIBRATED', col: pal.accent },
            ].map((a) => (
              <div
                key={a.sev}
                className="flex items-center justify-between gap-2 px-2 py-1.5 border text-[8.5px] font-mono-hud"
                style={{
                  borderColor: a.col,
                  backgroundColor: `${a.col}14`,
                  borderLeftWidth: '4px',
                }}
              >
                <div className="truncate">
                  <span className="font-bold mr-1.5" style={{ color: a.col }}>
                    [{a.sev}]
                  </span>
                  <span>{a.msg}</span>
                </div>
                <span style={{ color: a.col }}>&gt;&gt;&gt;</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
