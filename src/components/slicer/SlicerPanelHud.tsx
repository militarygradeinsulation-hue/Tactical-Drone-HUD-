import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';

const EQ_BANDS = [
  { label: '60 HZ', val: 72 },
  { label: '250 HZ', val: 58 },
  { label: '1 KHZ', val: 84 },
  { label: '4 KHZ', val: 65 },
  { label: '12 KHZ', val: 48 },
];

const FAULT_LOGS = [
  '[00:01.14] CARRIER LOCK ACQUIRED · 14.28 kHz',
  '[00:04.82] ASTROMECH PARITY FRAME #1094 OK',
  '[00:07.30] PHASE JITTER +0.08ms COMPENSATED',
  '[00:11.05] SUB-BAND 04 ENTROPY SPIKE RESOLVED',
  '[00:14.62] CIPHER RING SYNC 99.4% NOMINAL',
  '[00:18.90] SCRUB BUFFER WARM · 48000 HZ',
];

export const SlicerPanelHud: React.FC = () => {
  const specCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [playing, setPlaying] = useState(true);
  const [synthAudioOn, setSynthAudioOn] = useState(false);
  const [scrubPos, setScrubPos] = useState(0.32);
  const [eqVals, setEqVals] = useState<number[]>(EQ_BANDS.map((b) => b.val));
  const [t, setT] = useState(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (playing) {
        setT((prev) => prev + dt);
        setScrubPos((prev) => (prev + dt * 0.04) % 1);
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  // Toggle optional Web Audio astromech chirp carrier
  useEffect(() => {
    if (!synthAudioOn) {
      if (gainRef.current && audioCtxRef.current) {
        gainRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.03);
      }
      return;
    }

    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AC();
      const osc = audioCtxRef.current.createOscillator();
      const gain = audioCtxRef.current.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = 320;
      gain.gain.value = 0.03;
      osc.connect(gain).connect(audioCtxRef.current.destination);
      osc.start();
      oscRef.current = osc;
      gainRef.current = gain;
    }
    if (audioCtxRef.current.state === 'suspended') void audioCtxRef.current.resume();
    if (gainRef.current) {
      gainRef.current.gain.setTargetAtTime(playing ? 0.03 : 0, audioCtxRef.current.currentTime, 0.03);
    }
  }, [synthAudioOn, playing]);

  useEffect(() => {
    if (synthAudioOn && oscRef.current && audioCtxRef.current) {
      const freq = 240 + Math.abs(Math.sin(t * 7.2) * 580 + Math.cos(t * 13) * 180);
      oscRef.current.frequency.setTargetAtTime(freq, audioCtxRef.current.currentTime, 0.02);
    }
  }, [t, synthAudioOn]);

  useEffect(() => {
    return () => {
      try {
        oscRef.current?.stop();
        void audioCtxRef.current?.close();
      } catch {
        // Ignore teardown errors
      }
    };
  }, []);

  // Rolling Spectrogram Canvas
  useEffect(() => {
    const canvas = specCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    // Shift existing pixels left by 2px
    const img = ctx.getImageData(2, 0, w - 2, h);
    ctx.putImageData(img, 0, 0);

    // Draw rightmost column based on current EQ weights & signal spectrum
    for (let y = 0; y < h; y += 2) {
      const bandIdx = Math.min(4, Math.floor((1 - y / h) * 5));
      const eqBoost = eqVals[bandIdx] / 100;
      const energy =
        (0.35 +
          0.42 * Math.abs(Math.sin(t * 4.2 + y * 0.08)) +
          0.25 * Math.cos(t * 11.4 - y * 0.14)) *
        (0.55 + eqBoost * 0.65);

      const clamped = Math.max(0, Math.min(1, energy));
      if (clamped > 0.78) {
        ctx.fillStyle = `rgba(255, 170, 0, ${clamped})`;
      } else {
        ctx.fillStyle = `rgba(0, 212, 255, ${clamped * 0.9})`;
      }
      ctx.fillRect(w - 2, y, 2, 2);
    }
  }, [t, eqVals]);

  const ringProgress = 0.45 + Math.sin(t * 0.9) * 0.35;

  return (
    <div
      className="w-full h-full flex flex-col overflow-hidden text-[#d7e8f4] select-none"
      style={{
        background:
          'radial-gradient(circle at 24% -10%, rgba(0, 212, 255, 0.18), transparent 45%), radial-gradient(circle at 100% 0%, rgba(255, 170, 0, 0.08), transparent 42%), linear-gradient(180deg, #0b121c, #05080d)',
      }}
    >
      {/* Brushed-Metal Top Transport Header */}
      <div className="shrink-0 px-3 py-1.5 bg-[#0a111a]/95 border-b border-[#1c2e40] flex items-center justify-between gap-4 font-mono-hud text-[10px]">
        <div className="flex items-center gap-3">
          <span className="px-2 py-0.5 bg-[#00d4ff]/15 border border-[#00d4ff]/50 text-[#00d4ff] font-bold tracking-widest">
            SLICER PANEL // SIGNAL DECRYPTER
          </span>
          <span className="text-[#88a8bf]">CH: ASTROMECH-09 · 48 KHZ · 24-BIT</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="px-2.5 py-0.5 border border-[#00d4ff]/60 bg-[#00d4ff]/15 text-[#00d4ff] hover:bg-[#00d4ff] hover:text-[#05080d] font-semibold flex items-center gap-1 cursor-pointer"
          >
            {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>{playing ? 'PAUSE' : 'PLAY'}</span>
          </button>
          <button
            type="button"
            onClick={() => setSynthAudioOn((s) => !s)}
            className={`px-2 py-0.5 border flex items-center gap-1 cursor-pointer ${
              synthAudioOn
                ? 'border-[#ffaa00] bg-[#ffaa00]/20 text-[#ffaa00]'
                : 'border-[#263b4f] text-[#7fa0b8] hover:border-[#00d4ff]'
            }`}
          >
            {synthAudioOn ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
            <span>{synthAudioOn ? 'CARRIER AUDIO ON' : 'AUDIO MUTED'}</span>
          </button>
        </div>
      </div>

      {/* Main Slicer Panel Grid */}
      <div className="flex-1 min-h-0 p-2 grid grid-rows-[16fr_52fr_32fr] gap-2">
        {/* Top Row: Scrubbable Overview Waveform */}
        <div
          className="border border-[#1f3447] bg-[#080e16]/90 p-2 flex flex-col justify-between cursor-ew-resize"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setScrubPos(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)));
          }}
        >
          <div className="flex justify-between text-[9px] font-mono-hud text-[#00d4ff]">
            <span>OVERVIEW WAVEFORM (CLICK TO SCRUB)</span>
            <span className="tabular-nums text-[#ffaa00]">OFFSET {(scrubPos * 32.4).toFixed(2)}s / 32.40s</span>
          </div>
          <svg viewBox="0 0 600 44" preserveAspectRatio="none" className="w-full flex-1 mt-1 hud-fuzz-cyan">
            {Array.from({ length: 120 }, (_, i) => {
              const x = (i / 119) * 600;
              const amp = 4 + Math.abs(Math.sin(i * 0.35 + 0.5) * Math.cos(i * 0.13)) * 18;
              const past = i / 119 <= scrubPos;
              return (
                <line
                  key={i}
                  x1={x}
                  y1={22 - amp}
                  x2={x}
                  y2={22 + amp}
                  stroke={past ? '#00d4ff' : '#1d354a'}
                  strokeWidth="2.2"
                />
              );
            })}
            <line x1={scrubPos * 600} y1="0" x2={scrubPos * 600} y2="44" stroke="#ffaa00" strokeWidth="1.2" />
          </svg>
        </div>

        {/* Middle Row: Spectrogram + Decryption Ring + Band Heatmap */}
        <div className="grid grid-cols-[44fr_26fr_30fr] gap-2 min-h-0">
          {/* Live Rolling Spectrogram */}
          <div className="border border-[#1f3447] bg-[#070d14] p-2 flex flex-col justify-between min-h-0">
            <div className="flex justify-between text-[9px] font-mono-hud text-[#00d4ff] pb-1">
              <span>SPECTROGRAM WATERFALL</span>
              <span>0 — 22 KHZ</span>
            </div>
            <div className="flex-1 min-h-0 bg-[#04070b] border border-[#152433] overflow-hidden">
              <canvas ref={specCanvasRef} width={360} height={180} className="w-full h-full block" />
            </div>
          </div>

          {/* Decryption Ring */}
          <div className="border border-[#1f3447] bg-[#070d14] p-2 flex flex-col justify-between min-h-0">
            <div className="flex justify-between text-[9px] font-mono-hud text-[#00d4ff]">
              <span>DECRYPTION RING</span>
              <span className="text-[#ffaa00]">RSA-2048</span>
            </div>
            <div className="flex-1 min-h-0 flex items-center justify-center">
              <svg viewBox="0 0 180 180" className="w-full h-full max-h-[230px] hud-fuzz-cyan">
                <circle cx="90" cy="90" r="76" fill="none" stroke="#182b3b" strokeWidth="0.6" />
                <g transform={`rotate(${(t * 28) % 360}, 90, 90)`}>
                  <circle cx="90" cy="90" r="68" fill="none" stroke="#00d4ff" strokeWidth="0.7" strokeDasharray="10 6" />
                </g>
                <g transform={`rotate(${(-t * 42) % 360}, 90, 90)`}>
                  <circle cx="90" cy="90" r="54" fill="none" stroke="#ffaa00" strokeWidth="0.65" strokeDasharray="4 5" />
                </g>
                <circle
                  cx="90"
                  cy="90"
                  r="42"
                  fill="none"
                  stroke="#00d4ff"
                  strokeWidth="3.2"
                  strokeDasharray={`${Math.round(ringProgress * 264)} 264`}
                  transform="rotate(-90 90 90)"
                />
                <text x="90" y="88" textAnchor="middle" fill="#e6f4ff" fontSize="20" fontFamily="Chakra Petch" fontWeight="700">
                  {Math.round(ringProgress * 100)}%
                </text>
                <text x="90" y="103" textAnchor="middle" fill="#00d4ff" fontSize="7" fontFamily="JetBrains Mono">
                  PARITY LOCK
                </text>
              </svg>
            </div>
          </div>

          {/* Band Heatmap Matrix */}
          <div className="border border-[#1f3447] bg-[#070d14] p-2 flex flex-col justify-between min-h-0">
            <div className="flex justify-between text-[9px] font-mono-hud text-[#00d4ff] pb-1">
              <span>BAND HEATMAP MATRIX</span>
              <span>12 x 8 CH</span>
            </div>
            <div className="flex-1 grid grid-cols-12 grid-rows-8 gap-1">
              {Array.from({ length: 96 }, (_, idx) => {
                const r = Math.floor(idx / 12);
                const c = idx % 12;
                const v = (Math.sin(t * 3.2 + c * 0.65 + r * 0.8) + 1) * 0.5;
                const col = v > 0.78 ? '#ffaa00' : v > 0.42 ? '#00d4ff' : '#102436';
                return <div key={idx} style={{ backgroundColor: col, opacity: 0.28 + v * 0.72 }} />;
              })}
            </div>
          </div>
        </div>

        {/* Bottom Row: Rotary EQ Dials + Instant Spectrum + Fault Log */}
        <div className="grid grid-cols-[34fr_33fr_33fr] gap-2 min-h-0">
          {/* 5-Band Brushed-Metal EQ Dials */}
          <div className="border border-[#1f3447] bg-[#070d14] p-2 flex flex-col justify-between">
            <div className="text-[9px] font-mono-hud text-[#00d4ff]">5-BAND PARAMETRIC EQ KNOBS</div>
            <div className="flex-1 grid grid-cols-5 gap-2 items-center pt-1">
              {EQ_BANDS.map((b, idx) => {
                const val = eqVals[idx];
                const deg = -135 + (val / 100) * 270;
                return (
                  <div key={b.label} className="flex flex-col items-center gap-1">
                    <div
                      onClick={() =>
                        setEqVals((prev) => prev.map((v, i) => (i === idx ? ((v + 18) % 100) || 15 : v)))
                      }
                      className="w-11 h-11 rounded-full border border-[#32516b] bg-[radial-gradient(circle_at_35%_35%,#223548,#091018)] relative cursor-pointer flex items-center justify-center"
                      title="Click to step band gain"
                    >
                      <div
                        className="w-0.5 h-4 bg-[#ffaa00] origin-bottom absolute bottom-1/2"
                        style={{ transform: `rotate(${deg}deg)` }}
                      />
                    </div>
                    <span className="text-[8px] font-mono-hud text-[#88a8bf]">{b.label}</span>
                    <span className="text-[8.5px] font-mono-hud text-[#00d4ff] tabular-nums">{val}%</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Instant Spectrum */}
          <div className="border border-[#1f3447] bg-[#070d14] p-2 flex flex-col justify-between">
            <div className="flex justify-between text-[9px] font-mono-hud text-[#00d4ff]">
              <span>INSTANT SPECTRUM</span>
              <span>FFT-20</span>
            </div>
            <div className="flex-1 flex items-end gap-1 pt-2">
              {Array.from({ length: 20 }, (_, i) => {
                const eq = eqVals[Math.min(4, Math.floor(i / 4))] / 100;
                const h = Math.min(98, Math.round((15 + Math.abs(Math.sin(t * 5.2 + i * 0.5)) * 75) * (0.6 + eq * 0.5)));
                return (
                  <div
                    key={i}
                    className="flex-1 transition-all duration-75"
                    style={{
                      height: `${h}%`,
                      background: h > 78 ? 'linear-gradient(to top, #00d4ff, #ffaa00)' : '#00d4ff',
                    }}
                  />
                );
              })}
            </div>
          </div>

          {/* Fault & Carrier Log */}
          <div className="border border-[#1f3447] bg-[#070d14] p-2 flex flex-col justify-between overflow-hidden">
            <div className="flex justify-between text-[9px] font-mono-hud text-[#ffaa00]">
              <span>FAULT &amp; CARRIER LOG</span>
              <span>NOMINAL</span>
            </div>
            <div className="flex-1 overflow-y-auto hud-scroll pt-1 space-y-1 text-[8.5px] font-mono-hud text-[#9fc3db]">
              {FAULT_LOGS.map((line, i) => (
                <div key={line} className={i === Math.floor(t) % FAULT_LOGS.length ? 'text-[#00d4ff]' : ''}>
                  {line}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
