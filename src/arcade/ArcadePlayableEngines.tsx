import React, { useEffect, useRef, useState } from 'react';
import {
  ExternalLink,
  Gamepad2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Save,
  X,
} from 'lucide-react';
import { ArcadeGameEntry, SavedGameProgress } from './arcadeStore';

interface ArcadeLauncherProps {
  game: ArcadeGameEntry;
  savedProgress?: SavedGameProgress;
  onSaveProgress: (gameId: string, state: Record<string, unknown>) => void;
  onClearProgress: (gameId: string) => void;
  onSessionComplete: (payload: {
    game: ArcadeGameEntry;
    score: number;
    unit: 'pts' | 'moves' | 'catches' | 'sec';
    lowerIsBetter?: boolean;
    durationSeconds: number;
  }) => void;
  onExit: () => void;
}

const MEMORY_SYMBOLS = ['🍿', '🎬', '🌸', '🎮', '🎧', '🍓', '✨', '🎀'];

interface MemoryCard {
  uid: number;
  symbol: string;
  flipped: boolean;
  matched: boolean;
}

function buildShuffledDeck(): MemoryCard[] {
  const doubled = [...MEMORY_SYMBOLS, ...MEMORY_SYMBOLS];
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled.map((symbol, idx) => ({
    uid: idx,
    symbol,
    flipped: false,
    matched: false,
  }));
}

const PLUSHIE_PRIZES = [
  { id: 'pl-1', name: 'Pastel Bunny Plush', emoji: '🐰', x: 18 },
  { id: 'pl-2', name: 'Cloud Bear Plush', emoji: '🧸', x: 38 },
  { id: 'pl-3', name: 'Starlight Pillow', emoji: '⭐', x: 58 },
  { id: 'pl-4', name: 'Sakura Boba Plush', emoji: '🧋', x: 78 },
];

export const ArcadeGameLauncher: React.FC<ArcadeLauncherProps> = ({
  game,
  savedProgress,
  onSaveProgress,
  onClearProgress,
  onSessionComplete,
  onExit,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const startedAtRef = useRef<number>(Date.now());
  const [paused, setPaused] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [gamepadConnected, setGamepadConnected] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  const engine = game.engineId;

  // ===== 1. STAR CATCHER STATE =====
  const [scLane, setScLane] = useState<number>(
    () => Number(savedProgress?.state?.scLane ?? 2)
  );
  const [scScore, setScScore] = useState<number>(
    () => Number(savedProgress?.state?.scScore ?? 0)
  );
  const [scTime, setScTime] = useState<number>(
    () => Number(savedProgress?.state?.scTime ?? 25)
  );
  const [scStars, setScStars] = useState<
    { id: number; lane: number; y: number; emoji: string }[]
  >([]);
  const [scFinished, setScFinished] = useState(false);

  // ===== 2. MEMORY MATCH STATE =====
  const [deck, setDeck] = useState<MemoryCard[]>(() => {
    const savedDeck = savedProgress?.state?.deck;
    return Array.isArray(savedDeck) && savedDeck.length === 16
      ? (savedDeck as MemoryCard[])
      : buildShuffledDeck();
  });
  const [openIndices, setOpenIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState<number>(() => Number(savedProgress?.state?.moves ?? 0));
  const [lockBoard, setLockBoard] = useState(false);
  const [memWon, setMemWon] = useState(false);

  // ===== 3. PASTEL RACER STATE =====
  const [carLane, setCarLane] = useState<0 | 1 | 2>(
    () => ((savedProgress?.state?.carLane as 0 | 1 | 2) ?? 1)
  );
  const [obstacles, setObstacles] = useState<{ id: number; lane: number; y: number }[]>([]);
  const [raceScore, setRaceScore] = useState<number>(
    () => Number(savedProgress?.state?.raceScore ?? 0)
  );
  const [raceOver, setRaceOver] = useState(false);

  // ===== 4. SAKURA RHYTHM STATE =====
  const [notes, setNotes] = useState<{ id: number; lane: number; y: number }[]>([]);
  const [rhythmScore, setRhythmScore] = useState<number>(
    () => Number(savedProgress?.state?.rhythmScore ?? 0)
  );
  const [rhythmCombo, setRhythmCombo] = useState(0);
  const [rhythmMsg, setRhythmMsg] = useState('Press D / F / J / K or tap lanes!');

  // ===== 5. HOOP STAR BASKETBALL STATE =====
  const [powerPos, setPowerPos] = useState(50);
  const [hoopScore, setHoopScore] = useState<number>(
    () => Number(savedProgress?.state?.hoopScore ?? 0)
  );
  const [hoopMsg, setHoopMsg] = useState('Click Shoot inside the pink zone!');

  // ===== 6. CLAW MACHINE STATE =====
  const [clawX, setClawX] = useState(48);
  const [clawDepth, setClawDepth] = useState(0);
  const [clawBusy, setClawBusy] = useState(false);
  const [clawCatches, setClawCatches] = useState<number>(
    () => Number(savedProgress?.state?.clawCatches ?? 0)
  );
  const [clawMsg, setClawMsg] = useState('Use Left/Right & click Drop to grab!');

  const elapsedSeconds = () => Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));

  // Fullscreen listener
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // ignore if browser blocks fullscreen
    }
  };

  // Real HTML5 Gamepad API polling when a controller is connected
  useEffect(() => {
    const onConnect = () => setGamepadConnected(true);
    const onDisconnect = () => setGamepadConnected(false);
    window.addEventListener('gamepadconnected', onConnect);
    window.addEventListener('gamepaddisconnected', onDisconnect);
    let lastMove = 0;
    let lastBtn = 0;
    const poll = window.setInterval(() => {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = Array.from(pads).find(Boolean);
      if (!pad) return;
      setGamepadConnected(true);
      if (paused) return;
      const now = Date.now();
      const axisX = pad.axes[0] ?? 0;
      const leftPressed = axisX < -0.5 || pad.buttons[14]?.pressed;
      const rightPressed = axisX > 0.5 || pad.buttons[15]?.pressed;
      const actionPressed = pad.buttons[0]?.pressed;
      if (now - lastMove > 140) {
        if (leftPressed) {
          lastMove = now;
          if (engine === 'star-catcher') setScLane((l) => Math.max(0, l - 1));
          if (engine === 'pastel-racer') setCarLane((l) => (l > 0 ? ((l - 1) as 0 | 1 | 2) : 0));
          if (engine === 'claw-machine') setClawX((x) => Math.max(12, x - 7));
        } else if (rightPressed) {
          lastMove = now;
          if (engine === 'star-catcher') setScLane((l) => Math.min(4, l + 1));
          if (engine === 'pastel-racer') setCarLane((l) => (l < 2 ? ((l + 1) as 0 | 1 | 2) : 2));
          if (engine === 'claw-machine') setClawX((x) => Math.min(88, x + 7));
        }
      }
      if (actionPressed && now - lastBtn > 250) {
        lastBtn = now;
        if (engine === 'hoop-star') shootBasketball();
        if (engine === 'claw-machine') dropClaw();
      }
    }, 60);
    return () => {
      window.clearInterval(poll);
      window.removeEventListener('gamepadconnected', onConnect);
      window.removeEventListener('gamepaddisconnected', onDisconnect);
    };
  });

  // ===== GAME LOOPS =====
  // 1. Star Catcher
  useEffect(() => {
    if (engine !== 'star-catcher' || paused || scFinished) return;
    const tick = window.setInterval(() => {
      setScStars((prev) => {
        const next: typeof prev = [];
        for (const s of prev) {
          const ny = s.y + 11;
          if (ny >= 82 && ny <= 96 && s.lane === scLane) {
            setScScore((sc) => sc + (s.emoji === '💖' ? 2 : 1));
            continue;
          }
          if (ny < 100) next.push({ ...s, y: ny });
        }
        if (Math.random() < 0.55) {
          next.push({
            id: Date.now() + Math.random(),
            lane: Math.floor(Math.random() * 5),
            y: 0,
            emoji: Math.random() < 0.25 ? '💖' : '⭐',
          });
        }
        return next;
      });
    }, 180);

    const timer = window.setInterval(() => {
      setScTime((t) => {
        if (t <= 1) {
          setScFinished(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(tick);
      window.clearInterval(timer);
    };
  }, [engine, paused, scFinished, scLane]);

  // Record Star Catcher completion
  useEffect(() => {
    if (engine === 'star-catcher' && scFinished) {
      onClearProgress(game.id);
      onSessionComplete({
        game,
        score: scScore,
        unit: 'pts',
        durationSeconds: elapsedSeconds(),
      });
    }
  }, [scFinished]);

  // 3. Pastel Racer
  useEffect(() => {
    if (engine !== 'pastel-racer' || paused || raceOver) return;
    let tickCount = 0;
    const id = window.setInterval(() => {
      tickCount += 1;
      setRaceScore((s) => s + 1);
      setObstacles((prev) => {
        const moved = prev.map((o) => ({ ...o, y: o.y + 9 })).filter((o) => o.y < 105);
        if (tickCount % 7 === 0) {
          moved.push({ id: Date.now() + tickCount, lane: Math.floor(Math.random() * 3), y: -5 });
        }
        return moved;
      });
    }, 110);
    return () => window.clearInterval(id);
  }, [engine, paused, raceOver]);

  useEffect(() => {
    if (engine !== 'pastel-racer' || paused || raceOver) return;
    const hit = obstacles.some((o) => o.lane === carLane && o.y >= 74 && o.y <= 92);
    if (hit) {
      setRaceOver(true);
      onClearProgress(game.id);
      onSessionComplete({
        game,
        score: raceScore,
        unit: 'pts',
        durationSeconds: elapsedSeconds(),
      });
    }
  }, [obstacles, carLane, engine, paused, raceOver]);

  // 4. Rhythm Loop
  useEffect(() => {
    if (engine !== 'sakura-rhythm' || paused) return;
    let t = 0;
    const id = window.setInterval(() => {
      t += 1;
      setNotes((prev) => {
        const moved = prev.map((n) => ({ ...n, y: n.y + 8 })).filter((n) => n.y < 104);
        if (t % 5 === 0) {
          moved.push({ id: Date.now() + t, lane: Math.floor(Math.random() * 4), y: 0 });
        }
        return moved;
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [engine, paused]);

  // 5. Basketball Power Bar
  useEffect(() => {
    if (engine !== 'hoop-star' || paused) return;
    let dir = 1;
    const id = window.setInterval(() => {
      setPowerPos((p) => {
        const next = p + dir * 5.5;
        if (next >= 96) {
          dir = -1;
          return 96;
        }
        if (next <= 4) {
          dir = 1;
          return 4;
        }
        return next;
      });
    }, 45);
    return () => window.clearInterval(id);
  }, [engine, paused]);

  const hitRhythmLane = (lane: number) => {
    if (paused) return;
    const match = notes.find((n) => n.lane === lane && n.y >= 68 && n.y <= 96);
    if (match) {
      setNotes((prev) => prev.filter((n) => n.id !== match.id));
      setRhythmScore((s) => s + 100);
      setRhythmCombo((c) => c + 1);
      setRhythmMsg('PERFECT BEAT! ✨ +100');
    } else {
      setRhythmCombo(0);
      setRhythmMsg('Keep the rhythm! 🎵');
    }
  };

  const shootBasketball = () => {
    if (paused) return;
    if (powerPos >= 38 && powerPos <= 62) {
      setHoopScore((s) => s + 2);
      setHoopMsg('SWISH!! 🏀 +2 Points!');
    } else if (powerPos >= 26 && powerPos <= 74) {
      setHoopScore((s) => s + 1);
      setHoopMsg('Bank shot — IN! 🏀 +1 Point!');
    } else {
      setHoopMsg('Rim bounce — aim for the pink sweet spot 🏀');
    }
  };

  const dropClaw = () => {
    if (paused || clawBusy) return;
    setClawBusy(true);
    setClawDepth(72);
    window.setTimeout(() => {
      const caught = PLUSHIE_PRIZES.find((p) => Math.abs(p.x - clawX) < 11);
      setClawDepth(0);
      setClawBusy(false);
      if (caught) {
        setClawCatches((c) => c + 1);
        setClawMsg(`🎉 Caught ${caught.emoji} ${caught.name}!`);
      } else {
        setClawMsg('So close! Line up over a plushie & drop again ♡');
      }
    }, 700);
  };

  const handleCardFlip = (idx: number) => {
    if (paused || lockBoard || memWon) return;
    const card = deck[idx];
    if (!card || card.flipped || card.matched) return;

    const updated = deck.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
    const nextOpen = [...openIndices, idx];
    setDeck(updated);
    setOpenIndices(nextOpen);

    if (nextOpen.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      const [firstIdx, secondIdx] = nextOpen;
      if (updated[firstIdx].symbol === updated[secondIdx].symbol) {
        const matchedDeck = updated.map((c, i) =>
          i === firstIdx || i === secondIdx ? { ...c, matched: true } : c
        );
        setDeck(matchedDeck);
        setOpenIndices([]);
        if (matchedDeck.every((c) => c.matched)) {
          setMemWon(true);
          onClearProgress(game.id);
          onSessionComplete({
            game,
            score: nextMoves,
            unit: 'moves',
            lowerIsBetter: true,
            durationSeconds: elapsedSeconds(),
          });
        }
      } else {
        setLockBoard(true);
        window.setTimeout(() => {
          setDeck((prev) =>
            prev.map((c, i) =>
              i === firstIdx || i === secondIdx ? { ...c, flipped: false } : c
            )
          );
          setOpenIndices([]);
          setLockBoard(false);
        }, 600);
      }
    }
  };

  // Keyboard Controls
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'p') {
        setPaused((p) => !p);
        return;
      }
      if (paused) return;
      if (engine === 'star-catcher') {
        if (k === 'arrowleft' || k === 'a') setScLane((l) => Math.max(0, l - 1));
        if (k === 'arrowright' || k === 'd') setScLane((l) => Math.min(4, l + 1));
        if (k === ' ') {
          e.preventDefault();
          setPaused((p) => !p);
        }
      } else if (engine === 'pastel-racer') {
        if (k === 'arrowleft' || k === 'a') setCarLane((l) => (l > 0 ? ((l - 1) as 0 | 1 | 2) : 0));
        if (k === 'arrowright' || k === 'd') setCarLane((l) => (l < 2 ? ((l + 1) as 0 | 1 | 2) : 2));
        if (k === ' ') {
          e.preventDefault();
          setPaused((p) => !p);
        }
      } else if (engine === 'sakura-rhythm') {
        if (k === 'd') hitRhythmLane(0);
        if (k === 'f') hitRhythmLane(1);
        if (k === 'j') hitRhythmLane(2);
        if (k === 'k') hitRhythmLane(3);
      } else if (engine === 'hoop-star') {
        if (k === ' ') {
          e.preventDefault();
          shootBasketball();
        }
      } else if (engine === 'claw-machine') {
        if (k === 'arrowleft' || k === 'a') setClawX((x) => Math.max(12, x - 7));
        if (k === 'arrowright' || k === 'd') setClawX((x) => Math.min(88, x + 7));
        if (k === ' ') {
          e.preventDefault();
          dropClaw();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleSaveCurrentProgress = () => {
    if (engine === 'star-catcher') {
      onSaveProgress(game.id, { scLane, scScore, scTime });
    } else if (engine === 'memory-match') {
      onSaveProgress(game.id, { deck, moves });
    } else if (engine === 'pastel-racer') {
      onSaveProgress(game.id, { carLane, raceScore });
    } else if (engine === 'sakura-rhythm') {
      onSaveProgress(game.id, { rhythmScore });
    } else if (engine === 'hoop-star') {
      onSaveProgress(game.id, { hoopScore });
    } else if (engine === 'claw-machine') {
      onSaveProgress(game.id, { clawCatches });
    } else {
      return;
    }
    setSaveFeedback('Progress saved! ✓');
    window.setTimeout(() => setSaveFeedback(null), 1800);
  };

  const handleExitAndRecord = () => {
    // For endless / custom modes, record genuine score & duration on exit if played!
    if (engine === 'sakura-rhythm' && rhythmScore > 0) {
      onSessionComplete({ game, score: rhythmScore, unit: 'pts', durationSeconds: elapsedSeconds() });
    } else if (engine === 'hoop-star' && hoopScore > 0) {
      onSessionComplete({ game, score: hoopScore, unit: 'pts', durationSeconds: elapsedSeconds() });
    } else if (engine === 'claw-machine' && clawCatches > 0) {
      onSessionComplete({ game, score: clawCatches, unit: 'catches', durationSeconds: elapsedSeconds() });
    } else if (game.sourceType === 'custom-web' && elapsedSeconds() >= 2) {
      onSessionComplete({ game, score: elapsedSeconds(), unit: 'sec', durationSeconds: elapsedSeconds() });
    }
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    }
    onExit();
  };

  return (
    <div
      ref={containerRef}
      className="rounded-3xl bg-gradient-to-br from-[#1A1F3F] via-[#24204E] to-[#1A2B4F] border-2 border-[#FF9FCB]/70 overflow-hidden flex flex-col text-white shadow-2xl"
    >
      {/* Launcher Top Bar */}
      <div className="px-4 py-3 bg-[#131733]/90 border-b border-white/15 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-lg">{game.icon}</span>
          <div className="min-w-0">
            <h3 className="font-pixel text-xs text-[#FFE6F2] truncate">{game.title}</h3>
            <p className="text-[10px] text-[#A8D8FF] truncate">
              {game.controlsHint}
              {gamepadConnected ? ' · 🎮 Controller Connected' : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {saveFeedback && (
            <span className="px-2 py-1 rounded-lg bg-[#7CE0B8]/25 text-[#7CE0B8] text-[10px] font-bold">
              {saveFeedback}
            </span>
          )}
          {game.sourceType === 'built-in' && (
            <>
              <button
                type="button"
                onClick={handleSaveCurrentProgress}
                className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[10px] font-bold flex items-center gap-1"
                title="Save current game progress"
              >
                <Save className="w-3.5 h-3.5 text-[#7CE0B8]" /> Save Progress
              </button>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[10px] font-bold flex items-center gap-1"
              >
                {paused ? <Play className="w-3.5 h-3.5 text-[#7CE0B8]" /> : <Pause className="w-3.5 h-3.5 text-[#FDE047]" />}
                {paused ? 'Resume' : 'Pause'}
              </button>
            </>
          )}
          <button
            type="button"
            onClick={toggleFullscreen}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={handleExitAndRecord}
            className="px-3 py-1.5 rounded-xl bg-[#FF6FAD] hover:bg-[#F0559B] text-white font-bold text-[10px] flex items-center gap-1"
          >
            <X className="w-3.5 h-3.5" /> Exit Game
          </button>
        </div>
      </div>

      {/* Play Area */}
      <div className="p-4 sm:p-5 relative flex-1 flex flex-col justify-center">
        {paused && (
          <div className="absolute inset-0 z-20 bg-[#0E132B]/80 backdrop-blur-sm flex flex-col items-center justify-center gap-3 text-center p-4">
            <Gamepad2 className="w-10 h-10 text-[#FF9FCB]" />
            <p className="font-pixel text-sm text-[#FFE6F2]">GAME PAUSED</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPaused(false)}
                className="px-4 py-2 rounded-xl bg-[#FF6FAD] text-white font-bold text-xs flex items-center gap-1"
              >
                <Play className="w-3.5 h-3.5" /> Resume
              </button>
              <button
                type="button"
                onClick={handleSaveCurrentProgress}
                className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 font-bold text-xs flex items-center gap-1"
              >
                <Save className="w-3.5 h-3.5" /> Save Progress
              </button>
              <button
                type="button"
                onClick={handleExitAndRecord}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 font-bold text-xs"
              >
                Exit
              </button>
            </div>
          </div>
        )}

        {/* 1. STAR CATCHER */}
        {engine === 'star-catcher' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between font-pixel text-xs">
              <span className="text-[#FDE047]">SCORE: {scScore}</span>
              <span className="text-[#A8D8FF]">TIME: {scTime}s</span>
            </div>
            <div className="relative h-64 rounded-2xl bg-gradient-to-b from-[#0E132B] via-[#1C214A] to-[#271F4D] border border-white/15 overflow-hidden">
              <div className="absolute inset-0 grid grid-cols-5">
                {[0, 1, 2, 3, 4].map((lane) => (
                  <button
                    key={lane}
                    type="button"
                    onClick={() => !paused && setScLane(lane)}
                    className={`h-full border-r border-white/5 ${
                      scLane === lane ? 'bg-white/5' : ''
                    }`}
                  />
                ))}
              </div>
              {scStars.map((s) => (
                <span
                  key={s.id}
                  className="pointer-events-none absolute text-xl -translate-x-1/2"
                  style={{ left: `${s.lane * 20 + 10}%`, top: `${s.y}%` }}
                >
                  {s.emoji}
                </span>
              ))}
              <div
                className="pointer-events-none absolute bottom-2 -translate-x-1/2 px-3 py-1 rounded-xl bg-[#FF9FCB] text-[#141830] font-bold text-sm transition-all duration-100"
                style={{ left: `${scLane * 20 + 10}%` }}
              >
                🧺
              </div>
              {scFinished && (
                <div className="absolute inset-0 bg-[#0E132B]/80 flex flex-col items-center justify-center gap-2">
                  <p className="font-pixel text-sm text-[#FFE6F2]">
                    TIME&apos;S UP! SCORE: {scScore} ⭐
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setScScore(0);
                      setScTime(25);
                      setScStars([]);
                      setScLane(2);
                      setScFinished(false);
                      startedAtRef.current = Date.now();
                    }}
                    className="px-4 py-2 rounded-xl bg-[#FF6FAD] font-bold text-xs flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Play Again
                  </button>
                </div>
              )}
            </div>
            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setScLane((l) => Math.max(0, l - 1))}
                className="px-6 py-2 rounded-xl bg-white/15 hover:bg-white/25 font-bold text-xs"
              >
                ◀ Left
              </button>
              <button
                type="button"
                onClick={() => setScLane((l) => Math.min(4, l + 1))}
                className="px-6 py-2 rounded-xl bg-white/15 hover:bg-white/25 font-bold text-xs"
              >
                Right ▶
              </button>
            </div>
          </div>
        )}

        {/* 2. MEMORY MATCH */}
        {engine === 'memory-match' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between font-pixel text-xs">
              <span className="text-[#A8D8FF]">
                MOVES: {moves} · PAIRS: {deck.filter((c) => c.matched).length / 2}/8
              </span>
              <button
                type="button"
                onClick={() => {
                  setDeck(buildShuffledDeck());
                  setOpenIndices([]);
                  setMoves(0);
                  setMemWon(false);
                  startedAtRef.current = Date.now();
                }}
                className="px-3 py-1 rounded-xl bg-white/15 text-[10px] font-bold flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Restart
              </button>
            </div>
            {memWon && (
              <div className="p-3 rounded-2xl bg-[#7CE0B8]/20 border border-[#7CE0B8] text-center font-pixel text-xs text-[#7CE0B8]">
                🎉 CLEARED IN {moves} MOVES! SCORE RECORDED!
              </div>
            )}
            <div className="grid grid-cols-4 gap-2.5 max-w-sm mx-auto">
              {deck.map((card, idx) => (
                <button
                  key={card.uid}
                  type="button"
                  onClick={() => handleCardFlip(idx)}
                  className={`aspect-square rounded-2xl text-2xl font-bold flex items-center justify-center border-2 transition ${
                    card.matched
                      ? 'bg-[#7CE0B8]/25 border-[#7CE0B8]'
                      : card.flipped
                      ? 'bg-[#FF9FCB]/30 border-[#FF9FCB]'
                      : 'bg-[#222952] border-[#CDBBFF]/40 hover:border-[#A8D8FF]'
                  }`}
                >
                  {card.flipped || card.matched ? card.symbol : '♡'}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 3. PASTEL RACER */}
        {engine === 'pastel-racer' && (
          <div className="space-y-3">
            <div className="flex justify-between font-pixel text-xs">
              <span className="text-[#A8D8FF]">PASTEL STREET RACER</span>
              <span className="text-[#FFD166]">SCORE: {raceScore}</span>
            </div>
            <div className="relative h-64 rounded-2xl bg-[#141936] border-2 border-[#75BDF5] overflow-hidden">
              <div className="absolute inset-0 grid grid-cols-3 divide-x divide-dashed divide-white/20" />
              {obstacles.map((o) => (
                <div
                  key={o.id}
                  className="absolute w-10 h-10 -ml-5 flex items-center justify-center text-2xl"
                  style={{ left: `${o.lane * 33.3 + 16.6}%`, top: `${o.y}%` }}
                >
                  🚧
                </div>
              ))}
              <div
                className="absolute bottom-3 w-12 h-12 -ml-6 flex items-center justify-center text-3xl transition-all duration-100"
                style={{ left: `${carLane * 33.3 + 16.6}%` }}
              >
                🏎️
              </div>
              {raceOver && (
                <div className="absolute inset-0 bg-black/75 flex flex-col items-center justify-center gap-2">
                  <p className="font-pixel text-sm text-[#FF9FCB]">FINAL SCORE: {raceScore}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setObstacles([]);
                      setRaceScore(0);
                      setCarLane(1);
                      setRaceOver(false);
                      startedAtRef.current = Date.now();
                    }}
                    className="px-4 py-2 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[10px] flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Race Again
                  </button>
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCarLane((l) => (l > 0 ? ((l - 1) as 0 | 1 | 2) : 0))}
                className="py-2 rounded-xl bg-white/15 font-pixel text-xs"
              >
                ◀ LEFT
              </button>
              <button
                type="button"
                onClick={() => setCarLane((l) => (l < 2 ? ((l + 1) as 0 | 1 | 2) : 2))}
                className="py-2 rounded-xl bg-white/15 font-pixel text-xs"
              >
                RIGHT ▶
              </button>
            </div>
          </div>
        )}

        {/* 4. SAKURA RHYTHM */}
        {engine === 'sakura-rhythm' && (
          <div className="space-y-3">
            <div className="flex justify-between font-pixel text-xs">
              <span className="text-[#FF9FCB]">{rhythmMsg}</span>
              <span className="text-[#FFD166]">
                SCORE: {rhythmScore} · {rhythmCombo}×
              </span>
            </div>
            <div className="relative h-60 rounded-2xl bg-[#161834] border-2 border-[#CDBBFF] overflow-hidden">
              <div className="absolute inset-x-0 bottom-5 h-9 bg-[#FF6FAD]/25 border-y-2 border-[#FF9FCB]" />
              {notes.map((n) => (
                <div
                  key={n.id}
                  className="absolute w-10 h-6 -ml-5 rounded-full bg-gradient-to-r from-[#FF9FCB] to-[#A8D8FF] border border-white flex items-center justify-center text-xs"
                  style={{ left: `${n.lane * 25 + 12.5}%`, top: `${n.y}%` }}
                >
                  ★
                </div>
              ))}
            </div>
            <div className="grid grid-cols-4 gap-2">
              {['D', 'F', 'J', 'K'].map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => hitRhythmLane(idx)}
                  className="py-2.5 rounded-xl bg-[#FF6FAD] hover:brightness-110 font-pixel text-xs"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 5. HOOP STAR BASKETBALL */}
        {engine === 'hoop-star' && (
          <div className="space-y-4">
            <div className="flex justify-between font-pixel text-xs">
              <span className="text-[#A8D8FF]">{hoopMsg}</span>
              <span className="text-[#FFD166]">POINTS: {hoopScore}</span>
            </div>
            <div className="h-44 rounded-2xl bg-[#161C3D] border-2 border-[#FFD166] flex flex-col items-center justify-center gap-4 p-5">
              <div className="text-5xl">🏀 🥅</div>
              <div className="w-full max-w-md h-5 rounded-full bg-white/15 relative overflow-hidden">
                <div
                  className="absolute top-0 bottom-0 bg-[#FF6FAD]/65"
                  style={{ left: '38%', width: '24%' }}
                />
                <div
                  className="absolute top-0 bottom-0 w-3 rounded-full bg-[#FFD166] -ml-1.5"
                  style={{ left: `${powerPos}%` }}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={shootBasketball}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] font-pixel text-xs"
            >
              🏀 SHOOT (SPACE)
            </button>
          </div>
        )}

        {/* 6. CLAW MACHINE */}
        {engine === 'claw-machine' && (
          <div className="space-y-3">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-[#FFE082]">{clawMsg}</span>
              <span className="text-[#7CE0B8] font-pixel">CATCHES: {clawCatches}</span>
            </div>
            <div className="relative h-60 rounded-2xl bg-[#232954] border-2 border-[#FF9FCB] overflow-hidden">
              <div
                className="absolute top-0 w-1 bg-[#E8C58E] transition-all duration-300"
                style={{ left: `${clawX}%`, height: `${18 + clawDepth}%` }}
              />
              <div
                className="absolute -ml-4 text-2xl transition-all duration-300"
                style={{ left: `${clawX}%`, top: `${14 + clawDepth}%` }}
              >
                🪝
              </div>
              {PLUSHIE_PRIZES.map((p) => (
                <div
                  key={p.id}
                  className="absolute bottom-3 -ml-5 text-3xl"
                  style={{ left: `${p.x}%` }}
                  title={p.name}
                >
                  {p.emoji}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setClawX((x) => Math.max(12, x - 8))}
                className="py-2.5 rounded-xl bg-white/15 font-pixel text-[10px]"
              >
                ◀ LEFT
              </button>
              <button
                type="button"
                onClick={dropClaw}
                disabled={clawBusy}
                className="py-2.5 rounded-xl bg-[#FF6FAD] font-pixel text-[10px]"
              >
                DROP CLAW (SPACE)
              </button>
              <button
                type="button"
                onClick={() => setClawX((x) => Math.min(88, x + 8))}
                className="py-2.5 rounded-xl bg-white/15 font-pixel text-[10px]"
              >
                RIGHT ▶
              </button>
            </div>
          </div>
        )}

        {/* CUSTOM WEB GAME LAUNCHER */}
        {game.sourceType === 'custom-web' && (
          <div className="space-y-3">
            {game.customUrl ? (
              <>
                <div className="flex items-center justify-between text-[11px] bg-white/10 px-3 py-2 rounded-xl">
                  <span className="truncate opacity-80">{game.customUrl}</span>
                  <a
                    href={game.customUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1 rounded-lg bg-[#FF6FAD] text-white font-bold flex items-center gap-1 shrink-0"
                  >
                    Open in New Tab <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <iframe
                  src={game.customUrl}
                  title={game.title}
                  sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-forms"
                  className="w-full h-80 rounded-2xl bg-white border border-white/20"
                />
                <p className="text-[10px] text-[#D9EEFF]/75 text-center">
                  If the host site blocks embedded frames (`X-Frame-Options`), use &quot;Open in New Tab&quot; above.
                </p>
              </>
            ) : (
              <div className="py-12 text-center text-xs text-[#D9EEFF]">
                This custom library entry has no web URL configured. Edit or launch it externally!
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
