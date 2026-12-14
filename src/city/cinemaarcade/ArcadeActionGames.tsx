import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Trophy } from 'lucide-react';

interface MiniGameProps {
  highScore: number;
  onGameComplete: (score: number) => void;
}

/* ============================================================================
   GAME 5 — PASTEL SNAKE
   ============================================================================ */
export const SnakeArcadeGame: React.FC<MiniGameProps> = ({ highScore, onGameComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'paused' | 'gameover'>('ready');
  const [score, setScore] = useState(0);
  const stRef = useRef({
    snake: [{ x: 10, y: 7 }, { x: 9, y: 7 }, { x: 8, y: 7 }],
    dir: { x: 1, y: 0 },
    nextDir: { x: 1, y: 0 },
    food: { x: 15, y: 7 },
    score: 0,
  });

  const start = () => {
    stRef.current = {
      snake: [{ x: 10, y: 7 }, { x: 9, y: 7 }, { x: 8, y: 7 }],
      dir: { x: 1, y: 0 },
      nextDir: { x: 1, y: 0 },
      food: { x: 16, y: 7 },
      score: 0,
    };
    setScore(0);
    setPhase('playing');
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== 'playing') return;
      const k = e.key.toLowerCase();
      const d = stRef.current.dir;
      if ((k === 'arrowup' || k === 'w') && d.y === 0) { e.preventDefault(); e.stopPropagation(); stRef.current.nextDir = { x: 0, y: -1 }; }
      else if ((k === 'arrowdown' || k === 's') && d.y === 0) { e.preventDefault(); e.stopPropagation(); stRef.current.nextDir = { x: 0, y: 1 }; }
      else if ((k === 'arrowleft' || k === 'a') && d.x === 0) { e.preventDefault(); e.stopPropagation(); stRef.current.nextDir = { x: -1, y: 0 }; }
      else if ((k === 'arrowright' || k === 'd') && d.x === 0) { e.preventDefault(); e.stopPropagation(); stRef.current.nextDir = { x: 1, y: 0 }; }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const id = window.setInterval(() => {
      const st = stRef.current;
      st.dir = st.nextDir;
      const head = { x: st.snake[0].x + st.dir.x, y: st.snake[0].y + st.dir.y };
      if (head.x < 0 || head.x >= 24 || head.y < 0 || head.y >= 15 || st.snake.some((s) => s.x === head.x && s.y === head.y)) {
        setPhase('gameover');
        onGameComplete(st.score);
        return;
      }
      st.snake.unshift(head);
      if (head.x === st.food.x && head.y === st.food.y) {
        st.score += 10;
        setScore(st.score);
        st.food = { x: Math.floor(Math.random() * 24), y: Math.floor(Math.random() * 15) };
      } else {
        st.snake.pop();
      }
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#151D3D';
        ctx.fillRect(0, 0, 480, 300);
        ctx.fillStyle = '#FF6FAD';
        ctx.beginPath();
        ctx.arc(st.food.x * 20 + 10, st.food.y * 20 + 10, 7, 0, Math.PI * 2);
        ctx.fill();
        st.snake.forEach((seg, i) => {
          ctx.fillStyle = i === 0 ? '#8EEBC6' : '#58C482';
          ctx.fillRect(seg.x * 20 + 2, seg.y * 20 + 2, 16, 16);
        });
      }
    }, 125);
    return () => window.clearInterval(id);
  }, [phase, onGameComplete]);

  return (
    <div className="space-y-2 text-center">
      <div className="flex justify-between text-xs font-bold px-2">
        <span>Score: {score}</span>
        <span className="text-[#C99438] flex items-center gap-1"><Trophy className="w-3.5 h-3.5" /> Best: {Math.max(highScore, score)}</span>
      </div>
      <div className="relative mx-auto max-w-[480px] rounded-2xl overflow-hidden border-2 border-[#58C482] bg-[#151D3D]">
        <canvas ref={canvasRef} width={480} height={300} className="w-full h-auto block" />
        {phase !== 'playing' && (
          <div className="absolute inset-0 bg-[#121833]/85 flex flex-col items-center justify-center text-white gap-2 p-4">
            <p className="font-pixel text-xs text-[#8EEBC6]">{phase === 'ready' ? 'PASTEL SNAKE' : phase === 'paused' ? 'PAUSED' : `GAME OVER · ${score}`}</p>
            <button type="button" onClick={phase === 'paused' ? () => setPhase('playing') : start} className="px-4 py-2 rounded-xl bg-[#58C482] text-white font-pixel text-[9px]">
              {phase === 'paused' ? 'RESUME' : 'START'}
            </button>
          </div>
        )}
      </div>
      <div className="flex justify-center gap-2">
        {phase === 'playing' && <button type="button" onClick={() => setPhase('paused')} className="px-3 py-1 rounded-xl bg-white border text-xs font-bold"><Pause className="w-3.5 h-3.5 inline mr-1" />Pause</button>}
        <button type="button" onClick={start} className="px-3 py-1 rounded-xl bg-white border text-xs font-bold"><RotateCcw className="w-3.5 h-3.5 inline mr-1" />Restart</button>
      </div>
    </div>
  );
};

/* ============================================================================
   GAME 6 — BLOCK CASCADE (Tetris-Style Falling Blocks)
   ============================================================================ */
const TETROMINOES = [
  { shape: [[1, 1, 1, 1]], color: '#75BDF5' },
  { shape: [[1, 1], [1, 1]], color: '#FFE082' },
  { shape: [[0, 1, 0], [1, 1, 1]], color: '#CDBBFF' },
  { shape: [[1, 1, 0], [0, 1, 1]], color: '#FF85B8' },
  { shape: [[0, 1, 1], [1, 1, 0]], color: '#58C482' },
  { shape: [[1, 0, 0], [1, 1, 1]], color: '#FFB49A' },
  { shape: [[0, 0, 1], [1, 1, 1]], color: '#FF9FCB' },
];

export const FallingBlocksGame: React.FC<MiniGameProps> = ({ highScore, onGameComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'paused' | 'gameover'>('ready');
  const [score, setScore] = useState(0);

  const stRef = useRef({
    grid: Array.from({ length: 16 }, () => Array<string | null>(10).fill(null)),
    piece: { shape: TETROMINOES[0].shape, color: TETROMINOES[0].color, x: 3, y: 0 },
    score: 0,
  });

  const spawnPiece = () => {
    const t = TETROMINOES[Math.floor(Math.random() * TETROMINOES.length)];
    return { shape: t.shape, color: t.color, x: 3, y: 0 };
  };

  const collides = (grid: (string | null)[][], shape: number[][], px: number, py: number) => {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (!shape[r][c]) continue;
        const nx = px + c;
        const ny = py + r;
        if (nx < 0 || nx >= 10 || ny >= 16) return true;
        if (ny >= 0 && grid[ny][nx]) return true;
      }
    }
    return false;
  };

  const draw = () => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const st = stRef.current;
    ctx.fillStyle = '#151B3A';
    ctx.fillRect(0, 0, 220, 352);
    for (let r = 0; r < 16; r++) {
      for (let c = 0; c < 10; c++) {
        ctx.strokeStyle = '#252F5E';
        ctx.strokeRect(c * 22, r * 22, 22, 22);
        if (st.grid[r][c]) {
          ctx.fillStyle = st.grid[r][c]!;
          ctx.fillRect(c * 22 + 1, r * 22 + 1, 20, 20);
        }
      }
    }
    ctx.fillStyle = st.piece.color;
    st.piece.shape.forEach((row, r) =>
      row.forEach((val, c) => {
        if (val) ctx.fillRect((st.piece.x + c) * 22 + 1, (st.piece.y + r) * 22 + 1, 20, 20);
      })
    );
  };

  const lockAndSpawn = () => {
    const st = stRef.current;
    st.piece.shape.forEach((row, r) =>
      row.forEach((val, c) => {
        if (val && st.piece.y + r >= 0) st.grid[st.piece.y + r][st.piece.x + c] = st.piece.color;
      })
    );
    let cleared = 0;
    st.grid = st.grid.filter((row) => {
      if (row.every(Boolean)) { cleared++; return false; }
      return true;
    });
    while (st.grid.length < 16) st.grid.unshift(Array<string | null>(10).fill(null));
    if (cleared > 0) {
      st.score += cleared * 100;
      setScore(st.score);
    }
    const next = spawnPiece();
    if (collides(st.grid, next.shape, next.x, next.y)) {
      setPhase('gameover');
      onGameComplete(st.score);
      return;
    }
    st.piece = next;
  };

  const start = () => {
    stRef.current = {
      grid: Array.from({ length: 16 }, () => Array<string | null>(10).fill(null)),
      piece: spawnPiece(),
      score: 0,
    };
    setScore(0);
    setPhase('playing');
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== 'playing') return;
      const st = stRef.current;
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') {
        e.preventDefault(); e.stopPropagation();
        if (!collides(st.grid, st.piece.shape, st.piece.x - 1, st.piece.y)) st.piece.x -= 1;
        draw();
      } else if (k === 'arrowright' || k === 'd') {
        e.preventDefault(); e.stopPropagation();
        if (!collides(st.grid, st.piece.shape, st.piece.x + 1, st.piece.y)) st.piece.x += 1;
        draw();
      } else if (k === 'arrowdown' || k === 's') {
        e.preventDefault(); e.stopPropagation();
        if (!collides(st.grid, st.piece.shape, st.piece.x, st.piece.y + 1)) st.piece.y += 1;
        else lockAndSpawn();
        draw();
      } else if (k === 'arrowup' || k === 'w') {
        e.preventDefault(); e.stopPropagation();
        const rot = st.piece.shape[0].map((_, c) => st.piece.shape.map((row) => row[c]).reverse());
        if (!collides(st.grid, rot, st.piece.x, st.piece.y)) st.piece.shape = rot;
        draw();
      } else if (k === ' ') {
        e.preventDefault(); e.stopPropagation();
        while (!collides(st.grid, st.piece.shape, st.piece.x, st.piece.y + 1)) st.piece.y += 1;
        lockAndSpawn();
        draw();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'playing') return;
    draw();
    const id = window.setInterval(() => {
      const st = stRef.current;
      if (!collides(st.grid, st.piece.shape, st.piece.x, st.piece.y + 1)) st.piece.y += 1;
      else lockAndSpawn();
      draw();
    }, 460);
    return () => window.clearInterval(id);
  }, [phase]);

  return (
    <div className="space-y-2 text-center">
      <div className="flex justify-between text-xs font-bold px-2">
        <span>Score: {score}</span>
        <span className="text-[#C99438] flex items-center gap-1"><Trophy className="w-3.5 h-3.5" /> Best: {Math.max(highScore, score)}</span>
      </div>
      <div className="relative mx-auto w-[220px] rounded-2xl overflow-hidden border-2 border-[#CDBBFF] bg-[#151B3A]">
        <canvas ref={canvasRef} width={220} height={352} className="block" />
        {phase !== 'playing' && (
          <div className="absolute inset-0 bg-[#121833]/85 flex flex-col items-center justify-center text-white gap-2 p-3">
            <p className="font-pixel text-[10px] text-[#CDBBFF]">{phase === 'ready' ? 'BLOCK CASCADE' : phase === 'paused' ? 'PAUSED' : `SCORE ${score}`}</p>
            <button type="button" onClick={phase === 'paused' ? () => setPhase('playing') : start} className="px-4 py-2 rounded-xl bg-[#9B7FE6] text-white font-pixel text-[9px]">
              {phase === 'paused' ? 'RESUME' : 'START'}
            </button>
          </div>
        )}
      </div>
      <div className="flex justify-center gap-2">
        {phase === 'playing' && <button type="button" onClick={() => setPhase('paused')} className="px-3 py-1 rounded-xl bg-white border text-xs font-bold">Pause</button>}
        <button type="button" onClick={start} className="px-3 py-1 rounded-xl bg-white border text-xs font-bold">Restart</button>
      </div>
    </div>
  );
};

/* ============================================================================
   GAME 7 — SKY PETAL DASH (Original Pastel Flappy-Style Glider)
   ============================================================================ */
export const FlappyPetalGame: React.FC<MiniGameProps> = ({ highScore, onGameComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'paused' | 'gameover'>('ready');
  const [score, setScore] = useState(0);
  const stRef = useRef({ y: 140, vy: 0, pipes: [] as { x: number; gapY: number; passed: boolean }[], score: 0 });

  const start = () => {
    stRef.current = {
      y: 140,
      vy: 0,
      pipes: [
        { x: 320, gapY: 130, passed: false },
        { x: 520, gapY: 170, passed: false },
      ],
      score: 0,
    };
    setScore(0);
    setPhase('playing');
  };

  const flap = () => {
    if (phase === 'playing') stRef.current.vy = -245;
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase === 'playing' && (e.key === ' ' || e.key === 'ArrowUp')) {
        e.preventDefault(); e.stopPropagation();
        flap();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'playing') return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      const st = stRef.current;
      st.vy += 650 * dt;
      st.y += st.vy * dt;

      if (st.y < 10 || st.y > 286) {
        setPhase('gameover');
        onGameComplete(st.score);
        return;
      }

      for (const p of st.pipes) {
        p.x -= 135 * dt;
        if (!p.passed && p.x + 36 < 90) {
          p.passed = true;
          st.score += 10;
          setScore(st.score);
        }
        if (p.x < -44) {
          p.x = 490;
          p.gapY = 78 + Math.random() * 140;
          p.passed = false;
        }
        if (90 + 12 > p.x && 90 - 12 < p.x + 38) {
          if (st.y - 10 < p.gapY - 46 || st.y + 10 > p.gapY + 46) {
            setPhase('gameover');
            onGameComplete(st.score);
            return;
          }
        }
      }

      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FFEAF4';
        ctx.fillRect(0, 0, 480, 300);
        // Sakura Pillars
        for (const p of st.pipes) {
          ctx.fillStyle = '#CDBBFF';
          ctx.fillRect(p.x, 0, 38, p.gapY - 46);
          ctx.fillRect(p.x, p.gapY + 46, 38, 300 - (p.gapY + 46));
          ctx.fillStyle = '#FF85B8';
          ctx.fillRect(p.x - 3, p.gapY - 54, 44, 8);
          ctx.fillRect(p.x - 3, p.gapY + 46, 44, 8);
        }
        // Original Pastel Bird
        ctx.fillStyle = '#FF6FAD';
        ctx.beginPath();
        ctx.arc(90, st.y, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFDF9';
        ctx.beginPath();
        ctx.arc(94, st.y - 3, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFD166';
        ctx.fillRect(100, st.y - 2, 7, 5);
      }
      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [phase, onGameComplete]);

  return (
    <div className="space-y-2 text-center">
      <div className="flex justify-between text-xs font-bold px-2">
        <span>Score: {score}</span>
        <span className="text-[#C99438] flex items-center gap-1"><Trophy className="w-3.5 h-3.5" /> Best: {Math.max(highScore, score)}</span>
      </div>
      <div className="relative mx-auto max-w-[480px] rounded-2xl overflow-hidden border-2 border-[#FF9FCB]" onClick={flap}>
        <canvas ref={canvasRef} width={480} height={300} className="w-full h-auto block cursor-pointer" />
        {phase !== 'playing' && (
          <div className="absolute inset-0 bg-[#1B1D3E]/80 flex flex-col items-center justify-center text-white gap-2 p-4">
            <p className="font-pixel text-xs text-[#FF9FCB]">{phase === 'ready' ? 'SKY PETAL DASH' : phase === 'paused' ? 'PAUSED' : `SCORE ${score}`}</p>
            <p className="text-[11px]">Click or tap the canvas to glide through sakura pillars!</p>
            <button type="button" onClick={(e) => { e.stopPropagation(); phase === 'paused' ? setPhase('playing') : start(); }} className="px-4 py-2 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[9px]">
              <Play className="w-3.5 h-3.5 inline mr-1" /> {phase === 'paused' ? 'RESUME' : 'FLY'}
            </button>
          </div>
        )}
      </div>
      <div className="flex justify-center gap-2">
        {phase === 'playing' && <button type="button" onClick={() => setPhase('paused')} className="px-3 py-1 rounded-xl bg-white border text-xs font-bold">Pause</button>}
        <button type="button" onClick={start} className="px-3 py-1 rounded-xl bg-white border text-xs font-bold">Restart</button>
      </div>
    </div>
  );
};

/* ============================================================================
   GAME 8 — WHACK-A-PLUSH (Whack-a-Mole)
   ============================================================================ */
export const WhackAMoleGame: React.FC<MiniGameProps> = ({ highScore, onGameComplete }) => {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'paused' | 'gameover'>('ready');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(35);
  const [activeHole, setActiveHole] = useState<{ idx: number; golden: boolean } | null>(null);

  const start = () => {
    setScore(0);
    setTimeLeft(35);
    setActiveHole({ idx: Math.floor(Math.random() * 9), golden: false });
    setPhase('playing');
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    const tId = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setPhase('gameover');
          onGameComplete(score);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    const mId = window.setInterval(() => {
      setActiveHole({ idx: Math.floor(Math.random() * 9), golden: Math.random() < 0.25 });
    }, 760);
    return () => { window.clearInterval(tId); window.clearInterval(mId); };
  }, [phase, score, onGameComplete]);

  const whack = (idx: number) => {
    if (phase !== 'playing' || !activeHole || activeHole.idx !== idx) return;
    setScore((s) => s + (activeHole.golden ? 25 : 10));
    setActiveHole(null);
  };

  return (
    <div className="space-y-3 text-center">
      <div className="flex justify-between text-xs font-bold px-2">
        <span>⏱️ {timeLeft}s · Score: {score}</span>
        <span className="text-[#C99438] flex items-center gap-1"><Trophy className="w-3.5 h-3.5" /> Best: {Math.max(highScore, score)}</span>
      </div>
      <div className="relative mx-auto max-w-xs p-4 rounded-2xl bg-[#1C2146] border-2 border-[#FFD166] grid grid-cols-3 gap-3">
        {Array.from({ length: 9 }, (_, i) => {
          const up = activeHole?.idx === i;
          return (
            <button
              key={i}
              type="button"
              onClick={() => whack(i)}
              className={`h-20 rounded-2xl border-2 text-3xl flex items-center justify-center transition ${
                up
                  ? activeHole?.golden
                    ? 'bg-[#FFE082] border-white scale-105'
                    : 'bg-[#FF9FCB] border-white scale-105'
                  : 'bg-[#283160] border-[#4B5896]'
              }`}
            >
              {up ? (activeHole?.golden ? '🌟' : '🧸') : '·'}
            </button>
          );
        })}
        {phase !== 'playing' && (
          <div className="absolute inset-0 rounded-2xl bg-[#141936]/90 flex flex-col items-center justify-center text-white gap-2 p-4">
            <p className="font-pixel text-xs text-[#FFE082]">{phase === 'ready' ? 'WHACK-A-PLUSH' : phase === 'paused' ? 'PAUSED' : `SCORE ${score}`}</p>
            <button type="button" onClick={phase === 'paused' ? () => setPhase('playing') : start} className="px-4 py-2 rounded-xl bg-[#FFD166] text-[#263052] font-pixel text-[9px]">
              {phase === 'paused' ? 'RESUME' : 'START'}
            </button>
          </div>
        )}
      </div>
      <div className="flex justify-center gap-2">
        {phase === 'playing' && <button type="button" onClick={() => setPhase('paused')} className="px-3 py-1 rounded-xl bg-white border text-xs font-bold">Pause</button>}
        <button type="button" onClick={start} className="px-3 py-1 rounded-xl bg-white border text-xs font-bold">Restart</button>
      </div>
    </div>
  );
};

/* ============================================================================
   GAME 9 — BUBBLE POP STUDIO (Bubble Shooter)
   ============================================================================ */
const BUBBLE_COLORS = ['#FF6FAD', '#75BDF5', '#CDBBFF', '#58C482', '#FFD166'];

export const BubbleShooterGame: React.FC<MiniGameProps> = ({ highScore, onGameComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'paused' | 'gameover'>('ready');
  const [score, setScore] = useState(0);
  const [shotsLeft, setShotsLeft] = useState(25);

  const stRef = useRef({
    aim: -Math.PI / 2,
    nextColor: BUBBLE_COLORS[0],
    shot: null as { x: number; y: number; vx: number; vy: number; color: string } | null,
    bubbles: [] as { x: number; y: number; color: string }[],
    score: 0,
    shotsLeft: 25,
  });

  const start = () => {
    const bubbles: { x: number; y: number; color: string }[] = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 11; c++) {
        bubbles.push({
          x: 36 + c * 38 + (r % 2) * 18,
          y: 28 + r * 34,
          color: BUBBLE_COLORS[(r + c + Math.floor(Math.random() * 2)) % BUBBLE_COLORS.length],
        });
      }
    }
    stRef.current = {
      aim: -Math.PI / 2,
      nextColor: BUBBLE_COLORS[0],
      shot: null,
      bubbles,
      score: 0,
      shotsLeft: 25,
    };
    setScore(0);
    setShotsLeft(25);
    setPhase('playing');
  };

  const fireBubble = () => {
    const st = stRef.current;
    if (phase !== 'playing' || st.shot || st.shotsLeft <= 0) return;
    st.shot = {
      x: 240,
      y: 274,
      vx: Math.cos(st.aim) * 380,
      vy: Math.sin(st.aim) * 380,
      color: st.nextColor,
    };
    st.nextColor = BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)];
    st.shotsLeft -= 1;
    setShotsLeft(st.shotsLeft);
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      const st = stRef.current;

      if (st.shot) {
        st.shot.x += st.shot.vx * dt;
        st.shot.y += st.shot.vy * dt;
        if (st.shot.x < 16 || st.shot.x > 464) st.shot.vx *= -1;
        const hitTop = st.shot.y <= 22;
        const hitBubble = st.bubbles.some((b) => Math.hypot(b.x - st.shot!.x, b.y - st.shot!.y) < 30);
        if (hitTop || hitBubble) {
          const landed = { x: st.shot.x, y: Math.max(22, st.shot.y), color: st.shot.color };
          st.bubbles.push(landed);
          st.shot = null;
          // BFS connected cluster of same color
          const cluster = [landed];
          const visited = new Set([landed]);
          for (let i = 0; i < cluster.length; i++) {
            const cur = cluster[i];
            for (const b of st.bubbles) {
              if (!visited.has(b) && b.color === landed.color && Math.hypot(b.x - cur.x, b.y - cur.y) < 48) {
                visited.add(b);
                cluster.push(b);
              }
            }
          }
          if (cluster.length >= 3) {
            st.bubbles = st.bubbles.filter((b) => !visited.has(b));
            st.score += cluster.length * 20;
            setScore(st.score);
          }
          if (st.bubbles.length === 0 || st.shotsLeft === 0) {
            setPhase('gameover');
            onGameComplete(st.score + (st.bubbles.length === 0 ? 150 : 0));
            return;
          }
        }
      }

      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#151D3D';
        ctx.fillRect(0, 0, 480, 300);
        for (const b of st.bubbles) {
          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.arc(b.x, b.y, 15, 0, Math.PI * 2);
          ctx.fill();
        }
        if (st.shot) {
          ctx.fillStyle = st.shot.color;
          ctx.beginPath();
          ctx.arc(st.shot.x, st.shot.y, 15, 0, Math.PI * 2);
          ctx.fill();
        }
        // Aim line & launcher
        ctx.strokeStyle = '#DFC088';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(240, 274);
        ctx.lineTo(240 + Math.cos(st.aim) * 58, 274 + Math.sin(st.aim) * 58);
        ctx.stroke();
        ctx.fillStyle = st.nextColor;
        ctx.beginPath();
        ctx.arc(240, 274, 14, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [phase, onGameComplete]);

  return (
    <div className="space-y-2 text-center">
      <div className="flex justify-between text-xs font-bold px-2">
        <span>Shots: {shotsLeft} · Score: {score}</span>
        <span className="text-[#C99438] flex items-center gap-1"><Trophy className="w-3.5 h-3.5" /> Best: {Math.max(highScore, score)}</span>
      </div>
      <div className="relative mx-auto max-w-[480px] rounded-2xl overflow-hidden border-2 border-[#8CCBFF]">
        <canvas
          ref={canvasRef}
          width={480}
          height={300}
          className="w-full h-auto block cursor-crosshair"
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const mx = ((e.clientX - rect.left) / rect.width) * 480;
            const my = ((e.clientY - rect.top) / rect.height) * 300;
            stRef.current.aim = Math.max(-Math.PI + 0.2, Math.min(-0.2, Math.atan2(my - 274, mx - 240)));
          }}
          onClick={fireBubble}
        />
        {phase !== 'playing' && (
          <div className="absolute inset-0 bg-[#141936]/85 flex flex-col items-center justify-center text-white gap-2 p-4">
            <p className="font-pixel text-xs text-[#A8D8FF]">{phase === 'ready' ? 'BUBBLE POP STUDIO' : phase === 'paused' ? 'PAUSED' : `SCORE ${score}`}</p>
            <button type="button" onClick={phase === 'paused' ? () => setPhase('playing') : start} className="px-4 py-2 rounded-xl bg-[#75BDF5] text-[#141936] font-pixel text-[9px]">
              {phase === 'paused' ? 'RESUME' : 'START'}
            </button>
          </div>
        )}
      </div>
      <div className="flex justify-center gap-2">
        {phase === 'playing' && <button type="button" onClick={() => setPhase('paused')} className="px-3 py-1 rounded-xl bg-white border text-xs font-bold">Pause</button>}
        <button type="button" onClick={start} className="px-3 py-1 rounded-xl bg-white border text-xs font-bold">Restart</button>
      </div>
    </div>
  );
};
