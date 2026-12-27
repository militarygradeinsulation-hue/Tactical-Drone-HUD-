import React from 'react';
import { TelemetryFrame } from '../../types/telemetry';
import { HudPanel } from '../HudPanel';

interface Props {
  frame: TelemetryFrame;
}

export const SignalStackAndParticlePanels: React.FC<Props> = ({ frame }) => {
  const rows = 11;
  const histBars = 20;

  return (
    <div className="flex flex-col gap-1.5 min-h-0 h-full">
      {/* Signal Stack EQ */}
      <HudPanel title="SIGNAL STACK" rightMeta="4-CH" className="flex-1 min-h-0">
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-1">
          <div className="flex items-baseline justify-between">
            <span className="text-[22px] leading-none font-hud font-semibold text-[#e6f1f7] tabular-nums">
              {frame.signalStackPct}
              <span className="text-[11px] text-[#7a8f9e] ml-0.5">%</span>
            </span>
            <span className="text-[7px] font-mono-hud text-[#76d4eb]">SYNC OK</span>
          </div>

          {/* 4-Column Stacked LED Equalizer */}
          <div className="flex-1 min-h-0 grid grid-cols-4 gap-1.5 py-0.5">
            {frame.signalBars.map((val, colIdx) => {
              const activeCount = Math.round((val / 100) * rows);
              return (
                <div key={colIdx} className="flex flex-col justify-between gap-[2px] h-full">
                  {Array.from({ length: rows }, (_, rIdx) => {
                    const fromBottom = rows - 1 - rIdx;
                    const active = fromBottom < activeCount;
                    const color = !active
                      ? 'bg-[#121a22]'
                      : fromBottom >= 9
                        ? 'bg-[#e85527]'
                        : fromBottom >= 5
                          ? 'bg-[#ece3b4]'
                          : 'bg-[#5ab5ce]';
                    return <div key={rIdx} className={`flex-1 ${color} transition-colors duration-100`} />;
                  })}
                </div>
              );
            })}
          </div>

          {/* Column Footer Values */}
          <div className="grid grid-cols-4 gap-1.5 text-center text-[7px] font-mono-hud text-[#7a8f9e] border-t border-[#16202a] pt-0.5 tabular-nums">
            {frame.signalBars.map((v, idx) => (
              <span key={idx}>{v}%</span>
            ))}
          </div>
        </div>
      </HudPanel>

      {/* Particle Count Histogram */}
      <HudPanel title="PARTICLE COUNT" rightMeta="PPM" className="h-[46%] min-h-0">
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-1">
          <div className="flex items-baseline justify-between">
            <span className="text-[20px] leading-none font-hud font-semibold text-[#e6f1f7] tabular-nums">
              {frame.particleCount}
            </span>
            <span className="text-[7px] font-mono-hud text-[#5c7282]">MAX 10K</span>
          </div>

          <div className="flex-1 min-h-0 flex items-end gap-[2px] border-b border-[#1b2733] pb-0.5">
            {Array.from({ length: histBars }, (_, i) => {
              const bell = Math.exp(-Math.pow((i - 6.5) / 5.2, 2));
              const jitter = 0.85 + Math.sin(frame.timeSec * 3.1 + i * 0.9) * 0.14;
              const hPct = Math.max(10, Math.min(98, Math.round(bell * jitter * 95)));
              const isPeakBar = i === 5 || i === 6;
              return (
                <div
                  key={i}
                  className={`flex-1 transition-all duration-150 ${
                    isPeakBar ? 'bg-[#e85527]' : i < 10 ? 'bg-[#6bbcd4]' : 'bg-[#2c4657]'
                  }`}
                  style={{ height: `${hPct}%` }}
                />
              );
            })}
          </div>
        </div>
      </HudPanel>
    </div>
  );
};
