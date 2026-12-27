import React from 'react';
import { TelemetryFrame } from '../../types/telemetry';
import { HudPanel } from '../HudPanel';

interface Props {
  frame: TelemetryFrame;
}

export const CoordLogColumn: React.FC<Props> = ({ frame }) => {
  return (
    <HudPanel
      title="COORD LOG"
      rightMeta="UTC"
      className="h-full"
    >
      <div className="flex-1 min-h-0 flex flex-col">
        <div className="grid grid-cols-[16px_1fr_1fr_22px] text-[6.5px] font-mono-hud text-[#4e6373] border-b border-[#16202a] pb-0.5 mb-0.5 shrink-0">
          <span>#</span>
          <span>LAT</span>
          <span>LON</span>
          <span className="text-right">ALT</span>
        </div>

        <div className="flex-1 min-h-0 overflow-hidden flex flex-col justify-between text-[7px] font-mono-hud tabular-nums">
          {frame.coordLogs.map((entry, idx) => {
            const isActive = idx === frame.activeLogRow;
            return (
              <div
                key={entry.index}
                className={`grid grid-cols-[16px_1fr_1fr_22px] items-center px-0.5 leading-tight ${
                  isActive
                    ? 'bg-[#76d4eb]/20 text-[#9be8fa] border-l border-[#76d4eb]'
                    : 'text-[#6a8191]'
                }`}
              >
                <span className="text-[#455a69]">{String(entry.index).padStart(2, '0')}</span>
                <span>{entry.lat}</span>
                <span>{entry.lon}</span>
                <span className="text-right">{entry.alt}</span>
              </div>
            );
          })}
        </div>
      </div>
    </HudPanel>
  );
};
