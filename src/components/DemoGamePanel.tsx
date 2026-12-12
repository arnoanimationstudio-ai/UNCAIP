import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { Dictionary } from '../i18n/dictionary';
import {
  createInitialRunnerState,
  cutJumpVelocity,
  RunnerPhase,
  RunnerState,
  stepRunnerState,
  triggerJumpInput,
  WORLD_CONFIG,
} from '../game/mathRunnerLogic';

interface DemoGamePanelProps {
  dict: Dictionary;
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
}

const BEST_STORAGE_KEY = 'eulerlab_runner_best';

export function DemoGamePanel({ dict }: DemoGamePanelProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<RunnerPhase>('title');
  const [hud, setHud] = useState(() => {
    const savedBest = Number(localStorage.getItem(BEST_STORAGE_KEY) || '0') || 0;
    return { score: 0, bestScore: savedBest, sigmaCount: 0 };
  });
  const [muted, setMuted] = useState(false);
  const mutedRef = useRef(false);
  mutedRef.current = muted;

  const stateRef = useRef<RunnerState>(
    createInitialRunnerState(Number(localStorage.getItem(BEST_STORAGE_KEY) || '0') || 0, 'title')
  );
  const lastSyncedRef = useRef({ score: 0, bestScore: stateRef.current.bestScore, sigmaCount: 0, phase: 'title' as RunnerPhase });
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Pre-allocated pooled particle ring buffer (zero GC in rAF)
  const particlePoolRef = useRef<Particle[]>(
    Array.from({ length: 32 }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 0.4,
      color: '#60a5fa',
    }))
  );
  const particleCursorRef = useRef(0);

  const spawnParticles = useCallback((x: number, y: number, count: number, color: string) => {
    const pool = particlePoolRef.current;
    for (let i = 0; i < count; i++) {
      const p = pool[particleCursorRef.current];
      particleCursorRef.current = (particleCursorRef.current + 1) % pool.length;
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = (Math.random() - 0.5) * 180;
      p.vy = 60 + Math.random() * 140;
      p.life = 0.35;
      p.maxLife = 0.35;
      p.color = color;
    }
  }, []);

  const playTone = useCallback((freq: number, duration: number, type: OscillatorType = 'sine') => {
    if (mutedRef.current) return;
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') void ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // AudioContext unavailable in restricted headless environments
    }
  }, []);

  const syncHudFromRef = useCallback(() => {
    const cur = stateRef.current;
    const prev = lastSyncedRef.current;
    if (
      cur.score !== prev.score ||
      cur.bestScore !== prev.bestScore ||
      cur.sigmaCount !== prev.sigmaCount ||
      cur.phase !== prev.phase
    ) {
      lastSyncedRef.current = {
        score: cur.score,
        bestScore: cur.bestScore,
        sigmaCount: cur.sigmaCount,
        phase: cur.phase,
      };
      localStorage.setItem(BEST_STORAGE_KEY, String(cur.bestScore));
      setPhase(cur.phase);
      setHud({ score: cur.score, bestScore: cur.bestScore, sigmaCount: cur.sigmaCount });
      document.body.dataset.state = cur.phase;
    }
  }, []);

  const startGame = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    const best = Math.max(stateRef.current.bestScore, Number(localStorage.getItem(BEST_STORAGE_KEY) || '0') || 0);
    stateRef.current = createInitialRunnerState(best, 'playing');
    playTone(520, 0.09, 'triangle');
    syncHudFromRef();
  }, [playTone, syncHudFromRef]);

  const togglePause = useCallback(() => {
    const cur = stateRef.current;
    if (cur.phase === 'playing') {
      stateRef.current = { ...cur, phase: 'paused' };
    } else if (cur.phase === 'paused') {
      stateRef.current = { ...cur, phase: 'playing' };
    }
    syncHudFromRef();
  }, [syncHudFromRef]);

  const doJump = useCallback(() => {
    const cur = stateRef.current;
    if (cur.phase === 'title' || cur.phase === 'gameover') {
      startGame();
      return;
    }
    if (cur.phase !== 'playing') return;
    const wasGrounded = cur.isGrounded || cur.coyoteTimer > 0;
    stateRef.current = triggerJumpInput(cur);
    if (wasGrounded) {
      playTone(440 + Math.random() * 60, 0.08, 'triangle');
      spawnParticles(WORLD_CONFIG.playerX + 16, WORLD_CONFIG.groundY, 5, '#93c5fd');
    }
  }, [playTone, spawnParticles, startGame]);

  // Honor ?autostart=1 & mirror body dataset state
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      startGame();
    } else {
      document.body.dataset.state = stateRef.current.phase;
    }
    return () => {
      delete document.body.dataset.state;
    };
  }, [startGame]);

  // Keyboard & focus-loss hygiene
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        if (!e.repeat) doJump();
      } else if (e.code === 'Enter' && stateRef.current.phase === 'title') {
        e.preventDefault();
        startGame();
      } else if (e.code === 'KeyP' || e.code === 'Escape') {
        if (stateRef.current.phase === 'playing' || stateRef.current.phase === 'paused') {
          e.preventDefault();
          togglePause();
        }
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        startGame();
      } else if (e.code === 'KeyM') {
        setMuted((m) => !m);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        stateRef.current = cutJumpVelocity(stateRef.current);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [doJump, startGame, togglePause]);

  // Isolated 60fps Canvas Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let last = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      const prevSigma = stateRef.current.sigmaCount;
      const prevPhase = stateRef.current.phase;
      stateRef.current = stepRunnerState(stateRef.current, dt);

      if (stateRef.current.sigmaCount > prevSigma) {
        playTone(740, 0.1, 'sine');
        spawnParticles(WORLD_CONFIG.playerX + 20, WORLD_CONFIG.groundY - stateRef.current.playerY - 24, 10, '#f59e0b');
      }
      if (prevPhase === 'playing' && stateRef.current.phase === 'gameover') {
        playTone(170, 0.22, 'sawtooth');
        spawnParticles(WORLD_CONFIG.playerX + 16, WORLD_CONFIG.groundY - stateRef.current.playerY - 18, 16, '#ef4444');
      }

      syncHudFromRef();

      // Update pooled particles
      const pool = particlePoolRef.current;
      for (const p of pool) {
        if (!p.active) continue;
        p.life -= dt;
        if (p.life <= 0) {
          p.active = false;
          continue;
        }
        p.x += p.vx * dt;
        p.y -= p.vy * dt;
        p.vy -= 420 * dt;
      }

      // Draw Arena
      const s = stateRef.current;
      const { width, height, groundY, playerX, playerWidth, playerHeight } = WORLD_CONFIG;

      ctx.clearRect(0, 0, width, height);

      // Deep academic slate chalkboard background
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, width, height);

      // Parallax mathematical grid
      const gridOffset = (s.distance * 0.45) % 40;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
      ctx.lineWidth = 1;
      for (let gx = -gridOffset; gx < width; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, groundY);
        ctx.stroke();
      }
      for (let gy = 40; gy < groundY; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }

      // Ambient drifting formula labels in upper sky
      ctx.fillStyle = 'rgba(148, 163, 184, 0.18)';
      ctx.font = '13px "JetBrains Mono", monospace';
      const skyOffset = (s.distance * 0.2) % 380;
      ctx.fillText('∇·E = ρ/ε₀', 180 - skyOffset + 380, 62);
      ctx.fillText('ζ(s) = Σ n⁻ˢ', 480 - skyOffset, 88);

      // Ground track
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, groundY, width, height - groundY);
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(width, groundY);
      ctx.stroke();

      // Obstacles (Integrals, Matrices, Deadlines)
      for (const obs of s.obstacles) {
        const oy = groundY - obs.height;
        ctx.fillStyle = obs.kind === 'deadline' ? '#dc2626' : obs.kind === 'matrix' ? '#d97706' : '#3b82f6';
        ctx.beginPath();
        ctx.roundRect(obs.x, oy, obs.width, obs.height, 6);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(obs.symbol, obs.x + obs.width / 2, oy + obs.height / 2);
      }

      // Golden Sigma Pickups
      for (const p of s.pickups) {
        const py = groundY - p.y;
        ctx.beginPath();
        ctx.arc(p.x, py, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#f59e0b';
        ctx.fill();
        ctx.strokeStyle = '#fef3c7';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 14px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Σ', p.x, py + 1);
      }

      // Protagonist Scholar Geometric Avatar
      const py = groundY - playerHeight - s.playerY;
      ctx.save();
      ctx.translate(playerX + playerWidth / 2, py + playerHeight / 2);
      const stretchY = s.isGrounded ? 1 : 1.08;
      const stretchX = s.isGrounded ? 1 : 0.92;
      ctx.scale(stretchX, stretchY);

      ctx.fillStyle = s.hitFlashTimer > 0 && s.phase === 'gameover' ? '#ef4444' : '#e2e8f0';
      ctx.beginPath();
      ctx.roundRect(-playerWidth / 2, -playerHeight / 2, playerWidth, playerHeight, 8);
      ctx.fill();

      // Graduation cap / geometric visor
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(-playerWidth / 2 + 4, -playerHeight / 2 + 6, playerWidth - 8, 8);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 15px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('π', 0, 5);
      ctx.restore();

      // Draw Pooled Particles
      for (const p of pool) {
        if (!p.active) continue;
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
      }
      ctx.globalAlpha = 1;

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [playTone, spawnParticles, syncHudFromRef]);

  return (
    <div className="max-w-4xl mx-auto p-6 lg:p-10 space-y-8">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">{dict.demo.title}</h2>
        <p className="text-sm mt-1.5" style={{ color: 'var(--text-secondary)' }}>
          {dict.demo.subtitle}
        </p>
      </div>

      {/* Upcoming Features Roadmap */}
      <section className="space-y-3">
        <h3 className="text-base font-semibold">{dict.demo.roadmapHeading}</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {dict.demo.roadmapItems.map((item) => (
            <div
              key={item.title}
              className="p-5 rounded-2xl border space-y-2"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
            >
              <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                <span className="font-mono tabular-nums">{item.quarter}</span>
                <span aria-hidden="true">·</span>
                <span style={{ color: 'var(--accent)' }}>{item.status}</span>
              </div>
              <h4 className="font-semibold text-sm">{item.title}</h4>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Playable HTML5 Canvas Mini-Game Shell */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold">{dict.demo.gameHeading}</h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {dict.demo.gameSubtitle}
            </p>
          </div>
        </div>

        <div
          className="relative rounded-2xl overflow-hidden border select-none"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: '#0f172a' }}
        >
          {/* Compact Top HUD Strip */}
          <div className="absolute top-3 inset-x-4 z-10 flex items-center justify-between pointer-events-none">
            <div className="flex items-center gap-5 text-white pointer-events-none">
              <div>
                <span className="block text-[10px] tracking-wider text-slate-400">{dict.demo.gameScore}</span>
                <span data-testid="runner-score" className="text-xl font-bold font-mono tabular-nums">
                  {hud.score}
                </span>
              </div>
              <div>
                <span className="block text-[10px] tracking-wider text-slate-400">{dict.demo.gameBest}</span>
                <span className="text-xl font-bold font-mono tabular-nums text-blue-300">
                  {hud.bestScore}
                </span>
              </div>
              <div>
                <span className="block text-[10px] tracking-wider text-slate-400">{dict.demo.gameCombo}</span>
                <span className="text-xl font-bold font-mono tabular-nums text-amber-400">
                  {hud.sigmaCount}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 pointer-events-auto">
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  setMuted((m) => !m);
                }}
                aria-label="Toggle Sound"
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-800/80 text-slate-200 hover:bg-slate-700"
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              {phase === 'playing' || phase === 'paused' ? (
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    togglePause();
                  }}
                  aria-label={phase === 'paused' ? dict.demo.gameResume : dict.demo.gamePause}
                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-800/80 text-slate-200 hover:bg-slate-700"
                >
                  {phase === 'paused' ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                </button>
              ) : null}
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  startGame();
                }}
                aria-label={dict.demo.gameRestart}
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-800/80 text-slate-200 hover:bg-slate-700"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          <canvas
            ref={canvasRef}
            width={WORLD_CONFIG.width}
            height={WORLD_CONFIG.height}
            data-testid="math-runner-canvas"
            onPointerDown={() => doJump()}
            className="w-full h-auto block cursor-pointer"
          />

          {/* Diegetic Title Overlay */}
          {phase === 'title' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-slate-950/60">
              <svg viewBox="0 0 64 32" className="w-16 h-8 mb-2 text-blue-400" aria-hidden="true">
                <polygon points="32,2 58,28 6,28" fill="none" stroke="currentColor" strokeWidth="2.5" />
                <circle cx="32" cy="18" r="4" fill="currentColor" />
              </svg>
              <h4 className="text-xl font-bold text-white tracking-tight mb-3">
                {dict.demo.gameHeading}
              </h4>
              <button
                type="button"
                data-start="true"
                onClick={startGame}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
              >
                {dict.demo.gameStart}
              </button>
              <p className="text-xs text-slate-300 mt-3">{dict.demo.gameControls}</p>
            </div>
          )}

          {/* Pause Overlay */}
          {phase === 'paused' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-slate-950/70">
              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-700 space-y-4">
                <h4 className="text-lg font-bold text-white">{dict.demo.gamePause}</h4>
                <div className="flex items-center gap-3 justify-center">
                  <button
                    type="button"
                    onClick={togglePause}
                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium"
                  >
                    {dict.demo.gameResume}
                  </button>
                  <button
                    type="button"
                    onClick={startGame}
                    className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium"
                  >
                    {dict.demo.gameRestart}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Game Over Overlay */}
          {phase === 'gameover' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-slate-950/70">
              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-700 space-y-4 max-w-xs w-full">
                <h4 className="text-lg font-bold text-white">{dict.demo.gameOverTitle}</h4>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <span className="block text-[10px] text-slate-400">{dict.demo.gameScore}</span>
                    <span className="text-lg font-bold font-mono tabular-nums text-white">{hud.score}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400">{dict.demo.gameBest}</span>
                    <span className="text-lg font-bold font-mono tabular-nums text-blue-300">{hud.bestScore}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400">{dict.demo.gameCombo}</span>
                    <span className="text-lg font-bold font-mono tabular-nums text-amber-400">{hud.sigmaCount}</span>
                  </div>
                </div>
                <button
                  type="button"
                  data-start="true"
                  onClick={startGame}
                  className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
                >
                  {dict.demo.gameRestart}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
