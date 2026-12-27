import React, { useEffect, useState } from 'react';

const MATRIX_STREAM = '01ABCDEF#$%@*&<>[]{}=+-/\\|:;';
const CODE_LINES = [
  'fn decode_orbital_frame(pkt: &[u8]) -> Result<Telemetry, Err> {',
  '  let hdr = u32::from_be_bytes(pkt[0..4].try_into()?);',
  '  if hdr != 0xA7F9_0012 { return Err(Err::SyncLost); }',
  '  let vector = compute_kalman_residual(&pkt[4..32]);',
  '  emit_bus_metric("ORBITAL_DRIFT", vector.norm());',
  '  Ok(Telemetry { crc: crc32_fast(pkt), lock: true })',
  '}',
];

const MAP_DOTS = [
  [18, 22], [22, 20], [26, 23], [29, 28], [24, 34], [27, 42],
  [48, 18], [52, 20], [56, 22], [50, 26], [53, 35], [55, 43],
  [66, 21], [72, 20], [78, 24], [82, 27], [75, 32], [84, 42],
];

export const FutureTerminalHud: React.FC = () => {
  const [t, setT] = useState(0);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (ts: number) => {
      const dt = Math.min(0.05, (ts - last) / 1000);
      last = ts;
      setT((p) => p + dt);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const clockTimer = window.setInterval(() => setNow(new Date()), 1000);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(clockTimer);
    };
  }, []);

  const clockStr = now.toTimeString().slice(0, 8);
  const remSec = Math.max(0, 3599 - (Math.floor(t) % 3600));
  const cdStr = `${String(Math.floor(remSec / 60)).padStart(2, '0')}:${String(remSec % 60).padStart(2, '0')}`;

  return (
    <div className="w-full h-full bg-[#0a0a14] text-[#dcdcff] font-mono-hud flex flex-col p-2 gap-2 overflow-hidden select-none">
      {/* Top 3-Box Header */}
      <div className="h-[68px] shrink-0 grid grid-cols-[25fr_50fr_25fr] gap-2">
        <div className="bg-[#0f0f1e] border border-[#28283c] rounded-md px-3 flex flex-col justify-center">
          <div className="text-[9px] text-[#00c8ff]">SYSTEM CLOCK</div>
          <div className="text-2xl font-bold tracking-[0.2em] text-[#00ffff] tabular-nums">{clockStr}</div>
        </div>

        <div className="bg-[#0f0f1e] border border-[#28283c] rounded-md px-3 flex flex-col items-center justify-center text-center">
          <div className="text-[15px] font-bold tracking-[0.28em] text-[#ff00d9]">
            F U T U R E   T E R M I N A L
          </div>
          <div className="text-[10px] text-[#00ff80] tracking-[0.18em] mt-0.5">
            SYSTEM ACTIVE • MONITORING · KERNEL v6.8
          </div>
        </div>

        <div className="bg-[#0f0f1e] border border-[#28283c] rounded-md px-3 flex flex-col justify-center text-right">
          <div className="text-[9px] text-[#ff00d9]">SYNC COUNTDOWN</div>
          <div className="text-2xl font-bold tracking-[0.2em] text-[#ffff00] tabular-nums">T-{cdStr}</div>
        </div>
      </div>

      {/* Middle 3-Column TUI Grid */}
      <div className="flex-1 min-h-0 grid grid-cols-[34fr_33fr_33fr] gap-2">
        {/* Left: World Relay Map + Network Sparklines */}
        <div className="grid grid-rows-[58fr_42fr] gap-2 min-h-0">
          <div className="bg-[#0f0f1e] border border-[#28283c] rounded-md p-2 flex flex-col min-h-0">
            <div className="text-[9.5px] text-[#00c8ff] mb-1">GLOBAL RELAY TOPOLOGY</div>
            <svg viewBox="0 0 100 58" className="w-full flex-1 bg-[#080812] rounded border border-[#1f1f33]">
              {MAP_DOTS.map(([x, y], i) => {
                const active = (i + Math.floor(t * 2)) % 4 === 0;
                return (
                  <g key={i}>
                    <circle cx={x} cy={y} r={active ? 1.5 : 0.9} fill={active ? '#00ffff' : '#1e501e'} />
                    {i < MAP_DOTS.length - 1 && i % 3 === 0 && (
                      <line
                        x1={x}
                        y1={y}
                        x2={MAP_DOTS[(i + 5) % MAP_DOTS.length][0]}
                        y2={MAP_DOTS[(i + 5) % MAP_DOTS.length][1]}
                        stroke="#00c8c8"
                        strokeWidth="0.28"
                        strokeOpacity="0.55"
                        strokeDasharray="1.5 1.5"
                      />
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="bg-[#0f0f1e] border border-[#28283c] rounded-md p-2 flex flex-col justify-between min-h-0">
            <div className="flex justify-between text-[9.5px] text-[#00c8ff]">
              <span>NETWORK I/O</span>
              <span className="text-[#00ff80]">RX 142 MB/s · TX 88 MB/s</span>
            </div>
            <svg viewBox="0 0 240 60" preserveAspectRatio="none" className="w-full flex-1 mt-1">
              <polyline
                fill="none"
                stroke="#00ffff"
                strokeWidth="0.8"
                points={Array.from({ length: 40 }, (_, i) => {
                  const y = 30 - Math.sin(t * 3 + i * 0.4) * 16 - Math.cos(t * 9 + i) * 5;
                  return `${(i / 39) * 240},${y.toFixed(1)}`;
                }).join(' ')}
              />
              <polyline
                fill="none"
                stroke="#ff00d9"
                strokeWidth="0.7"
                points={Array.from({ length: 40 }, (_, i) => {
                  const y = 38 - Math.cos(t * 2.4 + i * 0.5) * 12;
                  return `${(i / 39) * 240},${y.toFixed(1)}`;
                }).join(' ')}
              />
            </svg>
          </div>
        </div>

        {/* Center: Matrix Rain + Source Stream */}
        <div className="grid grid-rows-[52fr_48fr] gap-2 min-h-0">
          <div className="bg-[#0f0f1e] border border-[#28283c] rounded-md p-2 flex flex-col min-h-0 overflow-hidden">
            <div className="text-[9.5px] text-[#00ff80] mb-1">MATRIX ENTROPY RAIN</div>
            <div className="flex-1 grid grid-cols-14 gap-0.5 text-[9.5px] leading-tight overflow-hidden bg-[#060a08] p-1 rounded">
              {Array.from({ length: 14 }, (_, col) => {
                const head = Math.floor(t * (5 + (col % 4)) + col * 3) % 12;
                return (
                  <div key={col} className="flex flex-col items-center">
                    {Array.from({ length: 10 }, (_, row) => {
                      const ch = MATRIX_STREAM[(col * 5 + row * 7 + Math.floor(t * 6)) % MATRIX_STREAM.length];
                      const isHead = row === head;
                      const dist = (head - row + 12) % 12;
                      const colHex = isHead ? '#c8ffc8' : dist < 4 ? '#00ff00' : dist < 7 ? '#009600' : '#003200';
                      return (
                        <span key={row} style={{ color: colHex }}>
                          {ch}
                        </span>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-[#0f0f1e] border border-[#28283c] rounded-md p-2 flex flex-col min-h-0 overflow-hidden">
            <div className="text-[9.5px] text-[#ff00d9] mb-1">LIVE TELEMETRY SOURCE</div>
            <div className="flex-1 text-[9px] leading-relaxed space-y-0.5 overflow-hidden">
              {CODE_LINES.map((ln, idx) => (
                <div key={idx} className="truncate">
                  <span className="text-[#646478] mr-2">{String(idx + 1).padStart(2, '0')}</span>
                  <span className={idx === 2 ? 'text-[#ffa500]' : idx === 5 ? 'text-[#00ff80]' : 'text-[#00c8ff]'}>
                    {ln}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: CPU / MEM Gauges + Terminal Logs */}
        <div className="grid grid-rows-[45fr_55fr] gap-2 min-h-0">
          <div className="bg-[#0f0f1e] border border-[#28283c] rounded-md p-2 flex flex-col justify-between min-h-0">
            <div className="text-[9.5px] text-[#00c8ff]">CPU &amp; MEMORY ALLOCATION</div>
            <div className="space-y-1.5 text-[9.5px]">
              {['CORE 0', 'CORE 1', 'CORE 2', 'MEMORY'].map((lbl, idx) => {
                const pct = Math.round(32 + ((Math.sin(t * 2.1 + idx * 1.3) + 1) * 0.5) * 62);
                const col = pct < 50 ? '#00c8ff' : pct < 80 ? '#ffff00' : '#ff3232';
                return (
                  <div key={lbl} className="grid grid-cols-[54px_1fr_34px] items-center gap-2">
                    <span className="text-[#9696b4]">{lbl}</span>
                    <div className="h-2 bg-[#161628] flex gap-[1px]">
                      {Array.from({ length: 20 }, (_, s) => (
                        <div
                          key={s}
                          className="flex-1"
                          style={{ backgroundColor: (s / 20) * 100 < pct ? col : '#1e1e34' }}
                        />
                      ))}
                    </div>
                    <span className="text-right tabular-nums" style={{ color: col }}>
                      {pct}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-[#0f0f1e] border border-[#28283c] rounded-md p-2 flex flex-col min-h-0 overflow-hidden">
            <div className="text-[9.5px] text-[#00c8ff] mb-1">KERNEL EVENT LOG</div>
            <div className="flex-1 space-y-1 text-[9px] overflow-hidden">
              {[
                { lvl: 'OK', col: '#00ff80', msg: 'Encrypted tunnel handshake verified' },
                { lvl: 'INFO', col: '#00c8ff', msg: 'Packet relay node TOKYO-04 synchronized' },
                { lvl: 'WARN', col: '#ffc800', msg: 'Thermal margin approaching 78% threshold' },
                { lvl: 'OK', col: '#00ff80', msg: 'Kalman state filter converged (0.04ms)' },
                { lvl: 'ERR', col: '#ff5050', msg: 'Transient parity bit flipped on bus #02' },
              ].map((log, i) => (
                <div key={i} className="truncate">
                  <span style={{ color: log.col }} className="font-bold mr-1.5">
                    [{log.lvl}]
                  </span>
                  <span className="text-[#c8c8e6]">{log.msg}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer: Rolling Hex Dump + Task Progress */}
      <div className="h-[88px] shrink-0 grid grid-cols-[60fr_40fr] gap-2">
        <div className="bg-[#0f0f1e] border border-[#28283c] rounded-md p-2 overflow-hidden flex flex-col justify-between">
          <div className="text-[9px] text-[#00c8ff]">MEMORY HEX DUMP</div>
          <div className="text-[9px] text-[#8c8cb0] space-y-0.5 truncate">
            {[0, 1, 2].map((row) => {
              const addr = ((Math.floor(t * 4) + row * 16) * 16).toString(16).toUpperCase().padStart(4, '0');
              return (
                <div key={row}>
                  <span className="text-[#ff00d9] mr-2">0x{addr}:</span>
                  <span>4A 9F 00 E2 C4 18 7B 2A  FF 09 3C 81 D2 55 11 A0</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-[#0f0f1e] border border-[#28283c] rounded-md p-2 flex flex-col justify-between">
          <div className="text-[9px] text-[#00ff80]">BATCH DECRYPTION PROGRESS</div>
          <div className="space-y-1.5 text-[9px]">
            {['DECRYPT_BLOCK_A', 'VERIFY_HASH_CHAIN'].map((lbl, idx) => {
              const p = Math.round(((t * (0.14 + idx * 0.08) + idx * 0.35) % 1) * 100);
              return (
                <div key={lbl} className="grid grid-cols-[110px_1fr_32px] items-center gap-2">
                  <span className="text-[#b8b8dc] truncate">{lbl}</span>
                  <div className="h-2 bg-[#161628]">
                    <div
                      className="h-full"
                      style={{
                        width: `${p}%`,
                        background: 'linear-gradient(90deg, #ff00d9, #00c8ff, #00ff80)',
                      }}
                    />
                  </div>
                  <span className="text-right tabular-nums text-[#00ff80]">{p}%</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
