import React, { useEffect, useRef, useState } from 'react';
import { Sliders, Workflow } from 'lucide-react';

type PatchId = 'tunnel' | 'plasma' | 'audio';

interface OtdNode {
  id: string;
  name: string;
  family: 'TOP' | 'CHOP';
  x: number;
  y: number;
  params: Record<string, number>;
}

const PATCH_PRESETS: Record<
  PatchId,
  {
    label: string;
    nodes: OtdNode[];
    edges: Array<[string, string]>;
  }
> = {
  tunnel: {
    label: 'WARP TUNNEL',
    nodes: [
      { id: 'noise', name: 'noiseTOP1', family: 'TOP', x: 38, y: 54, params: { scale: 4.2, speed: 1.4 } },
      { id: 'lfo', name: 'lfoCHOP1', family: 'CHOP', x: 38, y: 196, params: { freq: 1.2, amp: 0.85 } },
      { id: 'xform', name: 'transformTOP1', family: 'TOP', x: 220, y: 54, params: { spin: 2.1, zoom: 1.06 } },
      { id: 'feedback', name: 'feedbackTOP1', family: 'TOP', x: 220, y: 196, params: { decay: 0.88, twist: 0.45 } },
      { id: 'comp', name: 'compositeTOP1', family: 'TOP', x: 404, y: 120, params: { mix: 0.72, glow: 1.25 } },
      { id: 'out', name: 'outTOP1', family: 'TOP', x: 580, y: 120, params: { gain: 1.1, hueShift: 185 } },
    ],
    edges: [
      ['noise', 'xform'],
      ['lfo', 'feedback'],
      ['xform', 'comp'],
      ['feedback', 'comp'],
      ['comp', 'out'],
    ],
  },
  plasma: {
    label: 'DOMAIN PLASMA',
    nodes: [
      { id: 'noise', name: 'fbmNoiseTOP', family: 'TOP', x: 38, y: 74, params: { scale: 3.1, speed: 0.9 } },
      { id: 'warp', name: 'displaceTOP', family: 'TOP', x: 230, y: 74, params: { warp: 1.8, octaves: 4 } },
      { id: 'ramp', name: 'lookupRampTOP', family: 'TOP', x: 416, y: 74, params: { contrast: 1.35, hueShift: 310 } },
      { id: 'out', name: 'outTOP1', family: 'TOP', x: 580, y: 140, params: { gain: 1.2, hueShift: 270 } },
    ],
    edges: [
      ['noise', 'warp'],
      ['warp', 'ramp'],
      ['ramp', 'out'],
    ],
  },
  audio: {
    label: 'REACTIVE RING',
    nodes: [
      { id: 'spec', name: 'audioSpectrumCHOP', family: 'CHOP', x: 38, y: 120, params: { bands: 32, gain: 1.4 } },
      { id: 'circle', name: 'circleTOP1', family: 'TOP', x: 225, y: 120, params: { rings: 8, thickness: 1.2 } },
      { id: 'bloom', name: 'bloomTOP1', family: 'TOP', x: 410, y: 120, params: { intensity: 1.5, hueShift: 145 } },
      { id: 'out', name: 'outTOP1', family: 'TOP', x: 580, y: 120, params: { gain: 1.15, hueShift: 155 } },
    ],
    edges: [
      ['spec', 'circle'],
      ['circle', 'bloom'],
      ['bloom', 'out'],
    ],
  },
};

export const OpenTouchDesignerHud: React.FC = () => {
  const [patchId, setPatchId] = useState<PatchId>('tunnel');
  const [nodes, setNodes] = useState<OtdNode[]>(() => PATCH_PRESETS.tunnel.nodes);
  const [selectedId, setSelectedId] = useState<string>('noise');
  const [t, setT] = useState(0);
  const viewerCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const selectPatch = (id: PatchId) => {
    setPatchId(id);
    setNodes(PATCH_PRESETS[id].nodes.map((n) => ({ ...n, params: { ...n.params } })));
    setSelectedId(PATCH_PRESETS[id].nodes[0].id);
  };

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setT((p) => p + dt);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Render live OpenTouchDesigner output viewer
  useEffect(() => {
    const canvas = viewerCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const cx = w * 0.5;
    const cy = h * 0.5;

    const outNode = nodes[nodes.length - 1];
    const hueBase = outNode?.params?.hueShift ?? 190;
    const gain = outNode?.params?.gain ?? 1.1;

    ctx.fillStyle = 'rgba(7, 8, 12, 0.24)';
    ctx.fillRect(0, 0, w, h);

    if (patchId === 'tunnel') {
      const spin = nodes.find((n) => n.id === 'xform')?.params.spin ?? 2;
      const twist = nodes.find((n) => n.id === 'feedback')?.params.twist ?? 0.45;
      for (let i = 0; i < 18; i++) {
        const phase = ((t * 0.65 + i / 18) % 1);
        const rad = phase * (Math.min(w, h) * 0.55);
        const sides = 6;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * spin * 0.4 + phase * Math.PI * twist * 3);
        ctx.strokeStyle = `hsla(${(hueBase + i * 16) % 360}, 95%, ${45 + gain * 18}%, ${1 - phase * 0.7})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let s = 0; s <= sides; s++) {
          const a = (s / sides) * Math.PI * 2;
          const x = Math.cos(a) * rad;
          const y = Math.sin(a) * rad;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();
      }
    } else if (patchId === 'plasma') {
      const scale = nodes[0]?.params.scale ?? 3;
      const speed = nodes[0]?.params.speed ?? 0.9;
      for (let y = 0; y < h; y += 8) {
        for (let x = 0; x < w; x += 8) {
          const v =
            Math.sin((x / w) * scale * 4 + t * speed * 2) +
            Math.cos((y / h) * scale * 4 - t * speed * 1.5) +
            Math.sin(((x + y) / w) * scale * 2 + t);
          const norm = (v + 3) / 6;
          ctx.fillStyle = `hsl(${(hueBase + norm * 140) % 360}, 85%, ${22 + norm * 48}%)`;
          ctx.fillRect(x, y, 7, 7);
        }
      }
    } else {
      const rings = Math.max(3, Math.round(nodes[1]?.params.rings ?? 8));
      for (let r = 1; r <= rings; r++) {
        ctx.strokeStyle = `hsla(${(hueBase + r * 22) % 360}, 92%, 62%, 0.85)`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        for (let s = 0; s <= 72; s++) {
          const a = (s / 72) * Math.PI * 2;
          const amp = Math.sin(a * 6 + t * 4 + r) * (6 + r * 1.5) * gain;
          const rad = 16 + r * 14 + amp;
          const x = cx + Math.cos(a) * rad;
          const y = cy + Math.sin(a) * rad;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }
  }, [t, patchId, nodes]);

  const selectedNode = nodes.find((n) => n.id === selectedId) || nodes[0];
  const edges = PATCH_PRESETS[patchId].edges;

  const updateParam = (key: string, val: number) => {
    setNodes((prev) =>
      prev.map((n) => (n.id === selectedNode.id ? { ...n, params: { ...n.params, [key]: val } } : n))
    );
  };

  return (
    <div className="w-full h-full bg-[#111318] text-[#dce2ea] font-mono-hud flex flex-col overflow-hidden select-none">
      {/* Top OTD Operator Bar */}
      <div className="shrink-0 px-3 py-1.5 bg-[#181b22] border-b border-[#2a303d] flex items-center justify-between text-[10px]">
        <div className="flex items-center gap-3">
          <span className="text-[#76d4eb] font-bold tracking-wider flex items-center gap-1.5">
            <Workflow className="w-3.5 h-3.5" /> OPENTOUCHDESIGNER // NODE NETWORK
          </span>
          <span className="text-[#7d8899]">60 FPS · WGPU PROCEDURAL PIPELINE</span>
        </div>

        <div className="flex items-center gap-1.5">
          {(Object.keys(PATCH_PRESETS) as PatchId[]).map((pid) => (
            <button
              key={pid}
              type="button"
              onClick={() => selectPatch(pid)}
              className={`px-2 py-0.5 border text-[9px] font-semibold cursor-pointer ${
                patchId === pid
                  ? 'bg-[#76d4eb] border-[#76d4eb] text-[#0b0e14]'
                  : 'border-[#313847] text-[#a7b2c4] hover:border-[#76d4eb]'
              }`}
            >
              {PATCH_PRESETS[pid].label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Node Network Canvas Left | Viewer + Parameter Inspector Right */}
      <div className="flex-1 min-h-0 p-2 grid grid-cols-[62fr_38fr] gap-2">
        {/* Node Graph Canvas */}
        <div className="relative bg-[#0c0e12] border border-[#252b36] overflow-hidden bg-[radial-gradient(#232834_1px,transparent_1px)] [background-size:22px_22px]">
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            {edges.map(([fromId, toId]) => {
              const a = nodes.find((n) => n.id === fromId);
              const b = nodes.find((n) => n.id === toId);
              if (!a || !b) return null;
              const x1 = a.x + 148;
              const y1 = a.y + 44;
              const x2 = b.x;
              const y2 = b.y + 44;
              const cx = (x1 + x2) * 0.5;
              return (
                <path
                  key={`${fromId}-${toId}`}
                  d={`M ${x1},${y1} C ${cx},${y1} ${cx},${y2} ${x2},${y2}`}
                  fill="none"
                  stroke="#76d4eb"
                  strokeWidth="1.2"
                  strokeOpacity="0.65"
                />
              );
            })}
          </svg>

          {nodes.map((node) => {
            const selected = node.id === selectedNode.id;
            const isChop = node.family === 'CHOP';
            return (
              <div
                key={node.id}
                onClick={() => setSelectedId(node.id)}
                style={{ left: node.x, top: node.y }}
                className={`absolute w-[148px] bg-[#161920] border cursor-pointer transition-colors ${
                  selected ? 'border-[#76d4eb]' : 'border-[#2e3545] hover:border-[#60728a]'
                }`}
              >
                <div
                  className="px-2 py-0.5 flex items-center justify-between text-[8.5px] font-bold"
                  style={{
                    backgroundColor: isChop ? '#1b3022' : '#261c36',
                    color: isChop ? '#4ade80' : '#c084fc',
                  }}
                >
                  <span>{node.name}</span>
                  <span>{node.family}</span>
                </div>
                <div className="h-[64px] bg-[#0a0c10] flex items-center justify-center p-1">
                  {isChop ? (
                    <svg viewBox="0 0 120 44" className="w-full h-full">
                      <polyline
                        fill="none"
                        stroke="#4ade80"
                        strokeWidth="1"
                        points={Array.from({ length: 24 }, (_, i) => {
                          const y = 22 + Math.sin(t * 4 + i * 0.5) * 14;
                          return `${(i / 23) * 120},${y.toFixed(1)}`;
                        }).join(' ')}
                      />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 120 44" className="w-full h-full">
                      <circle cx="60" cy="22" r={10 + Math.sin(t * 2.5) * 4} fill="none" stroke="#c084fc" strokeWidth="0.9" />
                      <circle cx="60" cy="22" r="16" fill="none" stroke="#76d4eb" strokeWidth="0.5" strokeDasharray="3 2" />
                    </svg>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Side: Live Composite Output + Selected Operator Parameter Inspector */}
        <div className="flex flex-col gap-2 min-h-0">
          <div className="flex-1 min-h-0 bg-[#090b0f] border border-[#252b36] p-2 flex flex-col">
            <div className="flex justify-between text-[9px] text-[#76d4eb] pb-1 border-b border-[#1c212b]">
              <span>MASTER COMPOSITE VIEWER ({PATCH_PRESETS[patchId].label})</span>
              <span>1280 × 720</span>
            </div>
            <div className="flex-1 min-h-0 pt-1.5 flex items-center justify-center">
              <canvas ref={viewerCanvasRef} width={380} height={240} className="w-full h-full object-contain bg-[#06070a]" />
            </div>
          </div>

          <div className="h-[195px] shrink-0 bg-[#161920] border border-[#252b36] p-3 flex flex-col justify-between">
            <div className="flex items-center justify-between border-b border-[#242a38] pb-1.5 text-[10px]">
              <span className="text-[#c084fc] font-bold flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5" /> OPERATOR: {selectedNode.name}
              </span>
              <span className="text-[#7d8899]">{selectedNode.family} PARAMS</span>
            </div>

            <div className="flex-1 flex flex-col justify-center gap-3">
              {Object.entries(selectedNode.params).map(([key, val]) => {
                const max = key === 'hueShift' ? 360 : key === 'bands' ? 64 : key === 'rings' ? 16 : 6;
                const step = key === 'hueShift' || key === 'bands' || key === 'rings' ? 1 : 0.05;
                return (
                  <div key={key} className="grid grid-cols-[90px_1fr_46px] items-center gap-2 text-[10px]">
                    <span className="text-[#9aa6b8] uppercase">{key}</span>
                    <input
                      type="range"
                      min={0.1}
                      max={max}
                      step={step}
                      value={val}
                      onChange={(e) => updateParam(key, Number(e.target.value))}
                      className="accent-[#76d4eb] cursor-pointer"
                    />
                    <span className="text-right text-[#76d4eb] tabular-nums">{Number(val).toFixed(step < 1 ? 2 : 0)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
