import React, { useEffect, useRef, useState } from 'react';
import { GoogleGenAI, InteractionWebRTCTransport } from '@google/genai';
import { Gamepad2, Play, Square } from 'lucide-react';

interface LiveSessionHandle {
  send: (payload: Record<string, unknown>) => Promise<void> | void;
  complete: () => Promise<void>;
}

const WORLD_PRESETS = [
  'Low-altitude recon drone flying over misty basalt fjords at dusk with neon beacon buoys',
  'First-person rover traversing an obsidian lunar crater toward an illuminated relay tower',
  'Cyberpunk canyon flight past holographic traffic corridors and rain-slick rooftops',
];

export const GenieWorldTool: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const sessionRef = useRef<LiveSessionHandle | null>(null);
  const heldKeysRef = useRef<Set<string>>(new Set());

  const [prompt, setPrompt] = useState(WORLD_PRESETS[0]);
  const [steerText, setSteerText] = useState('');
  const [status, setStatus] = useState<'idle' | 'connecting' | 'live' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  const stopWorld = async () => {
    heldKeysRef.current.clear();
    const s = sessionRef.current;
    sessionRef.current = null;
    if (s) {
      try {
        await s.complete();
      } catch {
        // Ignore teardown error
      }
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setStatus('idle');
  };

  useEffect(() => {
    return () => {
      void stopWorld();
    };
  }, []);

  useEffect(() => {
    const allowed = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space']);
    const onKeyDown = (e: KeyboardEvent) => {
      if (!sessionRef.current || !allowed.has(e.code)) return;
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
      if (heldKeysRef.current.has(e.code)) return;
      heldKeysRef.current.add(e.code);
      void sessionRef.current.send({ type: 'user_action', key_down: e.code });
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (!sessionRef.current || !heldKeysRef.current.has(e.code)) return;
      heldKeysRef.current.delete(e.code);
      void sessionRef.current.send({ type: 'user_action', key_up: e.code });
    };

    const onBlur = () => {
      if (!sessionRef.current) return;
      heldKeysRef.current.forEach((code) => {
        void sessionRef.current?.send({ type: 'user_action', key_up: code });
      });
      heldKeysRef.current.clear();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  const launchWorld = async () => {
    await stopWorld();
    setStatus('connecting');
    setError(null);

    try {
      const res = await fetch('/api/genie/session', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Genie session failed (${res.status})`);
      }

      const clientAi = new GoogleGenAI({
        apiKey: data.authToken,
        apiVersion: 'v1beta',
      });

      const transport = new InteractionWebRTCTransport({
        videoElement: videoRef.current,
      });

      const session = (await clientAi.interactions.connect(data.interactionId, {
        transport,
      } as never)) as unknown as LiveSessionHandle;

      sessionRef.current = session;
      await session.send({
        type: 'world_setup',
        prompt,
      });
      setStatus('live');
    } catch (e) {
      setStatus('error');
      setError(e instanceof Error ? e.message : 'Unable to establish Genie 4 WebRTC session.');
    }
  };

  const steerWorld = async () => {
    if (!sessionRef.current || !steerText.trim()) return;
    await sessionRef.current.send({
      type: 'user_action',
      prompt: steerText.trim(),
    });
    setSteerText('');
  };

  return (
    <div className="h-full grid grid-cols-[340px_1fr] gap-2 min-h-0">
      <div className="bg-[#0b1016] border border-[#1a2835] p-3 flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-[#182430] pb-1.5">
          <span className="font-mono-hud text-[10px] text-[#76d4eb] uppercase tracking-widest flex items-center gap-1.5">
            <Gamepad2 className="w-3.5 h-3.5" /> GENIE 4 PLAYABLE WORLDS
          </span>
          <span className="text-[9px] font-mono-hud text-[#6f8596] uppercase">{status}</span>
        </div>

        <div className="space-y-1.5">
          <label className="text-[9.5px] font-mono-hud text-[#6f8596]">WORLD SETUP PROMPT</label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={4}
            className="w-full bg-[#070b10] border border-[#1e2f3d] p-2 text-[11px] font-mono-hud text-[#d6e3eb] focus:outline-none focus:border-[#76d4eb]"
          />
          <div className="flex flex-wrap gap-1">
            {WORLD_PRESETS.map((p, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setPrompt(p)}
                className="px-1.5 py-0.5 border border-[#1f3040] text-[8.5px] font-mono-hud text-[#8aa4b8] hover:border-[#76d4eb] cursor-pointer"
              >
                PRESET 0{i + 1}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            disabled={status === 'connecting'}
            onClick={() => void launchWorld()}
            className="flex-1 py-2 bg-[#76d4eb] text-[#071017] font-hud font-bold text-xs tracking-wider uppercase cursor-pointer hover:bg-[#9be8fa] disabled:opacity-50 flex items-center justify-center gap-1.5"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{status === 'connecting' ? 'CONNECTING...' : 'LAUNCH WORLD'}</span>
          </button>
          {status === 'live' && (
            <button
              type="button"
              onClick={() => void stopWorld()}
              className="px-3 py-2 border border-[#e85527] text-[#e85527] font-hud font-bold text-xs uppercase cursor-pointer flex items-center gap-1"
            >
              <Square className="w-3.5 h-3.5" /> STOP
            </button>
          )}
        </div>

        <div className="border-t border-[#182430] pt-2 space-y-1.5">
          <div className="text-[9.5px] font-mono-hud text-[#6f8596]">MID-SESSION STEER</div>
          <div className="flex gap-1.5">
            <input
              type="text"
              value={steerText}
              onChange={(e) => setSteerText(e.target.value)}
              placeholder="e.g. Shift weather to heavy storm..."
              className="flex-1 bg-[#070b10] border border-[#1e2f3d] px-2 py-1 text-[10.5px] font-mono-hud text-[#d6e3eb]"
            />
            <button
              type="button"
              disabled={status !== 'live'}
              onClick={() => void steerWorld()}
              className="px-2.5 py-1 border border-[#76d4eb] text-[#76d4eb] text-[10px] font-mono-hud cursor-pointer disabled:opacity-40"
            >
              STEER
            </button>
          </div>
          <div className="text-[9px] font-mono-hud text-[#5e7485]">
            Active Stream Controls: WASD / Arrow Keys + Space
          </div>
        </div>

        {error && (
          <div className="p-2 bg-[#210b08] border border-[#e85527] text-[10px] font-mono-hud text-[#ffb199]">
            {error}
          </div>
        )}
      </div>

      <div className="bg-[#070b10] border border-[#1a2835] p-2 flex flex-col min-h-0">
        <div className="flex justify-between text-[9.5px] font-mono-hud text-[#6f8596] pb-1.5 border-b border-[#14202b]">
          <span>WEBRTC REAL-TIME STREAM (models/genie-4)</span>
          <span>720P · INTERACTIVE</span>
        </div>
        <div className="flex-1 min-h-0 flex items-center justify-center bg-[#04070a] relative">
          <video ref={videoRef} autoPlay playsInline className="w-full h-full object-contain" />
          {status !== 'live' && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-center p-6">
              <div className="text-[11px] font-mono-hud text-[#5c7282] max-w-sm">
                {status === 'connecting'
                  ? 'Provisioning ephemeral token & negotiating WebRTC stream...'
                  : 'Click LAUNCH WORLD to stream an interactive Genie 4 simulation via WebRTC.'}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
