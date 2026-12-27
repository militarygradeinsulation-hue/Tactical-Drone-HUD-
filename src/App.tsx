import { useState } from 'react';
import { Box, Cpu, Gamepad2, Pause, Play } from 'lucide-react';
import { ArgusHud } from './components/argus/ArgusHud';
import { HologridHud } from './components/hologrid/HologridHud';
import { SciFiKitHud } from './components/scifikit/SciFiKitHud';
import { SlicerPanelHud } from './components/slicer/SlicerPanelHud';
import { FutureTerminalHud } from './components/future/FutureTerminalHud';
import { OblivionIntelHud } from './components/threat/OblivionIntelHud';
import { OpenTouchDesignerHud } from './components/otd/OpenTouchDesignerHud';
import { TacticalScene3D } from './components/three/TacticalScene3D';
import { VectorInterceptGame } from './components/game/VectorInterceptGame';
import { AiCommandTools } from './components/tools/AiCommandTools';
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
import { useArgusSimulation } from './hooks/useArgusSimulation';
import { useTelemetrySimulation } from './hooks/useTelemetrySimulation';
import { ScreenStyle } from './types/telemetry';

export default function App() {
  const [screenStyle, setScreenStyle] = useState<ScreenStyle>('vector');

  const vectorSim = useTelemetrySimulation();
  const argusSim = useArgusSimulation();

  const isArgus = screenStyle === 'argus';
  const showSimToggle = screenStyle === 'vector' || screenStyle === 'argus';
  const activePlaying = isArgus ? argusSim.frame.isPlaying : vectorSim.frame.isPlaying;
  const onToggleActivePlay = isArgus ? argusSim.togglePlay : vectorSim.togglePlay;

  return (
    <div
      className={`w-full h-screen min-h-[760px] flex flex-col overflow-x-auto lg:overflow-hidden hud-scanlines select-none transition-colors duration-200 ${
        isArgus ? 'bg-[#080504] text-[#ebd6cd]' : 'bg-[#090c10] text-[#d6e3eb]'
      }`}
    >
      {/* Top Integrated Screen Style & Workspace Switcher Bar */}
      <header
        className={`h-8 shrink-0 px-2 flex items-center justify-between gap-2 border-b text-[10px] font-mono-hud ${
          isArgus
            ? 'bg-[#0c0706] border-[#2c1510] text-[#c25b3e]'
            : 'bg-[#0b1016] border-[#16202a] text-[#6f8596]'
        }`}
      >
        <div className="flex items-center gap-1 min-w-0 overflow-x-auto hud-scroll">
          <span className="uppercase tracking-[0.14em] text-[8.5px] opacity-75 whitespace-nowrap mr-1">
            STYLE
          </span>
          <button
            type="button"
            onClick={() => setScreenStyle('vector')}
            className={`px-2 py-0.5 text-[9px] font-semibold tracking-[0.1em] uppercase border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              screenStyle === 'vector'
                ? 'bg-[#76d4eb] border-[#76d4eb] text-[#071017]'
                : isArgus
                  ? 'bg-transparent border-[#3a1d16] text-[#9e533e] hover:border-[#76d4eb] hover:text-[#76d4eb]'
                  : 'bg-transparent border-[#1e2c38] text-[#7a8f9e] hover:border-[#76d4eb]'
            }`}
          >
            01 · VECTOR
          </button>
          <button
            type="button"
            onClick={() => setScreenStyle('argus')}
            className={`px-2 py-0.5 text-[9px] font-semibold tracking-[0.1em] uppercase border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              screenStyle === 'argus'
                ? 'bg-[#e8512b] border-[#e8512b] text-[#090504]'
                : 'bg-transparent border-[#1e2c38] text-[#7a8f9e] hover:border-[#e8512b] hover:text-[#e8512b]'
            }`}
          >
            02 · ARGUS
          </button>
          <button
            type="button"
            onClick={() => setScreenStyle('hologrid')}
            className={`px-2 py-0.5 text-[9px] font-semibold tracking-[0.1em] uppercase border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              screenStyle === 'hologrid'
                ? 'bg-[#00e5ff] border-[#00e5ff] text-[#04080f]'
                : 'bg-transparent border-[#1e2c38] text-[#7a8f9e] hover:border-[#00e5ff] hover:text-[#00e5ff]'
            }`}
          >
            03 · HOLOGRID (11 THEMES)
          </button>
          <button
            type="button"
            onClick={() => setScreenStyle('scifikit')}
            className={`px-2 py-0.5 text-[9px] font-semibold tracking-[0.1em] uppercase border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              screenStyle === 'scifikit'
                ? 'bg-[#ff2d6f] border-[#ff2d6f] text-[#05080c]'
                : 'bg-transparent border-[#1e2c38] text-[#7a8f9e] hover:border-[#ff2d6f] hover:text-[#ff2d6f]'
            }`}
          >
            04 · SCIFIKIT
          </button>
          <button
            type="button"
            onClick={() => setScreenStyle('slicer')}
            className={`px-2 py-0.5 text-[9px] font-semibold tracking-[0.1em] uppercase border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              screenStyle === 'slicer'
                ? 'bg-[#00d4ff] border-[#00d4ff] text-[#05080d]'
                : 'bg-transparent border-[#1e2c38] text-[#7a8f9e] hover:border-[#00d4ff] hover:text-[#00d4ff]'
            }`}
          >
            05 · SLICER
          </button>
          <button
            type="button"
            onClick={() => setScreenStyle('future')}
            className={`px-2 py-0.5 text-[9px] font-semibold tracking-[0.1em] uppercase border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              screenStyle === 'future'
                ? 'bg-[#ff00d9] border-[#ff00d9] text-[#0a0a14]'
                : 'bg-transparent border-[#1e2c38] text-[#7a8f9e] hover:border-[#ff00d9] hover:text-[#ff00d9]'
            }`}
          >
            06 · FUTURE TUI
          </button>
          <button
            type="button"
            onClick={() => setScreenStyle('oblivion')}
            className={`px-2 py-0.5 text-[9px] font-semibold tracking-[0.1em] uppercase border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              screenStyle === 'oblivion'
                ? 'bg-[#22d3ee] border-[#22d3ee] text-[#000000]'
                : 'bg-transparent border-[#1e2c38] text-[#7a8f9e] hover:border-[#22d3ee] hover:text-[#22d3ee]'
            }`}
          >
            07 · OBLIVION
          </button>
          <button
            type="button"
            onClick={() => setScreenStyle('otd')}
            className={`px-2 py-0.5 text-[9px] font-semibold tracking-[0.1em] uppercase border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              screenStyle === 'otd'
                ? 'bg-[#c084fc] border-[#c084fc] text-[#111318]'
                : 'bg-transparent border-[#1e2c38] text-[#7a8f9e] hover:border-[#c084fc] hover:text-[#c084fc]'
            }`}
          >
            08 · OTD NODES
          </button>

          <span className="mx-1 text-[#243647]">|</span>

          <button
            type="button"
            onClick={() => setScreenStyle('scene3d')}
            className={`px-2 py-0.5 text-[9px] font-semibold tracking-[0.1em] uppercase border transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1 ${
              screenStyle === 'scene3d'
                ? 'bg-[#76d4eb] border-[#76d4eb] text-[#071017]'
                : 'bg-transparent border-[#1e2c38] text-[#9fc8d9] hover:border-[#76d4eb]'
            }`}
          >
            <Box className="w-2.5 h-2.5" />
            <span>3D LAB</span>
          </button>
          <button
            type="button"
            onClick={() => setScreenStyle('game')}
            className={`px-2 py-0.5 text-[9px] font-semibold tracking-[0.1em] uppercase border transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1 ${
              screenStyle === 'game'
                ? 'bg-[#76d4eb] border-[#76d4eb] text-[#071017]'
                : 'bg-transparent border-[#1e2c38] text-[#9fc8d9] hover:border-[#76d4eb]'
            }`}
          >
            <Gamepad2 className="w-2.5 h-2.5" />
            <span>INTERCEPT GAME</span>
          </button>
          <button
            type="button"
            onClick={() => setScreenStyle('tools')}
            className={`px-2 py-0.5 text-[9px] font-semibold tracking-[0.1em] uppercase border transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1 ${
              screenStyle === 'tools'
                ? 'bg-[#76d4eb] border-[#76d4eb] text-[#071017]'
                : 'bg-transparent border-[#1e2c38] text-[#9fc8d9] hover:border-[#76d4eb]'
            }`}
          >
            <Cpu className="w-2.5 h-2.5" />
            <span>AI TOOLS</span>
          </button>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {showSimToggle && (
            <>
              {isArgus ? (
                <span className="hidden xl:inline text-[9px] tracking-wider uppercase text-[#e8c68e] whitespace-nowrap">
                  STAGE: {argusSim.frame.activeStage}
                </span>
              ) : (
                <span className="hidden xl:inline text-[9px] tracking-wider uppercase text-[#76d4eb] whitespace-nowrap">
                  UNIT #{vectorSim.frame.selectedDroneId} · {vectorSim.frame.autonomousMode ? 'AUTONOMOUS' : 'MANUAL'}
                </span>
              )}

              <button
                type="button"
                onClick={onToggleActivePlay}
                className={`flex items-center gap-1 px-2 py-0.5 border text-[9px] uppercase tracking-wider cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  isArgus
                    ? 'border-[#3d1c14] text-[#f2ded6] hover:border-[#e8512b]'
                    : 'border-[#1f2e3b] text-[#d6e3eb] hover:border-[#76d4eb]'
                }`}
              >
                {activePlaying ? <Pause className="w-2.5 h-2.5" /> : <Play className="w-2.5 h-2.5" />}
                <span>{activePlaying ? 'PAUSE' : 'RESUME'}</span>
              </button>
            </>
          )}
        </div>
      </header>

      {/* Active HUD Screen / Workspace Viewport */}
      <main className="flex-1 min-h-0 overflow-x-auto lg:overflow-hidden">
        {screenStyle === 'vector' && (
          <div className="w-full h-full min-w-[1280px] p-1.5 grid grid-cols-[31fr_34.5fr_23fr_11.5fr] gap-1.5">
            {/* LEFT COLUMN */}
            <div className="grid grid-rows-[40fr_17fr_14fr_29fr] gap-1.5 min-h-0">
              <DroneDiagnosticPanel
                frame={vectorSim.frame}
                onToggleAutonomous={vectorSim.toggleAutonomous}
              />
              <PowerAndThrustRow frame={vectorSim.frame} />
              <SensorWaveformPanel frame={vectorSim.frame} />
              <CalibrationClusterPanel frame={vectorSim.frame} />
            </div>

            {/* CENTER COLUMN */}
            <div className="grid grid-rows-[12.5fr_46.5fr_27.5fr_13.5fr] gap-1.5 min-h-0">
              <SignalBandSpectrum frame={vectorSim.frame} />
              <MissionMapPanel frame={vectorSim.frame} onJumpProgress={vectorSim.scrubTo} />
              <TerrainProfileAndTelemetry frame={vectorSim.frame} />
              <WindAttitudeFooter
                frame={vectorSim.frame}
                onTogglePlay={vectorSim.togglePlay}
                onScrub={vectorSim.scrubTo}
              />
            </div>

            {/* RIGHT TACTICAL COLUMN */}
            <div className="grid grid-rows-[33fr_67fr] gap-1.5 min-h-0">
              <SectorScanPanel frame={vectorSim.frame} />
              <div className="grid grid-cols-[1.06fr_0.94fr] gap-1.5 min-h-0">
                <div className="grid grid-rows-[54fr_46fr] gap-1.5 min-h-0">
                  <SignalDecodeAndTargetMatrix frame={vectorSim.frame} />
                  <RadialTelemetryPanel frame={vectorSim.frame} />
                </div>
                <DroneFleetPanel
                  frame={vectorSim.frame}
                  onSelectDrone={vectorSim.selectDrone}
                />
              </div>
            </div>

            {/* FAR-RIGHT TELEMETRY STACK */}
            <div className="grid grid-rows-[44fr_56fr] gap-1.5 min-h-0">
              <SignalStackAndParticlePanels frame={vectorSim.frame} />
              <CoordLogColumn frame={vectorSim.frame} />
            </div>
          </div>
        )}

        {screenStyle === 'argus' && (
          <ArgusHud
            frame={argusSim.frame}
            onChangeStageMode={argusSim.setStageMode}
            onSelectCandidate={argusSim.setSelectedCandidate}
          />
        )}

        {screenStyle === 'hologrid' && <HologridHud />}
        {screenStyle === 'scifikit' && <SciFiKitHud />}
        {screenStyle === 'slicer' && <SlicerPanelHud />}
        {screenStyle === 'future' && <FutureTerminalHud />}
        {screenStyle === 'oblivion' && <OblivionIntelHud />}
        {screenStyle === 'otd' && <OpenTouchDesignerHud />}
        {screenStyle === 'scene3d' && <TacticalScene3D />}
        {screenStyle === 'game' && <VectorInterceptGame />}
        {screenStyle === 'tools' && <AiCommandTools />}
      </main>
    </div>
  );
}
