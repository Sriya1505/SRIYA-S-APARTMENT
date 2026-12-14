import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Trophy } from 'lucide-react';

interface CabinetGameProps {
  highScore: number;
  onGameComplete: (score: number) => void;
}

/* ============================================================================
   ARCADE 1 — PIXEL ADVENTURE (Side-Scrolling Platformer)
   ============================================================================ */
export const PixelAdventureGame: React.FC<CabinetGameProps> = ({ highScore, onGameComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'paused' | 'gameover'>('ready');
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);

  const stateRef = useRef({
    px: 40,
    py: 210,
    vx: 0,
    vy: 0,
    onGround: false,
    score: 0,
    level: 1,
    coins: [] as { x: number; y: number; taken: boolean }[],
    hazards: [] as { x: number; y: number; vx: number; minX: number; maxX: number }[],
    platforms: [] as { x: number; y: number; w: number; h: number }[],
    portalX: 460,
    portalY: 140,
    keys: new Set<string>(),
  });

  const buildLevel = (lvl: number, keepScore: number) => {
    const platforms = [
      { x: 0, y: 270, w: 520, h: 30 },
      { x: 95, y: 215, w: 95, h: 14 },
      { x: 225, y: 175, w: 105, h: 14 },
      { x: 360, y: 140, w: 120, h: 14 },
      { x: 160, y: 112, w: 85, h: 14 },
    ];
    const coins = [
      { x: 130, y: 192, taken: false },
      { x: 162, y: 192, taken: false },
      { x: 265, y: 152, taken: false },
      { x: 295, y: 152, taken: false },
      { x: 200, y: 88, taken: false },
      { x: 405, y: 116, taken: false },
    ];
    const spd = 75 + lvl * 28;
    const hazards = [
      { x: 190, y: 252, vx: spd, minX: 115, maxX: 430 },
      ...(lvl >= 2 ? [{ x: 240, y: 157, vx: -spd * 0.8, minX: 228, maxX: 312 }] : []),
    ];
    stateRef.current = {
      ...stateRef.current,
      px: 36,
      py: 230,
      vx: 0,
      vy: 0,
      onGround: false,
      score: keepScore,
      level: lvl,
      coins,
      hazards,
      platforms,
      portalX: 452,
      portalY: 116,
    };
    setLevel(lvl);
    setScore(keepScore);
  };

  const startGame = () => {
    buildLevel(1, 0);
    setPhase('playing');
  };

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (phase !== 'playing') return;
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', ' ', 'a', 'd', 'w', 'A', 'D', 'W'].includes(e.key)) {
        e.preventDefault();
        e.stopPropagation();
        stateRef.current.keys.add(e.key.toLowerCase());
      }
    };
    const onUp = (e: KeyboardEvent) => {
      stateRef.current.keys.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onDown, true);
    window.addEventListener('keyup', onUp, true);
    return () => {
      window.removeEventListener('keydown', onDown, true);
      window.removeEventListener('keyup', onUp, true);
    };
  }, [phase]);

  useEffect(() => {
    if (phase !== 'playing') return;
    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      const st = stateRef.current;

      const left = st.keys.has('arrowleft') || st.keys.has('a');
      const right = st.keys.has('arrowright') || st.keys.has('d');
      const jump = st.keys.has('arrowup') || st.keys.has('w') || st.keys.has(' ');

      st.vx = left ? -185 : right ? 185 : 0;
      if (jump && st.onGround) {
        st.vy = -375;
        st.onGround = false;
      }
      st.vy += 880 * dt;
      st.px = Math.max(8, Math.min(492, st.px + st.vx * dt));
      st.py += st.vy * dt;

      st.onGround = false;
      for (const pl of st.platforms) {
        if (
          st.px + 18 > pl.x &&
          st.px < pl.x + pl.w &&
          st.py + 22 >= pl.y &&
          st.py + 22 <= pl.y + 18 &&
          st.vy >= 0
        ) {
          st.py = pl.y - 22;
          st.vy = 0;
          st.onGround = true;
        }
      }

      // Collect coins
      for (const c of st.coins) {
        if (!c.taken && Math.hypot(st.px + 9 - c.x, st.py + 11 - c.y) < 18) {
          c.taken = true;
          st.score += 25;
          setScore(st.score);
        }
      }

      // Hazards
      for (const hz of st.hazards) {
        hz.x += hz.vx * dt;
        if (hz.x < hz.minX || hz.x > hz.maxX) hz.vx *= -1;
        if (Math.hypot(st.px + 9 - hz.x, st.py + 11 - hz.y) < 17) {
          setPhase('gameover');
          onGameComplete(st.score);
          return;
        }
      }

      // Portal to next level
      if (Math.hypot(st.px + 9 - st.portalX, st.py + 11 - st.portalY) < 22) {
        const nextScore = st.score + 100 * st.level;
        buildLevel(st.level + 1, nextScore);
      }

      // Draw
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#191F42';
        ctx.fillRect(0, 0, 520, 300);
        // Stars
        ctx.fillStyle = '#FFF3C4';
        for (let i = 0; i < 18; i++) {
          ctx.fillRect((i * 73) % 510, (i * 41) % 140, 2, 2);
        }
        // Platforms
        for (const pl of st.platforms) {
          ctx.fillStyle = '#CDBBFF';
          ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
          ctx.fillStyle = '#FF9FCB';
          ctx.fillRect(pl.x, pl.y, pl.w, 4);
        }
        // Coins
        for (const c of st.coins) {
          if (c.taken) continue;
          ctx.fillStyle = '#FFE082';
          ctx.beginPath();
          ctx.arc(c.x, c.y, 7, 0, Math.PI * 2);
          ctx.fill();
        }
        // Hazards
        for (const hz of st.hazards) {
          ctx.fillStyle = '#FF5C8D';
          ctx.beginPath();
          ctx.moveTo(hz.x, hz.y - 10);
          ctx.lineTo(hz.x - 10, hz.y + 10);
          ctx.lineTo(hz.x + 10, hz.y + 10);
          ctx.closePath();
          ctx.fill();
        }
        // Star Portal
        ctx.fillStyle = '#58C482';
        ctx.beginPath();
        ctx.arc(st.portalX, st.portalY, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFDF9';
        ctx.beginPath();
        ctx.arc(st.portalX, st.portalY, 6, 0, Math.PI * 2);
        ctx.fill();
        // Player Hero
        ctx.fillStyle = '#FF85B8';
        ctx.fillRect(st.px, st.py, 18, 22);
        ctx.fillStyle = '#FFE0C8';
        ctx.fillRect(st.px + 3, st.py + 2, 12, 9);
      }
      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [phase, onGameComplete]);

  return (
    <div className="space-y-2.5 text-center">
      <div className="flex items-center justify-between text-xs font-bold px-2">
        <span>Level {level} · Score: {score}</span>
        <span className="text-[#C99438] flex items-center gap-1"><Trophy className="w-3.5 h-3.5" /> Best: {Math.max(highScore, score)}</span>
      </div>
      <div className="relative mx-auto w-full max-w-[520px] rounded-2xl overflow-hidden border-2 border-[#FF85B8] bg-[#191F42]">
        <canvas ref={canvasRef} width={520} height={300} className="w-full h-auto block" />
        {phase !== 'playing' && (
          <div className="absolute inset-0 bg-[#141936]/85 flex flex-col items-center justify-center p-4 text-white gap-2">
            <p className="font-pixel text-xs text-[#FF9FCB]">
              {phase === 'ready' ? 'ARCADE 1 · PIXEL ADVENTURE' : phase === 'paused' ? 'PAUSED' : `GAME OVER · SCORE ${score}`}
            </p>
            <p className="text-[11px] text-[#C8D0F0] max-w-xs">
              Move with A/D or Left/Right, Jump with Space/W/Up. Collect golden coins &amp; touch the mint star portal!
            </p>
            <div className="flex gap-2 mt-1">
              {phase === 'paused' ? (
                <button type="button" onClick={() => setPhase('playing')} className="px-4 py-2 rounded-xl bg-[#58C482] text-white font-pixel text-[9px] flex items-center gap-1">
                  <Play className="w-3.5 h-3.5" /> RESUME
                </button>
              ) : (
                <button type="button" onClick={startGame} className="px-4 py-2 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[9px] flex items-center gap-1">
                  <Play className="w-3.5 h-3.5" /> {phase === 'ready' ? 'START GAME' : 'PLAY AGAIN'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
      <div className="flex justify-center gap-2">
        {phase === 'playing' && (
          <button type="button" onClick={() => setPhase('paused')} className="px-3 py-1.5 rounded-xl bg-white border text-xs font-bold flex items-center gap-1">
            <Pause className="w-3.5 h-3.5" /> Pause
          </button>
        )}
        <button type="button" onClick={startGame} className="px-3 py-1.5 rounded-xl bg-white border text-xs font-bold flex items-center gap-1">
          <RotateCcw className="w-3.5 h-3.5" /> Restart
        </button>
      </div>
    </div>
  );
};

/* ============================================================================
   ARCADE 2 — RETRO SPACE SHOOTER
   ============================================================================ */
export const RetroSpaceShooterGame: React.FC<CabinetGameProps> = ({ highScore, onGameComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'paused' | 'gameover'>('ready');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);

  const stRef = useRef({
    shipX: 240,
    bullets: [] as { x: number; y: number }[],
    enemies: [] as { x: number; y: number; speed: number; color: string }[],
    score: 0,
    lives: 3,
    spawnTimer: 0,
    fireCooldown: 0,
    keys: new Set<string>(),
  });

  const startGame = () => {
    stRef.current = {
      shipX: 240,
      bullets: [],
      enemies: [],
      score: 0,
      lives: 3,
      spawnTimer: 0.4,
      fireCooldown: 0,
      keys: new Set(),
    };
    setScore(0);
    setLives(3);
    setPhase('playing');
  };

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (phase !== 'playing') return;
      if (['ArrowLeft', 'ArrowRight', ' ', 'a', 'd', 'A', 'D'].includes(e.key)) {
        e.preventDefault();
        e.stopPropagation();
        stRef.current.keys.add(e.key.toLowerCase());
      }
    };
    const onUp = (e: KeyboardEvent) => stRef.current.keys.delete(e.key.toLowerCase());
    window.addEventListener('keydown', onDown, true);
    window.addEventListener('keyup', onUp, true);
    return () => {
      window.removeEventListener('keydown', onDown, true);
      window.removeEventListener('keyup', onUp, true);
    };
  }, [phase]);

  useEffect(() => {
    if (phase !== 'playing') return;
    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      const st = stRef.current;

      if (st.keys.has('arrowleft') || st.keys.has('a')) st.shipX = Math.max(22, st.shipX - 270 * dt);
      if (st.keys.has('arrowright') || st.keys.has('d')) st.shipX = Math.min(498, st.shipX + 270 * dt);

      st.fireCooldown = Math.max(0, st.fireCooldown - dt);
      if (st.keys.has(' ') && st.fireCooldown <= 0) {
        st.bullets.push({ x: st.shipX, y: 256 });
        st.fireCooldown = 0.22;
      }

      st.spawnTimer -= dt;
      if (st.spawnTimer <= 0) {
        const diff = 1 + st.score / 300;
        st.enemies.push({
          x: 28 + Math.random() * 464,
          y: -14,
          speed: (65 + Math.random() * 55) * diff,
          color: ['#FF85B8', '#CDBBFF', '#FFE082', '#75BDF5'][Math.floor(Math.random() * 4)],
        });
        st.spawnTimer = Math.max(0.32, 1.05 - st.score / 900);
      }

      st.bullets.forEach((b) => (b.y -= 380 * dt));
      st.bullets = st.bullets.filter((b) => b.y > -10);

      st.enemies.forEach((en) => (en.y += en.speed * dt));

      // Collisions
      for (let ei = st.enemies.length - 1; ei >= 0; ei--) {
        const en = st.enemies[ei];
        let hit = false;
        for (let bi = st.bullets.length - 1; bi >= 0; bi--) {
          if (Math.hypot(en.x - st.bullets[bi].x, en.y - st.bullets[bi].y) < 18) {
            st.bullets.splice(bi, 1);
            st.enemies.splice(ei, 1);
            st.score += 20;
            setScore(st.score);
            hit = true;
            break;
          }
        }
        if (hit) continue;
        if (en.y > 286 || Math.hypot(en.x - st.shipX, en.y - 266) < 22) {
          st.enemies.splice(ei, 1);
          st.lives -= 1;
          setLives(st.lives);
          if (st.lives <= 0) {
            setPhase('gameover');
            onGameComplete(st.score);
            return;
          }
        }
      }

      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#0F1533';
        ctx.fillRect(0, 0, 520, 300);
        ctx.fillStyle = '#FFFFFF';
        for (let i = 0; i < 24; i++) {
          ctx.fillRect((i * 67) % 515, ((i * 53 + now * 0.04) % 298), 2, 2);
        }
        // Bullets
        ctx.fillStyle = '#8EEBC6';
        for (const b of st.bullets) ctx.fillRect(b.x - 2, b.y - 8, 4, 12);
        // Enemies
        for (const en of st.enemies) {
          ctx.fillStyle = en.color;
          ctx.beginPath();
          ctx.arc(en.x, en.y, 12, 0, Math.PI * 2);
          ctx.fill();
        }
        // Starfighter Ship
        ctx.fillStyle = '#75BDF5';
        ctx.beginPath();
        ctx.moveTo(st.shipX, 250);
        ctx.lineTo(st.shipX - 16, 280);
        ctx.lineTo(st.shipX + 16, 280);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FF9FCB';
        ctx.fillRect(st.shipX - 4, 264, 8, 10);
      }
      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [phase, onGameComplete]);

  return (
    <div className="space-y-2.5 text-center">
      <div className="flex items-center justify-between text-xs font-bold px-2">
        <span>Lives: {'❤️'.repeat(Math.max(0, lives))} · Score: {score}</span>
        <span className="text-[#C99438] flex items-center gap-1"><Trophy className="w-3.5 h-3.5" /> Best: {Math.max(highScore, score)}</span>
      </div>
      <div className="relative mx-auto w-full max-w-[520px] rounded-2xl overflow-hidden border-2 border-[#75BDF5] bg-[#0F1533]">
        <canvas ref={canvasRef} width={520} height={300} className="w-full h-auto block" />
        {phase !== 'playing' && (
          <div className="absolute inset-0 bg-[#101635]/85 flex flex-col items-center justify-center p-4 text-white gap-2">
            <p className="font-pixel text-xs text-[#A8D8FF]">
              {phase === 'ready' ? 'ARCADE 2 · RETRO SPACE SHOOTER' : phase === 'paused' ? 'PAUSED' : `MISSION OVER · SCORE ${score}`}
            </p>
            <p className="text-[11px] text-[#C8D0F0] max-w-xs">
              Left/Right (or A/D) to steer, Space to fire pastel lasers. Protect the station!
            </p>
            <button
              type="button"
              onClick={phase === 'paused' ? () => setPhase('playing') : startGame}
              className="px-4 py-2 rounded-xl bg-[#75BDF5] text-[#141A36] font-pixel text-[9px] flex items-center gap-1"
            >
              <Play className="w-3.5 h-3.5" /> {phase === 'paused' ? 'RESUME' : phase === 'ready' ? 'LAUNCH SHIP' : 'RETRY'}
            </button>
          </div>
        )}
      </div>
      <div className="flex justify-center gap-2">
        {phase === 'playing' && (
          <button type="button" onClick={() => setPhase('paused')} className="px-3 py-1.5 rounded-xl bg-white border text-xs font-bold flex items-center gap-1">
            <Pause className="w-3.5 h-3.5" /> Pause
          </button>
        )}
        <button type="button" onClick={startGame} className="px-3 py-1.5 rounded-xl bg-white border text-xs font-bold flex items-center gap-1">
          <RotateCcw className="w-3.5 h-3.5" /> Restart
        </button>
      </div>
    </div>
  );
};

/* ============================================================================
   ARCADE 3 — MATCH-3 PUZZLE (Timed & Relaxed Modes)
   ============================================================================ */
const GEMS = [
  { id: 0, color: '#FF6FAD', symbol: '💎' },
  { id: 1, color: '#75BDF5', symbol: '🔷' },
  { id: 2, color: '#CDBBFF', symbol: '🔮' },
  { id: 3, color: '#58C482', symbol: '🍀' },
  { id: 4, color: '#FFD166', symbol: '⭐' },
];

function createCleanBoard(): number[] {
  const b: number[] = [];
  for (let i = 0; i < 64; i++) {
    let g = Math.floor(Math.random() * GEMS.length);
    const r = Math.floor(i / 8);
    const c = i % 8;
    while (
      (c >= 2 && b[i - 1] === g && b[i - 2] === g) ||
      (r >= 2 && b[i - 8] === g && b[i - 16] === g)
    ) {
      g = (g + 1) % GEMS.length;
    }
    b.push(g);
  }
  return b;
}

function findMatches(board: number[]): Set<number> {
  const matched = new Set<number>();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 6; c++) {
      const idx = r * 8 + c;
      if (board[idx] === board[idx + 1] && board[idx] === board[idx + 2]) {
        matched.add(idx);
        matched.add(idx + 1);
        matched.add(idx + 2);
      }
    }
  }
  for (let c = 0; c < 8; c++) {
    for (let r = 0; r < 6; r++) {
      const idx = r * 8 + c;
      if (board[idx] === board[idx + 8] && board[idx] === board[idx + 16]) {
        matched.add(idx);
        matched.add(idx + 8);
        matched.add(idx + 16);
      }
    }
  }
  return matched;
}

export const Match3PuzzleGame: React.FC<CabinetGameProps> = ({ highScore, onGameComplete }) => {
  const [mode, setMode] = useState<'timed' | 'relaxed'>('timed');
  const [phase, setPhase] = useState<'ready' | 'playing' | 'paused' | 'gameover'>('ready');
  const [board, setBoard] = useState<number[]>(() => createCleanBoard());
  const [selected, setSelected] = useState<number | null>(null);
  const [flashSet, setFlashSet] = useState<Set<number>>(new Set());
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);

  const startGame = (nextMode = mode) => {
    setMode(nextMode);
    setBoard(createCleanBoard());
    setSelected(null);
    setScore(0);
    setTimeLeft(60);
    setPhase('playing');
  };

  useEffect(() => {
    if (phase !== 'playing' || mode !== 'timed') return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setPhase('gameover');
          onGameComplete(score);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, mode, score, onGameComplete]);

  const handleCellClick = (idx: number) => {
    if (phase !== 'playing') return;
    if (selected === null) {
      setSelected(idx);
      return;
    }
    if (selected === idx) {
      setSelected(null);
      return;
    }
    const r1 = Math.floor(selected / 8);
    const c1 = selected % 8;
    const r2 = Math.floor(idx / 8);
    const c2 = idx % 8;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) {
      setSelected(idx);
      return;
    }
    const swapped = [...board];
    [swapped[selected], swapped[idx]] = [swapped[idx], swapped[selected]];
    const matches = findMatches(swapped);
    setSelected(null);
    if (matches.size === 0) return;

    setFlashSet(matches);
    const gained = matches.size * 15;
    const nextScore = score + gained;
    setScore(nextScore);

    // Collapse & refill columns cleanly
    window.setTimeout(() => {
      const next = [...swapped];
      for (let c = 0; c < 8; c++) {
        const col: number[] = [];
        for (let r = 7; r >= 0; r--) {
          const i = r * 8 + c;
          if (!matches.has(i)) col.push(next[i]);
        }
        while (col.length < 8) col.push(Math.floor(Math.random() * GEMS.length));
        for (let r = 7; r >= 0; r--) {
          next[r * 8 + c] = col[7 - r];
        }
      }
      setBoard(next);
      setFlashSet(new Set());
    }, 180);
  };

  const level = 1 + Math.floor(score / 250);

  return (
    <div className="space-y-2.5 text-center">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold px-2">
        <span>Lvl {level} · Score: {score} {mode === 'timed' ? `· ⏱️ ${timeLeft}s` : '· Relaxed'}</span>
        <span className="text-[#C99438] flex items-center gap-1"><Trophy className="w-3.5 h-3.5" /> Best: {Math.max(highScore, score)}</span>
      </div>
      <div className="relative mx-auto w-fit p-2.5 rounded-2xl bg-[#1C2146] border-2 border-[#CDBBFF]">
        <div className="grid grid-cols-8 gap-1">
          {board.map((g, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleCellClick(idx)}
              className={`w-9 h-9 rounded-lg flex items-center justify-center text-base transition-transform ${
                selected === idx ? 'ring-2 ring-white scale-110' : ''
              } ${flashSet.has(idx) ? 'scale-75 opacity-40' : ''}`}
              style={{ backgroundColor: `${GEMS[g].color}33`, border: `1.5px solid ${GEMS[g].color}` }}
            >
              {GEMS[g].symbol}
            </button>
          ))}
        </div>
        {phase !== 'playing' && (
          <div className="absolute inset-0 rounded-2xl bg-[#141936]/90 flex flex-col items-center justify-center p-4 text-white gap-2">
            <p className="font-pixel text-xs text-[#CDBBFF]">
              {phase === 'ready' ? 'ARCADE 3 · MATCH-3 PUZZLE' : phase === 'paused' ? 'PAUSED' : `TIME UP · SCORE ${score}`}
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={() => startGame('timed')} className="px-3.5 py-2 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[8px]">
                TIMED (60S)
              </button>
              <button type="button" onClick={() => startGame('relaxed')} className="px-3.5 py-2 rounded-xl bg-[#58C482] text-white font-pixel text-[8px]">
                RELAXED MODE
              </button>
            </div>
          </div>
        )}
      </div>
      <div className="flex justify-center gap-2">
        {phase === 'playing' && mode === 'relaxed' && (
          <button
            type="button"
            onClick={() => {
              setPhase('gameover');
              onGameComplete(score);
            }}
            className="px-3 py-1.5 rounded-xl bg-[#58C482] text-white text-xs font-bold"
          >
            Save Relaxed Score
          </button>
        )}
        {phase === 'playing' && (
          <button type="button" onClick={() => setPhase('paused')} className="px-3 py-1.5 rounded-xl bg-white border text-xs font-bold">
            Pause
          </button>
        )}
        <button type="button" onClick={() => startGame(mode)} className="px-3 py-1.5 rounded-xl bg-white border text-xs font-bold">
          Restart
        </button>
      </div>
    </div>
  );
};

/* ============================================================================
   ARCADE 4 — MEMORY & REFLEX CHALLENGE
   ============================================================================ */
const CARD_SYMBOLS = ['🌸', '🎀', '🍓', '🦋', '🌙', '⭐', '🧁', '🎧', '💐', '💎'];

export const MemoryReflexGame: React.FC<CabinetGameProps> = ({ highScore, onGameComplete }) => {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'paused' | 'gameover'>('ready');
  const [level, setLevel] = useState(1);
  const [cards, setCards] = useState<{ id: number; sym: string; flipped: boolean; matched: boolean }[]>([]);
  const [picked, setPicked] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [score, setScore] = useState(0);

  const setupLevel = (lvl: number, carryScore: number) => {
    const pairCount = lvl === 1 ? 6 : lvl === 2 ? 8 : 10;
    const deck = [...CARD_SYMBOLS.slice(0, pairCount), ...CARD_SYMBOLS.slice(0, pairCount)]
      .sort(() => Math.random() - 0.5)
      .map((sym, id) => ({ id, sym, flipped: false, matched: false }));
    setCards(deck);
    setPicked([]);
    setMoves(0);
    setElapsed(0);
    setLevel(lvl);
    setScore(carryScore);
    setPhase('playing');
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    const id = window.setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  const flipCard = (idx: number) => {
    if (phase !== 'playing' || picked.length >= 2) return;
    const card = cards[idx];
    if (card.flipped || card.matched) return;
    const nextCards = cards.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
    const nextPicked = [...picked, idx];
    setCards(nextCards);
    setPicked(nextPicked);

    if (nextPicked.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = nextPicked;
      if (nextCards[a].sym === nextCards[b].sym) {
        const matchedDeck = nextCards.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c));
        const bonus = Math.max(15, 40 - Math.floor(elapsed / 2));
        const nextScore = score + bonus;
        setScore(nextScore);
        setCards(matchedDeck);
        setPicked([]);
        if (matchedDeck.every((c) => c.matched)) {
          if (level < 3) {
            window.setTimeout(() => setupLevel(level + 1, nextScore + 80), 600);
          } else {
            setPhase('gameover');
            onGameComplete(nextScore + 150);
          }
        }
      } else {
        window.setTimeout(() => {
          setCards((cur) => cur.map((c, i) => (i === a || i === b ? { ...c, flipped: false } : c)));
          setPicked([]);
        }, 550);
      }
    }
  };

  return (
    <div className="space-y-2.5 text-center">
      <div className="flex items-center justify-between text-xs font-bold px-2">
        <span>Lvl {level}/3 · Moves: {moves} · ⏱️ {elapsed}s · Score: {score}</span>
        <span className="text-[#C99438] flex items-center gap-1"><Trophy className="w-3.5 h-3.5" /> Best: {Math.max(highScore, score)}</span>
      </div>
      <div className="relative mx-auto max-w-md p-3 rounded-2xl bg-[#192144] border-2 border-[#58C482]">
        <div className={`grid gap-2 ${level === 3 ? 'grid-cols-5' : 'grid-cols-4'}`}>
          {(cards.length > 0 ? cards : Array.from({ length: 12 }, (_, id) => ({ id, sym: '🌸', flipped: false, matched: false }))).map((c, idx) => (
            <button
              key={c.id}
              type="button"
              onClick={() => flipCard(idx)}
              className={`h-14 rounded-xl border-2 text-2xl flex items-center justify-center transition ${
                c.matched
                  ? 'bg-[#58C482]/30 border-[#58C482]'
                  : c.flipped
                    ? 'bg-white border-[#FF9FCB]'
                    : 'bg-[#2A3569] border-[#6A78B8] hover:border-[#FF9FCB]'
              }`}
            >
              {c.flipped || c.matched ? c.sym : '✦'}
            </button>
          ))}
        </div>
        {phase !== 'playing' && (
          <div className="absolute inset-0 rounded-2xl bg-[#141936]/90 flex flex-col items-center justify-center p-4 text-white gap-2">
            <p className="font-pixel text-xs text-[#8EEBC6]">
              {phase === 'ready' ? 'ARCADE 4 · MEMORY & REFLEX' : phase === 'paused' ? 'PAUSED' : `CHALLENGE COMPLETE · SCORE ${score}`}
            </p>
            <button
              type="button"
              onClick={phase === 'paused' ? () => setPhase('playing') : () => setupLevel(1, 0)}
              className="px-4 py-2 rounded-xl bg-[#58C482] text-white font-pixel text-[9px]"
            >
              {phase === 'paused' ? 'RESUME' : phase === 'ready' ? 'START LEVEL 1' : 'REPLAY'}
            </button>
          </div>
        )}
      </div>
      <div className="flex justify-center gap-2">
        {phase === 'playing' && (
          <button type="button" onClick={() => setPhase('paused')} className="px-3 py-1.5 rounded-xl bg-white border text-xs font-bold">
            Pause
          </button>
        )}
        <button type="button" onClick={() => setupLevel(1, 0)} className="px-3 py-1.5 rounded-xl bg-white border text-xs font-bold">
          Restart
        </button>
      </div>
    </div>
  );
};
