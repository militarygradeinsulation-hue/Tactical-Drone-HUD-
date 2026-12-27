import React, { useState } from 'react';
import { TelemetryFrame } from '../../types/telemetry';
import { HudPanel } from '../HudPanel';

interface Props {
  frame: TelemetryFrame;
}

const BANNERS = [
  ['ANOTHER', 'DAY IN', 'PARADISE'],
  ['VECTOR', 'LINK', 'ACTIVE'],
];

const PACKET_ROWS = [
  ['01', 'A4', '09', '0x4F82A1'],
  ['02', 'B1', '12', '0x9C11E4'],
  ['03', 'C8', '04', '0x2D77B0'],
  ['04', 'D2', '18', '0x8A31F9'],
  ['05', 'E7', '06', '0x5E04C2'],
  ['06', 'F0', '21', '0x7B92D8'],
];

export const SignalDecodeAndTargetMatrix: React.FC<Props> = ({ frame }) => {
  const [bannerIdx, setBannerIdx] = useState(0);
  const lines = BANNERS[bannerIdx];

  // Rotating 3D wireframe sphere projection for Target Matrix
  const rotY = frame.timeSec * 0.65;
  const sphereR = 30;
  const cx = 46;
  const cy = 42;

  return (
    <div className="flex flex-col gap-1.5 min-h-0 h-full">
      {/* Signal Decode Banner + Packet Table */}
      <HudPanel
        title="SIGNAL DECODE"
        rightMeta="LOCK 100%"
        className="flex-1 min-h-0"
      >
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-1">
          {/* Kinetic Dot-Matrix / Halftone Banner */}
          <button
            type="button"
            onClick={() => setBannerIdx((i) => (i + 1) % BANNERS.length)}
            title="Cycle decoded transmission banner"
            className="w-full py-1.5 px-1 bg-[#090e14] border border-[#192430] hud-halftone flex flex-col items-center justify-center text-center cursor-pointer hover:border-[#76d4eb]/50 transition-colors"
          >
            {lines.map((line, i) => (
              <div
                key={i}
                className="text-[13px] leading-[1.05] font-hud font-bold tracking-[0.14em] text-[#8fa9ba]"
              >
                {line}
              </div>
            ))}
          </button>

          {/* Noise Floor Readout */}
          <div>
            <div className="flex items-baseline justify-between">
              <div>
                <div className="text-[6.5px] font-mono-hud text-[#5c7282]">DECODE LOCK</div>
                <div className="text-[16px] leading-none font-hud font-semibold text-[#e6f1f7] tabular-nums">
                  100<span className="text-[9px] text-[#7a8f9e]">%</span>
                </div>
              </div>
              <div className="text-right text-[6.5px] font-mono-hud text-[#5c7282] tabular-nums">
                <div>NOISE -94 dBm</div>
                <div className="text-[#76d4eb]">CRC PASS</div>
              </div>
            </div>
            <div className="h-1 bg-[#16202a] mt-1">
              <div className="h-full bg-[#9fb6c7]" style={{ width: '96%' }} />
            </div>
          </div>

          {/* Hex Packet Stream */}
          <div className="flex-1 min-h-0 overflow-hidden text-[7px] font-mono-hud tabular-nums border-t border-[#16202a] pt-1">
            <div className="grid grid-cols-[18px_18px_18px_1fr] text-[#4e6373] mb-0.5">
              <span>CH</span>
              <span>PK</span>
              <span>CR</span>
              <span className="text-right">HEX</span>
            </div>
            <div className="space-y-[1px]">
              {PACKET_ROWS.map((row, idx) => {
                const isActive = idx === Math.floor(frame.timeSec * 2) % PACKET_ROWS.length;
                return (
                  <div
                    key={row[0]}
                    className={`grid grid-cols-[18px_18px_18px_1fr] ${
                      isActive ? 'text-[#76d4eb] bg-[#76d4eb]/10' : 'text-[#849aa8]'
                    }`}
                  >
                    <span>{row[0]}</span>
                    <span>{row[1]}</span>
                    <span>{row[2]}</span>
                    <span className="text-right">{row[3]}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </HudPanel>

      {/* Target Matrix 3D Wireframe Geoid + Bars */}
      <HudPanel title="TARGET MATRIX" rightMeta="GEO-3D" className="h-[43%] min-h-0">
        <div className="flex-1 min-h-0 grid grid-cols-[1fr_74px] gap-1 items-center">
          <svg viewBox="0 0 92 84" className="w-full h-full max-h-[96px]">
            <circle cx={cx} cy={cy} r={sphereR} fill="#0a1118" stroke="#455c6e" strokeWidth="0.9" />
            {/* Latitude Ellipses */}
            {[-18, -9, 0, 9, 18].map((dy) => {
              const rx = Math.sqrt(Math.max(1, sphereR * sphereR - dy * dy));
              return (
                <ellipse
                  key={dy}
                  cx={cx}
                  cy={cy + dy}
                  rx={rx}
                  ry={rx * 0.28}
                  fill="none"
                  stroke={dy === 0 ? '#e85527' : '#2d4152'}
                  strokeWidth={dy === 0 ? '1' : '0.65'}
                />
              );
            })}
            {/* Rotating Meridian Ellipses */}
            {[0, 1, 2, 3].map((idx) => {
              const ang = rotY + (idx * Math.PI) / 4;
              const rx = Math.abs(Math.cos(ang) * sphereR);
              return (
                <ellipse
                  key={idx}
                  cx={cx}
                  cy={cy}
                  rx={Math.max(1.5, rx)}
                  ry={sphereR}
                  fill="none"
                  stroke="#55758a"
                  strokeWidth="0.65"
                  strokeOpacity="0.7"
                />
              );
            })}
            <circle cx={cx + Math.sin(rotY) * 18} cy={cy} r="2.2" fill="#e85527" />
          </svg>

          <div className="space-y-1.5 text-[6.5px] font-mono-hud tabular-nums">
            {frame.targetLocks.map((val, i) => (
              <div key={i}>
                <div className="flex justify-between text-[#6f8596]">
                  <span>TARG {i + 1}</span>
                  <span className="text-[#d6e3eb]">{val}%</span>
                </div>
                <div className="h-1 bg-[#15202b] mt-[2px]">
                  <div
                    className={i === 3 ? 'h-full bg-[#e85527]' : 'h-full bg-[#6bbcd4]'}
                    style={{ width: `${val}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </HudPanel>
    </div>
  );
};
