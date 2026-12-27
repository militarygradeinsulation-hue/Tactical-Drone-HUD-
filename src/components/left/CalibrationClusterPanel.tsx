import React from 'react';
import { TelemetryFrame } from '../../types/telemetry';
import { HudPanel } from '../HudPanel';

interface Props {
  frame: TelemetryFrame;
}

const MATRIX_TOKENS = ['D', 'D', 'E', 'O', 'R', 'N', '4', 'X', '2', '1', 'S', 'I', 'G', 'L', 'O', '9'];

export const CalibrationClusterPanel: React.FC<Props> = ({ frame }) => {
  const rotorIconDeg = (frame.timeSec * 210) % 360;

  return (
    <div className="flex flex-col gap-1.5 min-h-0 h-full">
      {/* Upper 3 Sub-Panels */}
      <div className="grid grid-cols-[1.25fr_0.95fr_0.95fr] gap-1.5 flex-1 min-h-0">
        {/* Calibration Matrix Data */}
        <HudPanel title="CALIBRATION MATRIX DATA" rightMeta="CH-10" className="h-full">
          <div className="flex-1 min-h-0 grid grid-cols-[1fr_42px] gap-1.5">
            <div className="relative border border-[#1a2632] bg-[#0a0f14] p-1">
              <svg viewBox="0 0 100 100" className="w-full h-full">
                {/* 10x10 Dotted Matrix */}
                {Array.from({ length: 10 }, (_, r) =>
                  Array.from({ length: 10 }, (_, c) => (
                    <circle
                      key={`${r}-${c}`}
                      cx={5 + c * 10}
                      cy={5 + r * 10}
                      r="0.85"
                      fill="#354b5c"
                    />
                  ))
                )}
                {/* Calibration Spline Traces */}
                <path
                  d={`M5,5 Q35,${18 + Math.sin(frame.timeSec * 29) * 1.1} 55,48 T85,85`}
                  fill="none"
                  stroke="#76d4eb"
                  strokeWidth="0.55"
                  strokeOpacity="0.78"
                  className="hud-fuzz-cyan"
                />
                <path
                  d={`M5,5 Q20,${42 + Math.cos(frame.timeSec * 33) * 1.1} 52,55 T75,92`}
                  fill="none"
                  stroke="#ece3b4"
                  strokeWidth="0.45"
                  strokeDasharray="2 2"
                  strokeOpacity="0.6"
                />
                {/* Moving Orange Target Box */}
                <rect
                  x={frame.calibX * 10}
                  y={frame.calibY * 10}
                  width="10"
                  height="10"
                  fill="#e85527"
                  fillOpacity="0.28"
                  stroke="#e85527"
                  strokeWidth="1.2"
                />
                <circle cx={frame.calibX * 10 + 5} cy={frame.calibY * 10 + 5} r="1.5" fill="#e85527" />
              </svg>
            </div>

            <div className="flex flex-col justify-between text-[7px] font-mono-hud tabular-nums">
              <div className="bg-[#e85527] text-[#090c10] font-bold px-1 py-0.5 text-center">
                ACTIVE
              </div>
              <div className="space-y-0.5 text-[#5e7485]">
                <div className="flex justify-between">
                  <span>X</span>
                  <span className="text-[#d6e3eb]">0{frame.calibX}</span>
                </div>
                <div className="flex justify-between">
                  <span>Y</span>
                  <span className="text-[#d6e3eb]">0{frame.calibY}</span>
                </div>
                <div className="flex justify-between">
                  <span>Z</span>
                  <span className="text-[#76d4eb]">1.4</span>
                </div>
              </div>
              <div className="h-6 flex flex-col justify-end gap-[1.5px]">
                {[0.8, 0.5, 0.9, 0.4].map((w, idx) => (
                  <div key={idx} className="h-1 bg-[#16202a]">
                    <div className="h-full bg-[#76d4eb]" style={{ width: `${w * 100}%` }} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1 pt-1 mt-1 border-t border-[#16202a] text-[8px] font-mono-hud tabular-nums">
            <div>
              <span className="text-[#e85527] font-semibold">05</span>
              <span className="text-[#4e6373] text-[6.5px] ml-1">IDX</span>
            </div>
            <div>
              <div className="text-[#d6e3eb]">{frame.calibMetricA.toFixed(3)}</div>
              <div className="h-[2px] bg-[#76d4eb]/75 w-4/5" />
            </div>
            <div>
              <div className="text-[#d6e3eb]">{frame.calibMetricB.toFixed(3)}</div>
              <div className="h-[2px] bg-[#455c6e] w-3/5" />
            </div>
          </div>
        </HudPanel>

        {/* Terrain Model Wireframe */}
        <HudPanel title="TERRAIN MODEL" rightMeta="3D-M" className="h-full">
          <div className="flex-1 min-h-0 flex flex-col justify-between">
            <svg viewBox="0 0 120 74" className="w-full flex-1 min-h-0 hud-fuzz-cyan">
              {[0, 1, 2, 3, 4, 5].map((layer) => {
                const baseY = 16 + layer * 7;
                const shift = frame.timeSec * 1.4 + layer * 0.7;
                const rawJit = Math.sin(frame.timeSec * 39 + layer * 3.3) * 0.9;
                const d = `M4,${baseY} Q25,${(baseY - 10 + Math.sin(shift) * 3.4 + rawJit).toFixed(1)} 48,${(baseY - 4 - rawJit).toFixed(1)} T88,${(baseY - 9 + Math.cos(shift) * 3.4 + rawJit).toFixed(1)} L116,${baseY + 2}`;
                return (
                  <path
                    key={layer}
                    d={d}
                    fill="none"
                    stroke={layer === 5 ? '#d6e3eb' : '#4a6478'}
                    strokeWidth={layer === 5 ? '0.65' : '0.45'}
                    strokeOpacity={0.42 + layer * 0.11}
                  />
                );
              })}
              {/* Lower bright ridge */}
              <path
                d={`M4,60 Q32,${(65 + Math.sin(frame.timeSec * 2.5) * 2.2 + Math.cos(frame.timeSec * 41) * 0.8).toFixed(1)} 60,57 T116,58`}
                fill="none"
                stroke="#e6f1f7"
                strokeWidth="0.65"
              />
              <polygon points="62,63 59,68 65,68" fill="#e6f1f7" />
            </svg>
            <div className="flex justify-between items-baseline border-t border-[#16202a] pt-1 text-[8px] font-mono-hud tabular-nums">
              <span className="text-[#5c7282]">ELEV IDX</span>
              <span className="text-[#d6e3eb] font-semibold">1094</span>
            </div>
          </div>
        </HudPanel>

        {/* Battery / Cells */}
        <HudPanel title="BATTERY" rightMeta="CELLS" className="h-full">
          <div className="flex-1 min-h-0 flex flex-col justify-between gap-1">
            <div className="flex items-center justify-between gap-1">
              <div>
                <div className="text-[19px] leading-none font-hud font-semibold text-[#e6f1f7] tabular-nums">
                  150
                </div>
                <div className="inline-block mt-0.5 px-1 py-[1px] bg-[#6bbcd4] text-[#071017] text-[6.5px] font-mono-hud font-bold">
                  NOMINAL
                </div>
              </div>
              <svg viewBox="0 0 46 46" className="w-10 h-10 shrink-0">
                <circle cx="23" cy="23" r="20" fill="none" stroke="#364a59" strokeWidth="1" strokeDasharray="2 2" />
                <circle cx="23" cy="23" r="15" fill="none" stroke="#76d4eb" strokeWidth="0.9" />
                <g transform={`rotate(${rotorIconDeg}, 23, 23)`}>
                  <path
                    d="M23,23 C19,14 27,14 23,23 C32,19 32,27 23,23 C27,32 19,32 23,23 C14,27 14,19 23,23"
                    fill="none"
                    stroke="#e6f1f7"
                    strokeWidth="1.2"
                  />
                  <circle cx="23" cy="23" r="2" fill="#e85527" />
                </g>
              </svg>
            </div>

            <div className="space-y-[3px]">
              {frame.batteryCells.map((val, idx) => (
                <div key={idx} className="grid grid-cols-[26px_1fr_22px] items-center gap-1 text-[6.5px] font-mono-hud tabular-nums">
                  <span className="text-[#5c7282]">C-{idx + 1}</span>
                  <div className="h-1 bg-[#15202b]">
                    <div className="h-full bg-[#6bbcd4]" style={{ width: `${val}%` }} />
                  </div>
                  <span className="text-right text-[#d6e3eb]">{val}%</span>
                </div>
              ))}
            </div>
          </div>
        </HudPanel>
      </div>

      {/* Bottom Signal Matrix Barcode Strip */}
      <HudPanel
        title="SIGNAL MATRIX"
        rightMeta={
          <div className="flex items-center gap-2">
            <span className="px-1 bg-[#e85527] text-[#090c10] font-bold">TX LOCK</span>
            <span className="tabular-nums">CH-04</span>
          </div>
        }
        className="shrink-0"
      >
        <div className="flex flex-col gap-1">
          <div className="grid grid-cols-16 gap-0.5 text-center font-mono-hud text-[9.5px] font-semibold">
            {MATRIX_TOKENS.map((tok, i) => {
              const isActive = i === frame.decodeIndex;
              return (
                <div
                  key={i}
                  className={`py-[1px] border ${
                    isActive
                      ? 'border-[#e85527] bg-[#e85527]/25 text-[#e85527]'
                      : 'border-transparent text-[#c8d8e3]'
                  }`}
                >
                  {tok}
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-48 gap-[1px] h-3 items-stretch">
            {Array.from({ length: 48 }, (_, i) => {
              const active = ((i * 7 + Math.floor(frame.timeSec * 6)) % 5) !== 0;
              const isCursor = Math.floor(i / 3) === frame.decodeIndex;
              const color = isCursor
                ? 'bg-[#e85527]'
                : !active
                  ? 'bg-[#121a22]'
                  : i % 7 === 0
                    ? 'bg-[#ece3b4]'
                    : 'bg-[#76d4eb]/80';
              return <div key={i} className={color} />;
            })}
          </div>

          <div className="grid grid-cols-16 gap-0.5 text-center font-mono-hud text-[6px] text-[#4e6373] tabular-nums">
            {Array.from({ length: 16 }, (_, i) => (
              <span key={i} className={i === frame.decodeIndex ? 'text-[#e85527] font-bold' : ''}>
                {String(i + 1).padStart(2, '0')}
              </span>
            ))}
          </div>
        </div>
      </HudPanel>
    </div>
  );
};
