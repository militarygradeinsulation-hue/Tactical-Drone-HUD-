import React from 'react';
import { ArgusTelemetryFrame } from '../../types/telemetry';
import { HudPanel } from '../HudPanel';

interface Props {
  frame: ArgusTelemetryFrame;
  onSelectCandidate: (id: string) => void;
}

const CANDIDATES = ['RX-7731-0049', 'RX-2790-4110', 'RX-6558-9124', 'RX-1575-5531'];

export const ArgusMiddleCluster: React.FC<Props> = ({ frame, onSelectCandidate }) => {
  const depthPct = Math.round(52 + Math.sin(frame.timeSec * 0.7) * 28);

  // Hex lattice cells for isometric hexagonal cube (Stage Mode: blocks)
  const hexCells: Array<{ q: number; r: number }> = [];
  for (let q = -3; q <= 3; q++) {
    for (let r = Math.max(-3, -q - 3); r <= Math.min(3, -q + 3); r++) {
      hexCells.push({ q, r });
    }
  }

  return (
    <div className="grid grid-cols-[64px_1fr] gap-1.5 min-h-0 h-full">
      {/* Narrow Vertical Spine: Vector Cluster + Depth Bar + Scatter */}
      <div className="flex flex-col gap-1.5 min-h-0 h-full">
        <HudPanel title="VECTOR" className="h-[24%] min-h-0">
          <svg viewBox="0 0 60 60" className="w-full h-full">
            <line x1="6" y1="6" x2="52" y2="52" stroke="#e8512b" strokeWidth="0.9" />
            {Array.from({ length: 14 }, (_, i) => {
              const x = 10 + ((i * 19) % 42);
              const y = 10 + ((i * 29) % 42);
              return <circle key={i} cx={x} cy={y} r="1.4" fill={i % 3 === 0 ? '#f2ded6' : '#d94826'} />;
            })}
          </svg>
        </HudPanel>

        <HudPanel title="DEPTH" className="flex-1 min-h-0">
          <div className="flex-1 min-h-0 flex flex-col justify-between items-center">
            <div className="text-[9px] font-mono-hud text-[#f2ded6] tabular-nums">1950.9</div>
            <div className="flex-1 w-full flex items-stretch gap-1 my-1">
              <div className="w-3 bg-[#1c0d09] border border-[#3d1c14] flex flex-col justify-end">
                <div className="w-full bg-[#e8512b] transition-all duration-150" style={{ height: `${depthPct}%` }} />
              </div>
              <div className="flex-1 flex flex-col justify-between text-[5.5px] font-mono-hud text-[#7a3f2f] tabular-nums">
                <span>1200</span>
                <span>900</span>
                <span>600</span>
                <span>300</span>
                <span>000</span>
              </div>
            </div>
            <div className="text-[6px] font-mono-hud text-[#9e533e]">SYNC</div>
          </div>
        </HudPanel>

        <HudPanel title="CLOUD" className="h-[18%] min-h-0">
          <svg viewBox="0 0 60 40" className="w-full h-full">
            {Array.from({ length: 18 }, (_, i) => (
              <circle
                key={i}
                cx={8 + ((i * 13 + Math.floor(frame.timeSec * 3)) % 44)}
                cy={6 + ((i * 17) % 28)}
                r="1"
                fill="#e8512b"
              />
            ))}
          </svg>
        </HudPanel>
      </div>

      {/* Main Middle Intelligence Grid */}
      <div className="grid grid-rows-[30fr_70fr] gap-1.5 min-h-0 h-full">
        {/* Top Row: Collision Space / Hex Cube + Signal Falloff */}
        <div className="grid grid-cols-[1.15fr_0.85fr] gap-1.5 min-h-0">
          <HudPanel
            title={
              frame.activeStage === 'blocks'
                ? 'HEXAGONAL LATTICE'
                : frame.activeStage === 'thermal'
                  ? 'CRYSTAL GEOMETRY'
                  : 'COLLISION SPACE'
            }
            rightMeta="ARG-04"
            className="h-full"
          >
            <div className="flex-1 min-h-0 flex items-center justify-center">
              {frame.activeStage === 'blocks' ? (
                <svg viewBox="0 0 120 110" className="w-full h-full max-h-[115px]">
                  {hexCells.map(({ q, r }, idx) => {
                    const size = 6.2;
                    const x = 60 + size * Math.sqrt(3) * (q + r / 2);
                    const y = 55 + size * 1.5 * r;
                    const pulse = Math.sin(frame.timeSec * 2.4 + q * 0.8 + r * 0.6);
                    const fill =
                      pulse > 0.45 ? '#f0a875' : pulse > -0.1 ? '#d94826' : '#5e1d12';
                    const pts = Array.from({ length: 6 }, (_, k) => {
                      const a = ((60 * k - 30) * Math.PI) / 180;
                      return `${(x + (size - 0.5) * Math.cos(a)).toFixed(1)},${(y + (size - 0.5) * Math.sin(a)).toFixed(1)}`;
                    }).join(' ');
                    return <polygon key={idx} points={pts} fill={fill} stroke="#140907" strokeWidth="0.6" />;
                  })}
                </svg>
              ) : frame.activeStage === 'thermal' ? (
                <svg viewBox="0 0 120 110" className="w-full h-full max-h-[115px]">
                  <g transform={`rotate(${(frame.timeSec * 18) % 360}, 60, 55)`}>
                    <polygon points="60,12 98,34 98,76 60,98 22,76 22,34" fill="#9ec6d9" fillOpacity="0.18" stroke="#9ec6d9" strokeWidth="0.9" />
                    <polygon points="60,22 86,55 60,88 34,55" fill="#9ec6d9" fillOpacity="0.28" stroke="#f2ded6" strokeWidth="0.8" />
                    <line x1="22" y1="34" x2="98" y2="76" stroke="#e8512b" strokeWidth="0.7" />
                    <line x1="98" y1="34" x2="22" y2="76" stroke="#e8512b" strokeWidth="0.7" />
                  </g>
                </svg>
              ) : (
                <svg viewBox="0 0 120 110" className="w-full h-full max-h-[115px] hud-fuzz-crimson">
                  <line x1="60" y1="8" x2="60" y2="102" stroke="#361810" strokeWidth="0.45" />
                  <line x1="12" y1="55" x2="108" y2="55" stroke="#361810" strokeWidth="0.45" />
                  {Array.from({ length: 34 }, (_, i) => {
                    const ang = i * 0.7 + frame.timeSec * 0.6;
                    const rad = 8 + ((i * 11) % 38);
                    const px = 60 + Math.cos(ang) * rad;
                    const py = 55 + Math.sin(ang) * rad;
                    return (
                      <circle
                        key={i}
                        cx={px}
                        cy={py}
                        r={i % 5 === 0 ? 1.5 : 0.95}
                        fill={i % 4 === 0 ? '#e8c68e' : '#e8512b'}
                      />
                    );
                  })}
                  <line x1="60" y1="55" x2={60 + Math.sin(frame.timeSec) * 38 + Math.cos(frame.timeSec * 37) * 0.7} y2={55 - Math.cos(frame.timeSec) * 38 + Math.sin(frame.timeSec * 41) * 0.7} stroke="#e8512b" strokeWidth="0.6" />
                </svg>
              )}
            </div>
          </HudPanel>

          <HudPanel title="FALLOFF" rightMeta="ARG-05" className="h-full">
            <div className="flex-1 min-h-0 flex flex-col justify-between">
              <div className="flex-1 flex items-end gap-[2px] border-b border-[#2a1612] pb-1">
                {[92, 68, 52, 44, 38, 34, 48, 28, 22].map((val, i) => {
                  const h = Math.round(val + Math.sin(frame.timeSec * 2 + i) * 5);
                  return (
                    <div
                      key={i}
                      className={`flex-1 ${i === 6 ? 'bg-[#e8c68e]' : 'bg-[#d94826]'}`}
                      style={{ height: `${h}%` }}
                    />
                  );
                })}
              </div>
              <div className="flex justify-between text-[6.5px] font-mono-hud text-[#9e533e] pt-1 tabular-nums">
                <span>IDX {frame.falloffIndex}</span>
                <span className="text-[#f2ded6]">2816</span>
              </div>
            </div>
          </HudPanel>
        </div>

        {/* Bottom Split: Orbital/Biometric/Polar Left + Terminal/Orders Right */}
        <div className="grid grid-cols-[0.82fr_1.18fr] gap-1.5 min-h-0">
          {/* Left Column: Gyro Rings + Dual Biometric + Polar Plot */}
          <div className="flex flex-col gap-1.5 min-h-0">
            <HudPanel title="ORBITAL GYRO" rightMeta="3-AX" className="h-[30%] min-h-0">
              <div className="flex-1 min-h-0 flex items-center justify-center">
                <svg viewBox="0 0 100 68" className="w-full h-full hud-fuzz-crimson">
                  {[0, 48, -48].map((deg, idx) => (
                    <ellipse
                      key={idx}
                      cx="50"
                      cy="34"
                      rx="36"
                      ry="14"
                      fill="none"
                      stroke={idx === 0 ? '#e8512b' : '#9c4c38'}
                      strokeWidth="0.5"
                      transform={`rotate(${deg + frame.timeSec * (idx + 1) * 14 + Math.sin(frame.timeSec * 33 + idx) * 0.4}, 50, 34)`}
                    />
                  ))}
                  <circle cx="50" cy="34" r="2" fill="#f2ded6" />
                </svg>
              </div>
            </HudPanel>

            <HudPanel title="BIOMETRIC SCAN" rightMeta="DUAL" className="h-[32%] min-h-0">
              <div className="flex-1 min-h-0 grid grid-cols-2 gap-1 items-center">
                {/* Left Crimson Structural Scan */}
                <svg viewBox="0 0 56 58" className="w-full h-full hud-fuzz-crimson">
                  <path
                    d="M28,12 C20,4 8,10 10,24 C12,38 28,50 28,50 C28,50 44,38 46,24 C48,10 36,4 28,12 Z"
                    fill="#e8512b"
                    fillOpacity="0.14"
                    stroke="#e8512b"
                    strokeWidth="0.5"
                  />
                  <path d="M18,22 L28,16 L38,22 L28,38 Z" fill="none" stroke="#f0a875" strokeWidth="0.4" />
                </svg>
                {/* Right Ice-Blue Structural Scan */}
                <svg viewBox="0 0 56 58" className="w-full h-full hud-fuzz-cyan">
                  <path
                    d="M28,12 C20,4 8,10 10,24 C12,38 28,50 28,50 C28,50 44,38 46,24 C48,10 36,4 28,12 Z"
                    fill="#76d4eb"
                    fillOpacity="0.14"
                    stroke="#76d4eb"
                    strokeWidth="0.5"
                  />
                  <path d="M18,22 L28,16 L38,22 L28,38 Z" fill="none" stroke="#b7e2f2" strokeWidth="0.4" />
                </svg>
              </div>
            </HudPanel>

            <HudPanel title="FLT PLOT" rightMeta="ARG-18" className="flex-1 min-h-0">
              <div className="flex-1 min-h-0 flex flex-col justify-between gap-1">
                <svg viewBox="0 0 90 74" className="w-full flex-1 min-h-0">
                  <circle cx="45" cy="37" r="30" fill="none" stroke="#472017" strokeWidth="0.8" />
                  <circle cx="45" cy="37" r="18" fill="none" stroke="#301610" strokeWidth="0.7" />
                  <line x1="45" y1="5" x2="45" y2="69" stroke="#2c140e" strokeWidth="0.6" />
                  <line x1="13" y1="37" x2="77" y2="37" stroke="#2c140e" strokeWidth="0.6" />
                  {[
                    { a: 28, r: 21, c: '#e8512b' },
                    { a: 112, r: 15, c: '#9ec6d9' },
                    { a: 210, r: 24, c: '#e8c68e' },
                    { a: 305, r: 18, c: '#e8512b' },
                  ].map((pt, i) => {
                    const rad = (((pt.a + frame.timeSec * 12) % 360) * Math.PI) / 180;
                    return (
                      <circle
                        key={i}
                        cx={45 + Math.cos(rad) * pt.r}
                        cy={37 + Math.sin(rad) * pt.r}
                        r="2"
                        fill={pt.c}
                      />
                    );
                  })}
                </svg>
                <div className="h-6 flex items-end gap-[2px]">
                  {[62, 78, 54, 88, 69, 95, 72, 84, 91, 66].map((h, i) => (
                    <div
                      key={i}
                      className={`flex-1 ${i === 5 ? 'bg-[#e8c68e]' : 'bg-[#d94826]'}`}
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>
              </div>
            </HudPanel>
          </div>

          {/* Right Column: Query Terminal + Active Orders */}
          <div className="flex flex-col gap-1.5 min-h-0">
            <HudPanel title="QUERY TERMINAL" rightMeta="ARG-10" className="flex-1 min-h-0">
              <div className="flex-1 min-h-0 flex flex-col justify-between gap-1">
                <div className="bg-[#1b0b08] border border-[#592316] px-1.5 py-1">
                  <div className="text-[7px] font-mono-hud text-[#f2ded6]">[USER]&gt;&gt;ARGUS</div>
                  <div className="text-[9px] font-hud font-semibold text-[#e8512b] tracking-wider mt-0.5">
                    CONVERGING: CANDIDATES
                  </div>
                  <div className="text-[8px] font-mono-hud text-[#e8c68e]">
                    MATCH::{frame.selectedCandidate}
                  </div>
                </div>

                {/* Clickable Candidate Chips */}
                <div className="grid grid-cols-2 gap-1">
                  {CANDIDATES.map((cand) => (
                    <button
                      key={cand}
                      type="button"
                      onClick={() => onSelectCandidate(cand)}
                      className={`px-1 py-[2px] text-[6.5px] font-mono-hud border text-left truncate cursor-pointer ${
                        frame.selectedCandidate === cand
                          ? 'bg-[#e8512b]/25 border-[#e8512b] text-[#f2ded6]'
                          : 'bg-[#120806] border-[#2e1712] text-[#9e533e] hover:border-[#e8512b]'
                      }`}
                    >
                      {cand}
                    </button>
                  ))}
                </div>

                {/* Scrolling Terminal Convergence Log */}
                <div className="flex-1 min-h-0 overflow-hidden text-[6.5px] font-mono-hud text-[#a85c47] space-y-[2px] border-t border-[#2a1612] pt-1 tabular-nums">
                  {frame.terminalLines.map((line, idx) => (
                    <div
                      key={idx}
                      className={`truncate ${
                        idx === 0 ? 'text-[#f2ded6] bg-[#e8512b]/15 px-0.5' : ''
                      }`}
                    >
                      {line}
                    </div>
                  ))}
                </div>
              </div>
            </HudPanel>

            <HudPanel title="ACTIVE ORDERS" rightMeta="1200 / 1200" className="h-[36%] min-h-0">
              <div className="flex-1 min-h-0 flex flex-col justify-between text-[6.5px] font-mono-hud tabular-nums">
                {Array.from({ length: 7 }, (_, i) => {
                  const pct = Math.max(76, Math.min(100, frame.activeOrderPct - (i % 3) * 4));
                  return (
                    <div key={i} className="grid grid-cols-[26px_1fr_24px] items-center gap-1.5">
                      <span className="text-[#9e533e]">A-0{10 + i}</span>
                      <div className="h-1.5 bg-[#1c0d09]">
                        <div className="h-full bg-[#d94826]" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-right text-[#f2ded6]">{pct}%</span>
                    </div>
                  );
                })}
              </div>
            </HudPanel>
          </div>
        </div>
      </div>
    </div>
  );
};
