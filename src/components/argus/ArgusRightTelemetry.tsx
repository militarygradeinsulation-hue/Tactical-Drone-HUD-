import React from 'react';
import { ArgusTelemetryFrame } from '../../types/telemetry';
import { HudPanel } from '../HudPanel';

interface Props {
  frame: ArgusTelemetryFrame;
}

export const ArgusRightTelemetry: React.FC<Props> = ({ frame }) => {
  const gateX = ((frame.timeSec * 36) % 210) + 12;

  return (
    <div className="flex flex-col gap-1.5 min-h-0 h-full">
      {/* Top Digital Timer + Multi-Track Waveform */}
      <div className="grid grid-cols-[1fr] gap-1.5 h-[26%] min-h-0">
        <HudPanel title="TIME TO CONVERGENCE" rightMeta="ARG-06" className="h-full">
          <div className="flex-1 min-h-0 flex flex-col justify-between gap-1">
            <div className="flex items-center justify-between bg-[#140806] border border-[#3d1c14] px-2 py-1">
              <div className="text-[24px] leading-none font-mono-hud font-bold text-[#e8512b] tabular-nums tracking-widest">
                {frame.countdownStr}
                <span className="text-[11px] text-[#9c452f] ml-1">-{frame.countdownSub}</span>
              </div>
              <div className="text-right text-[6.5px] font-mono-hud text-[#9e533e] tabular-nums">
                <div>SECTOR B-14</div>
                <div className="text-[#e8c68e]">SYNC LOCKED</div>
              </div>
            </div>

            {/* Multi-track RF Waveform */}
            <div className="relative flex-1 min-h-0 border border-[#2a1612] bg-[#0a0504]">
              <svg viewBox="0 0 260 44" preserveAspectRatio="none" className="w-full h-full hud-fuzz-crimson">
                {[11, 22, 33].map((y, row) => {
                  const pts = Array.from({ length: 130 }, (_, i) => {
                    const x = (i / 129) * 260;
                    const t = frame.timeSec;
                    const amp =
                      Math.sin(i * 1.15 + t * 14 + row) * 2.8 +
                      Math.cos(i * 3.3 - t * 23 + row * 2) * 1.6;
                    return `${x.toFixed(1)},${(y + amp).toFixed(1)}`;
                  }).join(' ');
                  return (
                    <g key={row}>
                      <polyline points={pts} fill="none" stroke="#e8512b" strokeWidth="1.2" strokeOpacity="0.22" />
                      <polyline points={pts} fill="none" stroke="#ff724c" strokeWidth="0.45" />
                    </g>
                  );
                })}
                <rect
                  x={gateX}
                  y="2"
                  width="24"
                  height="40"
                  fill="#e8512b"
                  fillOpacity="0.08"
                  stroke="#f2ded6"
                  strokeWidth="0.5"
                />
              </svg>
            </div>
          </div>
        </HudPanel>
      </div>

      {/* Lower Split: Biometric Vitals (Left) + System Weight / Allocation (Right) */}
      <div className="grid grid-cols-[1.15fr_0.85fr] gap-1.5 flex-1 min-h-0">
        {/* Biometric Vitals & Gaussian Phase Curves */}
        <div className="flex flex-col gap-1.5 min-h-0">
          <HudPanel title="VITALS PROFILE" rightMeta="ARG-11" className="flex-1 min-h-0">
            <div className="flex-1 min-h-0 flex flex-col justify-between gap-1">
              {[
                { label: 'HEART RATE', val: `${frame.heartRate}`, unit: 'bpm', pct: 68 },
                { label: 'SKIN CONDUCT', val: `${frame.skinConductance}`, unit: 'uS', pct: 46 },
                { label: 'PUPIL DILATE', val: `${frame.pupilDilation}`, unit: '%', pct: 34 },
                { label: 'OXYGEN LEVEL', val: `${frame.oxygenLevel}`, unit: 'mg/dL', pct: 76 },
              ].map((m, idx) => {
                const sparkPts = Array.from({ length: 28 }, (_, k) => {
                  const sx = (k / 27) * 64;
                  const sy =
                    7 +
                    Math.sin(k * 1.4 + frame.timeSec * 8 + idx) * 2.5 +
                    Math.cos(k * 3.1 - frame.timeSec * 15) * 1.2;
                  return `${sx.toFixed(1)},${sy.toFixed(1)}`;
                }).join(' ');
                return (
                  <div key={m.label} className="border-b border-[#24120e] pb-1">
                    <div className="flex justify-between text-[6.5px] font-mono-hud text-[#9e533e]">
                      <span>{m.label}</span>
                      <span className="text-[#e8c68e]">NOMINAL</span>
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <div className="text-[14px] leading-none font-hud font-semibold text-[#f2ded6] tabular-nums">
                        {m.val}
                        <span className="text-[7px] font-mono-hud text-[#9e533e] ml-1">{m.unit}</span>
                      </div>
                      <svg viewBox="0 0 64 14" className="w-16 h-3.5 hud-fuzz-crimson">
                        <polyline points={sparkPts} fill="none" stroke="#ff724c" strokeWidth="0.55" />
                      </svg>
                    </div>
                    <div className="h-[3px] bg-[#1e0f0c] mt-1 relative">
                      <div className="h-full bg-[#e8512b]" style={{ width: `${m.pct}%` }} />
                    </div>
                  </div>
                );
              })}

              {/* Overlapping Gaussian Bell Curves */}
              <div className="flex-1 min-h-0 flex flex-col justify-end pt-1">
                <div className="text-[6.5px] font-mono-hud text-[#9e533e] mb-0.5">PHASE CURVES</div>
                <svg viewBox="0 0 140 52" preserveAspectRatio="none" className="w-full h-12">
                  {[
                    { peakX: 35, h: 24, c: '#7a3423' },
                    { peakX: 58, h: 32, c: '#a6452d' },
                    { peakX: 82, h: 30, c: '#c95638' },
                    { peakX: 108, h: 46, c: '#e88b5a' },
                  ].map((curve, i) => {
                    const shift = Math.sin(frame.timeSec * 1.1 + i) * 4;
                    const px = curve.peakX + shift;
                    const d = `M ${px - 32},50 Q ${px - 14},50 ${px},${50 - curve.h} Q ${px + 14},50 ${px + 32},50 Z`;
                    return (
                      <path
                        key={i}
                        d={d}
                        fill={curve.c}
                        fillOpacity="0.28"
                        stroke={curve.c}
                        strokeWidth="0.9"
                      />
                    );
                  })}
                </svg>
              </div>
            </div>
          </HudPanel>

          <HudPanel title="CONVERGENCE" rightMeta="0.997" className="h-[23%] min-h-0">
            <div className="flex-1 min-h-0 flex flex-col justify-between">
              <div className="border border-[#b38856] bg-[#21130b] px-1.5 py-0.5 text-center text-[7px] font-mono-hud font-bold text-[#e8c68e] tracking-wider">
                PROXIMITY CONFIRMED
              </div>
              <div className="grid grid-cols-4 gap-1 text-[6.5px] font-mono-hud tabular-nums">
                {[88, 92, 96, 84].map((v, i) => (
                  <div key={i}>
                    <div className="text-[#9e533e]">N{i + 1}</div>
                    <div className="text-[#f2ded6]">{v}</div>
                    <div className="h-[2px] bg-[#e8512b]" style={{ width: `${v}%` }} />
                  </div>
                ))}
              </div>
            </div>
          </HudPanel>
        </div>

        {/* Far-Right System Weight & Allocation */}
        <div className="flex flex-col gap-1.5 min-h-0">
          <HudPanel title="SYS WEIGHT" rightMeta="ARG-12" className="flex-1 min-h-0">
            <div className="flex-1 min-h-0 flex flex-col justify-between gap-1">
              <div>
                <div className="text-[16px] leading-none font-hud font-semibold text-[#f2ded6] tabular-nums">
                  {frame.systemWeight}
                </div>
                <div className="text-[6.5px] font-mono-hud text-[#9e533e] mt-0.5 tabular-nums">
                  MEM 92.4%
                </div>
              </div>

              {/* Tall Vertical Stacked Allocation Bar */}
              <div className="flex-1 min-h-0 flex items-stretch gap-1.5 my-1">
                <div className="w-6 bg-[#1c0d09] border border-[#3d1c14] flex flex-col justify-end">
                  <div className="w-full bg-[#e8512b]" style={{ height: '48%' }} />
                  <div className="w-full bg-[#b8371c]" style={{ height: '24%' }} />
                  <div className="w-full bg-[#76d4eb]" style={{ height: '6%' }} />
                </div>
                <div className="flex-1 flex flex-col justify-between text-[6.5px] font-mono-hud text-[#9e533e] tabular-nums">
                  <div>
                    <div className="text-[#e8c68e]">UNALLOC</div>
                    <div className="text-[#f2ded6]">5,667</div>
                  </div>
                  <div>
                    <div className="text-[#e8512b]">CORE</div>
                    <div className="text-[#f2ded6]">44,118</div>
                  </div>
                  <div>
                    <div className="text-[#76d4eb]">SYSTEM</div>
                    <div className="text-[#f2ded6]">3,489</div>
                  </div>
                </div>
              </div>

              <div className="border-t border-[#2a1612] pt-1">
                <div className="text-[6px] font-mono-hud text-[#9e533e] mb-0.5">TOTAL / USED</div>
                <svg viewBox="0 0 80 22" className="w-full h-5">
                  <path
                    d="M0,18 L18,12 L34,15 L52,6 L68,9 L80,4"
                    fill="none"
                    stroke="#d94e2b"
                    strokeWidth="1"
                  />
                </svg>
              </div>
            </div>
          </HudPanel>

          <HudPanel title="HORIZON T+0" rightMeta="ARG-21" className="h-[28%] min-h-0">
            <div className="flex-1 min-h-0 flex flex-col justify-between">
              <svg viewBox="0 0 90 36" className="w-full flex-1">
                <line x1="0" y1="28" x2="90" y2="28" stroke="#4f2318" strokeWidth="0.7" />
                <polygon
                  points={`36,28 ${44 + Math.sin(frame.timeSec * 2) * 3},4 52,28`}
                  fill="#e8512b"
                  fillOpacity="0.35"
                  stroke="#e8512b"
                  strokeWidth="0.9"
                />
              </svg>
              <div className="flex justify-between text-[6.5px] font-mono-hud text-[#9e533e] border-t border-[#2a1612] pt-0.5 tabular-nums">
                <span>SNR 18.4</span>
                <span className="text-[#f2ded6]">0.194</span>
              </div>
            </div>
          </HudPanel>
        </div>
      </div>
    </div>
  );
};
