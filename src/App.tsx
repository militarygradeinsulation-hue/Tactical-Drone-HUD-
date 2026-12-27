import { CalibrationClusterPanel } from './components/left/CalibrationClusterPanel';
import { DroneDiagnosticPanel } from './components/left/DroneDiagnosticPanel';
import { PowerAndThrustRow } from './components/left/PowerAndThrustRow';
import { SensorWaveformPanel } from './components/left/SensorWaveformPanel';
import { MissionMapPanel } from './components/center/MissionMapPanel';
import { SignalBandSpectrum } from './components/center/SignalBandSpectrum';
import { TerrainProfileAndTelemetry } from './components/center/TerrainProfileAndTelemetry';
import { WindAttitudeFooter } from './components/center/WindAttitudeFooter';
import { CoordLogColumn } from './components/right/CoordLogColumn';
import { DroneFleetPanel } from './components/right/DroneFleetPanel';
import { RadialTelemetryPanel } from './components/right/RadialTelemetryPanel';
import { SectorScanPanel } from './components/right/SectorScanPanel';
import { SignalDecodeAndTargetMatrix } from './components/right/SignalDecodeAndTargetMatrix';
import { SignalStackAndParticlePanels } from './components/right/SignalStackAndParticlePanels';
import { useTelemetrySimulation } from './hooks/useTelemetrySimulation';

export default function App() {
  const { frame, scrubTo, togglePlay, toggleAutonomous, selectDrone } = useTelemetrySimulation();

  return (
    <main className="w-full h-screen min-h-[760px] bg-[#090c10] text-[#d6e3eb] p-1.5 overflow-x-auto lg:overflow-hidden hud-scanlines select-none">
      <div className="w-full h-full min-w-[1280px] grid grid-cols-[31fr_34.5fr_23fr_11.5fr] gap-1.5">
        {/* LEFT COLUMN: Drone Diagnostics, Power/Thrust, Sensor Waveform, Calibration & Signal Matrix */}
        <div className="grid grid-rows-[40fr_17fr_14fr_29fr] gap-1.5 min-h-0">
          <DroneDiagnosticPanel frame={frame} onToggleAutonomous={toggleAutonomous} />
          <PowerAndThrustRow frame={frame} />
          <SensorWaveformPanel frame={frame} />
          <CalibrationClusterPanel frame={frame} />
        </div>

        {/* CENTER COLUMN: Signal Band Spectrum, Mission Map + Altitude, Terrain Profile, Wind & Attitude */}
        <div className="grid grid-rows-[12.5fr_46.5fr_27.5fr_13.5fr] gap-1.5 min-h-0">
          <SignalBandSpectrum frame={frame} />
          <MissionMapPanel frame={frame} onJumpProgress={scrubTo} />
          <TerrainProfileAndTelemetry frame={frame} />
          <WindAttitudeFooter
            frame={frame}
            onTogglePlay={togglePlay}
            onScrub={scrubTo}
          />
        </div>

        {/* RIGHT TACTICAL COLUMN: Sector Scan + (Signal Decode / Target Matrix / Access Log | Drone Fleet) */}
        <div className="grid grid-rows-[33fr_67fr] gap-1.5 min-h-0">
          <SectorScanPanel frame={frame} />
          <div className="grid grid-cols-[1.06fr_0.94fr] gap-1.5 min-h-0">
            <div className="grid grid-rows-[54fr_46fr] gap-1.5 min-h-0">
              <SignalDecodeAndTargetMatrix frame={frame} />
              <RadialTelemetryPanel frame={frame} />
            </div>
            <DroneFleetPanel frame={frame} onSelectDrone={selectDrone} />
          </div>
        </div>

        {/* FAR-RIGHT TELEMETRY STACK: Signal Stack, Particle Count, Coordinate Log */}
        <div className="grid grid-rows-[44fr_56fr] gap-1.5 min-h-0">
          <SignalStackAndParticlePanels frame={frame} />
          <CoordLogColumn frame={frame} />
        </div>
      </div>
    </main>
  );
}
