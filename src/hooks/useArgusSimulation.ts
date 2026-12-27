import { useEffect, useMemo, useRef, useState } from 'react';
import { ArgusActiveStage, ArgusStageMode, ArgusTelemetryFrame } from '../types/telemetry';

const CANDIDATES = ['RX-7731-0049', 'RX-2790-4110', 'RX-6558-9124', 'RX-1575-5531', 'RX-9467-8844'];

export function useArgusSimulation() {
  const [isPlaying, setIsPlaying] = useState(true);
  const [stageMode, setStageMode] = useState<ArgusStageMode>('auto');
  const [selectedCandidate, setSelectedCandidate] = useState(CANDIDATES[0]);
  const [timeSec, setTimeSec] = useState(2.5);
  const lastRef = useRef<number>(performance.now());

  useEffect(() => {
    let rafId = 0;
    const step = (now: number) => {
      const dt = Math.min(0.1, (now - lastRef.current) / 1000);
      lastRef.current = now;
      if (isPlaying) {
        setTimeSec((t) => t + dt);
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  const frame: ArgusTelemetryFrame = useMemo(() => {
    const t = timeSec;
    const cycle = t % 21;
    const activeStage: ArgusActiveStage =
      stageMode !== 'auto'
        ? stageMode
        : cycle < 9
          ? 'globe'
          : cycle < 15
            ? 'thermal'
            : 'blocks';

    const countdownTotal = Math.max(0, 158 - (Math.floor(t * 1.4) % 160));
    const mm = String(Math.floor(countdownTotal / 60)).padStart(2, '0');
    const ss = String(countdownTotal % 60).padStart(2, '0');
    const cs = String(Math.floor((t * 100) % 100)).padStart(2, '0');

    const phaseLabel =
      activeStage === 'globe' ? 'MATCH' : activeStage === 'thermal' ? 'CORRELATE' : 'INGEST';

    const candidatesCount = activeStage === 'globe' ? 1 : activeStage === 'thermal' ? 4 : 9;
    const confidence =
      activeStage === 'globe'
        ? Number((0.992 + Math.sin(t * 1.1) * 0.006).toFixed(3))
        : activeStage === 'thermal'
          ? Number((0.842 + Math.sin(t * 1.4) * 0.08).toFixed(3))
          : Number((0.625 + Math.cos(t * 1.2) * 0.14).toFixed(3));

    const sourceMetric = (4.812 + Math.sin(t * 0.7) * 1.45).toFixed(3);
    const convergenceLoad = Math.round(72 + Math.sin(t * 0.85) * 18);

    const heartRate = Math.round(80 + Math.sin(t * 1.3) * 7);
    const skinConductance = Number((5.2 + Math.cos(t * 0.9) * 1.4).toFixed(1));
    const pupilDilation = Math.round(28 + Math.sin(t * 0.75) * 11);
    const oxygenLevel = Number((13.1 + Math.sin(t * 0.5) * 0.4).toFixed(1));
    const systemWeight = Number((78.699 + Math.sin(t * 0.8) * 3.1).toFixed(3));

    const logTick = Math.floor(t * 2.2);
    const terminalLines = Array.from({ length: 12 }, (_, idx) => {
      const stepNum = logTick + idx;
      const dtVal = (1.1 + (stepNum % 20) * 0.05).toFixed(2);
      const conf = (0.81 + ((stepNum * 17) % 18) * 0.01).toFixed(3);
      const id = CANDIDATES[stepNum % CANDIDATES.length];
      return `[t=${dtVal}] CONVERGE :: ${id} · p=${conf}`;
    });

    return {
      timeSec: t,
      isPlaying,
      stageMode,
      activeStage,
      countdownStr: `${mm}:${ss}`,
      countdownSub: cs,
      phaseLabel,
      candidatesCount,
      confidence,
      sourceMetric,
      convergenceLoad,
      heartRate,
      skinConductance,
      pupilDilation,
      oxygenLevel,
      systemWeight,
      falloffIndex: Number((0.28 + Math.sin(t * 0.6) * 0.04).toFixed(3)),
      activeCursorX: Math.floor(t * 1.4) % 7,
      activeCursorY: Math.floor(t * 0.9) % 7,
      terminalLines,
      activeOrderPct: Math.round(92 + Math.sin(t * 1.5) * 7),
      selectedCandidate,
    };
  }, [timeSec, isPlaying, stageMode, selectedCandidate]);

  return {
    frame,
    togglePlay: () => setIsPlaying((p) => !p),
    setStageMode,
    setSelectedCandidate,
  };
}
