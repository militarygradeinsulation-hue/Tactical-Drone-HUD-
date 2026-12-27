import React, { useMemo, useState } from 'react';
import DOMPurify from 'dompurify';
import { ArrowDown, ArrowUp, Download, Eye, EyeOff, Layers, Sparkles, Upload } from 'lucide-react';

interface ParsedLayer {
  index: number;
  id: string;
  visible: boolean;
  stroke: string;
  fill: string;
  textNodes: Array<{ idx: number; text: string }>;
}

const STARTER_TACTICAL_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 380">
  <g id="background-grid">
    <rect width="640" height="380" fill="#070c12"/>
    <path d="M0 95 H640 M0 190 H640 M0 285 H640 M160 0 V380 M320 0 V380 M480 0 V380" stroke="#182a38" stroke-width="0.7" fill="none"/>
  </g>
  <g id="orbital-rings">
    <circle cx="320" cy="190" r="142" fill="none" stroke="#2c5c75" stroke-width="0.9" stroke-dasharray="4 4"/>
    <circle cx="320" cy="190" r="96" fill="none" stroke="#76d4eb" stroke-width="1.1"/>
    <ellipse cx="320" cy="190" rx="158" ry="52" fill="none" stroke="#e85527" stroke-width="0.8" transform="rotate(-14 320 190)"/>
  </g>
  <g id="uav-airframe">
    <polygon points="320,132 356,198 320,184 284,198" fill="#102533" stroke="#9be8fa" stroke-width="1.4"/>
    <line x1="256" y1="186" x2="384" y2="186" stroke="#76d4eb" stroke-width="1.2"/>
    <circle cx="256" cy="186" r="16" fill="none" stroke="#76d4eb" stroke-width="1"/>
    <circle cx="384" cy="186" r="16" fill="none" stroke="#76d4eb" stroke-width="1"/>
    <circle cx="320" cy="166" r="4" fill="#e85527"/>
  </g>
  <g id="hud-callouts">
    <rect x="34" y="34" width="176" height="44" fill="#0b131c" stroke="#456c82" stroke-width="1"/>
    <text x="46" y="54" fill="#76d4eb" font-family="monospace" font-size="13" font-weight="bold">VECTOR PATH 11-B</text>
    <text x="46" y="70" fill="#b7d2e0" font-family="monospace" font-size="10">STATUS: LAYERED SCHEMATIC</text>
    <rect x="444" y="302" width="162" height="44" fill="#0b131c" stroke="#e85527" stroke-width="1"/>
    <text x="456" y="322" fill="#e85527" font-family="monospace" font-size="12" font-weight="bold">RESTRICTED SECTOR</text>
    <text x="456" y="338" fill="#ebd6cd" font-family="monospace" font-size="10">ALT FLOOR: 420 M</text>
  </g>
</svg>`;

function parseSvgLayers(rawSvg: string): {
  sanitized: string;
  layers: ParsedLayer[];
} {
  const sanitized = DOMPurify.sanitize(rawSvg, { USE_PROFILES: { svg: true } });
  const parser = new DOMParser();
  const doc = parser.parseFromString(sanitized, 'image/svg+xml');
  const svgEl = doc.querySelector('svg');
  if (!svgEl) return { sanitized, layers: [] };

  const groupNodes = Array.from(svgEl.children).filter((el) => el.tagName.toLowerCase() === 'g');
  const layers: ParsedLayer[] = groupNodes.map((g, idx) => {
    const firstGraphic = g.querySelector('path, rect, circle, ellipse, polygon, polyline, line') || g;
    const stroke = g.getAttribute('stroke') || firstGraphic.getAttribute('stroke') || '#76d4eb';
    const fill = g.getAttribute('fill') || firstGraphic.getAttribute('fill') || '#0b131c';
    const visible = g.getAttribute('display') !== 'none' && g.getAttribute('opacity') !== '0';
    const textEls = Array.from(g.querySelectorAll('text'));
    return {
      index: idx,
      id: g.getAttribute('id') || `layer-${idx + 1}`,
      visible,
      stroke: stroke.startsWith('#') ? stroke : '#76d4eb',
      fill: fill.startsWith('#') ? fill : '#102533',
      textNodes: textEls.map((t, ti) => ({ idx: ti, text: t.textContent || '' })),
    };
  });

  return { sanitized, layers };
}

function mutateSvg(
  rawSvg: string,
  action: (svgEl: SVGSVGElement, groups: Element[]) => void
): string {
  const clean = DOMPurify.sanitize(rawSvg, { USE_PROFILES: { svg: true } });
  const parser = new DOMParser();
  const doc = parser.parseFromString(clean, 'image/svg+xml');
  const svgEl = doc.querySelector('svg') as SVGSVGElement | null;
  if (!svgEl) return clean;
  const groups = Array.from(svgEl.children).filter((el) => el.tagName.toLowerCase() === 'g');
  action(svgEl, groups);
  const serialized = new XMLSerializer().serializeToString(svgEl);
  return DOMPurify.sanitize(serialized, { USE_PROFILES: { svg: true } });
}

export const EditableLayersTool: React.FC = () => {
  const [mode, setMode] = useState<'svg_layering' | 'cutout'>('svg_layering');
  const [prompt, setPrompt] = useState(
    'Technical aerospace HUD radar schematic with concentric range rings, recon drone silhouette, and labeled callout boxes, dark cyan and amber palette'
  );
  const [refFile, setRefFile] = useState<File | null>(null);
  const [svgCode, setSvgCode] = useState<string>(STARTER_TACTICAL_SVG);
  const [cutoutDataUrl, setCutoutDataUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parsed = useMemo(() => parseSvgLayers(svgCode), [svgCode]);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append('prompt', prompt);
      form.append('mode', mode);
      if (refFile) form.append('reference', refFile);

      const res = await fetch('/api/layers/svg', { method: 'POST', body: form });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Request failed (${res.status})`);
      }

      if (mode === 'cutout' && data.pngBase64) {
        setCutoutDataUrl(`data:${data.mimeType || 'image/png'};base64,${data.pngBase64}`);
      } else if (data.svg) {
        const clean = DOMPurify.sanitize(data.svg, { USE_PROFILES: { svg: true } });
        setSvgCode(clean);
        setCutoutDataUrl(null);
      } else if (data.pngBase64) {
        setCutoutDataUrl(`data:image/png;base64,${data.pngBase64}`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Generation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadSvg = async (file: File | null) => {
    if (!file) return;
    if (file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg')) {
      const text = await file.text();
      setSvgCode(DOMPurify.sanitize(text, { USE_PROFILES: { svg: true } }));
      setCutoutDataUrl(null);
      setError(null);
    } else {
      setRefFile(file);
    }
  };

  const toggleLayerVisibility = (layerIdx: number) => {
    setSvgCode((prev) =>
      mutateSvg(prev, (_svg, groups) => {
        const g = groups[layerIdx];
        if (!g) return;
        const hidden = g.getAttribute('display') === 'none';
        if (hidden) g.removeAttribute('display');
        else g.setAttribute('display', 'none');
      })
    );
  };

  const moveLayer = (layerIdx: number, dir: -1 | 1) => {
    setSvgCode((prev) =>
      mutateSvg(prev, (svg, groups) => {
        const targetIdx = layerIdx + dir;
        if (targetIdx < 0 || targetIdx >= groups.length) return;
        const nodeA = groups[layerIdx];
        const nodeB = groups[targetIdx];
        if (dir === -1) svg.insertBefore(nodeA, nodeB);
        else svg.insertBefore(nodeB, nodeA);
      })
    );
  };

  const updateLayerColor = (layerIdx: number, attr: 'stroke' | 'fill', color: string) => {
    setSvgCode((prev) =>
      mutateSvg(prev, (_svg, groups) => {
        const g = groups[layerIdx];
        if (!g) return;
        const shapes = g.querySelectorAll('path, rect, circle, ellipse, polygon, polyline, line, text');
        shapes.forEach((s) => {
          const cur = s.getAttribute(attr);
          if (cur !== 'none') s.setAttribute(attr, color);
        });
      })
    );
  };

  const updateLayerText = (layerIdx: number, textIdx: number, nextValue: string) => {
    setSvgCode((prev) =>
      mutateSvg(prev, (_svg, groups) => {
        const g = groups[layerIdx];
        if (!g) return;
        const textEls = Array.from(g.querySelectorAll('text'));
        if (textEls[textIdx]) textEls[textIdx].textContent = nextValue;
      })
    );
  };

  const exportSvg = () => {
    const blob = new Blob([parsed.sanitized], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tactical-layered-graphic.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full grid grid-cols-[360px_1fr] gap-2 min-h-0">
      {/* Left Generation + Layer Inspector */}
      <div className="bg-[#0b1016] border border-[#1a2835] p-2.5 flex flex-col gap-2.5 min-h-0 overflow-y-auto hud-scroll">
        <div className="flex items-center justify-between border-b border-[#182430] pb-1.5">
          <span className="font-mono-hud text-[10px] text-[#76d4eb] uppercase tracking-widest flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" /> EDITABLE SVG LAYERS
          </span>
          <div className="flex gap-1">
            {(['svg_layering', 'cutout'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`px-1.5 py-0.5 text-[8.5px] font-mono-hud border cursor-pointer ${
                  mode === m
                    ? 'bg-[#76d4eb] border-[#76d4eb] text-[#071017] font-bold'
                    : 'border-[#223444] text-[#8aa4b8]'
                }`}
              >
                {m === 'svg_layering' ? 'SVG LAYERS' : 'PNG CUTOUT'}
              </button>
            ))}
          </div>
        </div>

        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={3}
          placeholder="Describe graphic, schematic, icon, or layered diagram..."
          className="w-full bg-[#070b10] border border-[#1e2f3d] p-2 text-[11px] font-mono-hud text-[#d6e3eb] focus:outline-none focus:border-[#76d4eb]"
        />

        <div className="flex items-center gap-1.5">
          <label className="flex-1 px-2 py-1.5 bg-[#090f15] border border-[#1e2f3d] text-[10px] font-mono-hud text-[#9fc8d9] hover:border-[#76d4eb] cursor-pointer flex items-center justify-center gap-1.5 truncate">
            <Upload className="w-3 h-3 shrink-0" />
            <span className="truncate">{refFile ? refFile.name : 'Upload SVG / Ref Image'}</span>
            <input
              type="file"
              accept=".svg,image/svg+xml,image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => void handleUploadSvg(e.target.files?.[0] || null)}
            />
          </label>
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleGenerate()}
            className="px-3 py-1.5 bg-[#76d4eb] text-[#071017] font-hud font-bold text-[11px] tracking-wider uppercase cursor-pointer hover:bg-[#9be8fa] disabled:opacity-50 flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{loading ? 'GENERATING...' : 'GENERATE'}</span>
          </button>
        </div>

        {error && (
          <div className="p-2 bg-[#210b08] border border-[#e85527] text-[10px] font-mono-hud text-[#ffb199]">
            {error}
          </div>
        )}

        {/* Parsed <g> Layer Controls */}
        <div className="border-t border-[#182430] pt-2 space-y-2 flex-1 min-h-0 overflow-y-auto hud-scroll">
          <div className="flex items-center justify-between text-[9.5px] font-mono-hud text-[#6f8596]">
            <span>VECTOR GROUPS ({parsed.layers.length})</span>
            <button
              type="button"
              onClick={exportSvg}
              className="text-[#76d4eb] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3 h-3" /> EXPORT SVG
            </button>
          </div>

          {parsed.layers.map((layer) => (
            <div key={`${layer.index}-${layer.id}`} className="bg-[#080d12] border border-[#1a2936] p-2 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[10px] font-mono-hud">
                <span className="text-[#e6f1f7] font-semibold truncate">#{layer.id}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => toggleLayerVisibility(layer.index)}
                    className="p-0.5 border border-[#223444] text-[#9fc8d9] hover:border-[#76d4eb] cursor-pointer"
                    title="Toggle visibility"
                  >
                    {layer.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3 text-[#5a6c7b]" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => moveLayer(layer.index, -1)}
                    className="p-0.5 border border-[#223444] text-[#9fc8d9] hover:border-[#76d4eb] cursor-pointer"
                    title="Move back"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveLayer(layer.index, 1)}
                    className="p-0.5 border border-[#223444] text-[#9fc8d9] hover:border-[#76d4eb] cursor-pointer"
                    title="Move forward"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3 text-[9px] font-mono-hud text-[#6f8596]">
                <label className="flex items-center gap-1 cursor-pointer">
                  <span>STROKE</span>
                  <input
                    type="color"
                    value={layer.stroke}
                    onChange={(e) => updateLayerColor(layer.index, 'stroke', e.target.value)}
                    className="w-5 h-4 bg-transparent border-0 cursor-pointer"
                  />
                </label>
                <label className="flex items-center gap-1 cursor-pointer">
                  <span>FILL</span>
                  <input
                    type="color"
                    value={layer.fill}
                    onChange={(e) => updateLayerColor(layer.index, 'fill', e.target.value)}
                    className="w-5 h-4 bg-transparent border-0 cursor-pointer"
                  />
                </label>
              </div>

              {layer.textNodes.map((tn) => (
                <input
                  key={tn.idx}
                  type="text"
                  value={tn.text}
                  onChange={(e) => updateLayerText(layer.index, tn.idx, e.target.value)}
                  className="w-full bg-[#06090d] border border-[#1a2936] px-1.5 py-0.5 text-[10px] font-mono-hud text-[#d6e3eb] focus:outline-none focus:border-[#76d4eb]"
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Right Live Canvas Preview */}
      <div className="bg-[#070b10] border border-[#1a2835] p-3 flex flex-col min-h-0">
        <div className="flex items-center justify-between text-[10px] font-mono-hud text-[#6f8596] pb-2 border-b border-[#14202b]">
          <span>SANITIZED LIVE STAGE (DOMPURIFY SVG PROFILE)</span>
          <span>MODEL: gemini-nano-banana-3</span>
        </div>

        <div className="flex-1 min-h-0 flex items-center justify-center p-4 overflow-hidden bg-[radial-gradient(#172736_1px,transparent_1px)] [background-size:20px_20px]">
          {cutoutDataUrl ? (
            <img src={cutoutDataUrl} alt="Generated Cutout" className="max-w-full max-h-full object-contain border border-[#223444]" />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center [&>svg]:max-w-full [&>svg]:max-h-full [&>svg]:w-full [&>svg]:h-auto"
              dangerouslySetInnerHTML={{ __html: parsed.sanitized }}
            />
          )}
        </div>
      </div>
    </div>
  );
};
