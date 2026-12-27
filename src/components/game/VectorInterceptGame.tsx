import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';

type GamePhase = 'title' | 'playing' | 'paused' | 'victory' | 'gameover';

interface Bullet {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  fromEnemy: boolean;
}

interface Enemy {
  id: number;
  kind: 'scout' | 'sniper' | 'carrier';
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  radius: number;
  flash: number;
  fireCd: number;
  telegraph: number;
  aimAngle: number;
}

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

class SynthAudio {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  playShot() {
    const ctx = this.ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.09, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.09);
  }

  playHit() {
    const ctx = this.ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(55, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  }

  playExplosion() {
    const ctx = this.ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(135, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(34, ctx.currentTime + 0.24);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  }

  playDash() {
    const ctx = this.ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(820, ctx.currentTime + 0.11);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.12);
  }
}

export const VectorInterceptGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef(new SynthAudio());

  const [phase, setPhase] = useState<GamePhase>('title');
  const [muted, setMuted] = useState(false);
  const [hudStats, setHudStats] = useState({ score: 0, wave: 1, hp: 100, bestScore: 0 });

  const phaseRef = useRef<GamePhase>('title');
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const gameRef = useRef({
    px: 520,
    py: 320,
    vx: 0,
    vy: 0,
    aimX: 600,
    aimY: 320,
    hp: 100,
    score: 0,
    wave: 1,
    bestScore: Number(localStorage.getItem('vector_intercept_best') || '0'),
    fireCd: 0,
    dashCd: 0,
    invuln: 0,
    hitstop: 0,
    shake: 0,
    waveTimer: 0,
    spawnedInWave: 0,
    enemies: [] as Enemy[],
    bullets: Array.from({ length: 140 }, (): Bullet => ({ active: false, x: 0, y: 0, vx: 0, vy: 0, fromEnemy: false })),
    particles: Array.from({ length: 180 }, (): Particle => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      color: '#76d4eb',
      size: 2,
    })),
    keys: new Set<string>(),
    mouseDown: false,
    nextEnemyId: 1,
  });

  const resetMission = (startImmediately = true) => {
    const g = gameRef.current;
    const canvas = canvasRef.current;
    const w = canvas?.width || 1040;
    const h = canvas?.height || 640;
    g.px = w * 0.5;
    g.py = h * 0.5;
    g.vx = 0;
    g.vy = 0;
    g.hp = 100;
    g.score = 0;
    g.wave = 1;
    g.fireCd = 0;
    g.dashCd = 0;
    g.invuln = 0;
    g.hitstop = 0;
    g.shake = 0;
    g.waveTimer = 0.4;
    g.spawnedInWave = 0;
    g.enemies = [];
    g.bullets.forEach((b) => (b.active = false));
    g.particles.forEach((p) => (p.active = false));
    setHudStats({ score: 0, wave: 1, hp: 100, bestScore: g.bestScore });
    setPhase(startImmediately ? 'playing' : 'title');
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      if (code === 'KeyP' || code === 'Escape') {
        if (phaseRef.current === 'playing') setPhase('paused');
        else if (phaseRef.current === 'paused') setPhase('playing');
        return;
      }
      if (code === 'ShiftLeft' || code === 'ShiftRight') {
        const g = gameRef.current;
        if (phaseRef.current === 'playing' && g.dashCd <= 0) {
          const dx = (g.keys.has('KeyD') || g.keys.has('ArrowRight') ? 1 : 0) - (g.keys.has('KeyA') || g.keys.has('ArrowLeft') ? 1 : 0);
          const dy = (g.keys.has('KeyS') || g.keys.has('ArrowDown') ? 1 : 0) - (g.keys.has('KeyW') || g.keys.has('ArrowUp') ? 1 : 0);
          const len = Math.hypot(dx, dy) || 1;
          g.vx = (dx / len) * 620;
          g.vy = (dy / len) * 620;
          g.invuln = 0.22;
          g.dashCd = 1.2;
          audioRef.current.playDash();
        }
      }
      gameRef.current.keys.add(code);
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      gameRef.current.keys.delete(e.code);
    };

    const handleBlur = () => {
      gameRef.current.keys.clear();
      gameRef.current.mouseDown = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const parent = canvas.parentElement!;

    const resize = () => {
      canvas.width = parent.clientWidth || 1040;
      canvas.height = parent.clientHeight || 640;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);

    const spawnParticleBurst = (x: number, y: number, color: string, count = 14) => {
      const g = gameRef.current;
      let spawned = 0;
      for (const p of g.particles) {
        if (p.active) continue;
        const a = Math.random() * Math.PI * 2;
        const spd = 45 + Math.random() * 190;
        p.active = true;
        p.x = x;
        p.y = y;
        p.vx = Math.cos(a) * spd;
        p.vy = Math.sin(a) * spd;
        p.maxLife = 0.28 + Math.random() * 0.26;
        p.life = p.maxLife;
        p.color = color;
        p.size = 1.5 + Math.random() * 2.5;
        spawned++;
        if (spawned >= count) break;
      }
    };

    const fireBullet = (x: number, y: number, vx: number, vy: number, fromEnemy: boolean) => {
      const g = gameRef.current;
      for (const b of g.bullets) {
        if (b.active) continue;
        b.active = true;
        b.x = x;
        b.y = y;
        b.vx = vx;
        b.vy = vy;
        b.fromEnemy = fromEnemy;
        return;
      }
    };

    const spawnEnemy = (kind: Enemy['kind'], w: number, h: number) => {
      const g = gameRef.current;
      const side = Math.floor(Math.random() * 4);
      const x = side === 0 ? -24 : side === 1 ? w + 24 : Math.random() * w;
      const y = side === 2 ? -24 : side === 3 ? h + 24 : Math.random() * h;
      const hp = kind === 'carrier' ? 14 : kind === 'sniper' ? 4 : 2;
      g.enemies.push({
        id: g.nextEnemyId++,
        kind,
        x,
        y,
        vx: 0,
        vy: 0,
        hp,
        maxHp: hp,
        radius: kind === 'carrier' ? 24 : kind === 'sniper' ? 14 : 11,
        flash: 0,
        fireCd: kind === 'sniper' ? 1.8 : 2.4,
        telegraph: 0,
        aimAngle: 0,
      });
    };

    let raf = 0;
    let last = performance.now();
    let hudSyncAcc = 0;

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const rawDt = (now - last) / 1000;
      last = now;
      const dt = Math.min(rawDt, 0.05);
      const w = canvas.width;
      const h = canvas.height;
      const g = gameRef.current;

      if (phaseRef.current === 'playing') {
        if (g.hitstop > 0) {
          g.hitstop = Math.max(0, g.hitstop - dt);
        } else {
          // Player movement
          const ix = (g.keys.has('KeyD') || g.keys.has('ArrowRight') ? 1 : 0) - (g.keys.has('KeyA') || g.keys.has('ArrowLeft') ? 1 : 0);
          const iy = (g.keys.has('KeyS') || g.keys.has('ArrowDown') ? 1 : 0) - (g.keys.has('KeyW') || g.keys.has('ArrowUp') ? 1 : 0);
          const ilen = Math.hypot(ix, iy);
          const accel = 1650;
          if (ilen > 0) {
            g.vx += (ix / ilen) * accel * dt;
            g.vy += (iy / ilen) * accel * dt;
          }
          g.vx *= Math.pow(0.015, dt);
          g.vy *= Math.pow(0.015, dt);
          g.px = Math.max(20, Math.min(w - 20, g.px + g.vx * dt));
          g.py = Math.max(20, Math.min(h - 20, g.py + g.vy * dt));

          g.fireCd = Math.max(0, g.fireCd - dt);
          g.dashCd = Math.max(0, g.dashCd - dt);
          g.invuln = Math.max(0, g.invuln - dt);
          g.shake = Math.max(0, g.shake - dt * 28);

          // Fire primary plasma bolt
          if ((g.mouseDown || g.keys.has('Space')) && g.fireCd <= 0) {
            const ang = Math.atan2(g.aimY - g.py, g.aimX - g.px);
            fireBullet(g.px + Math.cos(ang) * 16, g.py + Math.sin(ang) * 16, Math.cos(ang) * 680, Math.sin(ang) * 680, false);
            g.fireCd = 0.13;
            audioRef.current.playShot();
          }

          // Wave spawning logic (3 intense waves -> Victory)
          const targetInWave = 5 + g.wave * 4;
          g.waveTimer -= dt;
          if (g.spawnedInWave < targetInWave && g.waveTimer <= 0) {
            const roll = Math.random();
            const kind: Enemy['kind'] =
              g.wave === 3 && g.spawnedInWave === targetInWave - 1
                ? 'carrier'
                : roll < 0.38
                  ? 'sniper'
                  : 'scout';
            spawnEnemy(kind, w, h);
            g.spawnedInWave++;
            g.waveTimer = Math.max(0.45, 1.2 - g.wave * 0.18);
          } else if (g.spawnedInWave >= targetInWave && g.enemies.length === 0) {
            if (g.wave >= 3) {
              if (g.score > g.bestScore) {
                g.bestScore = g.score;
                localStorage.setItem('vector_intercept_best', String(g.bestScore));
              }
              setHudStats({ score: g.score, wave: g.wave, hp: g.hp, bestScore: g.bestScore });
              setPhase('victory');
            } else {
              g.wave++;
              g.spawnedInWave = 0;
              g.waveTimer = 1.4;
              g.hp = Math.min(100, g.hp + 20);
            }
          }

          // Update enemies
          for (let ei = g.enemies.length - 1; ei >= 0; ei--) {
            const en = g.enemies[ei];
            en.flash = Math.max(0, en.flash - dt);
            const dx = g.px - en.x;
            const dy = g.py - en.y;
            const dist = Math.hypot(dx, dy) || 1;
            const spd = en.kind === 'carrier' ? 52 : en.kind === 'sniper' ? 76 : 128 + g.wave * 10;

            if (en.kind === 'sniper') {
              if (dist > 260) {
                en.x += (dx / dist) * spd * dt;
                en.y += (dy / dist) * spd * dt;
              }
              en.fireCd -= dt;
              if (en.fireCd <= 0.55 && en.fireCd > 0) {
                en.telegraph = 1 - en.fireCd / 0.55;
                en.aimAngle = Math.atan2(dy, dx);
              }
              if (en.fireCd <= 0) {
                en.telegraph = 0;
                fireBullet(en.x, en.y, Math.cos(en.aimAngle) * 410, Math.sin(en.aimAngle) * 410, true);
                en.fireCd = 2.1;
              }
            } else {
              en.x += (dx / dist) * spd * dt;
              en.y += (dy / dist) * spd * dt;
              if (en.kind === 'carrier') {
                en.fireCd -= dt;
                if (en.fireCd <= 0) {
                  for (let k = 0; k < 6; k++) {
                    const a = (k / 6) * Math.PI * 2 + now * 0.001;
                    fireBullet(en.x, en.y, Math.cos(a) * 230, Math.sin(a) * 230, true);
                  }
                  en.fireCd = 2.0;
                }
              }
            }

            // Player collision check
            if (dist < en.radius + 12 && g.invuln <= 0) {
              g.hp = Math.max(0, g.hp - 18);
              g.invuln = 0.65;
              g.shake = 10;
              spawnParticleBurst(g.px, g.py, '#e85527', 16);
              audioRef.current.playHit();
              if (g.hp <= 0) {
                if (g.score > g.bestScore) {
                  g.bestScore = g.score;
                  localStorage.setItem('vector_intercept_best', String(g.bestScore));
                }
                setHudStats({ score: g.score, wave: g.wave, hp: 0, bestScore: g.bestScore });
                setPhase('gameover');
              }
            }
          }

          // Update bullets
          for (const b of g.bullets) {
            if (!b.active) continue;
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            if (b.x < -30 || b.x > w + 30 || b.y < -30 || b.y > h + 30) {
              b.active = false;
              continue;
            }
            if (b.fromEnemy) {
              if (g.invuln <= 0 && Math.hypot(b.x - g.px, b.y - g.py) < 13) {
                b.active = false;
                g.hp = Math.max(0, g.hp - 12);
                g.invuln = 0.45;
                g.shake = 7;
                spawnParticleBurst(g.px, g.py, '#e85527', 12);
                audioRef.current.playHit();
                if (g.hp <= 0) {
                  if (g.score > g.bestScore) {
                    g.bestScore = g.score;
                    localStorage.setItem('vector_intercept_best', String(g.bestScore));
                  }
                  setHudStats({ score: g.score, wave: g.wave, hp: 0, bestScore: g.bestScore });
                  setPhase('gameover');
                }
              }
            } else {
              for (let ei = g.enemies.length - 1; ei >= 0; ei--) {
                const en = g.enemies[ei];
                if (Math.hypot(b.x - en.x, b.y - en.y) < en.radius + 5) {
                  b.active = false;
                  en.hp--;
                  en.flash = 0.1;
                  spawnParticleBurst(b.x, b.y, '#9be8fa', 6);
                  if (en.hp <= 0) {
                    g.enemies.splice(ei, 1);
                    g.score += en.kind === 'carrier' ? 500 : en.kind === 'sniper' ? 150 : 100;
                    g.hitstop = en.kind === 'carrier' ? 0.065 : 0.032;
                    g.shake = Math.max(g.shake, en.kind === 'carrier' ? 12 : 4.5);
                    spawnParticleBurst(en.x, en.y, '#e85527', en.kind === 'carrier' ? 32 : 16);
                    audioRef.current.playExplosion();
                  } else {
                    audioRef.current.playHit();
                  }
                  break;
                }
              }
            }
          }

          // Update particles
          for (const p of g.particles) {
            if (!p.active) continue;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vx *= 0.94;
            p.vy *= 0.94;
            p.life -= dt;
            if (p.life <= 0) p.active = false;
          }
        }

        hudSyncAcc += dt;
        if (hudSyncAcc > 0.1) {
          hudSyncAcc = 0;
          setHudStats({ score: g.score, wave: g.wave, hp: g.hp, bestScore: g.bestScore });
        }
      }

      // Render Playfield
      ctx.save();
      ctx.fillStyle = '#070b10';
      ctx.fillRect(0, 0, w, h);

      if (g.shake > 0.2) {
        ctx.translate((Math.random() - 0.5) * g.shake, (Math.random() - 0.5) * g.shake);
      }

      // Subtle Radar Arena Grid
      ctx.strokeStyle = 'rgba(29, 46, 61, 0.45)';
      ctx.lineWidth = 0.7;
      for (let gx = 0; gx < w; gx += 48) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 0; gy < h; gy += 48) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      // Enemies & Sniper Telegraph Cones
      for (const en of g.enemies) {
        if (en.telegraph > 0) {
          ctx.save();
          ctx.strokeStyle = `rgba(232, 85, 39, ${0.35 + en.telegraph * 0.6})`;
          ctx.lineWidth = 0.8 + en.telegraph;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(en.x, en.y);
          ctx.lineTo(en.x + Math.cos(en.aimAngle) * 420, en.y + Math.sin(en.aimAngle) * 420);
          ctx.stroke();
          ctx.restore();
        }

        ctx.save();
        ctx.translate(en.x, en.y);
        ctx.strokeStyle = en.flash > 0 ? '#ffffff' : en.kind === 'carrier' ? '#ffb020' : en.kind === 'sniper' ? '#ff2d6f' : '#e85527';
        ctx.fillStyle = en.flash > 0 ? 'rgba(255,255,255,0.6)' : 'rgba(232,85,39,0.16)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        if (en.kind === 'carrier') {
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            const px = Math.cos(a) * en.radius;
            const py = Math.sin(a) * en.radius;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
        } else {
          ctx.moveTo(0, -en.radius);
          ctx.lineTo(en.radius, 0);
          ctx.lineTo(0, en.radius);
          ctx.lineTo(-en.radius, 0);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Bullets
      for (const b of g.bullets) {
        if (!b.active) continue;
        ctx.fillStyle = b.fromEnemy ? '#ff3b5c' : '#9be8fa';
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.fromEnemy ? 3.2 : 2.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Particles
      for (const p of g.particles) {
        if (!p.active) continue;
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
      }
      ctx.globalAlpha = 1;

      // Player Interceptor Ship
      const aimAng = Math.atan2(g.aimY - g.py, g.aimX - g.px);
      ctx.save();
      ctx.translate(g.px, g.py);
      ctx.rotate(aimAng);
      ctx.strokeStyle = g.invuln > 0 && Math.floor(now / 60) % 2 === 0 ? '#ffffff' : '#76d4eb';
      ctx.fillStyle = 'rgba(118, 212, 235, 0.22)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(15, 0);
      ctx.lineTo(-10, -10);
      ctx.lineTo(-6, 0);
      ctx.lineTo(-10, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  const toggleMute = () => {
    audioRef.current.muted = !muted;
    setMuted(!muted);
  };

  return (
    <div className="relative w-full h-full bg-[#070b10] overflow-hidden select-none">
      {/* Unobstructed >=85% Playfield Canvas */}
      <canvas
        ref={canvasRef}
        className="w-full h-full block cursor-crosshair"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          gameRef.current.aimX = e.clientX - rect.left;
          gameRef.current.aimY = e.clientY - rect.top;
        }}
        onMouseDown={() => {
          gameRef.current.mouseDown = true;
        }}
        onMouseUp={() => {
          gameRef.current.mouseDown = false;
        }}
      />

      {/* Minimal Top HUD Perimeter Strip */}
      <div className="pointer-events-none absolute top-2 left-3 right-3 flex items-center justify-between text-[11px] font-mono-hud">
        <div className="flex items-center gap-4 px-2.5 py-1 bg-[#090e14]/90 border border-[#1d2e3d]">
          <span className="text-[#76d4eb] font-bold">WAVE {hudStats.wave}/3</span>
          <span className="text-[#d6e3eb] tabular-nums">SCORE {hudStats.score}</span>
          <span className="text-[#6f8596] tabular-nums">BEST {hudStats.bestScore}</span>
          <div className="flex items-center gap-1.5">
            <span className="text-[#6f8596]">HULL</span>
            <div className="w-24 h-2 bg-[#14202b] border border-[#233747]">
              <div
                className={`h-full transition-all ${hudStats.hp < 35 ? 'bg-[#e85527]' : 'bg-[#76d4eb]'}`}
                style={{ width: `${hudStats.hp}%` }}
              />
            </div>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          {phase === 'playing' || phase === 'paused' ? (
            <button
              type="button"
              onClick={() => setPhase(phase === 'playing' ? 'paused' : 'playing')}
              className="px-2 py-1 bg-[#090e14] border border-[#1d2e3d] text-[#d6e3eb] hover:border-[#76d4eb] cursor-pointer flex items-center gap-1 text-[10px]"
            >
              {phase === 'playing' ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span>{phase === 'playing' ? 'PAUSE' : 'RESUME'}</span>
            </button>
          ) : null}
          <button
            type="button"
            onClick={toggleMute}
            className="p-1.5 bg-[#090e14] border border-[#1d2e3d] text-[#d6e3eb] hover:border-[#76d4eb] cursor-pointer"
            title={muted ? 'Unmute audio' : 'Mute audio'}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Title Screen Modal */}
      {phase === 'title' && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#070b10]/85 p-4">
          <div className="max-w-md w-full bg-[#0b1118] border border-[#284257] p-6 text-center space-y-4">
            <svg viewBox="0 0 80 80" className="w-16 h-16 mx-auto">
              <polygon points="40,8 70,40 40,72 10,40" fill="none" stroke="#76d4eb" strokeWidth="1.5" />
              <polygon points="40,18 58,40 40,62 22,40" fill="rgba(118,212,235,0.14)" stroke="#e85527" strokeWidth="1" />
              <circle cx="40" cy="40" r="4" fill="#9be8fa" />
            </svg>
            <h1 className="font-hud text-2xl font-bold tracking-[0.2em] text-[#e6f1f7]">
              VECTOR INTERCEPT
            </h1>
            <p className="font-mono-hud text-[11px] text-[#7a92a3] leading-relaxed">
              Eliminate 3 hostile UAV waves inside Sector 11-B. Dodge sniper telegraph beams with Shift-Dash.
            </p>
            <div className="px-3 py-2 bg-[#080c11] border border-[#1a2936] font-mono-hud text-[10px] text-[#9fc8d9]">
              WASD / ARROWS Move · MOUSE / SPACE Fire · SHIFT Dash · P Pause
            </div>
            <button
              type="button"
              onClick={() => resetMission(true)}
              className="w-full py-2.5 bg-[#76d4eb] text-[#071017] font-hud font-bold tracking-[0.2em] uppercase text-sm hover:bg-[#9be8fa] cursor-pointer transition-colors"
            >
              START MISSION
            </button>
          </div>
        </div>
      )}

      {/* Pause / Victory / Game Over Modal */}
      {(phase === 'paused' || phase === 'victory' || phase === 'gameover') && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#070b10]/80 p-4">
          <div className="max-w-sm w-full bg-[#0b1118] border border-[#284257] p-6 text-center space-y-4">
            <h2
              className={`font-hud text-2xl font-bold tracking-[0.18em] ${
                phase === 'victory' ? 'text-[#76d4eb]' : phase === 'gameover' ? 'text-[#e85527]' : 'text-[#e6f1f7]'
              }`}
            >
              {phase === 'victory' ? 'SECTOR SECURED' : phase === 'gameover' ? 'HULL BREACHED' : 'PAUSED'}
            </h2>
            <div className="font-mono-hud text-xs text-[#9fc8d9] space-y-1">
              <div>FINAL SCORE: <span className="text-[#e6f1f7] font-bold">{hudStats.score}</span></div>
              <div>HIGH SCORE: <span className="text-[#76d4eb] font-bold">{hudStats.bestScore}</span></div>
            </div>
            <div className="flex gap-2">
              {phase === 'paused' && (
                <button
                  type="button"
                  onClick={() => setPhase('playing')}
                  className="flex-1 py-2 bg-[#76d4eb] text-[#071017] font-hud font-bold tracking-wider uppercase text-xs cursor-pointer"
                >
                  RESUME
                </button>
              )}
              <button
                type="button"
                onClick={() => resetMission(true)}
                className="flex-1 py-2 border border-[#76d4eb] text-[#76d4eb] hover:bg-[#76d4eb] hover:text-[#071017] font-hud font-bold tracking-wider uppercase text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{phase === 'paused' ? 'RESTART' : 'PLAY AGAIN'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
