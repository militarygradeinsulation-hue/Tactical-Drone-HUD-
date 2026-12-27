import React, { useState } from 'react';
import { TelemetryFrame } from '../../types/telemetry';
import { HudPanel } from '../HudPanel';

interface Props {
  frame: TelemetryFrame;
}

export const SensorWaveformPanel: React.FC<Props> = ({ frame }) => {
  const [hoverX, setHoverX] = useState<number | null>(null);

  const width = 460;
  const height = 74;
  const midY = 27;
  const samples = 185;

  // Raw high-frequency analog oscilloscope trace + lower spectral envelope
  const upperPoints: string[] = [];
  const lowerAreaPoints: string[] = [`0,66`];

  for (let i = 0; i <= samples; i++) {
    const x = (i / samples) * width;
    const t = frame.timeSec;
    const phase = i * 0.62 - t * 11.5;
    const burst = Math.sin(i * 0.21 - t * 2.4) * 0.5 + 0.5;
    const rawNoise =
      Math.sin(i * 2.9 + t * 27) * 2.1 +
      Math.cos(i * 5.7 - t * 39) * 1.4 +
      Math.sin(i * 11.3 + t * 53) * 0.85;
    const amp =
      (Math.sin(phase) * 0.6 + Math.cos(phase * 2.7) * 0.4) * (4 + burst * 13) + rawNoise;
    const y = midY + amp;
    upperPoints.push(`${x.toFixed(1)},${y.toFixed(1)}`);

    const env = Math.max(
      0.8,
      Math.abs(Math.sin(i * 0.34 + t * 2.2)) * 9 +
        Math.abs(Math.cos(i * 0.95 - t * 4.8)) * 5.5 +
        Math.abs(Math.sin(i * 2.4 + t * 13)) * 2.2
    );
    lowerAreaPoints.push(`${x.toFixed(1)},${(66 - env).toFixed(1)}`);
  }
  lowerAreaPoints.push(`${width},66`);

  const gateX = ((frame.timeSec * 52) % (width - 42)) + 10;

  return (
    <HudPanel
      title="SENSOR WAVEFORM"
      rightMeta={
        <span className="tabular-nums">
          PEAK +12.4 dB · RMS -18.6 dB · SNR 34.2 dB
        </span>
      }
      className="h-full"
    >
      <div className="flex-1 min-h-0 flex items-stretch gap-2">
        <div
          className="relative flex-1 min-h-0 cursor-crosshair"
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setHoverX(((e.clientX - rect.left) / rect.width) * width);
          }}
          onMouseLeave={() => setHoverX(null)}
        >
          <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="w-full h-full hud-fuzz-cyan">
            {/* Baseline & Grid */}
            <line x1="0" y1={midY} x2={width} y2={midY} stroke="#1a2632" strokeWidth="0.5" />
            <line x1="0" y1="66" x2={width} y2="66" stroke="#263746" strokeWidth="0.5" />
            {[0.2, 0.4, 0.6, 0.8].map((r) => (
              <line
                key={r}
                x1={r * width}
                y1="0"
                x2={r * width}
                y2="68"
                stroke="#141e28"
                strokeWidth="0.45"
                strokeDasharray="2 3"
              />
            ))}

            {/* Cream / Amber Lower Spectral Envelope */}
            <polygon
              points={lowerAreaPoints.join(' ')}
              fill="#ece3b4"
              fillOpacity="0.16"
              stroke="#ece3b4"
              strokeWidth="0.5"
            />

            {/* Soft Phosphor Fuzz Halo + Razor-Thin Raw Core Trace */}
            <polyline
              points={upperPoints.join(' ')}
              fill="none"
              stroke="#76d4eb"
              strokeWidth="1.6"
              strokeOpacity="0.22"
            />
            <polyline
              points={upperPoints.join(' ')}
              fill="none"
              stroke="#a8ecff"
              strokeWidth="0.5"
            />

            {/* Scanning Rectangular Gate Cursor */}
            <g transform={`translate(${gateX}, 4)`}>
              <rect
                x="0"
                y="0"
                width="32"
                height="46"
                fill="#76d4eb"
                fillOpacity="0.06"
                stroke="#c7e8f5"
                strokeWidth="0.8"
              />
              <line x1="16" y1="0" x2="16" y2="62" stroke="#d6e3eb" strokeWidth="0.7" />
              <circle cx="16" cy="0" r="2" fill="#e6f1f7" />
            </g>

            {/* Interactive Hover Crosshair */}
            {hoverX !== null && (
              <line x1={hoverX} y1="0" x2={hoverX} y2="68" stroke="#e85527" strokeWidth="0.8" />
            )}
          </svg>
          {hoverX !== null && (
            <div className="absolute top-0.5 right-1 px-1 bg-[#090c10]/90 border border-[#263746] text-[7.5px] font-mono-hud text-[#76d4eb] tabular-nums">
              f={((hoverX / width) * 2400).toFixed(0)} Hz
            </div>
          )}
        </div>

        {/* Right Vertical Level Meter */}
        <div className="w-3.5 flex flex-col justify-between gap-[1.5px] py-0.5">
          {Array.from({ length: 14 }, (_, i) => {
            const level = Math.round(7 + Math.sin(frame.timeSec * 5) * 4);
            const active = 13 - i < level;
            const color = !active
              ? 'bg-[#15202b]'
              : i < 3
                ? 'bg-[#e85527]'
                : i < 6
                  ? 'bg-[#ece3b4]'
                  : 'bg-[#76d4eb]';
            return <div key={i} className={`flex-1 ${color}`} />;
          })}
        </div>
      </div>
    </HudPanel>
  );
};
