import React from 'react';
import { TelemetryFrame } from '../../types/telemetry';
import { HudPanel } from '../HudPanel';

interface Props {
  frame: TelemetryFrame;
}

function arcSectorPath(
  cx: number,
  cy: number,
  rIn: number,
  rOut: number,
  startDeg: number,
  endDeg: number
): string {
  const s = ((startDeg - 90) * Math.PI) / 180;
  const e = ((endDeg - 90) * Math.PI) / 180;
  const x1 = cx + Math.cos(s) * rIn;
  const y1 = cy + Math.sin(s) * rIn;
  const x2 = cx + Math.cos(s) * rOut;
  const y2 = cy + Math.sin(s) * rOut;
  const x3 = cx + Math.cos(e) * rOut;
  const y3 = cy + Math.sin(e) * rOut;
  const x4 = cx + Math.cos(e) * rIn;
  const y4 = cy + Math.sin(e) * rIn;
  return `M ${x1.toFixed(1)},${y1.toFixed(1)} L ${x2.toFixed(1)},${y2.toFixed(1)} A ${rOut},${rOut} 0 0 1 ${x3.toFixed(1)},${y3.toFixed(1)} L ${x4.toFixed(1)},${y4.toFixed(1)} A ${rIn},${rIn} 0 0 0 ${x1.toFixed(1)},${y1.toFixed(1)} Z`;
}

export const RadialTelemetryPanel: React.FC<Props> = ({ frame }) => {
  const cx = 100;
  const cy = 96;
  const rings = [
    { rIn: 62, rOut: 69, count: 32, speed: 0.4 },
    { rIn: 52, rOut: 59, count: 28, speed: -0.6 },
    { rIn: 42, rOut: 49, count: 24, speed: 0.8 },
    { rIn: 32, rOut: 38, count: 20, speed: -0.5 },
  ];

  const orbitDeg = (frame.timeSec * 52) % 360;
  const orbitRad = ((orbitDeg - 90) * Math.PI) / 180;
  const bx = cx + Math.cos(orbitRad) * 45;
  const by = cy + Math.sin(orbitRad) * 45;

  return (
    <HudPanel
      title="ACCESS LOG"
      rightMeta={<span className="text-[#76d4eb] tabular-nums">NODE {frame.selectedDroneId}</span>}
      className="h-full"
    >
      <div className="relative flex-1 min-h-0 flex items-center justify-center">
        <svg viewBox="0 0 200 192" className="w-full h-full max-h-[210px]">
          {/* Outer Degree Circle */}
          <circle cx={cx} cy={cy} r="80" fill="none" stroke="#223240" strokeWidth="0.8" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = ((deg - 90) * Math.PI) / 180;
            return (
              <text
                key={deg}
                x={cx + Math.cos(rad) * 87}
                y={cy + Math.sin(rad) * 87 + 2}
                textAnchor="middle"
                fill="#4e6373"
                fontSize="5.8"
                fontFamily="JetBrains Mono"
              >
                {String(deg).padStart(3, '0')}
              </text>
            );
          })}

          {/* Concentric Segmented Matrix Rings */}
          {rings.map((ring, rIdx) => {
            const step = 360 / ring.count;
            const rot = (frame.timeSec * 16 * ring.speed) % 360;
            return (
              <g key={rIdx} transform={`rotate(${rot.toFixed(1)}, ${cx}, ${cy})`}>
                {Array.from({ length: ring.count }, (_, idx) => {
                  const hash = (idx * 7 + rIdx * 13) % 11;
                  const fill =
                    hash < 2
                      ? '#76d4eb'
                      : hash < 5
                        ? '#3e6d85'
                        : hash < 8
                          ? '#1d303d'
                          : '#111a22';
                  return (
                    <path
                      key={idx}
                      d={arcSectorPath(cx, cy, ring.rIn, ring.rOut, idx * step + 1.2, (idx + 1) * step - 1.2)}
                      fill={fill}
                    />
                  );
                })}
              </g>
            );
          })}

          {/* Sweeping Vector Line */}
          <line
            x1={cx}
            y1={cy}
            x2={cx + Math.cos(((frame.radialAngle - 90) * Math.PI) / 180) * 78 + Math.sin(frame.timeSec * 37) * 0.7}
            y2={cy + Math.sin(((frame.radialAngle - 90) * Math.PI) / 180) * 78 + Math.cos(frame.timeSec * 41) * 0.7}
            stroke="#9be8fa"
            strokeWidth="0.6"
            strokeOpacity="0.85"
            className="hud-fuzz-cyan"
          />

          {/* Orbiting Orange Blip */}
          <circle cx={bx} cy={by} r="4.5" fill="#e85527" fillOpacity="0.25" stroke="#e85527" strokeWidth="0.55" />
          <circle cx={bx} cy={by} r="2" fill="#e85527" />

          {/* Center Reticle + Count */}
          <circle cx={cx} cy={cy} r="23" fill="#090c10" stroke="#2c4152" strokeWidth="0.6" />
          <ellipse cx={cx} cy={cy} rx="18" ry="12" fill="none" stroke="#45667a" strokeWidth="0.45" className="hud-fuzz-cyan" transform={`rotate(${frame.radialAngle * 0.5}, ${cx}, ${cy})`} />
          <text
            x={cx}
            y={cy + 5}
            textAnchor="middle"
            fill="#e6f1f7"
            fontSize="16"
            fontFamily="Chakra Petch"
            fontWeight="600"
          >
            46
          </text>
        </svg>

        {/* Bottom-Left 4 Mini Channel Bars */}
        <div className="absolute bottom-0.5 left-0.5 w-16 space-y-[2px] text-[6px] font-mono-hud tabular-nums">
          {frame.signalBars.map((v, i) => (
            <div key={i} className="grid grid-cols-[12px_1fr] items-center gap-1">
              <span className="text-[#5c7282]">C{i + 1}</span>
              <div className="h-[3px] bg-[#15202b]">
                <div className="h-full bg-[#76d4eb]" style={{ width: `${v}%` }} />
              </div>
            </div>
          ))}
        </div>

        {/* Bottom-Right Timestamp */}
        <div className="absolute bottom-0.5 right-0.5 text-[6.5px] font-mono-hud text-[#5c7282] tabular-nums text-right">
          <div>SEC 11-B</div>
          <div className="text-[#76d4eb]">00:{String(Math.floor(frame.timeSec) % 60).padStart(2, '0')}</div>
        </div>
      </div>
    </HudPanel>
  );
};
