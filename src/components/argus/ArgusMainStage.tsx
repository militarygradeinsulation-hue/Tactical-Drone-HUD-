import React, { useMemo } from 'react';
import { ArgusStageMode, ArgusTelemetryFrame } from '../../types/telemetry';
import { HudPanel } from '../HudPanel';

interface Props {
  frame: ArgusTelemetryFrame;
  onChangeStageMode: (mode: ArgusStageMode) => void;
}

// Precompute 240 Fibonacci-sphere points for crisp 3D rotating point-cloud globe
const SPHERE_POINTS = Array.from({ length: 240 }, (_, i) => {
  const phi = Math.acos(1 - (2 * (i + 0.5)) / 240);
  const theta = Math.PI * (1 + Math.sqrt(5)) * i;
  return {
    x: Math.sin(phi) * Math.cos(theta),
    y: Math.cos(phi),
    z: Math.sin(phi) * Math.sin(theta),
  };
});

const THERMAL_CLUSTERS = [
  { cx: 14, cy: 9, r: 4.5, peak: 1.0 },
  { cx: 6, cy: 11, r: 3.2, peak: 0.72 },
  { cx: 11, cy: 4, r: 2.6, peak: 0.85 },
  { cx: 17, cy: 14, r: 3.0, peak: 0.68 },
  { cx: 11, cy: 17, r: 2.8, peak: 0.82 },
  { cx: 4, cy: 15, r: 2.2, peak: 0.78 },
  { cx: 15, cy: 18, r: 2.5, peak: 0.75 },
];

export const ArgusMainStage: React.FC<Props> = ({ frame, onChangeStageMode }) => {
  const rotY = frame.timeSec * 0.42;
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);

  const projectedGlobePts = useMemo(() => {
    return SPHERE_POINTS.map((p, idx) => {
      const rx = p.x * cosY + p.z * sinY;
      const rz = -p.x * sinY + p.z * cosY;
      const ry = p.y;
      const sx = 150 + rx * 98;
      const sy = 136 + ry * 98;
      const depth = (rz + 1) * 0.5;
      return { idx, sx, sy, depth, rz };
    }).sort((a, b) => a.rz - b.rz);
  }, [cosY, sinY]);

  const satAngle = frame.timeSec * 0.75;
  const satX = 150 + Math.cos(satAngle) * 114;
  const satY = 136 + Math.sin(satAngle) * 44;

  const lockX = 150 + Math.sin(frame.timeSec * 0.42) * 34;
  const lockY = 136 + Math.cos(frame.timeSec * 0.31) * 20;

  return (
    <div className="grid grid-cols-[76px_1fr_98px] gap-1.5 min-h-0 h-full">
      {/* Left Source Trace Vertical Spine */}
      <HudPanel title="SOURCE" rightMeta="ARG-01" className="h-full">
        <div className="flex-1 min-h-0 flex flex-col justify-between">
          <div>
            <div className="text-[14px] leading-none font-hud font-semibold text-[#f2ded6] tabular-nums">
              {frame.sourceMetric}
            </div>
            <div className="text-[6.5px] font-mono-hud text-[#9e533e] mt-0.5 tabular-nums">
              1250 / 1280
            </div>
          </div>

          {/* Vertical Dotted Trace Lanes */}
          <div className="flex-1 min-h-0 my-1 flex items-stretch gap-1 border-y border-[#2a1612] py-1">
            <div className="flex-1 grid grid-cols-5 gap-1 px-0.5">
              {[0, 1, 2, 3, 4].map((col) => {
                const dotY = Math.round(
                  ((Math.sin(frame.timeSec * 1.4 + col * 1.3) + 1) * 0.5) * 14
                );
                return (
                  <div key={col} className="flex flex-col justify-between items-center">
                    {Array.from({ length: 16 }, (_, r) => {
                      const isMarker = r === dotY;
                      return (
                        <span
                          key={r}
                          className={`w-1 h-1 rounded-full ${
                            isMarker ? 'bg-[#f2ded6] scale-125' : 'bg-[#6e2d1e]'
                          }`}
                        />
                      );
                    })}
                  </div>
                );
              })}
            </div>
            <div className="w-6 flex flex-col justify-between text-[6px] font-mono-hud text-[#7a3f2f] tabular-nums text-right">
              <span>0.91</span>
              <span>0.74</span>
              <span>0.58</span>
              <span>0.42</span>
              <span>0.19</span>
            </div>
          </div>

          <div className="text-[6.5px] font-mono-hud tabular-nums">
            <div className="flex justify-between text-[#c25b3e]">
              <span>LOAD</span>
              <span>{frame.convergenceLoad}%</span>
            </div>
            <div className="h-1 bg-[#1c0e0b] mt-0.5">
              <div className="h-full bg-[#e8512b]" style={{ width: `${frame.convergenceLoad}%` }} />
            </div>
          </div>
        </div>
      </HudPanel>

      {/* Main Convergence Center Stage */}
      <HudPanel
        title="ARGUS // CONVERGENCE SCANNER"
        rightMeta={
          <div className="flex items-center gap-1">
            {(['auto', 'globe', 'thermal', 'blocks'] as ArgusStageMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onChangeStageMode(m)}
                className={`px-1 py-[1px] text-[6.5px] uppercase border cursor-pointer transition-colors ${
                  frame.stageMode === m
                    ? 'bg-[#e8512b] border-[#e8512b] text-[#090504] font-bold'
                    : 'bg-transparent border-[#3a1d16] text-[#a35540] hover:border-[#e8512b]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        }
        className="h-full"
      >
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-1.5">
          {/* Upper Primary Visualizer */}
          <div className="relative flex-1 min-h-0 bg-[#0b0605] border border-[#2a1612] overflow-hidden">
            {frame.activeStage === 'globe' && (
              <svg viewBox="0 0 300 272" className="w-full h-full">
                {/* Outer Azimuth Bezel */}
                <circle cx="150" cy="136" r="122" fill="none" stroke="#301812" strokeWidth="0.8" />
                <circle cx="150" cy="136" r="112" fill="none" stroke="#472219" strokeWidth="0.6" strokeDasharray="2 3" />
                {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
                  const rad = ((deg - 90) * Math.PI) / 180;
                  return (
                    <text
                      key={deg}
                      x={150 + Math.cos(rad) * 129}
                      y={136 + Math.sin(rad) * 129 + 2}
                      textAnchor="middle"
                      fill="#73392b"
                      fontSize="6"
                      fontFamily="JetBrains Mono"
                    >
                      {String(deg).padStart(3, '0')}
                    </text>
                  );
                })}

                {/* Tilted Orbital Ellipses */}
                <ellipse
                  cx="150"
                  cy="136"
                  rx="114"
                  ry="44"
                  fill="none"
                  stroke="#9c543e"
                  strokeWidth="0.45"
                  className="hud-fuzz-crimson"
                  transform={`rotate(${(-18 + Math.sin(frame.timeSec * 19) * 0.25).toFixed(2)} 150 136)`}
                />
                <ellipse
                  cx="150"
                  cy="136"
                  rx="114"
                  ry="40"
                  fill="none"
                  stroke="#663225"
                  strokeWidth="0.4"
                  transform={`rotate(${(28 + Math.cos(frame.timeSec * 23) * 0.25).toFixed(2)} 150 136)`}
                />

                {/* Latitude Wireframe Rings */}
                {[-64, -32, 0, 32, 64].map((dy) => {
                  const rx = Math.sqrt(Math.max(1, 98 * 98 - dy * dy));
                  return (
                    <ellipse
                      key={dy}
                      cx="150"
                      cy={136 + dy}
                      rx={rx}
                      ry={rx * 0.22}
                      fill="none"
                      stroke="#472017"
                      strokeWidth="0.4"
                    />
                  );
                })}

                {/* 3D Point-Cloud Sphere Dots */}
                {projectedGlobePts.map((pt) => (
                  <circle
                    key={pt.idx}
                    cx={pt.sx}
                    cy={pt.sy}
                    r={0.8 + pt.depth * 1.1}
                    fill={pt.depth > 0.72 ? '#ff724c' : '#9c3620'}
                    fillOpacity={0.22 + pt.depth * 0.72}
                  />
                ))}

                {/* Orbiting Satellite Beacon */}
                <circle cx={satX} cy={satY} r="3" fill="#b7e2f2" />
                <circle cx={satX} cy={satY} r="6" fill="none" stroke="#b7e2f2" strokeWidth="0.6" strokeOpacity="0.6" />

                {/* Locked Point-Of-Origin Callout */}
                <g>
                  <circle cx={lockX} cy={lockY} r="7" fill="none" stroke="#e8c68e" strokeWidth="0.8" />
                  <circle cx={lockX} cy={lockY} r="2" fill="#e8512b" />
                  <polyline
                    points={`${lockX},${lockY} ${lockX + 18},${lockY - 18} ${lockX + 32},${lockY - 18}`}
                    fill="none"
                    stroke="#e8c68e"
                    strokeWidth="0.8"
                  />
                  <rect
                    x={lockX + 32}
                    y={lockY - 34}
                    width="82"
                    height="26"
                    fill="#0d0706"
                    fillOpacity="0.92"
                    stroke="#b38856"
                    strokeWidth="0.8"
                  />
                  <text x={lockX + 37} y={lockY - 25} fill="#9c6a4a" fontSize="5.5" fontFamily="JetBrains Mono">
                    POINT OF ORIGIN
                  </text>
                  <text x={lockX + 37} y={lockY - 17} fill="#f2ded6" fontSize="7" fontFamily="JetBrains Mono" fontWeight="600">
                    {frame.selectedCandidate}
                  </text>
                  <text x={lockX + 37} y={lockY - 10.5} fill="#e8c68e" fontSize="5.5" fontFamily="JetBrains Mono">
                    101.4  B943.2
                  </text>
                </g>
              </svg>
            )}

            {frame.activeStage === 'thermal' && (
              <svg viewBox="0 0 240 220" className="w-full h-full">
                {/* 24x22 Thermal Heatmap Grid */}
                {Array.from({ length: 22 }, (_, r) =>
                  Array.from({ length: 24 }, (_, c) => {
                    let heat = 0.04;
                    for (const cl of THERMAL_CLUSTERS) {
                      const d = Math.hypot(c - cl.cx, r - cl.cy);
                      heat = Math.max(heat, cl.peak * Math.exp(-(d * d) / (cl.r * cl.r * 0.6)));
                    }
                    const pulse = 0.88 + Math.sin(frame.timeSec * 2.4 + c * 0.4 + r * 0.3) * 0.12;
                    const v = Math.min(1, heat * pulse);
                    return (
                      <rect
                        key={`${r}-${c}`}
                        x={c * 10 + 0.5}
                        y={r * 10 + 0.5}
                        width="9"
                        height="9"
                        fill={v > 0.72 ? '#e88b5a' : v > 0.35 ? '#d94826' : '#3a150e'}
                        fillOpacity={Math.max(0.15, v)}
                      />
                    );
                  })
                )}

                {/* Network Link Edges Between Clusters */}
                <g stroke="#e8a67d" strokeWidth="0.6" strokeOpacity="0.65">
                  <line x1="145" y1="95" x2="65" y2="115" />
                  <line x1="145" y1="95" x2="115" y2="45" />
                  <line x1="145" y1="95" x2="175" y2="145" />
                  <line x1="145" y1="95" x2="115" y2="175" />
                  <line x1="145" y1="95" x2="45" y2="155" />
                  <line x1="115" y1="175" x2="155" y2="185" />
                </g>

                {/* Target Crosshair Reticle */}
                <g transform="translate(145, 95)">
                  <rect x="-15" y="-15" width="30" height="30" fill="none" stroke="#f2ded6" strokeWidth="0.9" />
                  <circle cx="0" cy="0" r="3" fill="#f2ded6" />
                </g>
              </svg>
            )}

            {frame.activeStage === 'blocks' && (
              <svg viewBox="0 0 210 210" className="w-full h-full">
                {Array.from({ length: 7 }, (_, r) =>
                  Array.from({ length: 7 }, (_, c) => {
                    const wave =
                      Math.sin(c * 0.7 + frame.timeSec * 1.6) *
                      Math.cos(r * 0.6 - frame.timeSec * 1.1);
                    const intensity = Math.max(0.08, (wave + 1) * 0.48);
                    const isHot = intensity > 0.68;
                    return (
                      <rect
                        key={`${r}-${c}`}
                        x={c * 30 + 1}
                        y={r * 30 + 1}
                        width="28"
                        height="28"
                        fill={isHot ? '#e85831' : '#5e1e12'}
                        fillOpacity={intensity}
                        stroke="#2b120d"
                        strokeWidth="0.6"
                      />
                    );
                  })
                )}
                {/* Moving Target Lock Box */}
                <g transform={`translate(${frame.activeCursorX * 30}, ${frame.activeCursorY * 30})`}>
                  <rect x="2" y="2" width="26" height="26" fill="none" stroke="#f2ded6" strokeWidth="1" />
                  <circle cx="15" cy="15" r="2.2" fill="#e8c68e" />
                </g>
              </svg>
            )}
          </div>

          {/* Lower Sub-Strip inside Main Stage */}
          {frame.activeStage === 'globe' ? (
            <div className="h-[68px] grid grid-cols-2 gap-1.5 shrink-0">
              {/* Thermal Density Heat Grid */}
              <div className="border border-[#2a1612] bg-[#0b0605] p-1 flex flex-col justify-between">
                <div className="flex justify-between text-[6.5px] font-mono-hud text-[#9e533e]">
                  <span>THERMAL DENSITY</span>
                  <span>SENSOR GRID</span>
                </div>
                <svg viewBox="0 0 140 44" preserveAspectRatio="none" className="w-full flex-1 mt-0.5">
                  {Array.from({ length: 6 }, (_, r) =>
                    Array.from({ length: 18 }, (_, c) => {
                      const d1 = Math.hypot(c - 4, r - 3);
                      const d2 = Math.hypot(c - 12, r - 2);
                      const v = Math.max(
                        Math.exp(-d1 * d1 * 0.18),
                        Math.exp(-d2 * d2 * 0.25)
                      ) * (0.85 + Math.sin(frame.timeSec * 2 + c) * 0.15);
                      return (
                        <rect
                          key={`${r}-${c}`}
                          x={c * 7.7}
                          y={r * 7.2}
                          width="6.5"
                          height="6"
                          fill={v > 0.65 ? '#f0a875' : '#e8512b'}
                          fillOpacity={Math.max(0.1, v)}
                        />
                      );
                    })
                  )}
                </svg>
              </div>

              {/* 15-Bar Crimson Histogram */}
              <div className="border border-[#2a1612] bg-[#0b0605] p-1 flex flex-col justify-between">
                <div className="flex justify-between text-[6.5px] font-mono-hud text-[#9e533e]">
                  <span>CLUSTER DIST</span>
                  <span>PEAK 94.2</span>
                </div>
                <div className="flex-1 flex items-end gap-[2px] pt-1">
                  {Array.from({ length: 15 }, (_, i) => {
                    const h = Math.round(
                      25 + Math.abs(Math.sin(i * 0.7 + frame.timeSec * 1.4)) * 70
                    );
                    return (
                      <div
                        key={i}
                        className="flex-1 bg-[#d94423] transition-all duration-150"
                        style={{ height: `${h}%` }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            /* Dual Raw Phase Curves (Modes B & C) */
            <div className="h-[68px] border border-[#2a1612] bg-[#0b0605] p-1 flex flex-col justify-between shrink-0">
              <div className="flex justify-between text-[6.5px] font-mono-hud text-[#9e533e]">
                <span>CONVERGENCE PHASE INTERSECT</span>
                <span className="tabular-nums">000 — 400 Hz</span>
              </div>
              <svg viewBox="0 0 320 42" preserveAspectRatio="none" className="w-full flex-1 hud-fuzz-crimson">
                {(() => {
                  const pts1: string[] = [];
                  const pts2: string[] = [];
                  for (let i = 0; i <= 48; i++) {
                    const x = (i / 48) * 320;
                    const t = i / 48;
                    const j1 = Math.sin(frame.timeSec * 37 + i * 2.7) * 1.15 + Math.cos(frame.timeSec * 53 + i * 4.1) * 0.7;
                    const j2 = Math.cos(frame.timeSec * 41 + i * 3.1) * 1.05 + Math.sin(frame.timeSec * 49 + i * 3.7) * 0.65;
                    const y1 = 36 - Math.sin(t * Math.PI * 0.9) * (24 + Math.sin(frame.timeSec * 1.8) * 5) - t * 14 + j1;
                    const y2 = 34 - Math.sin(t * Math.PI * 1.1) * (14 + Math.cos(frame.timeSec * 1.5) * 4) + t * 4 + j2;
                    pts1.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)},${Math.max(2, Math.min(40, y1)).toFixed(1)}`);
                    pts2.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)},${Math.max(2, Math.min(40, y2)).toFixed(1)}`);
                  }
                  const d1 = pts1.join(' ');
                  const d2 = pts2.join(' ');
                  const cxLine = ((frame.timeSec * 42) % 300) + 10;
                  return (
                    <>
                      <path d={d1} fill="none" stroke="#e8512b" strokeWidth="1.5" strokeOpacity="0.18" />
                      <path d={d1} fill="none" stroke="#e8512b" strokeWidth="0.55" />
                      <path d={d2} fill="none" stroke="#e8c68e" strokeWidth="0.5" strokeOpacity="0.88" />
                      <line
                        x1={cxLine}
                        y1="0"
                        x2={cxLine}
                        y2="42"
                        stroke="#f2ded6"
                        strokeWidth="0.45"
                        strokeOpacity="0.65"
                      />
                    </>
                  );
                })()}
              </svg>
            </div>
          )}
        </div>
      </HudPanel>

      {/* Right Convergence Status Column */}
      <HudPanel title="STATUS" rightMeta="ARG-03" className="h-full">
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-1.5">
          {/* Countdown Digital Box */}
          <div className="bg-[#1b0b08] border border-[#4f2116] p-1.5 text-center">
            <div className="text-[6px] font-mono-hud text-[#b85a40] uppercase tracking-wider">
              TIME TO CONVERGENCE
            </div>
            <div className="text-[20px] leading-tight font-mono-hud font-bold text-[#e8512b] tabular-nums tracking-wider">
              {frame.countdownStr}
              <span className="text-[9px] text-[#9c452f] ml-0.5">-{frame.countdownSub}</span>
            </div>
          </div>

          {/* Phase & Candidates */}
          <div className="space-y-1.5 border-b border-[#2a1612] pb-1.5">
            <div>
              <div className="text-[6.5px] font-mono-hud text-[#8f4936]">PHASE</div>
              <div className="text-[12px] leading-none font-hud font-bold text-[#e8512b] tracking-wider">
                {frame.phaseLabel}
              </div>
            </div>
            <div>
              <div className="text-[6.5px] font-mono-hud text-[#8f4936]">CANDIDATES</div>
              <div className="text-[14px] leading-none font-hud font-semibold text-[#f2ded6] tabular-nums">
                {frame.candidatesCount}
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[6.5px] font-mono-hud text-[#8f4936]">
                <span>CONFIDENCE</span>
                <span className="text-[#e8c68e] tabular-nums">{frame.confidence}</span>
              </div>
              <div className="h-1 bg-[#1e0f0c] mt-0.5">
                <div
                  className="h-full bg-[#e8c68e]"
                  style={{ width: `${Math.round(frame.confidence * 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Target Vector & Coordinates */}
          <div className="text-[7px] font-mono-hud tabular-nums space-y-1">
            <div className="text-[#8f4936] text-[6.5px]">TARGET VECTOR</div>
            <div className="text-[#e8c68e]">N21.6  E043.2</div>
            <div className="space-y-[2px] text-[#9c5a47]">
              <div className="flex justify-between">
                <span>RX-7731</span>
                <span className="text-[#f2ded6]">0.99</span>
              </div>
              <div className="flex justify-between">
                <span>RX-2790</span>
                <span>0.81</span>
              </div>
              <div className="flex justify-between">
                <span>RX-6558</span>
                <span>0.74</span>
              </div>
            </div>
          </div>

          {/* 6x6 Mini Pulsing Dot Matrix */}
          <div className="border-t border-[#2a1612] pt-1">
            <div className="grid grid-cols-6 gap-[3px] p-1 bg-[#0b0605] border border-[#24120e]">
              {Array.from({ length: 36 }, (_, i) => {
                const hot = (i + Math.floor(frame.timeSec * 3)) % 7 === 0 || i === 14 || i === 21;
                return (
                  <div
                    key={i}
                    className={`aspect-square rounded-full ${
                      hot ? 'bg-[#e8512b]' : 'bg-[#3d1b13]'
                    }`}
                  />
                );
              })}
            </div>
            <div className="flex justify-between text-[6.5px] font-mono-hud text-[#8f4936] mt-1 tabular-nums">
              <span>2.894</span>
              <span>1.288</span>
            </div>
          </div>
        </div>
      </HudPanel>
    </div>
  );
};
