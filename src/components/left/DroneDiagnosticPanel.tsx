import React, { useState } from 'react';
import { TelemetryFrame } from '../../types/telemetry';
import { HudPanel } from '../HudPanel';

interface Props {
  frame: TelemetryFrame;
  onToggleAutonomous: () => void;
}

export const DroneDiagnosticPanel: React.FC<Props> = ({ frame, onToggleAutonomous }) => {
  const [focusedSub, setFocusedSub] = useState<string>('PAYLOAD');

  const activeSegments = Math.round((frame.powerPct / 100) * 16);
  const rotorSpinDeg = (frame.timeSec * 860) % 360;
  const hoverBob =
    Math.sin(frame.timeSec * 2.6) * 2.2 +
    Math.sin(frame.timeSec * 19.3) * 0.45 +
    Math.cos(frame.timeSec * 31.1) * 0.25;

  const formatTimer = (sec: number) => {
    const total = Math.floor(sec) + 5048; // T+01:24:08 base
    const h = String(Math.floor(total / 3600)).padStart(2, '0');
    const m = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
    const s = String(total % 60).padStart(2, '0');
    return `T+${h}:${m}:${s}`;
  };

  // Rotor positions in isometric viewBox (0..320 x 0..190)
  const rotorCenters: Array<{ cx: number; cy: number; rx: number; ry: number; label: string }> = [
    { cx: 168, cy: 52, rx: 32, ry: 11, label: 'R1' },
    { cx: 244, cy: 84, rx: 34, ry: 11.5, label: 'R2' },
    { cx: 126, cy: 112, rx: 34, ry: 11.5, label: 'R3' },
    { cx: 74, cy: 76, rx: 32, ry: 11, label: 'R4' },
  ];

  return (
    <HudPanel
      title="DRONE DIAGNOSTIC ANALYSIS"
      rightMeta={
        <>
          <span className="text-[#76d4eb]">UNIT #{frame.selectedDroneId}</span>
          <span>·</span>
          <span>{formatTimer(frame.timeSec)}</span>
        </>
      }
      className="h-full"
    >
      <div className="flex-1 min-h-0 flex flex-col justify-between gap-1.5">
        {/* Main Diagnostic Stage */}
        <div className="flex-1 min-h-0 grid grid-cols-[54px_1fr_92px] gap-2">
          {/* Left Vertical Segmented Power Column */}
          <div className="flex flex-col justify-between min-h-0">
            <div>
              <div className="text-[7px] font-mono-hud uppercase tracking-wider text-[#5c7282]">PWR IDX</div>
              <div className="text-[22px] leading-none font-hud font-semibold text-[#e6f1f7] tabular-nums">
                {frame.powerPct}
                <span className="text-[10px] text-[#7a8f9e] ml-0.5">%</span>
              </div>
            </div>

            <div className="flex-1 min-h-0 flex items-stretch gap-1 my-1">
              <div className="flex flex-col justify-between gap-[2px] flex-1 py-0.5">
                {Array.from({ length: 16 }, (_, i) => {
                  const idxFromBottom = 15 - i;
                  const isActive = idxFromBottom < activeSegments;
                  const isTop = idxFromBottom === activeSegments - 1;
                  return (
                    <div
                      key={i}
                      className={`flex-1 border transition-colors duration-150 ${
                        isTop
                          ? 'bg-[#b7f3ff] border-[#b7f3ff]'
                          : isActive
                            ? 'bg-[#5ab5ce]/75 border-[#76d4eb]/80'
                            : 'bg-[#0b1016] border-[#1c2834]'
                      }`}
                    />
                  );
                })}
              </div>
              <div className="flex flex-col justify-between text-[7px] font-mono-hud text-[#4e6373] py-0.5 select-none">
                <span>100</span>
                <span>75</span>
                <span>50</span>
                <span className="text-[#e85527]">25</span>
                <span>0</span>
              </div>
            </div>

            <div className="space-y-0.5">
              <div className="text-[7px] font-mono-hud text-[#e85527] tracking-wider uppercase">● ACTIVE</div>
              <div className="flex justify-between text-[7px] font-mono-hud text-[#6f8596] tabular-nums">
                <span>P {frame.pitch > 0 ? `+${frame.pitch}` : frame.pitch}</span>
                <span>R {frame.roll > 0 ? `+${frame.roll}` : frame.roll}</span>
              </div>
            </div>
          </div>

          {/* Center Isometric 3D Wireframe Drone */}
          <div className="relative flex flex-col items-center justify-between min-h-0 overflow-hidden">
            <svg viewBox="0 0 320 190" className="w-full h-full max-h-[168px] overflow-visible select-none hud-fuzz-cyan">
              <defs>
                <radialGradient id="droneGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#76d4eb" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#76d4eb" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Ground Projection Shadow Ring */}
              <ellipse
                cx="155"
                cy="144"
                rx="86"
                ry="26"
                fill="url(#droneGlow)"
                stroke="#30485a"
                strokeWidth="0.45"
                strokeDasharray="2 3"
              />
              <ellipse cx="155" cy="144" rx="46" ry="13" fill="none" stroke="#243847" strokeWidth="0.4" />

              <g transform={`translate(0, ${hoverBob.toFixed(2)})`}>
                {/* Chassis Arms */}
                <line x1="154" y1="84" x2="168" y2="52" stroke="#99d9eb" strokeWidth="0.7" />
                <line x1="154" y1="84" x2="244" y2="84" stroke="#99d9eb" strokeWidth="0.7" />
                <line x1="154" y1="84" x2="126" y2="112" stroke="#99d9eb" strokeWidth="0.7" />
                <line x1="154" y1="84" x2="74" y2="76" stroke="#99d9eb" strokeWidth="0.7" />

                {/* Arm structural struts */}
                <line x1="146" y1="79" x2="168" y2="55" stroke="#537c91" strokeWidth="0.45" />
                <line x1="164" y1="80" x2="244" y2="87" stroke="#537c91" strokeWidth="0.45" />
                <line x1="148" y1="90" x2="126" y2="115" stroke="#537c91" strokeWidth="0.45" />
                <line x1="142" y1="82" x2="74" y2="79" stroke="#537c91" strokeWidth="0.45" />

                {/* Central Wireframe Fuselage Dome & Cage */}
                <polygon
                  points="136,76 154,67 172,76 168,93 154,99 140,93"
                  fill="#0b151e"
                  fillOpacity="0.85"
                  stroke="#bdeeff"
                  strokeWidth="0.65"
                />
                <polygon
                  points="142,72 154,64 166,72 162,84 146,84"
                  fill="none"
                  stroke="#76d4eb"
                  strokeWidth="0.5"
                />
                <ellipse cx="154" cy="79" rx="18" ry="8" fill="none" stroke="#629eb3" strokeWidth="0.45" />
                {/* Gimbal / Sensor Under-Pod */}
                <circle cx="154" cy="103" r="6.5" fill="#091016" stroke="#bdeeff" strokeWidth="0.55" />
                <circle cx="154" cy="103" r="2.2" fill="#e85527" />
                {/* Landing skids */}
                <path d="M138,94 L132,110 M170,94 L176,110" stroke="#5d8699" strokeWidth="0.5" />

                {/* 4 Spinning Rotors */}
                {rotorCenters.map((r, idx) => {
                  const speedOffset = idx % 2 === 0 ? rotorSpinDeg : -rotorSpinDeg;
                  const rad = (speedOffset * Math.PI) / 180;
                  const bx = Math.cos(rad) * r.rx * 0.9;
                  const by = Math.sin(rad) * r.ry * 0.9;
                  return (
                    <g key={r.label}>
                      <ellipse
                        cx={r.cx}
                        cy={r.cy}
                        rx={r.rx}
                        ry={r.ry}
                        fill="#76d4eb"
                        fillOpacity="0.05"
                        stroke="#c4eefb"
                        strokeWidth="0.55"
                      />
                      <ellipse
                        cx={r.cx}
                        cy={r.cy + 2.5}
                        rx={r.rx * 0.92}
                        ry={r.ry * 0.85}
                        fill="none"
                        stroke="#456b7d"
                        strokeWidth="0.4"
                      />
                      <line
                        x1={r.cx - bx}
                        y1={r.cy - by}
                        x2={r.cx + bx}
                        y2={r.cy + by}
                        stroke="#e2f7ff"
                        strokeWidth="0.7"
                        strokeOpacity="0.9"
                      />
                      <line
                        x1={r.cx - by * 1.4}
                        y1={r.cy + bx * 0.35}
                        x2={r.cx + by * 1.4}
                        y2={r.cy - bx * 0.35}
                        stroke="#76d4eb"
                        strokeWidth="0.45"
                        strokeOpacity="0.55"
                      />
                      <circle cx={r.cx} cy={r.cy} r="1.8" fill="#e2f7ff" />
                    </g>
                  );
                })}

                {/* Diagnostic Leader Callout 1: Top-Left */}
                <g
                  className="cursor-pointer"
                  onClick={() => setFocusedSub('CAM')}
                >
                  <polyline
                    points="146,74 88,28 32,28"
                    fill="none"
                    stroke={focusedSub === 'CAM' ? '#76d4eb' : '#65889c'}
                    strokeWidth="0.8"
                  />
                  <circle cx="146" cy="74" r="2" fill="#76d4eb" />
                  <text x="32" y="21" fill="#d8e6ee" fontSize="7.5" fontFamily="JetBrains Mono">
                    FRONT / CAM HD
                  </text>
                  <text x="32" y="36" fill="#6b8291" fontSize="6.5" fontFamily="JetBrains Mono">
                    1080P · 60FPS
                  </text>
                </g>

                {/* Diagnostic Leader Callout 2: Top-Right (Orange Alert Accent) */}
                <g
                  className="cursor-pointer"
                  onClick={() => setFocusedSub('PAYLOAD')}
                >
                  <polyline
                    points="163,76 226,30 296,30"
                    fill="none"
                    stroke="#e85527"
                    strokeWidth="0.9"
                  />
                  <circle cx="163" cy="76" r="2.2" fill="#e85527" />
                  <text x="296" y="23" textAnchor="end" fill="#e85527" fontSize="7.5" fontFamily="JetBrains Mono" fontWeight="600">
                    PAYLOAD / LASER
                  </text>
                  <text x="296" y="38" textAnchor="end" fill="#9fb2bf" fontSize="6.5" fontFamily="JetBrains Mono">
                    ARMED · 142M
                  </text>
                </g>

                {/* Diagnostic Leader Callout 3: Bottom-Left */}
                <g
                  className="cursor-pointer"
                  onClick={() => setFocusedSub('ROTOR3')}
                >
                  <polyline
                    points="126,112 88,154 22,154"
                    fill="none"
                    stroke={focusedSub === 'ROTOR3' ? '#76d4eb' : '#65889c'}
                    strokeWidth="0.8"
                  />
                  <circle cx="126" cy="112" r="2" fill="#76d4eb" />
                  <text x="22" y="148" fill="#d8e6ee" fontSize="7.5" fontFamily="JetBrains Mono">
                    ROTOR #3 / PORT-A
                  </text>
                  <text x="22" y="162" fill="#6b8291" fontSize="6.5" fontFamily="JetBrains Mono">
                    TEMP 48.2°C
                  </text>
                </g>

                {/* Diagnostic Leader Callout 4: Bottom-Right */}
                <g
                  className="cursor-pointer"
                  onClick={() => setFocusedSub('ESC')}
                >
                  <polyline
                    points="162,92 222,150 298,150"
                    fill="none"
                    stroke={focusedSub === 'ESC' ? '#76d4eb' : '#65889c'}
                    strokeWidth="0.8"
                  />
                  <circle cx="162" cy="92" r="2" fill="#76d4eb" />
                  <text x="298" y="144" textAnchor="end" fill="#d8e6ee" fontSize="7.5" fontFamily="JetBrains Mono">
                    ESC SIGNAL / BUS
                  </text>
                  <text x="298" y="158" textAnchor="end" fill="#6b8291" fontSize="6.5" fontFamily="JetBrains Mono">
                    LINK 99.4%
                  </text>
                </g>
              </g>
            </svg>

            {/* Horizontal Yaw/Roll Balance Scale */}
            <div className="w-full px-3 pb-0.5">
              <div className="relative h-3 border-t border-[#293947] flex justify-between items-start text-[6.5px] font-mono-hud text-[#4e6373] pt-0.5">
                <span>-30</span>
                <span>-15</span>
                <span>0</span>
                <span>+15</span>
                <span>+30</span>
                <div
                  className="absolute -top-[4px] w-0 h-0 border-l-[3px] border-r-[3px] border-b-[4px] border-l-transparent border-r-transparent border-b-[#e6f1f7] transition-transform duration-100"
                  style={{ left: `calc(${50 + frame.roll * 1.8}% - 3px)` }}
                />
              </div>
            </div>
          </div>

          {/* Right Mini Telemetry Column */}
          <div className="flex flex-col justify-between min-h-0 border-l border-[#16202a] pl-2">
            <div>
              <div className="text-[7.5px] font-mono-hud text-[#6f8596] uppercase tracking-wider mb-0.5">
                POSITION DATA
              </div>
              <div className="space-y-[2px] text-[7.5px] font-mono-hud tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[#4f6575]">LAT</span>
                  <span className="text-[#d6e3eb]">{frame.lat.toFixed(5)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4f6575]">LON</span>
                  <span className="text-[#d6e3eb]">{frame.lon.toFixed(4)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4f6575]">ALT</span>
                  <span className="text-[#76d4eb]">{frame.altitude}m</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4f6575]">HDG</span>
                  <span className="text-[#d6e3eb]">{String(frame.heading).padStart(3, '0')}°</span>
                </div>
              </div>
            </div>

            {/* Mini Polar Attitude Dial */}
            <div className="flex justify-center my-0.5">
              <svg viewBox="0 0 56 56" className="w-11 h-11">
                <circle cx="28" cy="28" r="24" fill="none" stroke="#243340" strokeWidth="0.8" />
                <circle cx="28" cy="28" r="15" fill="none" stroke="#1b2833" strokeWidth="0.7" />
                <circle cx="28" cy="28" r="6" fill="none" stroke="#1b2833" strokeWidth="0.7" />
                <line x1="28" y1="2" x2="28" y2="54" stroke="#18242e" strokeWidth="0.6" />
                <line x1="2" y1="28" x2="54" y2="28" stroke="#18242e" strokeWidth="0.6" />
                <line
                  x1="28"
                  y1="28"
                  x2={28 + Math.sin((frame.heading * Math.PI) / 180) * 20}
                  y2={28 - Math.cos((frame.heading * Math.PI) / 180) * 20}
                  stroke="#d6e3eb"
                  strokeWidth="1.1"
                />
                <circle
                  cx={28 + Math.sin((frame.heading * Math.PI) / 180) * 14}
                  cy={28 - Math.cos((frame.heading * Math.PI) / 180) * 14}
                  r="1.8"
                  fill="#76d4eb"
                />
              </svg>
            </div>

            {/* X/Y Speed Sparkline + PWR Draw Mini Bar Chart */}
            <div className="space-y-1">
              <div>
                <div className="flex justify-between text-[7px] font-mono-hud">
                  <span className="text-[#5c7282]">X/Y SPD</span>
                  <span className="text-[#d6e3eb] tabular-nums">{(frame.groundSpeed * 1.72).toFixed(1)}</span>
                </div>
                <svg viewBox="0 0 80 16" className="w-full h-3.5">
                  <path
                    d={`M0,13 Q20,${10 + Math.sin(frame.timeSec) * 3} 40,8 T80,${4 + Math.cos(frame.timeSec) * 2}`}
                    fill="none"
                    stroke="#9bc7d6"
                    strokeWidth="1.1"
                  />
                  <circle cx="77" cy={4 + Math.cos(frame.timeSec) * 2} r="1.6" fill="#e6f1f7" />
                </svg>
              </div>
              <div>
                <div className="flex justify-between text-[7px] font-mono-hud">
                  <span className="text-[#5c7282]">PWR DRAW</span>
                  <span className="text-[#76d4eb] tabular-nums">{(frame.powerPct * 1.38).toFixed(1)}</span>
                </div>
                <div className="h-7 flex items-end gap-[2px] pt-0.5">
                  {[0.25, 0.18, 0.22, 0.35, 0.48, 0.65, 0.85, 0.92, 0.88, 0.95].map((h, i) => (
                    <div
                      key={i}
                      className={`flex-1 ${i === 9 ? 'bg-[#76d4eb]' : 'bg-[#364958]'}`}
                      style={{ height: `${Math.round((h + Math.sin(frame.timeSec * 2 + i) * 0.06) * 100)}%` }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Flight Mode Action Strip */}
        <div className="grid grid-cols-[120px_1fr] gap-2 items-center shrink-0">
          <button
            type="button"
            onClick={onToggleAutonomous}
            className={`h-4 px-2 text-[8px] font-mono-hud font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer flex items-center justify-center whitespace-nowrap ${
              frame.autonomousMode
                ? 'bg-[#6bbcd4] text-[#071017] hover:bg-[#8ad7ed]'
                : 'bg-[#e85527] text-[#090c10] hover:bg-[#f56b40]'
            }`}
          >
            {frame.autonomousMode ? 'AUTONOMOUS' : 'MANUAL OVERRIDE'}
          </button>
          <div className="flex items-center justify-between text-[7.5px] font-mono-hud text-[#5c7282] border-b border-[#16202a] pb-0.5">
            <span>MOTOR TELEMETRY ARRAY</span>
            <span className="text-[#76d4eb] tabular-nums">SYNC · 400Hz</span>
          </div>
        </div>

        {/* Bottom 4 Rotor Diagnostic Cards */}
        <div className="grid grid-cols-4 gap-2 shrink-0 pt-0.5">
          {frame.rotors.map((rpm, idx) => {
            const load = frame.rotorLoads[idx];
            const activeBars = Math.round((load / 100) * 12);
            const curveAmp = Math.sin(frame.timeSec * 2.2 + idx * 1.4) * 3;
            return (
              <div key={idx} className="flex flex-col gap-0.5 border-t border-[#16202a] pt-1">
                <div className="flex justify-between items-baseline text-[7.5px] font-mono-hud">
                  <span className="text-[#6f8596]">ROTOR #{idx + 1}</span>
                  <span className="text-[#d6e3eb] font-semibold tabular-nums">{rpm} RPM</span>
                </div>
                <div className="grid grid-cols-12 gap-[1.5px] h-1.5">
                  {Array.from({ length: 12 }, (_, b) => (
                    <div
                      key={b}
                      className={b < activeBars ? 'bg-[#68b9cf]' : 'bg-[#17222c]'}
                    />
                  ))}
                </div>
                <div className="flex justify-between text-[6.5px] font-mono-hud text-[#536878] tabular-nums">
                  <span>LOAD {load}%</span>
                  <span>{(44 + idx * 1.3).toFixed(1)}°C</span>
                </div>
                <svg viewBox="0 0 80 12" className="w-full h-2.5">
                  <path
                    d={`M0,9 Q22,${7 + curveAmp} 45,${5 - curveAmp * 0.5} T80,${6 + curveAmp * 0.6}`}
                    fill="none"
                    stroke="#81b8c9"
                    strokeWidth="0.9"
                  />
                </svg>
              </div>
            );
          })}
        </div>
      </div>
    </HudPanel>
  );
};
