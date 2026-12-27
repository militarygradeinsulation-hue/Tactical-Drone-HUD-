import React from 'react';
import { TelemetryFrame } from '../../types/telemetry';
import { HudPanel } from '../HudPanel';

interface Props {
  frame: TelemetryFrame;
}

export const PowerAndThrustRow: React.FC<Props> = ({ frame }) => {
  const barCount = 34;
  const maxGaugeSegments = 22;
  const activeGaugeSegments = Math.round((frame.thrustGauge / 100) * maxGaugeSegments);
  const pointerAngle = -140 + (frame.thrustGauge / 100) * 280;

  return (
    <div className="grid grid-cols-[1fr_118px] gap-1.5 min-h-0 h-full">
      {/* Power Profile Bar Histogram */}
      <HudPanel
        title="POWER PROFILE"
        rightMeta={<span className="tabular-nums">FRAME 04</span>}
        className="h-full"
      >
        <div className="flex items-center justify-between text-[7.5px] font-mono-hud mb-1 tabular-nums">
          <span className="text-[#e85527]">MAX 88.4 kW</span>
          <span className="text-[#8ba2b3]">AVG 54.2 kW</span>
          <span className="text-[#76d4eb]">MIN 28.1 kW</span>
        </div>

        <div className="relative flex-1 min-h-0 flex items-end gap-[2px] border-b border-[#1b2733] pb-1">
          {/* Threshold dashed line */}
          <div
            className="absolute left-0 right-0 border-t border-dashed border-[#e85527]/70 pointer-events-none"
            style={{ top: '34%' }}
          />
          <div
            className="absolute left-0 right-0 border-t border-dashed border-[#76d4eb]/35 pointer-events-none"
            style={{ top: '62%' }}
          />
          {Array.from({ length: barCount }, (_, i) => {
            const wave =
              0.42 +
              0.32 * Math.sin(i * 0.42 + frame.timeSec * 0.9) +
              0.16 * Math.cos(i * 0.85 - frame.timeSec * 0.5);
            const hPct = Math.max(14, Math.min(96, Math.round(wave * 100)));
            const isPeak = hPct > 74;
            return (
              <div
                key={i}
                className={`flex-1 transition-all duration-150 ${
                  isPeak ? 'bg-[#76d4eb]/75' : 'bg-[#2c4657]/80'
                }`}
                style={{ height: `${hPct}%` }}
              />
            );
          })}
        </div>

        {/* Color-coded status strip */}
        <div className="grid grid-cols-34 gap-[2px] h-1.5 mt-1">
          {Array.from({ length: barCount }, (_, i) => {
            const mod = (i + Math.floor(frame.timeSec)) % 11;
            const color =
              mod === 2 || mod === 7
                ? 'bg-[#e85527]'
                : mod === 4 || mod === 9
                  ? 'bg-[#ece3b4]'
                  : mod % 3 === 0
                    ? 'bg-[#76d4eb]'
                    : 'bg-[#223240]';
            return <div key={i} className={color} />;
          })}
        </div>

        <div className="flex justify-between text-[7px] font-mono-hud text-[#4e6373] mt-0.5 tabular-nums">
          <span>14:12</span>
          <span>14:16</span>
          <span>14:20</span>
          <span>14:24</span>
          <span>14:28</span>
        </div>
      </HudPanel>

      {/* Circular Thrust Gauge */}
      <HudPanel title="PROP INDEX" rightMeta="A-02" className="h-full">
        <div className="flex-1 min-h-0 flex flex-col items-center justify-center relative">
          <svg viewBox="0 0 100 100" className="w-full h-full max-h-[92px]">
            <circle cx="50" cy="50" r="42" fill="none" stroke="#18222c" strokeWidth="1" />
            {Array.from({ length: maxGaugeSegments }, (_, idx) => {
              const segAngle = -230 + idx * (280 / maxGaugeSegments);
              const rad1 = (segAngle * Math.PI) / 180;
              const rad2 = ((segAngle + 8.5) * Math.PI) / 180;
              const rIn = 30;
              const rOut = 39;
              const x1 = 50 + Math.cos(rad1) * rIn;
              const y1 = 50 + Math.sin(rad1) * rIn;
              const x2 = 50 + Math.cos(rad1) * rOut;
              const y2 = 50 + Math.sin(rad1) * rOut;
              const x3 = 50 + Math.cos(rad2) * rOut;
              const y3 = 50 + Math.sin(rad2) * rOut;
              const x4 = 50 + Math.cos(rad2) * rIn;
              const y4 = 50 + Math.sin(rad2) * rIn;
              const active = idx < activeGaugeSegments;
              const fill = !active ? '#162029' : idx < 7 ? '#e85527' : '#65b8cf';
              return (
                <polygon
                  key={idx}
                  points={`${x1},${y1} ${x2},${y2} ${x3},${y3} ${x4},${y4}`}
                  fill={fill}
                />
              );
            })}

            {/* Rotating Pointer */}
            <g transform={`rotate(${pointerAngle}, 50, 50)`}>
              <polygon points="50,6 47,12 53,12" fill="#e6f1f7" />
            </g>

            <text
              x="50"
              y="54"
              textAnchor="middle"
              fill="#e6f1f7"
              fontSize="18"
              fontFamily="Chakra Petch"
              fontWeight="600"
            >
              {frame.thrustGauge}
            </text>
            <text
              x="50"
              y="66"
              textAnchor="middle"
              fill="#5c7282"
              fontSize="6.5"
              fontFamily="JetBrains Mono"
            >
              THRUST %
            </text>
          </svg>
        </div>
      </HudPanel>
    </div>
  );
};
