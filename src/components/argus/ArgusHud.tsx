import React from 'react';
import { ArgusStageMode, ArgusTelemetryFrame } from '../../types/telemetry';
import { ArgusBottomLeft } from './ArgusBottomLeft';
import { ArgusMainStage } from './ArgusMainStage';
import { ArgusMiddleCluster } from './ArgusMiddleCluster';
import { ArgusRightTelemetry } from './ArgusRightTelemetry';

interface Props {
  frame: ArgusTelemetryFrame;
  onChangeStageMode: (mode: ArgusStageMode) => void;
  onSelectCandidate: (id: string) => void;
}

export const ArgusHud: React.FC<Props> = ({
  frame,
  onChangeStageMode,
  onSelectCandidate,
}) => {
  return (
    <div className="hud-theme-argus w-full h-full min-w-[1280px] p-1.5 grid grid-cols-[49fr_28fr_23fr] gap-1.5">
      {/* LEFT HALF: Main Convergence Stage + Bottom Vector Radar / Entity Mesh */}
      <div className="grid grid-rows-[66fr_34fr] gap-1.5 min-h-0">
        <ArgusMainStage frame={frame} onChangeStageMode={onChangeStageMode} />
        <ArgusBottomLeft frame={frame} />
      </div>

      {/* MIDDLE-RIGHT CLUSTER: Vector Spine + Collision/Hex Cube + Gyro/Biometric + Query Terminal */}
      <ArgusMiddleCluster frame={frame} onSelectCandidate={onSelectCandidate} />

      {/* FAR-RIGHT TELEMETRY: 7-Segment Countdown, RF Waveform, Vitals, Gaussian Curves, Sys Weight */}
      <ArgusRightTelemetry frame={frame} />
    </div>
  );
};
