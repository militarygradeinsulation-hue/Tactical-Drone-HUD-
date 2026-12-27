import React from 'react';
import { Pause, Play } from 'lucide-react';
import { TelemetryFrame } from '../../types/telemetry';
import { HudPanel } from '../HudPanel';

interface Props {
  frame: TelemetryFrame;
  onTogglePlay: () => void;
  onScrub: (progress: number) => void;
}

export const WindAttitudeFooter: React.FC<Props> = ({ frame, onTogglePlay, onScrub }) => {
  const ticks = [-60, -40, -20, 0, 20, 40, 60];
  const windRad = (frame.windHeading * Math.PI) / 180;

  return (
    <div className="grid grid-cols-[126px_1fr] gap-1.5 min-h-0 h-full">
      {/* Wind Vector Polar Compass */}
      <HudPanel title="WIND VECTOR" className="h-full">
        <div className="flex-1 min-h-0 flex items-center justify-between gap-1">
          <svg viewBox="0 0 70 70" className="w-14 h-14 shrink-0">
            <circle cx="35" cy="35" r="29" fill="none" stroke="#263746" strokeWidth="0.9" />
            <circle cx="35" cy="35" r="20" fill="none" stroke="#1a2632" strokeWidth="0.7" strokeDasharray="2 2" />
            <circle cx="35" cy="35" r="10" fill="none" stroke="#1a2632" strokeWidth="0.7" />
            <line x1="35" y1="4" x2="35" y2="66" stroke="#17222d" strokeWidth="0.6" />
            <line x1="4" y1="35" x2="66" y2="35" stroke="#17222d" strokeWidth="0.6" />
            <line
              x1="35"
              y1="35"
              x2={35 + Math.sin(windRad) * 24}
              y2={35 - Math.cos(windRad) * 24}
              stroke="#76d4eb"
              strokeWidth="1.4"
            />
            <circle
              cx={35 + Math.sin(windRad) * 24}
              cy={35 - Math.cos(windRad) * 24}
              r="2.2"
              fill="#e85527"
            />
            <circle cx="35" cy="35" r="2" fill="#e6f1f7" />
          </svg>
          <div className="text-right font-mono-hud tabular-nums">
            <div className="text-[14px] leading-none font-hud font-semibold text-[#e6f1f7]">
              {String(frame.windHeading).padStart(3, '0')}°
            </div>
            <div className="text-[7px] text-[#5c7282] mt-1">14.2 KTS</div>
          </div>
        </div>
      </HudPanel>

      {/* Attitude / Magnetic Tape + Mission Timeline Scrubber */}
      <HudPanel
        title="ATTITUDE / MAGNETIC"
        rightMeta={<span className="text-[#76d4eb] tabular-nums">HDG {String(frame.heading).padStart(3, '0')}°</span>}
        className="h-full"
      >
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-1">
          {/* Sliding Compass Tape */}
          <div className="relative h-6 bg-[#0a0f15] border border-[#1a2632] overflow-hidden flex items-center justify-center">
            <div className="w-full flex justify-between px-4 text-[7px] font-mono-hud text-[#5c7282] tabular-nums">
              {ticks.map((offset) => {
                const deg = (frame.heading + offset + 360) % 360;
                return (
                  <span key={offset} className={offset === 0 ? 'opacity-0' : ''}>
                    {String(deg).padStart(3, '0')}
                  </span>
                );
              })}
            </div>
            <div className="absolute px-2 py-[1px] bg-[#0c141c] border border-[#76d4eb] text-[9px] font-mono-hud font-semibold text-[#e6f1f7] tabular-nums">
              {String(frame.heading).padStart(3, '0')}°
            </div>
          </div>

          {/* Coordinates Row */}
          <div className="grid grid-cols-3 gap-2 text-[8px] font-mono-hud tabular-nums">
            <div>
              <span className="text-[#4e6373] block text-[6.5px]">LAT</span>
              <span className="text-[#d6e3eb]">{frame.lat.toFixed(5)}</span>
            </div>
            <div>
              <span className="text-[#4e6373] block text-[6.5px]">LON</span>
              <span className="text-[#d6e3eb]">{frame.lon.toFixed(4)}</span>
            </div>
            <div className="text-right">
              <span className="text-[#4e6373] block text-[6.5px]">HDG / MAG</span>
              <span className="text-[#e85527]">
                {String(frame.heading).padStart(3, '0')}/{String((frame.heading + 357) % 360).padStart(3, '0')}
              </span>
            </div>
          </div>

          {/* Interactive Timeline Scrubber */}
          <div className="flex items-center gap-2 pt-0.5 border-t border-[#16202a]">
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={frame.isPlaying ? 'Pause simulation' : 'Play simulation'}
              className="w-5 h-5 flex items-center justify-center border border-[#293b4a] bg-[#0e151d] text-[#76d4eb] hover:border-[#76d4eb] transition-colors cursor-pointer shrink-0"
            >
              {frame.isPlaying ? <Pause className="w-2.5 h-2.5" /> : <Play className="w-2.5 h-2.5" />}
            </button>

            <div className="flex items-center gap-1 shrink-0">
              {[0, 0.2, 0.4, 0.6, 0.8].map((p, idx) => {
                const active = Math.abs(frame.missionProgress - p) < 0.12;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onScrub(p)}
                    aria-label={`Jump to waypoint ${idx + 1}`}
                    className={`w-2 h-2 rounded-full transition-colors cursor-pointer ${
                      active ? 'bg-[#e6f1f7]' : 'bg-[#364958] hover:bg-[#76d4eb]'
                    }`}
                  />
                );
              })}
            </div>

            <input
              type="range"
              min={0}
              max={1000}
              value={Math.round(frame.missionProgress * 1000)}
              onChange={(e) => onScrub(Number(e.target.value) / 1000)}
              aria-label="Mission flight timeline scrubber"
              className="flex-1 h-1 accent-[#76d4eb] bg-[#17222d] cursor-pointer"
            />

            <span className="text-[7px] font-mono-hud text-[#6f8596] tabular-nums shrink-0">
              {(frame.missionProgress * 23).toFixed(1)}s / 23.0s
            </span>
          </div>
        </div>
      </HudPanel>
    </div>
  );
};
