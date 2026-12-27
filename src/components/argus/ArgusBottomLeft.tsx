import React from 'react';
import { ArgusTelemetryFrame } from '../../types/telemetry';
import { HudPanel } from '../HudPanel';

interface Props {
  frame: ArgusTelemetryFrame;
}

export const ArgusBottomLeft: React.FC<Props> = ({ frame }) => {
  const vecProgress = (frame.timeSec * 0.25) % 1;

  // 10-vertex polygon network nodes for Entity Graph
  const polyNodes = Array.from({ length: 10 }, (_, i) => {
    const rad = ((i * 36 - 90) * Math.PI) / 180;
    return {
      x: 70 + Math.cos(rad) * 46,
      y: 62 + Math.sin(rad) * 46,
    };
  });

  return (
    <div className="grid grid-cols-[1.25fr_0.65fr_1.15fr_0.8fr] gap-1.5 min-h-0 h-full">
      {/* Flight Vector Radar */}
      <HudPanel title="FLIGHT VECTOR" rightMeta="ARG-13" className="h-full">
        <div className="relative flex-1 min-h-0 bg-[#0b0605] border border-[#2a1612] overflow-hidden">
          <svg viewBox="0 0 160 120" className="w-full h-full">
            {/* Dotted Matrix Background */}
            {Array.from({ length: 12 }, (_, r) =>
              Array.from({ length: 16 }, (_, c) => {
                const d1 = Math.hypot(c - 4, r - 3);
                const d2 = Math.hypot(c - 11, r - 7);
                const heat = Math.max(Math.exp(-d1 * d1 * 0.2), Math.exp(-d2 * d2 * 0.22));
                return (
                  <rect
                    key={`${r}-${c}`}
                    x={c * 10 + 1}
                    y={r * 10 + 1}
                    width="3"
                    height="3"
                    fill={heat > 0.4 ? '#e8512b' : '#451d14'}
                    fillOpacity={0.35 + heat * 0.65}
                  />
                );
              })
            )}

            {/* Vector Arrows */}
            <g stroke="#d94e2b" strokeWidth="0.45" strokeOpacity="0.8" className="hud-fuzz-crimson">
              <line x1="120" y1="22" x2="105" y2="34" />
              <line x1="42" y1="88" x2="58" y2="74" />
              <line x1="126" y1="84" x2="112" y2="72" />
            </g>

            {/* Thin Raw White Flight Vector */}
            <path
              d={`M 28,96 Q ${68 + Math.sin(frame.timeSec * 29) * 1.1},${58 + Math.cos(frame.timeSec * 37) * 1.1} 112,48`}
              fill="none"
              stroke="#e8512b"
              strokeWidth="1.6"
              strokeOpacity="0.22"
            />
            <path
              d={`M 28,96 Q ${68 + Math.sin(frame.timeSec * 29) * 1.1},${58 + Math.cos(frame.timeSec * 37) * 1.1} 112,48`}
              fill="none"
              stroke="#f2ded6"
              strokeWidth="0.6"
              className="hud-fuzz-crimson"
            />
            <circle
              cx={28 + vecProgress * 84}
              cy={96 - Math.sin(vecProgress * Math.PI * 0.5) * 48}
              r="2.4"
              fill="#e8512b"
              stroke="#f2ded6"
              strokeWidth="0.55"
            />

            <rect x="64" y="64" width="44" height="14" fill="#0d0706" stroke="#7d4130" strokeWidth="0.7" />
            <text x="68" y="71" fill="#f2ded6" fontSize="5.5" fontFamily="JetBrains Mono">N-T355</text>
            <text x="68" y="76" fill="#a35540" fontSize="4.5" fontFamily="JetBrains Mono">39,358 FT</text>
          </svg>
        </div>
      </HudPanel>

      {/* Vessel Telemetry Column */}
      <HudPanel title="TELEMETRY" className="h-full">
        <div className="flex-1 min-h-0 flex flex-col justify-between text-[7px] font-mono-hud tabular-nums">
          <div>
            <div className="text-[6px] text-[#7a3f2f]">CALLSIGN</div>
            <div className="text-[11px] font-hud font-semibold text-[#f2ded6]">N-T355</div>
          </div>
          <div>
            <div className="text-[6px] text-[#7a3f2f]">MODEL</div>
            <div className="text-[10px] font-hud text-[#e8c68e]">EV-T5</div>
          </div>
          <div>
            <div className="text-[6px] text-[#7a3f2f]">ALT FT</div>
            <div className="text-[11px] font-hud font-semibold text-[#f2ded6]">
              {(39350 + Math.round(Math.sin(frame.timeSec) * 45)).toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-[6px] text-[#7a3f2f]">VEL KTS</div>
            <div className="text-[11px] font-hud text-[#f2ded6]">225.1</div>
          </div>
          <div className="flex justify-between border-t border-[#2a1612] pt-0.5">
            <div>
              <div className="text-[5.5px] text-[#7a3f2f]">HDG</div>
              <div className="text-[#e8512b]">172</div>
            </div>
            <div className="text-right">
              <div className="text-[5.5px] text-[#7a3f2f]">TRK</div>
              <div className="text-[#f2ded6]">18</div>
            </div>
          </div>
        </div>
      </HudPanel>

      {/* Dynamic Entity Graph / 3D Saddle Mesh / Harmonic Arcs */}
      <HudPanel
        title={
          frame.activeStage === 'globe'
            ? 'ENTITY GRAPH'
            : frame.activeStage === 'thermal'
              ? '3D LANDSCAPE'
              : 'HARMONIC ARCS'
        }
        rightMeta="ARG-15"
        className="h-full"
      >
        <div className="flex-1 min-h-0 flex flex-col justify-between">
          {frame.activeStage === 'globe' && (
            <svg viewBox="0 0 140 120" className="w-full flex-1 min-h-0 hud-fuzz-crimson">
              {/* Outer Decagon Web */}
              {polyNodes.map((n, i) => {
                const next = polyNodes[(i + 1) % 10];
                const skip2 = polyNodes[(i + 2) % 10];
                return (
                  <g key={i}>
                    <line x1={n.x} y1={n.y} x2={next.x} y2={next.y} stroke="#4f2318" strokeWidth="0.45" />
                    <line x1={n.x} y1={n.y} x2={skip2.x} y2={skip2.y} stroke="#361810" strokeWidth="0.38" />
                    <circle cx={n.x} cy={n.y} r="1.5" fill="#8f3c26" />
                  </g>
                );
              })}
              {/* Highlighted Active Chain */}
              <polyline
                points={`${polyNodes[7].x},${polyNodes[7].y} ${polyNodes[8].x},${polyNodes[8].y} ${polyNodes[9].x},${polyNodes[9].y} ${polyNodes[0].x},${polyNodes[0].y} ${polyNodes[1].x},${polyNodes[1].y} ${polyNodes[2].x},${polyNodes[2].y}`}
                fill="none"
                stroke="#f2c49b"
                strokeWidth="0.65"
              />
              {[7, 8, 9, 0, 1, 2].map((idx) => (
                <circle key={idx} cx={polyNodes[idx].x} cy={polyNodes[idx].y} r="2" fill="#f2ded6" />
              ))}
            </svg>
          )}

          {frame.activeStage === 'thermal' && (
            <svg viewBox="0 0 140 112" className="w-full flex-1 min-h-0 hud-fuzz-crimson">
              {/* 3D Wireframe Terrain Saddle */}
              {Array.from({ length: 7 }, (_, r) => {
                const pts = Array.from({ length: 9 }, (_, c) => {
                  const x = 18 + c * 13 + r * 3;
                  const y =
                    28 +
                    r * 9 +
                    Math.sin(c * 0.7 + r * 0.5 + frame.timeSec * 1.4) * 6.5 +
                    Math.sin(frame.timeSec * 37 + c * 3.1 + r * 2.3) * 0.9 -
                    c * 1.4;
                  return `${x.toFixed(1)},${y.toFixed(1)}`;
                }).join(' ');
                return <polyline key={r} points={pts} fill="none" stroke="#853826" strokeWidth="0.45" />;
              })}
              <path
                d={`M 24,52 Q 68,${78 + Math.sin(frame.timeSec * 29) * 1.4} 118,54`}
                fill="none"
                stroke="#e8c68e"
                strokeWidth="0.65"
              />
              <circle cx="118" cy="54" r="2.1" fill="#f2ded6" />
            </svg>
          )}

          {frame.activeStage === 'blocks' && (
            <svg viewBox="0 0 140 110" className="w-full flex-1 min-h-0 hud-fuzz-crimson">
              <line x1="8" y1="88" x2="132" y2="88" stroke="#4f2318" strokeWidth="0.45" />
              {[
                { x1: 12, x2: 72, h: 48 },
                { x1: 28, x2: 96, h: 62 },
                { x1: 48, x2: 118, h: 52 },
                { x1: 68, x2: 130, h: 36 },
              ].map((arc, i) => {
                const dy = Math.sin(frame.timeSec * 2.6 + i) * 6 + Math.cos(frame.timeSec * 41 + i * 3.7) * 1.3;
                return (
                  <path
                    key={i}
                    d={`M ${arc.x1},88 Q ${(arc.x1 + arc.x2) / 2},${(88 - arc.h + dy).toFixed(1)} ${arc.x2},88`}
                    fill="none"
                    stroke={i === 1 ? '#e8c68e' : '#e8512b'}
                    strokeWidth="0.55"
                  />
                );
              })}
            </svg>
          )}

          <div className="flex justify-between text-[6.5px] font-mono-hud text-[#9e533e] border-t border-[#2a1612] pt-0.5 tabular-nums">
            <span>LINKS 16/20</span>
            <span className="text-[#e8c68e]">ORIGIN</span>
          </div>
        </div>
      </HudPanel>

      {/* Symp Array + Projection Cone */}
      <div className="flex flex-col gap-1.5 min-h-0 h-full">
        <HudPanel title="SYMP ARRAY" className="flex-1 min-h-0">
          <div className="flex-1 min-h-0 grid grid-cols-[1fr_24px] gap-1 items-center">
            <svg viewBox="0 0 64 64" className="w-full h-full max-h-[60px]">
              {Array.from({ length: 8 }, (_, r) =>
                Array.from({ length: 8 }, (_, c) => {
                  const active = (r + c + Math.floor(frame.timeSec * 2)) % 5 === 0;
                  const isLock = r === 4 && c === 5;
                  return (
                    <g key={`${r}-${c}`}>
                      <rect
                        x={c * 8 + 1}
                        y={r * 8 + 1}
                        width="5"
                        height="5"
                        fill={active ? '#e8512b' : '#3a1a12'}
                      />
                      {isLock && (
                        <rect
                          x={c * 8 - 0.5}
                          y={r * 8 - 0.5}
                          width="8"
                          height="8"
                          fill="none"
                          stroke="#f2ded6"
                          strokeWidth="0.8"
                        />
                      )}
                    </g>
                  );
                })
              )}
            </svg>
            <div className="text-[7px] font-mono-hud text-right tabular-nums space-y-1">
              <div className="text-[#f2ded6]">7.0</div>
              <div className="text-[#e8512b]">53</div>
              <div className="text-[#7a3f2f]">0</div>
            </div>
          </div>
        </HudPanel>

        <HudPanel title="PROJECTION" className="h-[46%] min-h-0">
          <div className="flex-1 min-h-0 flex items-center justify-between gap-1">
            <svg viewBox="0 0 60 44" className="w-12 h-9">
              <ellipse cx="30" cy="10" rx="22" ry="6" fill="none" stroke="#853826" strokeWidth="0.8" />
              <line x1="8" y1="10" x2="30" y2="40" stroke="#853826" strokeWidth="0.8" />
              <line x1="52" y1="10" x2="30" y2="40" stroke="#853826" strokeWidth="0.8" />
              <circle cx="30" cy="20" r="8" fill="none" stroke="#e8512b" strokeWidth="0.8" />
              <polygon points="30,14 35,20 30,26 25,20" fill="none" stroke="#e8c68e" strokeWidth="0.8" />
            </svg>
            <div className="text-[6.5px] font-mono-hud text-[#9e533e] text-right tabular-nums">
              <div>ROLL 0.00°</div>
              <div className="text-[#f2ded6]">LOAD 75%</div>
            </div>
          </div>
        </HudPanel>
      </div>
    </div>
  );
};
