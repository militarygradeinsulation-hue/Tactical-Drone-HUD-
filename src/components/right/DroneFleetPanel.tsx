import React from 'react';
import { DroneStatus, TelemetryFrame } from '../../types/telemetry';
import { HudPanel } from '../HudPanel';

interface Props {
  frame: TelemetryFrame;
  onSelectDrone: (id: number) => void;
}

function getStatusBadgeStyle(status: DroneStatus): string {
  switch (status) {
    case 'OPERATIONAL':
      return 'bg-[#6bbcd4] text-[#071017]';
    case 'ALERT':
      return 'bg-[#e85527] text-[#090c10]';
    case 'STANDBY':
      return 'bg-[#ece3b4] text-[#090c10]';
    case 'OFFLINE':
      return 'bg-transparent border border-[#2a3947] text-[#5c7282]';
  }
}

function getRingStroke(status: DroneStatus): string {
  switch (status) {
    case 'OPERATIONAL':
      return '#76d4eb';
    case 'ALERT':
      return '#e85527';
    case 'STANDBY':
      return '#ece3b4';
    case 'OFFLINE':
      return '#2a3947';
  }
}

export const DroneFleetPanel: React.FC<Props> = ({ frame, onSelectDrone }) => {
  const operationalCount = frame.fleet.filter((d) => d.status !== 'OFFLINE').length;
  const ringR = 9;
  const circumference = 2 * Math.PI * ringR;

  return (
    <HudPanel
      title="DRONE FLEET"
      rightMeta={<span className="text-[#76d4eb] tabular-nums">ACTIVE</span>}
      className="h-full"
    >
      <div className="flex flex-col h-full min-h-0">
        {/* Active Fleet Counter */}
        <div className="pb-1.5 mb-1 border-b border-[#16202a] shrink-0">
          <div className="text-[7px] font-mono-hud text-[#5c7282] uppercase">ONLINE UNITS</div>
          <div className="text-[22px] leading-none font-hud font-semibold text-[#e6f1f7] tabular-nums">
            {operationalCount + 32}
            <span className="text-[#5c7282] text-[16px]">/48</span>
          </div>
          <div className="grid grid-cols-[24px_34px_1fr] text-[6.5px] font-mono-hud text-[#4e6373] mt-1">
            <span>ARC</span>
            <span>UNIT</span>
            <span className="text-right">STATUS</span>
          </div>
        </div>

        {/* Scrollable Interactive Drone List */}
        <div className="flex-1 min-h-0 overflow-y-auto hud-scroll pr-0.5 space-y-[2px]">
          {frame.fleet.map((drone) => {
            const isSelected = drone.id === frame.selectedDroneId;
            const dashOffset = circumference * (1 - drone.battery / 100);
            const ringColor = getRingStroke(drone.status);

            return (
              <button
                key={drone.id}
                type="button"
                onClick={() => onSelectDrone(drone.id)}
                className={`w-full text-left grid grid-cols-[22px_36px_1fr] items-center gap-1 px-1 py-1 border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#12222f] border-[#76d4eb]/70'
                    : 'bg-transparent border-transparent hover:bg-[#0f1720] hover:border-[#1e2c38]'
                }`}
              >
                {/* Circular Progress Arc */}
                <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0">
                  <circle cx="12" cy="12" r={ringR} fill="none" stroke="#18232d" strokeWidth="2" />
                  <circle
                    cx="12"
                    cy="12"
                    r={ringR}
                    fill="none"
                    stroke={ringColor}
                    strokeWidth="2"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    transform="rotate(-90 12 12)"
                  />
                </svg>

                {/* Unit ID + Altitude */}
                <div className="min-w-0 font-mono-hud tabular-nums">
                  <div className="text-[11px] leading-none font-hud font-semibold text-[#e6f1f7]">
                    {drone.id}
                  </div>
                  <div className="text-[6.5px] text-[#5c7282] truncate">
                    {drone.battery}% · {drone.altitude}m
                  </div>
                </div>

                {/* Status Label */}
                <div className="flex justify-end">
                  <span
                    className={`px-1.5 py-[2px] text-[6.5px] font-mono-hud font-bold tracking-wider whitespace-nowrap ${getStatusBadgeStyle(
                      drone.status
                    )}`}
                  >
                    {drone.status}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </HudPanel>
  );
};
