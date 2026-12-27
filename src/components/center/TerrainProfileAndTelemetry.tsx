import React, { useState } from 'react';
import { TelemetryFrame } from '../../types/telemetry';
import { HudPanel } from '../HudPanel';

interface Props {
  frame: TelemetryFrame;
}

const ELEV_PROFILE = [
  52, 58, 72, 86, 91, 82, 68, 61, 64, 70, 78, 62, 48, 39, 34, 31, 29, 24, 18, 12,
];

export const TerrainProfileAndTelemetry: React.FC<Props> = ({ frame }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const w = 540;
  const h = 110;
  const points: Array<readonly [number, number]> = [];
  for (let i = 0; i < ELEV_PROFILE.length - 1; i++) {
    const v0 = ELEV_PROFILE[i];
    const v1 = ELEV_PROFILE[i + 1];
    for (let s = 0; s < 3; s++) {
      const f = (i + s / 3) / (ELEV_PROFILE.length - 1);
      const val = v0 + (v1 - v0) * (s / 3);
      const rawNoise = Math.sin(frame.timeSec * 31 + i * 5.7 + s * 2.9) * 1.15 + Math.cos(frame.timeSec * 47 + i * 3.1) * 0.6;
      const x = f * w;
      const y = h - (val / 100) * (h - 14) - 4 + rawNoise;
      points.push([x, y] as const);
    }
  }
  points.push([w, h - (ELEV_PROFILE[ELEV_PROFILE.length - 1] / 100) * (h - 14) - 4] as const);

  const lineD = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const areaD = `${lineD} L ${w},${h} L 0,${h} Z`;
  const droneCursorX = frame.missionProgress * w;

  return (
    <div className="flex flex-col gap-1.5 min-h-0 h-full">
      {/* 4-Column Telemetry Readout Strip */}
      <div className="grid grid-cols-4 gap-2 px-2 py-1.5 bg-[#0c1015] border border-[#16202a] shrink-0">
        <div>
          <div className="text-[7.5px] font-mono-hud text-[#5c7282] uppercase tracking-wider">
            LONGITUDE (DEG)
          </div>
          <div className="text-[17px] leading-tight font-hud font-semibold text-[#e6f1f7] tabular-nums">
            {Math.abs(frame.lon).toFixed(4)}
            <span className="text-[9px] font-mono-hud text-[#6f8596] ml-1">W</span>
          </div>
        </div>
        <div>
          <div className="text-[7.5px] font-mono-hud text-[#5c7282] uppercase tracking-wider">
            LATITUDE (DEG)
          </div>
          <div className="text-[17px] leading-tight font-hud font-semibold text-[#e6f1f7] tabular-nums">
            {frame.lat.toFixed(5)}
            <span className="text-[9px] font-mono-hud text-[#6f8596] ml-1">N</span>
          </div>
        </div>
        <div>
          <div className="text-[7.5px] font-mono-hud text-[#5c7282] uppercase tracking-wider">
            ELEVATION
          </div>
          <div className="text-[17px] leading-tight font-hud font-semibold text-[#e6f1f7] tabular-nums">
            {frame.elevation}
            <span className="text-[9px] font-mono-hud text-[#6f8596] ml-1">m</span>
          </div>
        </div>
        <div>
          <div className="text-[7.5px] font-mono-hud text-[#5c7282] uppercase tracking-wider">
            GROUND SPD
          </div>
          <div className="text-[17px] leading-tight font-hud font-semibold text-[#76d4eb] tabular-nums">
            {frame.groundSpeed}
            <span className="text-[9px] font-mono-hud text-[#6f8596] ml-1">km/h</span>
          </div>
        </div>
      </div>

      {/* Terrain Profile Elevation Chart */}
      <HudPanel
        title="TERRAIN PROFILE"
        rightMeta={
          <span className="tabular-nums">
            PEAK 1545 M · PATH 11-B
          </span>
        }
        className="flex-1 min-h-0"
      >
        <div className="flex-1 min-h-0 flex flex-col justify-between">
          <div
            className="relative flex-1 min-h-0 cursor-crosshair"
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = (e.clientX - rect.left) / rect.width;
              setHoverIdx(Math.max(0, Math.min(ELEV_PROFILE.length - 1, Math.round(ratio * (ELEV_PROFILE.length - 1)))));
            }}
            onMouseLeave={() => setHoverIdx(null)}
          >
            <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="w-full h-full">
              <defs>
                <pattern
                  id="terrainRestricted"
                  width="6"
                  height="6"
                  patternTransform="rotate(45 0 0)"
                  patternUnits="userSpaceOnUse"
                >
                  <line x1="0" y1="0" x2="0" y2="6" stroke="#e85527" strokeWidth="1" strokeOpacity="0.32" />
                </pattern>
                <linearGradient id="terrainFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#42728a" stopOpacity="0.72" />
                  <stop offset="100%" stopColor="#162b38" stopOpacity="0.88" />
                </linearGradient>
              </defs>

              {/* Restricted Zone Vertical Band */}
              <rect
                x={w * 0.48}
                y="0"
                width={w * 0.36}
                height={h}
                fill="url(#terrainRestricted)"
              />
              <line x1={w * 0.48} y1="0" x2={w * 0.48} y2={h} stroke="#e85527" strokeWidth="0.6" strokeOpacity="0.5" />
              <line x1={w * 0.84} y1="0" x2={w * 0.84} y2={h} stroke="#e85527" strokeWidth="0.6" strokeOpacity="0.5" />

              {/* Horizontal Altitude Grid */}
              {[0.25, 0.5, 0.75].map((r) => (
                <line key={r} x1="0" y1={h * r} x2={w} y2={h * r} stroke="#1a2632" strokeWidth="0.6" />
              ))}

              {/* Terrain Area Fill + Raw Fuzzy Thin Ridge Line */}
              <path d={areaD} fill="url(#terrainFill)" />
              <path d={lineD} fill="none" stroke="#76d4eb" strokeWidth="1.9" strokeOpacity="0.2" />
              <path d={lineD} fill="none" stroke="#9be8fa" strokeWidth="0.65" className="hud-fuzz-cyan" />

              {/* Drone Progress Cursor */}
              <line x1={droneCursorX} y1="0" x2={droneCursorX} y2={h} stroke="#76d4eb" strokeWidth="0.55" strokeDasharray="2 2" className="hud-fuzz-cyan" />

              {hoverIdx !== null && (
                <g>
                  <line
                    x1={points[hoverIdx][0]}
                    y1="0"
                    x2={points[hoverIdx][0]}
                    y2={h}
                    stroke="#e85527"
                    strokeWidth="0.8"
                  />
                  <circle cx={points[hoverIdx][0]} cy={points[hoverIdx][1]} r="3" fill="#e85527" />
                </g>
              )}
            </svg>

            {hoverIdx !== null && (
              <div className="absolute top-1 right-1 px-1.5 py-0.5 bg-[#090c10]/90 border border-[#263746] text-[7.5px] font-mono-hud text-[#76d4eb] tabular-nums">
                TERRAIN {Math.round(950 + ELEV_PROFILE[hoverIdx] * 6.5)} m
              </div>
            )}
          </div>

          {/* Bottom Progress Strip & Legend */}
          <div className="pt-1 mt-1 border-t border-[#16202a] flex items-center justify-between gap-4 text-[7px] font-mono-hud">
            <div className="flex-1 h-1.5 bg-[#121a22] flex gap-[1px]">
              {Array.from({ length: 24 }, (_, i) => (
                <div
                  key={i}
                  className={`flex-1 ${
                    i / 24 <= frame.missionProgress ? 'bg-[#76d4eb]' : 'bg-[#1a2632]'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-3 text-[#6f8596] shrink-0">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-[#e85527] inline-block" /> RESTRICTED ZONE
              </span>
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-[#76d4eb] inline-block" /> TERRAIN ELEV
              </span>
            </div>
          </div>
        </div>
      </HudPanel>
    </div>
  );
};
