import React, { useState } from 'react';
import { MISSION_PATH_POINTS } from '../../hooks/useTelemetrySimulation';
import { TelemetryFrame } from '../../types/telemetry';
import { HudPanel } from '../HudPanel';

interface Props {
  frame: TelemetryFrame;
  onJumpProgress: (progress: number) => void;
}

const COLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M'];
const ROWS = ['01', '02', '03', '04', '05', '06', '07', '08', '09'];

export const MissionMapPanel: React.FC<Props> = ({ frame, onJumpProgress }) => {
  const [cursorInfo, setCursorInfo] = useState<{ x: number; y: number } | null>(null);

  const mapW = 480;
  const mapH = 340;
  const dx = frame.droneX * mapW;
  const dy = frame.droneY * mapH;

  // Build raw multi-segment SVG path for full planned loop & jittered active traveled trail
  const fullPathD = MISSION_PATH_POINTS.map(
    ([x, y], i) => `${i === 0 ? 'M' : 'L'} ${(x * mapW).toFixed(1)},${(y * mapH).toFixed(1)}`
  ).join(' ') + ' Z';

  const activeCount = Math.max(2, Math.floor(frame.missionProgress * MISSION_PATH_POINTS.length));
  const activePts: string[] = [];
  for (let i = 0; i < activeCount; i++) {
    const [x0, y0] = MISSION_PATH_POINTS[i];
    const px = x0 * mapW;
    const py = y0 * mapH;
    if (i > 0) {
      const [px0, py0] = MISSION_PATH_POINTS[i - 1];
      const mx = ((px0 + x0) * 0.5) * mapW + Math.sin(frame.timeSec * 31 + i * 7.3) * 1.1;
      const my = ((py0 + y0) * 0.5) * mapH + Math.cos(frame.timeSec * 29 + i * 5.9) * 1.1;
      activePts.push(`L ${mx.toFixed(1)},${my.toFixed(1)}`);
    }
    const jx = Math.sin(frame.timeSec * 23 + i * 4.1) * 0.65;
    const jy = Math.cos(frame.timeSec * 27 + i * 3.7) * 0.65;
    activePts.push(`${i === 0 ? 'M' : 'L'} ${(px + jx).toFixed(1)},${(py + jy).toFixed(1)}`);
  }
  const activePathD = activePts.join(' ');

  // Altitude curve & bracket Y position (100..600 m)
  const altNorm = Math.max(0.08, Math.min(0.92, 1 - (frame.altitude - 100) / 520));
  const altBracketY = altNorm * 320;

  return (
    <div className="grid grid-cols-[1fr_82px] gap-1.5 min-h-0 h-full">
      {/* Main Topographic Mission Map */}
      <HudPanel
        title="MISSION MAP"
        rightMeta={
          <>
            <span className="text-[#76d4eb]">VECTOR PATH 11-B</span>
            <span>·</span>
            <span className="tabular-nums">GRID {COLS[Math.min(12, Math.floor(frame.droneX * 13))]}-{ROWS[Math.min(8, Math.floor(frame.droneY * 9))]}</span>
          </>
        }
        className="h-full"
      >
        <div className="flex-1 min-h-0 flex flex-col">
          {/* Top Column Coordinate Labels */}
          <div className="grid grid-cols-13 pl-4 text-center text-[7px] font-mono-hud text-[#4e6373] pb-0.5 select-none">
            {COLS.map((c) => (
              <span key={c}>{c}</span>
            ))}
          </div>

          <div className="flex-1 min-h-0 flex items-stretch">
            {/* Left Row Coordinate Labels */}
            <div className="w-4 flex flex-col justify-between py-1 text-[7px] font-mono-hud text-[#4e6373] select-none">
              {ROWS.map((r) => (
                <span key={r}>{r}</span>
              ))}
            </div>

            {/* Map Canvas Viewport */}
            <div
              className="relative flex-1 min-h-0 bg-[#0a1722] border border-[#1d2e3d] overflow-hidden cursor-crosshair"
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setCursorInfo({
                  x: (e.clientX - rect.left) / rect.width,
                  y: (e.clientY - rect.top) / rect.height,
                });
              }}
              onMouseLeave={() => setCursorInfo(null)}
            >
              <svg
                viewBox={`0 0 ${mapW} ${mapH}`}
                preserveAspectRatio="none"
                className="w-full h-full block"
              >
                <defs>
                  <pattern
                    id="restrictedHatch"
                    width="6"
                    height="6"
                    patternTransform="rotate(45 0 0)"
                    patternUnits="userSpaceOnUse"
                  >
                    <line x1="0" y1="0" x2="0" y2="6" stroke="#e85527" strokeWidth="1.2" strokeOpacity="0.45" />
                  </pattern>
                  <radialGradient id="mapVignette" cx="50%" cy="50%" r="65%">
                    <stop offset="0%" stopColor="#143045" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#071018" stopOpacity="0.8" />
                  </radialGradient>
                </defs>

                <rect x="0" y="0" width={mapW} height={mapH} fill="url(#mapVignette)" />

                {/* Fine Gridlines */}
                {Array.from({ length: 12 }, (_, i) => (
                  <line
                    key={`gx-${i}`}
                    x1={((i + 1) / 13) * mapW}
                    y1="0"
                    x2={((i + 1) / 13) * mapW}
                    y2={mapH}
                    stroke="#172d3d"
                    strokeWidth="0.5"
                    strokeDasharray="2 3"
                  />
                ))}
                {Array.from({ length: 8 }, (_, i) => (
                  <line
                    key={`gy-${i}`}
                    x1="0"
                    y1={((i + 1) / 9) * mapH}
                    x2={mapW}
                    y2={((i + 1) / 9) * mapH}
                    stroke="#172d3d"
                    strokeWidth="0.5"
                    strokeDasharray="2 3"
                  />
                ))}

                {/* Topographic Contour Lines */}
                <g fill="none" stroke="#284c63" strokeWidth="0.45" strokeOpacity="0.72" className="hud-fuzz-cyan">
                  <path d="M-20,65 Q70,40 120,95 T210,165 T120,275 T-10,310" />
                  <path d="M-10,95 Q60,72 98,118 T175,180 T98,248 T0,278" />
                  <path d="M18,125 Q52,110 78,136 T130,182 T76,224 T18,244" />
                  <path d="M190,-10 Q245,55 215,125 T270,220 T205,350" />
                  <path d="M235,-10 Q282,58 258,128 T312,226 T260,350" />
                  <path d="M295,120 Q345,88 398,138 T455,230 T365,335" />
                  <path d="M325,152 Q365,126 398,160 T425,222 T365,285" />
                  <path d="M390,10 Q445,45 470,115 T495,210" />
                </g>

                {/* Restricted Zone Stepped Polygon */}
                <polygon
                  points="285,0 385,0 385,48 422,48 422,92 456,92 456,158 416,158 416,204 300,204 300,165 256,165 256,110 232,110 232,48 285,48"
                  fill="url(#restrictedHatch)"
                  stroke="#e85527"
                  strokeWidth="0.65"
                  strokeOpacity="0.88"
                />

                {/* Restricted Zone & Search Sector Map Callouts */}
                <g transform="translate(232, 74)">
                  <rect x="0" y="0" width="66" height="12" fill="#e85527" />
                  <text x="33" y="8.5" textAnchor="middle" fill="#090c10" fontSize="6.5" fontFamily="JetBrains Mono" fontWeight="700">
                    RESTRICTED ZONE
                  </text>
                </g>
                <g transform="translate(335, 36)">
                  <rect x="0" y="0" width="58" height="11" fill="#76d4eb" />
                  <text x="29" y="8" textAnchor="middle" fill="#071017" fontSize="6.2" fontFamily="JetBrains Mono" fontWeight="700">
                    SEARCH SECTOR
                  </text>
                </g>

                {/* Full Dashed Planned Flight Vector */}
                <path
                  d={fullPathD}
                  fill="none"
                  stroke="#72a7bd"
                  strokeWidth="0.55"
                  strokeDasharray="3 2.5"
                  strokeOpacity="0.6"
                />

                {/* Phosphor-Fuzzed Thin Raw Active Flight Path */}
                <path
                  d={activePathD}
                  fill="none"
                  stroke="#76d4eb"
                  strokeWidth="2.1"
                  strokeOpacity="0.22"
                />
                <path
                  d={activePathD}
                  fill="none"
                  stroke="#a8ecfc"
                  strokeWidth="0.7"
                  strokeOpacity="0.95"
                  className="hud-fuzz-cyan"
                />

                {/* Clickable Waypoints */}
                {[
                  { label: 'WP1', x: 0.58 * mapW, y: 0.76 * mapH, prog: 0.0 },
                  { label: 'WP2', x: 0.21 * mapW, y: 0.25 * mapH, prog: 0.27 },
                  { label: 'WP3', x: 0.74 * mapW, y: 0.26 * mapH, prog: 0.73 },
                ].map((wp) => (
                  <g
                    key={wp.label}
                    className="cursor-pointer"
                    onClick={() => onJumpProgress(wp.prog)}
                  >
                    <circle cx={wp.x} cy={wp.y} r="7" fill="transparent" />
                    <circle cx={wp.x} cy={wp.y} r="2.6" fill="#090c10" stroke="#76d4eb" strokeWidth="1" />
                    <text
                      x={wp.x + 5}
                      y={wp.y - 4}
                      fill="#9fc8d9"
                      fontSize="7"
                      fontFamily="JetBrains Mono"
                    >
                      {wp.label}
                    </text>
                  </g>
                ))}

                {/* Full-Span Drone Tracking Crosshair */}
                <line x1="0" y1={dy + Math.sin(frame.timeSec * 37) * 0.4} x2={mapW} y2={dy - Math.sin(frame.timeSec * 31) * 0.4} stroke="#86bfd4" strokeWidth="0.45" strokeOpacity="0.55" className="hud-fuzz-cyan" />
                <line x1={dx + Math.cos(frame.timeSec * 33) * 0.4} y1="0" x2={dx - Math.cos(frame.timeSec * 29) * 0.4} y2={mapH} stroke="#86bfd4" strokeWidth="0.45" strokeOpacity="0.55" className="hud-fuzz-cyan" />

                {/* Active Drone Position Reticle */}
                <g transform={`translate(${dx}, ${dy})`}>
                  <circle cx="0" cy="0" r="10" fill="#76d4eb" fillOpacity="0.1" stroke="#76d4eb" strokeWidth="0.45" className="hud-fuzz-cyan" />
                  <circle cx="0" cy="0" r="4" fill="#090c10" stroke="#e6f1f7" strokeWidth="0.7" />
                  <circle cx="0" cy="0" r="1.5" fill="#e85527" />
                  <g transform={`rotate(${frame.heading})`}>
                    <polygon points="0,-13 -2.5,-7 2.5,-7" fill="#9be8fa" />
                  </g>
                </g>
              </svg>

              {/* Live Drone Coordinate Overlay Tag */}
              <div
                className="pointer-events-none absolute px-1.5 py-0.5 bg-[#090c10]/85 border border-[#2c4354] text-[7px] font-mono-hud text-[#d6e3eb] tabular-nums"
                style={{
                  left: `min(calc(${frame.droneX * 100}% + 10px), calc(100% - 108px))`,
                  top: `min(calc(${frame.droneY * 100}% + 10px), calc(100% - 28px))`,
                }}
              >
                <div className="text-[#76d4eb]">UNIT #{frame.selectedDroneId}</div>
                <div>{frame.lat.toFixed(4)} / {frame.lon.toFixed(4)}</div>
              </div>

              {/* Hover Cursor Probe */}
              {cursorInfo && (
                <div className="pointer-events-none absolute bottom-1 left-1 px-1.5 py-0.5 bg-[#090c10]/90 border border-[#233342] text-[7px] font-mono-hud text-[#76d4eb] tabular-nums">
                  CUR {(34.175 + (1 - cursorInfo.y) * 0.015).toFixed(4)}N · {(-118.225 + cursorInfo.x * 0.02).toFixed(4)}W
                </div>
              )}
            </div>
          </div>
        </div>
      </HudPanel>

      {/* Right-Edge Vertical Altitude Strip */}
      <HudPanel title="ALTITUDE" className="h-full">
        <div className="relative flex-1 min-h-0 flex items-stretch">
          {/* Scale Ticks */}
          <div className="w-6 flex flex-col justify-between py-2 text-[6.5px] font-mono-hud text-[#4e6373] tabular-nums select-none">
            <span>600</span>
            <span>500</span>
            <span>400</span>
            <span>300</span>
            <span>200</span>
            <span>100</span>
          </div>

          {/* Vertical Altitude Spline */}
          <div className="relative flex-1 min-h-0 border-l border-[#1c2834]">
            <svg viewBox="0 0 48 320" preserveAspectRatio="none" className="w-full h-full">
              <line x1="16" y1="0" x2="16" y2="320" stroke="#15202b" strokeWidth="0.6" />
              <line x1="32" y1="0" x2="32" y2="320" stroke="#15202b" strokeWidth="0.6" />
              <path
                d="M 18,0 C 34,55 40,95 26,145 C 14,190 42,240 22,320"
                fill="none"
                stroke="#496578"
                strokeWidth="0.5"
              />
              <path
                d={`M ${18 + Math.sin(frame.timeSec * 29) * 0.8},0 C ${34 + Math.cos(frame.timeSec * 37) * 0.9},55 ${40 + Math.sin(frame.timeSec * 23) * 0.7},95 26,145 C 14,190 ${42 + Math.cos(frame.timeSec * 31) * 0.8},240 22,320`}
                fill="none"
                stroke="#9be8fa"
                strokeWidth="0.65"
                strokeDasharray="320"
                strokeDashoffset={320 - altBracketY}
                className="hud-fuzz-cyan"
              />
            </svg>

            {/* Sliding ALT M Box */}
            <div
              className="absolute left-0 right-0 flex items-center transition-all duration-100 pointer-events-none"
              style={{ top: `calc(${(altBracketY / 320) * 100}% - 12px)` }}
            >
              <div className="w-0 h-0 border-t-[3.5px] border-b-[3.5px] border-l-[5px] border-t-transparent border-b-transparent border-l-[#e85527] -ml-[1px]" />
              <div className="flex-1 bg-[#0a1016]/95 border border-[#455c6e] px-1 py-[2px] ml-0.5">
                <div className="text-[6px] font-mono-hud text-[#6f8596] leading-none">ALT M</div>
                <div className="text-[12px] leading-tight font-hud font-semibold text-[#e6f1f7] tabular-nums">
                  {frame.altitude}
                </div>
              </div>
            </div>
          </div>
        </div>
      </HudPanel>
    </div>
  );
};
