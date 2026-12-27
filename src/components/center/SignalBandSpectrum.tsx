import React, { useState } from 'react';
import { TelemetryFrame } from '../../types/telemetry';
import { HudPanel } from '../HudPanel';

interface Props {
  frame: TelemetryFrame;
}

export const SignalBandSpectrum: React.FC<Props> = ({ frame }) => {
  const [hoverX, setHoverX] = useState<number | null>(null);
  const width = 560;
  const height = 56;
  const bins = 136;

  const buildLayer = (seed: number, ampScale: number, speed: number) => {
    const pts: string[] = [`0,${height}`];
    for (let i = 0; i <= bins; i++) {
      const x = (i / bins) * width;
      const t = frame.timeSec;
      const raw =
        Math.abs(Math.sin(i * 0.85 + seed + t * speed * 3.1)) * 0.48 +
        Math.abs(Math.cos(i * 1.95 - seed * 2 - t * speed * 4.4)) * 0.34 +
        Math.abs(Math.sin(i * 4.3 + t * 14)) * 0.18;
      const y = height - Math.max(3, raw * height * ampScale);
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    pts.push(`${width},${height}`);
    return pts.join(' ');
  };

  const orangePts = buildLayer(1.2, 0.94, 1.3);
  const creamPts = buildLayer(2.8, 0.76, -0.9);
  const cyanPts = buildLayer(4.5, 0.64, 1.7);
  const markerX = ((frame.missionProgress * 0.8 + 0.1) * width) % width;

  return (
    <HudPanel
      title="SIGNAL BAND SPECTRUM"
      rightMeta={
        <div className="flex items-center gap-2">
          <span className="px-1.5 py-[1px] bg-[#e85527] text-[#090c10] font-bold text-[8px]">
            PK BAND
          </span>
          <span className="text-[#d6e3eb] tabular-nums">124.5 MHz</span>
          <span className="text-[#e85527] tabular-nums">-42.7 dBm</span>
        </div>
      }
      className="h-full"
    >
      <div className="flex-1 min-h-0 flex flex-col justify-between">
        <div
          className="relative flex-1 min-h-0 cursor-crosshair"
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setHoverX(((e.clientX - rect.left) / rect.width) * width);
          }}
          onMouseLeave={() => setHoverX(null)}
        >
          <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="w-full h-full hud-fuzz-cyan">
            <line x1="0" y1={height * 0.35} x2={width} y2={height * 0.35} stroke="#16212b" strokeWidth="0.45" />
            <line x1="0" y1={height * 0.7} x2={width} y2={height * 0.7} stroke="#16212b" strokeWidth="0.45" />

            <polygon
              points={orangePts}
              fill="#e85527"
              fillOpacity="0.22"
              stroke="#e85527"
              strokeWidth="0.55"
            />
            <polygon
              points={creamPts}
              fill="#ece3b4"
              fillOpacity="0.16"
              stroke="#ece3b4"
              strokeWidth="0.5"
            />
            <polygon
              points={cyanPts}
              fill="#76d4eb"
              fillOpacity="0.2"
              stroke="#9be8fa"
              strokeWidth="0.55"
            />

            <line x1={markerX} y1="0" x2={markerX} y2={height} stroke="#e6f1f7" strokeWidth="0.8" strokeOpacity="0.8" />
            {hoverX !== null && (
              <line x1={hoverX} y1="0" x2={hoverX} y2={height} stroke="#e85527" strokeWidth="0.9" />
            )}
          </svg>

          {hoverX !== null && (
            <div className="absolute top-0.5 right-1 px-1 bg-[#090c10]/90 border border-[#263746] text-[7.5px] font-mono-hud text-[#76d4eb] tabular-nums">
              {(108 + (hoverX / width) * 32).toFixed(2)} MHz
            </div>
          )}
        </div>

        {/* Time & Legend Axis */}
        <div className="flex items-center justify-between text-[7px] font-mono-hud text-[#5c7282] border-t border-[#16202a] pt-0.5 mt-0.5 tabular-nums">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-[#e85527] inline-block" /> RX PEAK
            </span>
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-[#ece3b4] inline-block" /> CARRIER
            </span>
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-[#76d4eb] inline-block" /> BASEBAND
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span>0:00</span>
            <span>0:45</span>
            <span>1:30</span>
            <span>2:15</span>
            <span>3:00</span>
            <span>3:30</span>
          </div>
        </div>
      </div>
    </HudPanel>
  );
};
