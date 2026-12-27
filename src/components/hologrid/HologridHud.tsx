import React, { useEffect, useMemo, useState } from 'react';

interface HoloTheme {
  id: string;
  name: string;
  title: string;
  sub: string;
  light?: boolean;
  bg: string;
  fg: string;
  acc: string;
  acc2: string;
  acc3: string;
  dim: string;
  panel: string;
  center: 'radar' | 'reticle' | 'rain' | 'ribbons' | 'orrery' | 'contour' | 'synth' | 'tesseract' | 'atom' | 'gears';
  nodes: string[];
  stats: [string, string, string, string];
  barLabels: [string, string, string, string, string, string];
  roseLabel: string;
  gaugeLabel: string;
  scopes: [string, string];
  hexmode: 'hex' | 'bin';
  ticker: string[];
}

const HOLO_THEMES: HoloTheme[] = [
  {
    id: 'neon',
    name: 'NEON',
    title: 'HOLOGRID / AETHER-7',
    sub: 'quantum lattice · adaptive mode · procedural telemetry',
    bg: '#04080f',
    fg: '#c8eeff',
    acc: '#00e5ff',
    acc2: '#ffb020',
    acc3: '#ff4060',
    dim: '#223e52',
    panel: '#070f19',
    center: 'radar',
    nodes: ['FAILOVER', 'IDEMPOTENCY', 'RETRY BUDGET', 'CIRCUIT BREAKER', 'WEBHOOK REPLAY', 'OUTAGE BANNER'],
    stats: ['1.48 TB/s', 'ADAPTIVE', '6/6 NODES', 'ACTIVE'],
    barLabels: ['rx', 'tx', 'cpu', 'mem', 'io', 'net'],
    roseLabel: 'HOP ROSE · 24',
    gaugeLabel: 'CORE LOAD',
    scopes: ['SIGNAL A', 'SIGNAL B'],
    hexmode: 'hex',
    ticker: ['LATTICE SYNC OK', 'HANDSHAKE 0x3F', 'BUFFER 98%', 'QUANTUM LINK STABLE', 'NODE MESH 6/6', 'PACKET LOSS 0.00%'],
  },
  {
    id: 'paper',
    name: 'PAPER',
    title: 'HOLOGRID / PAPER-LAB',
    sub: 'field notes · print edition · procedural telemetry',
    light: true,
    bg: '#ecece6',
    fg: '#16181e',
    acc: '#1e46e6',
    acc2: '#e65a14',
    acc3: '#c81e32',
    dim: '#aaaa9e',
    panel: '#f6f6f2',
    center: 'radar',
    nodes: ['FAILOVER', 'IDEMPOTENCY', 'RETRY BUDGET', 'CIRCUIT BREAKER', 'WEBHOOK REPLAY', 'OUTAGE BANNER'],
    stats: ['1.62 TB/s', 'ARCHIVE', '6/6 NODES', 'LOGGED'],
    barLabels: ['rx', 'tx', 'cpu', 'mem', 'io', 'net'],
    roseLabel: 'HOP ROSE · 24',
    gaugeLabel: 'CORE LOAD',
    scopes: ['SIGNAL A', 'SIGNAL B'],
    hexmode: 'hex',
    ticker: ['FIELD NOTES READY', 'PRINT CALIBRATED', 'VECTOR TRACE PASS', 'ARCHIVE SEALED'],
  },
  {
    id: 'crimson',
    name: 'CRIMSON',
    title: 'AEGIS // THREAT-9',
    sub: 'perimeter radar · active countermeasures · sector 04',
    bg: '#0c0305',
    fg: '#ffdcd6',
    acc: '#ff3246',
    acc2: '#ffc83c',
    acc3: '#ff6e28',
    dim: '#5c1e26',
    panel: '#140509',
    center: 'reticle',
    nodes: ['SAM BATTERY', 'RADAR NORTH', 'JAMMER', 'INTERCEPT', 'DECOY', 'COMMAND'],
    stats: ['06 TRACKS', 'ALERT', 'THREAT 84%', 'ARMED'],
    barLabels: ['rng', 'azm', 'vel', 'rcs', 'jam', 'lock'],
    roseLabel: 'AZIMUTH ROSE',
    gaugeLabel: 'THREAT LVL',
    scopes: ['RADAR IF', 'CHIRP'],
    hexmode: 'hex',
    ticker: ['PERIMETER SECURE', 'TARGET ACQUIRED', 'JAMMING ACTIVE', 'LOCK CONFIRMED', 'SECTOR 04 NOMINAL'],
  },
  {
    id: 'matrix',
    name: 'MATRIX',
    title: 'ZION // KERNEL-01',
    sub: 'neural stream · root terminal · construct online',
    bg: '#020804',
    fg: '#d2ffd8',
    acc: '#28ff6e',
    acc2: '#b4ff50',
    acc3: '#00c864',
    dim: '#124c22',
    panel: '#041208',
    center: 'rain',
    nodes: ['ORACLE', 'TRINITY', 'MORPHEUS', 'ZION', 'NEBUCHADNEZZAR', 'SENTINEL'],
    stats: ['8.4 GB/s', 'ROOT', '5 AGENTS', 'ONLINE'],
    barLabels: ['init', 'sshd', 'agent', 'oracle', 'zion', 'cron'],
    roseLabel: 'PACKET ROSE',
    gaugeLabel: 'SYNC',
    scopes: ['CARRIER', 'NOISE'],
    hexmode: 'bin',
    ticker: ['WAKE UP NEO', 'THE MATRIX HAS YOU', 'FOLLOW THE WHITE RABBIT', 'ROOT ACCESS GRANTED'],
  },
  {
    id: 'aurora',
    name: 'AURORA',
    title: 'AURORA / BOREALIS-12',
    sub: 'magnetosphere monitor · geomagnetic storm watch',
    bg: '#060514',
    fg: '#e4f0ff',
    acc: '#5affc8',
    acc2: '#c878ff',
    acc3: '#ff6ec8',
    dim: '#2e285c',
    panel: '#0a091e',
    center: 'ribbons',
    nodes: ['MAGNETOSPHERE', 'SOLAR WIND', 'KP INDEX', 'IONOSPHERE', 'CURTAIN', 'SUBSTORM'],
    stats: ['KP 7.2', 'STORM', '84 nT', 'WATCH'],
    barLabels: ['E-reg', 'F-reg', 'D-reg', 'belt', 'cusp', 'tail'],
    roseLabel: 'FIELD ROSE · 24',
    gaugeLabel: 'STORM',
    scopes: ['BX', 'BZ'],
    hexmode: 'hex',
    ticker: ['KP 7 STORM WATCH', 'BZ SOUTHWARD', 'CURTAIN FORMING', 'ION CASCADE', 'MAGNETOMETER SYNC'],
  },
  {
    id: 'solar',
    name: 'SOLAR',
    title: 'HELIOS / ORRERY-1',
    sub: 'planetary tracker · ephemeris engine · real-time transit',
    bg: '#0a0602',
    fg: '#fff2d6',
    acc: '#ffbe28',
    acc2: '#ff6428',
    acc3: '#78c8ff',
    dim: '#543a16',
    panel: '#140c04',
    center: 'orrery',
    nodes: ['MERCURY', 'VENUS', 'TERRA', 'MARS', 'JOVE', 'SATURN'],
    stats: ['1.52 AU', 'TRANSIT', '6/6 BODIES', 'EPOCH'],
    barLabels: ['hg', 've', 'te', 'ma', 'ju', 'sa'],
    roseLabel: 'ECLIPTIC ROSE',
    gaugeLabel: 'SOLAR FLUX',
    scopes: ['LIGHT CURVE', 'WIND'],
    hexmode: 'hex',
    ticker: ['PERIHELION PASS', 'GRAVITY ASSIST', 'FLARE DETECTED', 'COMM WINDOW OPEN', 'ORBIT STABLE'],
  },
  {
    id: 'abyss',
    name: 'ABYSS',
    title: 'ABYSSAL / TRENCH-11',
    sub: 'deep sonar survey · hadal zone · pressure hull nominal',
    bg: '#01080e',
    fg: '#ccf6f0',
    acc: '#1edec0',
    acc2: '#ffc850',
    acc3: '#50aaff',
    dim: '#0a404a',
    panel: '#02111a',
    center: 'contour',
    nodes: ['SUB ALPHA', 'WHALE POD', 'VENT FIELD', 'WRECK', 'THERMOCLINE', 'UNKNOWN'],
    stats: ['8,420 M', 'SONAR', '5/6 CONTACTS', 'DIVE'],
    barLabels: ['bow', 'mid', 'aft', 'dome', 'ring', 'keel'],
    roseLabel: 'CURRENT ROSE',
    gaugeLabel: 'PRESSURE',
    scopes: ['ECHO', 'HYDRO'],
    hexmode: 'hex',
    ticker: ['SONAR ACTIVE', 'HULL NOMINAL', 'BIOLOGIC CONTACT', 'THERMOCLINE CROSSED', 'BALLAST TRIM'],
  },
  {
    id: 'cyber',
    name: 'CYBER',
    title: 'NEON CITY / SYNTH-84',
    sub: 'night drive · retro grid · outrun protocol',
    bg: '#0a0214',
    fg: '#ffe8fa',
    acc: '#ff32c8',
    acc2: '#32e6ff',
    acc3: '#ffe63c',
    dim: '#4c1a60',
    panel: '#130524',
    center: 'synth',
    nodes: ['DISTRICT 9', 'MEGACORP', 'DATA HAVEN', 'NIGHT MARKET', 'SKYBRIDGE', 'BLACK ICE'],
    stats: ['248 KPH', 'OUTRUN', '128 BPM', 'CRUISE'],
    barLabels: ['rpm', 'turbo', 'temp', 'fuel', 'grip', 'neon'],
    roseLabel: 'SYNC ROSE',
    gaugeLabel: 'TURBO',
    scopes: ['LEFT', 'RIGHT'],
    hexmode: 'hex',
    ticker: ['NIGHT DRIVE', 'OUTRUN PROTOCOL', 'BEAT DROP', 'TURBO ENGAGED', 'NEON CITY 1984'],
  },
  {
    id: 'ice',
    name: 'ICE',
    title: 'CRYO / TESSERACT-4D',
    sub: 'hyperspace lattice · four-dimensional rotation · cold start',
    bg: '#050c14',
    fg: '#ecf8ff',
    acc: '#96dcff',
    acc2: '#ffffff',
    acc3: '#7896ff',
    dim: '#284862',
    panel: '#091522',
    center: 'tesseract',
    nodes: ['VERTEX LOCK', 'W-AXIS', 'FOLD 4D', 'CRYO CORE', 'SHEAR', 'PHASE'],
    stats: ['4.2 K', 'CRYO', '16 VERTS', 'LOCKED'],
    barLabels: ['xw', 'yw', 'zw', 'xy', 'xz', 'yz'],
    roseLabel: 'AXIS ROSE',
    gaugeLabel: 'COOLANT',
    scopes: ['XW', 'ZW'],
    hexmode: 'hex',
    ticker: ['TESSERACT STABLE', 'W-AXIS ROTATION', 'CELL FOLD', 'COOLING CYCLE', 'LATTICE LOCKED'],
  },
  {
    id: 'quantum',
    name: 'QUANTUM',
    title: 'QUANTUM / ELECTRON-7',
    sub: 'wave function viewer · probability cloud · superposition',
    bg: '#080414',
    fg: '#f2e8ff',
    acc: '#aa64ff',
    acc2: '#ffff78',
    acc3: '#50c8ff',
    dim: '#382466',
    panel: '#0e0821',
    center: 'atom',
    nodes: ['SPIN UP', 'SPIN DOWN', 'ENTANGLE', 'TUNNEL', 'COLLAPSE', 'SUPERPOSE'],
    stats: ['99.2%', 'SUPERPOSED', '8 QUBITS', 'T2 SYNC'],
    barLabels: ['|000>', '|001>', '|010>', '|011>', '|100>', '|111>'],
    roseLabel: 'SPIN ROSE',
    gaugeLabel: 'COHERENCE',
    scopes: ['PSI', 'PHI'],
    hexmode: 'bin',
    ticker: ['SUPERPOSITION HELD', 'QUBITS ENTANGLED', 'DECOHERENCE LOW', 'FIDELITY 99.2%'],
  },
  {
    id: 'blueprint',
    name: 'BLUEPRINT',
    title: 'ENG-LAB / BLUEPRINT-X',
    sub: 'mechanical assembly · sheet 4 of 12 · tolerance review',
    bg: '#103880',
    fg: '#ecf6ff',
    acc: '#ffffff',
    acc2: '#ffd45a',
    acc3: '#78dcff',
    dim: '#4678c8',
    panel: '#0e3070',
    center: 'gears',
    nodes: ['DRIVE GEAR', 'IDLER', 'PINION', 'OUTPUT', 'SHAFT', 'HOUSING'],
    stats: ['64.2 N·M', 'ASSEMBLY', '6/6 PARTS', 'SH-04'],
    barLabels: ['bore', 'shaft', 'tooth', 'pitch', 'face', 'hub'],
    roseLabel: 'LOAD ROSE',
    gaugeLabel: 'TORQUE',
    scopes: ['VIBRATION', 'TORQUE'],
    hexmode: 'hex',
    ticker: ['REV B ISSUED', 'TOLERANCE CHECK', 'MESH VERIFIED', 'STRESS PASS', 'SHEET APPROVED'],
  },
];

// 4D Hypercube vertices & edges for ICE tesseract renderer
const HYPER_VERTS = Array.from({ length: 16 }, (_, i) => [
  i & 1 ? 1 : -1,
  i & 2 ? 1 : -1,
  i & 4 ? 1 : -1,
  i & 8 ? 1 : -1,
]);
const HYPER_EDGES: Array<[number, number]> = [];
for (let i = 0; i < 16; i++) {
  for (let j = i + 1; j < 16; j++) {
    const diff = i ^ j;
    if (diff && (diff & (diff - 1)) === 0) HYPER_EDGES.push([i, j]);
  }
}

export const HologridHud: React.FC = () => {
  const [themeIdx, setThemeIdx] = useState(0);
  const [selectedNode, setSelectedNode] = useState(0);
  const [t, setT] = useState(0);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setT((prev) => prev + dt);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const th = HOLO_THEMES[themeIdx];

  const hexRows = useMemo(() => {
    return Array.from({ length: 14 }, (_, r) => {
      const tickStep = Math.floor(t * 2.5);
      const val = (r * 7919 + tickStep * 131 + themeIdx * 97) & 0xffff;
      if (th.hexmode === 'bin') {
        const b1 = ((val >> 8) & 15).toString(2).padStart(4, '0');
        const b2 = ((val >> 4) & 15).toString(2).padStart(4, '0');
        const b3 = (val & 15).toString(2).padStart(4, '0');
        return `${b1} ${b2} ${b3}`;
      }
      return `${val.toString(16).toUpperCase().padStart(4, '0')} ${((val * 17) & 0xff).toString(16).toUpperCase().padStart(2, '0')} ${((val * 31) & 0xff).toString(16).toUpperCase().padStart(2, '0')}`;
    });
  }, [Math.floor(t * 2.5), th.hexmode, themeIdx]);

  const rawWaveformPath = (w: number, h: number, freq: number, phaseOffset: number, jitterAmp = 1.1) => {
    const pts: string[] = [];
    for (let i = 0; i <= 56; i++) {
      const f = i / 56;
      const x = f * w;
      const carrier = Math.sin(f * Math.PI * freq + t * 3.8 + phaseOffset);
      const harmonic = Math.cos(f * Math.PI * (freq * 2.3) - t * 6.2 + phaseOffset) * 0.35;
      const fuzz = (Math.sin(t * 43 + i * 3.9) * 0.6 + Math.cos(t * 59 + i * 2.3) * 0.4) * jitterAmp;
      const y = h * 0.5 + (carrier + harmonic) * (h * 0.34) + fuzz;
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)},${Math.max(2, Math.min(h - 2, y)).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const tesseractProjected = useMemo(() => {
    const axw = t * 0.75;
    const ayz = t * 0.52;
    return HYPER_VERTS.map(([x, y, z, w]) => {
      // XW rotation
      const x1 = x * Math.cos(axw) - w * Math.sin(axw);
      const w1 = x * Math.sin(axw) + w * Math.cos(axw);
      // YZ rotation
      const y1 = y * Math.cos(ayz) - z * Math.sin(ayz);
      const z1 = y * Math.sin(ayz) + z * Math.cos(ayz);
      const scale4 = 1.9 / (3.2 - w1);
      const px = x1 * scale4;
      const py = y1 * scale4;
      const pz = z1 * scale4;
      const scale3 = 125 / (3.6 - pz);
      return [170 + px * scale3, 150 + py * scale3] as const;
    });
  }, [t]);

  const gaugePct = 0.72 + Math.sin(t * 1.4) * 0.16;

  return (
    <div
      className="w-full h-full flex flex-col overflow-hidden transition-colors duration-200 select-none"
      style={{
        backgroundColor: th.bg,
        color: th.fg,
        backgroundImage:
          th.id === 'blueprint'
            ? `linear-gradient(${th.dim}40 1px, transparent 1px), linear-gradient(90deg, ${th.dim}40 1px, transparent 1px)`
            : `radial-gradient(${th.dim}88 1px, transparent 1px)`,
        backgroundSize: th.id === 'blueprint' ? '24px 24px' : '28px 28px',
      }}
    >
      {/* Top Hologrid Header & 11-Theme Switcher */}
      <div
        className="shrink-0 px-2.5 py-1 flex items-center justify-between gap-2 border-b text-[10px] font-mono-hud"
        style={{ backgroundColor: th.panel, borderColor: th.dim }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2 shrink-0">
            <span className="w-2 h-2 inline-block" style={{ backgroundColor: th.acc }} />
            <span className="font-hud font-bold tracking-[0.14em] text-[12px]" style={{ color: th.fg }}>
              {th.title}
            </span>
          </div>
          <span className="hidden xl:inline text-[9px] truncate" style={{ color: th.light ? '#555c68' : th.acc2 }}>
            {th.sub}
          </span>
        </div>

        {/* 11-Preset Hollywood Dashboard Theme Switcher */}
        <div className="flex items-center gap-1 overflow-x-auto hud-scroll">
          {HOLO_THEMES.map((item, idx) => {
            const active = idx === themeIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setThemeIdx(idx)}
                className="px-1.5 py-0.5 text-[8.5px] font-semibold tracking-wider border cursor-pointer transition-colors whitespace-nowrap"
                style={{
                  backgroundColor: active ? th.acc : 'transparent',
                  borderColor: active ? th.acc : th.dim,
                  color: active ? (th.light ? '#ffffff' : '#05080c') : th.fg,
                }}
              >
                {item.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Hologrid 3-Column Layout */}
      <div className="flex-1 min-h-0 p-1.5 grid grid-cols-[26fr_48fr_26fr] gap-1.5">
        {/* LEFT COLUMN */}
        <div className="grid grid-rows-[24fr_24fr_26fr_26fr] gap-1.5 min-h-0">
          {/* Signal Integrity Bar Meter */}
          <div className="border p-1.5 flex flex-col justify-between min-h-0" style={{ backgroundColor: th.panel, borderColor: th.dim }}>
            <div className="flex justify-between text-[8.5px] font-mono-hud" style={{ color: th.acc }}>
              <span>SIGNAL INTEGRITY</span>
              <span>NOMINAL</span>
            </div>
            <div className="flex-1 flex flex-col justify-between py-1 gap-1">
              {th.barLabels.map((lbl, idx) => {
                const v = Math.round(45 + ((Math.sin(t * 2.1 + idx * 1.1) + 1) * 0.5) * 52);
                return (
                  <div key={lbl} className="grid grid-cols-[36px_1fr_28px] items-center gap-1.5 text-[8px] font-mono-hud">
                    <span className="uppercase opacity-75">{lbl}</span>
                    <div className="h-1.5" style={{ backgroundColor: `${th.dim}55` }}>
                      <div className="h-full" style={{ width: `${v}%`, backgroundColor: idx === 4 ? th.acc2 : th.acc }} />
                    </div>
                    <span className="text-right tabular-nums">{v}%</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Raw Thin Phosphor Throughput Scope */}
          <div className="border p-1.5 flex flex-col justify-between min-h-0" style={{ backgroundColor: th.panel, borderColor: th.dim }}>
            <div className="flex justify-between text-[8.5px] font-mono-hud" style={{ color: th.acc }}>
              <span>THROUGHPUT TRACE</span>
              <span>{th.stats[0]}</span>
            </div>
            <svg viewBox="0 0 240 66" preserveAspectRatio="none" className="w-full flex-1 mt-1" style={{ filter: th.light ? undefined : `drop-shadow(0 0 2px ${th.acc}99)` }}>
              <line x1="0" y1="33" x2="240" y2="33" stroke={th.dim} strokeWidth="0.45" strokeDasharray="2 3" />
              <path d={rawWaveformPath(240, 66, 3.2, 0)} fill="none" stroke={th.acc} strokeWidth="0.6" />
              <path d={rawWaveformPath(240, 66, 5.1, 1.4, 0.9)} fill="none" stroke={th.acc2} strokeWidth="0.5" strokeOpacity="0.85" />
            </svg>
          </div>

          {/* 4-Node Mesh + Lissajous */}
          <div className="border p-1.5 flex flex-col justify-between min-h-0" style={{ backgroundColor: th.panel, borderColor: th.dim }}>
            <div className="flex justify-between text-[8.5px] font-mono-hud" style={{ color: th.acc }}>
              <span>ACTIVE NODES</span>
              <span>{th.nodes[selectedNode]}</span>
            </div>
            <div className="grid grid-cols-2 gap-1 mt-1">
              {th.nodes.map((node, idx) => (
                <button
                  key={node}
                  type="button"
                  onClick={() => setSelectedNode(idx)}
                  className="px-1.5 py-0.5 text-left text-[7.5px] font-mono-hud border truncate cursor-pointer"
                  style={{
                    borderColor: selectedNode === idx ? th.acc : th.dim,
                    backgroundColor: selectedNode === idx ? `${th.acc}24` : 'transparent',
                    color: selectedNode === idx ? th.acc : th.fg,
                  }}
                >
                  0{idx + 1} · {node}
                </button>
              ))}
            </div>
          </div>

          {/* Directional Polar Rose + Rolling Hex/Binary */}
          <div className="grid grid-cols-2 gap-1.5 min-h-0">
            <div className="border p-1.5 flex flex-col justify-between min-h-0" style={{ backgroundColor: th.panel, borderColor: th.dim }}>
              <div className="text-[7.5px] font-mono-hud" style={{ color: th.acc }}>{th.roseLabel}</div>
              <svg viewBox="0 0 100 90" className="w-full flex-1">
                <circle cx="50" cy="45" r="34" fill="none" stroke={th.dim} strokeWidth="0.45" />
                <circle cx="50" cy="45" r="18" fill="none" stroke={th.dim} strokeWidth="0.45" strokeDasharray="2 2" />
                {Array.from({ length: 16 }, (_, i) => {
                  const a = (i / 16) * Math.PI * 2 + t * 0.25;
                  const len = 14 + ((Math.sin(t * 2.5 + i * 1.3) + 1) * 0.5) * 22;
                  return (
                    <line
                      key={i}
                      x1="50"
                      y1="45"
                      x2={50 + Math.cos(a) * len}
                      y2={45 + Math.sin(a) * len}
                      stroke={i % 4 === 0 ? th.acc2 : th.acc}
                      strokeWidth="0.65"
                    />
                  );
                })}
              </svg>
            </div>
            <div className="border p-1.5 flex flex-col justify-between min-h-0 overflow-hidden" style={{ backgroundColor: th.panel, borderColor: th.dim }}>
              <div className="text-[7.5px] font-mono-hud" style={{ color: th.acc }}>
                {th.hexmode === 'bin' ? 'BINARY STREAM' : 'HEX DUMP'}
              </div>
              <div className="flex-1 overflow-hidden text-[7px] font-mono-hud leading-tight opacity-85 space-y-[1px] mt-0.5">
                {hexRows.slice(0, 9).map((row, idx) => (
                  <div key={idx} style={{ color: idx === 0 ? th.acc2 : th.fg }}>
                    {row}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* CENTER COLUMN: Signature Visualizer + 4 Corner Callouts + Dual Scopes */}
        <div className="flex flex-col gap-1.5 min-h-0">
          {/* Top 4 Stat Strip */}
          <div className="grid grid-cols-4 gap-1.5 shrink-0">
            {['THROUGHPUT', 'MODE', 'TOPOLOGY', 'STATUS'].map((lbl, idx) => (
              <div key={lbl} className="border px-2 py-1" style={{ backgroundColor: th.panel, borderColor: th.dim }}>
                <div className="text-[7px] font-mono-hud opacity-70">{lbl}</div>
                <div className="text-[12px] font-hud font-semibold truncate" style={{ color: idx === 1 ? th.acc2 : th.acc }}>
                  {th.stats[idx]}
                </div>
              </div>
            ))}
          </div>

          {/* Center Viewport */}
          <div className="relative flex-1 min-h-0 border overflow-hidden" style={{ backgroundColor: th.panel, borderColor: th.dim }}>
            {/* 4 Corner Callout Badges */}
            {[
              { pos: 'top-1.5 left-1.5', title: '01 SCAN', sub: `NODE ${th.nodes[selectedNode]}` },
              { pos: 'top-1.5 right-1.5 text-right', title: '02 SYNC', sub: `JITTER ${(0.12 + Math.abs(Math.sin(t)) * 0.08).toFixed(2)} ms` },
              { pos: 'bottom-1.5 left-1.5', title: '03 VECTOR', sub: `FRAME ${Math.floor(t * 60)}` },
              { pos: 'bottom-1.5 right-1.5 text-right', title: '04 VERIFY', sub: 'CHECKS PASS' },
            ].map((c) => (
              <div
                key={c.title}
                className={`absolute ${c.pos} px-1.5 py-0.5 border text-[7.5px] font-mono-hud pointer-events-none z-10`}
                style={{ backgroundColor: `${th.bg}cc`, borderColor: th.dim }}
              >
                <div style={{ color: th.acc }}>{c.title}</div>
                <div className="opacity-80">{c.sub}</div>
              </div>
            ))}

            {/* Dynamic Theme-Specific Center Renderer */}
            <svg
              viewBox="0 0 340 300"
              className="w-full h-full"
              style={{ filter: th.light ? undefined : `drop-shadow(0 0 2.2px ${th.acc}77)` }}
            >
              {/* Outer Degree Ring */}
              <circle cx="170" cy="150" r="126" fill="none" stroke={th.dim} strokeWidth="0.45" />
              <circle cx="170" cy="150" r="118" fill="none" stroke={th.dim} strokeWidth="0.45" strokeDasharray="2 3" />

              {(th.center === 'radar' || th.center === 'reticle') && (
                <>
                  {[36, 66, 96].map((r) => (
                    <circle key={r} cx="170" cy="150" r={r} fill="none" stroke={th.dim} strokeWidth="0.45" />
                  ))}
                  <line x1="40" y1="150" x2="300" y2="150" stroke={th.dim} strokeWidth="0.45" />
                  <line x1="170" y1="20" x2="170" y2="280" stroke={th.dim} strokeWidth="0.45" />
                  <line
                    x1="170"
                    y1="150"
                    x2={170 + Math.cos(t * 1.6) * 116}
                    y2={150 + Math.sin(t * 1.6) * 116}
                    stroke={th.acc}
                    strokeWidth="0.7"
                  />
                  {th.nodes.map((_, i) => {
                    const a = i * 1.04 + (th.center === 'reticle' ? t * 0.25 : 0);
                    const r = 46 + (i % 3) * 24;
                    const px = 170 + Math.cos(a) * r;
                    const py = 150 + Math.sin(a) * r;
                    return (
                      <g key={i}>
                        <circle cx={px} cy={py} r="4.5" fill="none" stroke={i === selectedNode ? th.acc3 : th.acc2} strokeWidth="0.55" />
                        <circle cx={px} cy={py} r="1.5" fill={th.acc2} />
                      </g>
                    );
                  })}
                </>
              )}

              {th.center === 'rain' &&
                Array.from({ length: 18 }, (_, col) => {
                  const x = 66 + col * 12;
                  const headY = ((t * (45 + (col % 5) * 14) + col * 37) % 210) + 45;
                  return (
                    <g key={col} fontSize="7" fontFamily="JetBrains Mono">
                      {Array.from({ length: 7 }, (_, row) => {
                        const y = headY - row * 12;
                        if (y < 40 || y > 260) return null;
                        const ch = ((col * 7 + row * 11 + Math.floor(t * 8)) % 16).toString(16).toUpperCase();
                        return (
                          <text key={row} x={x} y={y} fill={row === 0 ? th.fg : th.acc} fillOpacity={1 - row * 0.13}>
                            {ch}
                          </text>
                        );
                      })}
                    </g>
                  );
                })}

              {th.center === 'ribbons' &&
                [0, 1, 2].map((band) => {
                  const col = band === 0 ? th.acc : band === 1 ? th.acc2 : th.acc3;
                  const pts = Array.from({ length: 42 }, (_, i) => {
                    const x = 52 + i * 5.6;
                    const y =
                      148 +
                      Math.sin(i * 0.22 + t * 1.6 + band * 1.4) * 38 +
                      Math.cos(i * 0.45 - t * 2.1) * 14 +
                      (band - 1) * 18;
                    return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)},${y.toFixed(1)}`;
                  }).join(' ');
                  return <path key={band} d={pts} fill="none" stroke={col} strokeWidth="0.65" />;
                })}

              {th.center === 'orrery' && (
                <>
                  <circle cx="170" cy="150" r="14" fill={th.acc} fillOpacity="0.85" />
                  {[34, 52, 72, 92, 110].map((r, idx) => {
                    const a = t * (1.4 - idx * 0.22) + idx * 1.3;
                    const px = 170 + Math.cos(a) * r;
                    const py = 150 + Math.sin(a) * r * 0.68;
                    return (
                      <g key={r}>
                        <ellipse cx="170" cy="150" rx={r} ry={r * 0.68} fill="none" stroke={th.dim} strokeWidth="0.45" />
                        <circle cx={px} cy={py} r={idx === 4 ? 4 : 2.8} fill={idx % 2 === 0 ? th.acc2 : th.acc3} />
                      </g>
                    );
                  })}
                </>
              )}

              {th.center === 'contour' &&
                [1, 2, 3, 4, 5, 6].map((ring) => {
                  const pts = Array.from({ length: 49 }, (_, i) => {
                    const a = (i / 48) * Math.PI * 2;
                    const wobble = Math.sin(a * 4 + t * 1.5 + ring) * 6 + Math.cos(a * 3 - t) * 4;
                    const rad = ring * 17 + wobble;
                    return `${i === 0 ? 'M' : 'L'} ${(170 + Math.cos(a) * rad).toFixed(1)},${(150 + Math.sin(a) * rad).toFixed(1)}`;
                  }).join(' ');
                  return <path key={ring} d={pts} fill="none" stroke={ring % 2 === 0 ? th.acc : th.acc2} strokeWidth="0.55" />;
                })}

              {th.center === 'synth' && (
                <>
                  <circle cx="170" cy="128" r="46" fill={th.acc} fillOpacity="0.22" stroke={th.acc3} strokeWidth="0.65" />
                  <line x1="40" y1="158" x2="300" y2="158" stroke={th.acc2} strokeWidth="0.65" />
                  {Array.from({ length: 11 }, (_, i) => (
                    <line
                      key={i}
                      x1={170 + (i - 5) * 14}
                      y1="158"
                      x2={170 + (i - 5) * 34}
                      y2="258"
                      stroke={th.acc2}
                      strokeWidth="0.45"
                    />
                  ))}
                  {Array.from({ length: 7 }, (_, r) => {
                    const y = 166 + ((r * 14 + (t * 28) % 14));
                    return <line key={r} x1="50" y1={y} x2="290" y2={y} stroke={th.acc} strokeWidth="0.45" strokeOpacity="0.7" />;
                  })}
                </>
              )}

              {th.center === 'tesseract' &&
                HYPER_EDGES.map(([i, j], idx) => {
                  const [x1, y1] = tesseractProjected[i];
                  const [x2, y2] = tesseractProjected[j];
                  return (
                    <line
                      key={idx}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={idx % 3 === 0 ? th.acc3 : th.acc}
                      strokeWidth="0.6"
                    />
                  );
                })}

              {th.center === 'atom' && (
                <>
                  <circle cx="170" cy="150" r="5" fill={th.acc2} />
                  {[0, 60, 120].map((deg, idx) => {
                    const ang = (deg + t * 25) * (Math.PI / 180);
                    const ex = 170 + Math.cos(t * 2.4 + idx) * 92 * Math.cos(ang);
                    const ey = 150 + Math.cos(t * 2.4 + idx) * 92 * Math.sin(ang);
                    return (
                      <g key={deg}>
                        <ellipse
                          cx="170"
                          cy="150"
                          rx="96"
                          ry="34"
                          fill="none"
                          stroke={idx === 1 ? th.acc3 : th.acc}
                          strokeWidth="0.55"
                          transform={`rotate(${deg + t * 18}, 170, 150)`}
                        />
                        <circle cx={ex} cy={ey} r="3" fill={th.acc2} />
                      </g>
                    );
                  })}
                </>
              )}

              {th.center === 'gears' &&
                [
                  { cx: 142, cy: 142, r: 54, teeth: 16, spd: 1 },
                  { cx: 212, cy: 176, r: 34, teeth: 10, spd: -1.6 },
                ].map((g, gi) => (
                  <g key={gi} transform={`rotate(${(t * 24 * g.spd).toFixed(1)}, ${g.cx}, ${g.cy})`}>
                    <circle cx={g.cx} cy={g.cy} r={g.r} fill="none" stroke={th.acc} strokeWidth="0.65" />
                    <circle cx={g.cx} cy={g.cy} r={g.r * 0.45} fill="none" stroke={th.acc2} strokeWidth="0.5" />
                    {Array.from({ length: g.teeth }, (_, ti) => {
                      const a = (ti / g.teeth) * Math.PI * 2;
                      return (
                        <line
                          key={ti}
                          x1={g.cx + Math.cos(a) * (g.r - 4)}
                          y1={g.cy + Math.sin(a) * (g.r - 4)}
                          x2={g.cx + Math.cos(a) * (g.r + 7)}
                          y2={g.cy + Math.sin(a) * (g.r + 7)}
                          stroke={th.acc}
                          strokeWidth="1.2"
                        />
                      );
                    })}
                  </g>
                ))}
            </svg>
          </div>

          {/* Bottom Dual Oscilloscopes & Ticker */}
          <div className="h-[88px] grid grid-cols-2 gap-1.5 shrink-0">
            {th.scopes.map((label, idx) => (
              <div key={label} className="border p-1.5 flex flex-col justify-between" style={{ backgroundColor: th.panel, borderColor: th.dim }}>
                <div className="flex justify-between text-[7.5px] font-mono-hud" style={{ color: th.acc }}>
                  <span>{label}</span>
                  <span>{(12.4 + idx * 4.2 + Math.sin(t * 3)).toFixed(1)} dB</span>
                </div>
                <svg viewBox="0 0 220 44" preserveAspectRatio="none" className="w-full flex-1">
                  <path
                    d={rawWaveformPath(220, 44, idx === 0 ? 4.2 : 6.4, idx * 2.1, 1.3)}
                    fill="none"
                    stroke={idx === 0 ? th.acc : th.acc2}
                    strokeWidth="0.6"
                  />
                </svg>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="grid grid-rows-[28fr_24fr_24fr_24fr] gap-1.5 min-h-0">
          {/* Core Circular Gauge */}
          <div className="border p-1.5 flex items-center justify-between gap-2 min-h-0" style={{ backgroundColor: th.panel, borderColor: th.dim }}>
            <svg viewBox="0 0 100 100" className="h-full max-h-[115px] shrink-0">
              <circle cx="50" cy="50" r="38" fill="none" stroke={th.dim} strokeWidth="4" strokeDasharray="170 240" transform="rotate(140 50 50)" />
              <circle
                cx="50"
                cy="50"
                r="38"
                fill="none"
                stroke={th.acc}
                strokeWidth="4"
                strokeDasharray={`${Math.round(gaugePct * 170)} 240`}
                transform="rotate(140 50 50)"
              />
              <text x="50" y="54" textAnchor="middle" fill={th.fg} fontSize="16" fontFamily="Chakra Petch" fontWeight="700">
                {Math.round(gaugePct * 100)}%
              </text>
              <text x="50" y="68" textAnchor="middle" fill={th.acc} fontSize="6" fontFamily="JetBrains Mono">
                {th.gaugeLabel}
              </text>
            </svg>

            <div className="flex-1 text-[8px] font-mono-hud space-y-1">
              <div style={{ color: th.acc }}>SPECTRUM PEAK</div>
              <div className="text-[14px] font-hud font-semibold">{(3.4 + Math.sin(t * 2) * 0.6).toFixed(2)} GHz</div>
              <div className="opacity-70">LATENCY 0.42 ms</div>
              <div style={{ color: th.acc2 }}>SEED 0x{(Math.floor(t * 100) + 4096).toString(16).toUpperCase()}</div>
            </div>
          </div>

          {/* Spectrum Bars */}
          <div className="border p-1.5 flex flex-col justify-between min-h-0" style={{ backgroundColor: th.panel, borderColor: th.dim }}>
            <div className="flex justify-between text-[8px] font-mono-hud" style={{ color: th.acc }}>
              <span>HARMONIC SPECTRUM</span>
              <span>FFT-24</span>
            </div>
            <div className="flex-1 flex items-end gap-[2px] pt-1">
              {Array.from({ length: 24 }, (_, i) => {
                const h = Math.round(18 + Math.abs(Math.sin(t * 3.1 + i * 0.45)) * 78);
                return (
                  <div
                    key={i}
                    className="flex-1"
                    style={{
                      height: `${h}%`,
                      backgroundColor: h > 80 ? th.acc3 : h > 55 ? th.acc2 : th.acc,
                    }}
                  />
                );
              })}
            </div>
          </div>

          {/* Lissajous Phase Plot */}
          <div className="border p-1.5 flex flex-col justify-between min-h-0" style={{ backgroundColor: th.panel, borderColor: th.dim }}>
            <div className="flex justify-between text-[8px] font-mono-hud" style={{ color: th.acc }}>
              <span>PHASE LISSAJOUS</span>
              <span>3:4 LOCK</span>
            </div>
            <svg viewBox="0 0 140 80" className="w-full flex-1">
              <path
                d={Array.from({ length: 72 }, (_, i) => {
                  const p = (i / 71) * Math.PI * 2;
                  const x = 70 + Math.sin(3 * p + t * 1.4) * 52;
                  const y = 40 + Math.sin(4 * p + t * 0.9) * 30;
                  return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)},${y.toFixed(1)}`;
                }).join(' ')}
                fill="none"
                stroke={th.acc}
                strokeWidth="0.6"
              />
            </svg>
          </div>

          {/* Live Ticker & Event Feed */}
          <div className="border p-1.5 flex flex-col justify-between min-h-0 overflow-hidden" style={{ backgroundColor: th.panel, borderColor: th.dim }}>
            <div className="flex justify-between text-[8px] font-mono-hud" style={{ color: th.acc }}>
              <span>TELEMETRY TICKER</span>
              <span>LIVE</span>
            </div>
            <div className="flex-1 overflow-hidden text-[7.5px] font-mono-hud space-y-1 mt-1">
              {th.ticker.slice(0, 5).map((item, idx) => (
                <div key={item} className="flex items-center justify-between gap-2 truncate">
                  <span style={{ color: idx === Math.floor(t) % 5 ? th.acc2 : th.fg }}>
                    [{String(idx + 1).padStart(2, '0')}] {item}
                  </span>
                  <span className="opacity-60">OK</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
