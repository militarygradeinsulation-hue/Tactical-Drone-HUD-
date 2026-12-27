import React from 'react';
import { TelemetryFrame } from '../../types/telemetry';
import { HudPanel } from '../HudPanel';

interface Props {
  frame: TelemetryFrame;
}

export const SectorScanPanel: React.FC<Props> = ({ frame }) => {
  const cx = 100;
  const cy = 96;
  const rMax = 80;

  // Sweep wedge path (38 deg arc behind radarAngle)
  const aEnd = ((frame.radarAngle - 90) * Math.PI) / 180;
  const aStart = ((frame.radarAngle - 128) * Math.PI) / 180;
  const x1 = cx + Math.cos(aStart) * rMax;
  const y1 = cy + Math.sin(aStart) * rMax;
  const x2 = cx + Math.cos(aEnd) * rMax;
  const y2 = cy + Math.sin(aEnd) * rMax;
  const wedgeD = `M ${cx},${cy} L ${x1.toFixed(2)},${y1.toFixed(2)} A ${rMax},${rMax} 0 0 1 ${x2.toFixed(2)},${y2.toFixed(2)} Z`;

  return (
    <HudPanel
      title="SECTOR SCAN"
      rightMeta={<span className="text-[#76d4eb] tabular-nums">RNG 3.0 KM</span>}
      className="h-full"
    >
      <div className="flex-1 min-h-0 flex flex-col justify-between">
        {/* Circular Radar Scope */}
        <div className="flex-1 min-h-0 flex items-center justify-center">
          <svg viewBox="0 0 200 192" className="w-full h-full max-h-[198px]">
            <defs>
              <linearGradient id="radarWedge" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#76d4eb" stopOpacity="0.05" />
                <stop offset="100%" stopColor="#76d4eb" stopOpacity="0.34" />
              </linearGradient>
            </defs>

            {/* Range Rings */}
            {[26, 52, 80].map((r) => (
              <circle
                key={r}
                cx={cx}
                cy={cy}
                r={r}
                fill="none"
                stroke="#1d2c3a"
                strokeWidth="0.45"
                strokeDasharray={r === 52 ? '2 2' : undefined}
              />
            ))}

            {/* Crosshair Axes */}
            <line x1={cx} y1={cy - rMax} x2={cx} y2={cy + rMax} stroke="#192632" strokeWidth="0.45" />
            <line x1={cx - rMax} y1={cy} x2={cx + rMax} y2={cy} stroke="#192632" strokeWidth="0.45" />

            {/* Outer Degree Ticks */}
            {Array.from({ length: 36 }, (_, i) => {
              const deg = i * 10;
              const rad = ((deg - 90) * Math.PI) / 180;
              const inner = deg % 30 === 0 ? rMax - 5 : rMax - 2.5;
              return (
                <line
                  key={deg}
                  x1={cx + Math.cos(rad) * inner}
                  y1={cy + Math.sin(rad) * inner}
                  x2={cx + Math.cos(rad) * rMax}
                  y2={cy + Math.sin(rad) * rMax}
                  stroke={deg % 30 === 0 ? '#5c7282' : '#263746'}
                  strokeWidth="0.45"
                />
              );
            })}

            {/* Cardinal & 30-deg Labels */}
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
              const rad = ((deg - 90) * Math.PI) / 180;
              const lx = cx + Math.cos(rad) * (rMax + 9);
              const ly = cy + Math.sin(rad) * (rMax + 9);
              return (
                <text
                  key={deg}
                  x={lx}
                  y={ly + 2}
                  textAnchor="middle"
                  fill="#4e6373"
                  fontSize="6"
                  fontFamily="JetBrains Mono"
                >
                  {String(deg).padStart(3, '0')}
                </text>
              );
            })}

            {/* Sweep Cone & Leading Beam */}
            <path d={wedgeD} fill="url(#radarWedge)" />
            <line x1={cx} y1={cy} x2={x2 + Math.sin(frame.timeSec * 41) * 0.6} y2={y2 + Math.cos(frame.timeSec * 43) * 0.6} stroke="#a6edff" strokeWidth="0.65" className="hud-fuzz-cyan" />

            {/* Radar Blips */}
            {frame.radarBlips.map((blip) => {
              const rad = ((blip.angle - 90) * Math.PI) / 180;
              const bx = cx + Math.cos(rad) * (blip.radius * rMax);
              const by = cy + Math.sin(rad) * (blip.radius * rMax);
              const delta = (frame.radarAngle - blip.angle + 360) % 360;
              const glowOpacity = delta < 110 ? 1 - delta / 140 : 0.25;
              const color =
                blip.type === 'hostile'
                  ? '#e85527'
                  : blip.type === 'beacon'
                    ? '#ece3b4'
                    : '#76d4eb';

              return (
                <g key={blip.id} style={{ opacity: glowOpacity }}>
                  <circle cx={bx} cy={by} r="4.5" fill={color} fillOpacity="0.18" stroke={color} strokeWidth="0.6" />
                  <circle cx={bx} cy={by} r="1.8" fill={color} />
                </g>
              );
            })}

            <circle cx={cx} cy={cy} r="2.2" fill="#e6f1f7" />
          </svg>
        </div>

        {/* Bottom Mini Target Readout */}
        <div className="border-t border-[#16202a] pt-1 mt-1 grid grid-cols-[62px_1fr] gap-2 items-center text-[7px] font-mono-hud tabular-nums">
          <div>
            <div className="text-[#5c7282] text-[6.5px]">ACTIVE HDG</div>
            <div className="text-[15px] leading-none font-hud font-semibold text-[#e6f1f7]">
              {String(frame.heading).padStart(3, '0')}
              <span className="text-[7px] text-[#5c7282] ml-0.5">DEG</span>
            </div>
          </div>

          <div className="space-y-[1px]">
            <div className="grid grid-cols-4 text-[#4e6373] text-[6.5px]">
              <span>ID</span>
              <span>AZM</span>
              <span>RNG</span>
              <span className="text-right">ALT</span>
            </div>
            {frame.radarBlips.slice(0, 3).map((b) => (
              <div key={b.id} className="grid grid-cols-4 text-[#b8c9d4]">
                <span className={b.type === 'hostile' ? 'text-[#e85527]' : 'text-[#76d4eb]'}>{b.id}</span>
                <span>{String(b.azm).padStart(3, '0')}</span>
                <span>{b.rng}</span>
                <span className="text-right">{b.alt}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </HudPanel>
  );
};
