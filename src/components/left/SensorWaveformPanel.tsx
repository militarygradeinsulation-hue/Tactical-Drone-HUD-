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
  const samples = 115;

  // Build modulated high-frequency oscilloscope trace + cream lower envelope
  const upperPoints: string[] = [];
  const lowerAreaPoints: string[] = [`0,66`];

  for (let i = 0; i <= samples; i++) {
    const x = (i / samples) * width;
    const phase = i * 0.42 - frame.timeSec * 4.5;
    const burst = Math.sin(i * 0.16 - frame.timeSec * 1.1) * 0.55 + 0.55;
    const amp = (Math.sin(phase) * 0.7 + Math.cos(phase * 2.3) * 0.35) * (5 + burst * 14);
    const y = midY + amp;
    upperPoints.push(`${x.toFixed(1)},${y.toFixed(1)}`);

    const env = Math.max(
      1,
      Math.abs(Math.sin(i * 0.25 + frame.timeSec * 0.8)) * 9 +
        Math.abs(Math.cos(i * 0.65 - frame.timeSec * 1.4)) * 5
    );
    lowerAreaPoints.push(`${x.toFixed(1)},${(66 - env).toFixed(1)}`);
  }
  lowerAreaPoints.push(`${width},66`);

  const gateX = ((frame.timeSec * 48) % (width - 42)) + 10;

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
          <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="w-full h-full">
            {/* Baseline & Grid */}
            <line x1="0" y1={midY} x2={width} y2={midY} stroke="#1a2632" strokeWidth="0.8" />
            <line x1="0" y1="66" x2={width} y2="66" stroke="#263746" strokeWidth="0.8" />
            {[0.2, 0.4, 0.6, 0.8].map((r) => (
              <line
                key={r}
                x1={r * width}
                y1="0"
                x2={r * width}
                y2="68"
                stroke="#141e28"
                strokeWidth="0.6"
                strokeDasharray="2 3"
              />
            ))}

            {/* Cream / Amber Lower Spectral Envelope */}
            <polygon
              points={lowerAreaPoints.join(' ')}
              fill="#ece3b4"
              fillOpacity="0.22"
              stroke="#ece3b4"
              strokeWidth="0.9"
            />

            {/* Cyan Upper Oscilloscope Trace */}
            <polyline
              points={upperPoints.join(' ')}
              fill="none"
              stroke="#8ad7ed"
              strokeWidth="1"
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
