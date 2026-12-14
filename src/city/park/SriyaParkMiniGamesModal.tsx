import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Award, Compass, MapPin, RotateCcw, Sparkles, X } from 'lucide-react';
import {
  ParkZoneDef,
  SRIYA_PARK_GAMES,
  SRIYA_PARK_ZONES,
  SriyaParkGameId,
  SriyaParkPersistedState,
} from './sriyaParkData';

interface SriyaParkMiniGamesModalProps {
  initialGameId: SriyaParkGameId | null;
  state: SriyaParkPersistedState;
  onRecordScore: (gameId: SriyaParkGameId, score: number, label?: string) => void;
  onSnapRidePhoto: (rideName: string, caption: string) => void;
  onClose: () => void;
}

export const SriyaParkMiniGamesModal: React.FC<SriyaParkMiniGamesModalProps> = ({
  initialGameId,
  state,
  onRecordScore,
  onSnapRidePhoto,
  onClose,
}) => {
  const [activeGame, setActiveGame] = useState<SriyaParkGameId | null>(initialGameId);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1B2144]/70 backdrop-blur-sm flex items-center justify-center p-3"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[92vh] rounded-3xl bg-gradient-to-br from-[#FFFDF9] via-[#FFF4F8] to-[#F1F8FF] border-2 border-[#DFC088] shadow-2xl overflow-hidden flex flex-col text-[#263052]"
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FFE5F1] via-[#FFF8EC] to-[#E6F4FF] border-b border-[#DFC088]/60 flex items-center justify-between gap-2">
          <div>
            <h2 className="font-pixel text-xs sm:text-sm text-[#263052]">
              🎡 SRIYA PARK ♡ · {activeGame ? SRIYA_PARK_GAMES.find((g) => g.id === activeGame)?.title.toUpperCase() : 'ALL 10 FREE GAMES & RIDES'}
            </h2>
            <p className="text-[11px] text-[#5B6488]">
              100% Free Unlimited Play · Completed {state.completedGames.length}/{SRIYA_PARK_GAMES.length} Activities
            </p>
          </div>
          <div className="flex items-center gap-2">
            {activeGame && (
              <button
                type="button"
                onClick={() => setActiveGame(null)}
                className="px-3 py-1.5 rounded-xl bg-white border border-[#DFC088] font-pixel text-[8px] text-[#263052]"
              >
                ALL GAMES
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Park Games"
              className="p-2 rounded-xl bg-white border border-[#F2C7DB]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1">
          {!activeGame ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {SRIYA_PARK_GAMES.map((g) => {
                const best = state.bestScores[g.id];
                const done = state.completedGames.includes(g.id);
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setActiveGame(g.id)}
                    className="p-3.5 rounded-2xl bg-white border-2 border-[#EFE0EC] hover:border-[#FF6FAD] text-left flex flex-col justify-between gap-2.5 shadow-sm transition"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-2xl">{g.icon}</span>
                        <span
                          className="px-2 py-0.5 rounded-full text-[9px] font-bold text-white"
                          style={{ backgroundColor: g.accent }}
                        >
                          {g.category} · FREE
                        </span>
                      </div>
                      <p className="font-bold text-sm mt-1.5">{g.title}</p>
                      <p className="text-[11px] text-[#5B6488] mt-0.5 leading-snug">{g.description}</p>
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-bold pt-1.5 border-t border-[#F6EBF3]">
                      <span className={done ? 'text-[#2F855A]' : 'text-[#8E6DE0]'}>
                        {best !== undefined ? `Personal Best: ${best}` : 'Not played yet'}
                      </span>
                      <span className="font-pixel text-[8px] text-[#FF6FAD]">PLAY ▶</span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <ParkGameStage
              gameId={activeGame}
              bestScore={state.bestScores[activeGame]}
              petName={state.petName}
              petKind={state.petCompanion}
              onFinish={(score, note) => onRecordScore(activeGame, score, note)}
              onSnapRidePhoto={onSnapRidePhoto}
            />
          )}
        </div>
      </div>
    </div>
  );
};

/* ==================== ALL 10 PLAYABLE MINI-GAMES & RIDES ==================== */
const ParkGameStage: React.FC<{
  gameId: SriyaParkGameId;
  bestScore?: number;
  petName: string;
  petKind: 'puppy' | 'kitty';
  onFinish: (score: number, note?: string) => void;
  onSnapRidePhoto: (rideName: string, caption: string) => void;
}> = ({ gameId, bestScore, petName, petKind, onFinish, onSnapRidePhoto }) => {
  switch (gameId) {
    case 'ring-toss':
      return <RingTossGame bestScore={bestScore} onFinish={onFinish} />;
    case 'balloon-pop':
      return <BalloonPopGame bestScore={bestScore} onFinish={onFinish} />;
    case 'catch-butterflies':
      return <CatchButterfliesGame bestScore={bestScore} onFinish={onFinish} />;
    case 'mini-bowling':
      return <MiniBowlingGame bestScore={bestScore} onFinish={onFinish} />;
    case 'memory-match':
      return <ParkMemoryMatchGame bestScore={bestScore} onFinish={onFinish} />;
    case 'water-flowers':
      return <WaterFlowersGame bestScore={bestScore} onFinish={onFinish} />;
    case 'hidden-hearts':
      return <HiddenHeartsGame bestScore={bestScore} onFinish={onFinish} />;
    case 'pet-fetch':
      return <PetFetchGame bestScore={bestScore} petName={petName} petKind={petKind} onFinish={onFinish} />;
    case 'ferris-wheel':
      return <FerrisWheelRide onFinish={onFinish} onSnapRidePhoto={onSnapRidePhoto} />;
    case 'carousel-ride':
      return <CarouselRide onFinish={onFinish} onSnapRidePhoto={onSnapRidePhoto} />;
  }
};

/* 1. RING TOSS */
const RingTossGame: React.FC<{ bestScore?: number; onFinish: (s: number, note?: string) => void }> = ({ bestScore, onFinish }) => {
  const [ringsLeft, setRingsLeft] = useState(8);
  const [score, setScore] = useState(0);
  const [aimX, setAimX] = useState(50);
  const [lastMsg, setLastMsg] = useState('Click TOSS RING when the pastel ring aligns with a glowing peg!');
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (done) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      setAimX(50 + Math.sin(t * 2.4) * 38);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [done]);

  const pegs = [20, 50, 80];
  const toss = () => {
    if (done || ringsLeft <= 0) return;
    const minDist = Math.min(...pegs.map((p) => Math.abs(p - aimX)));
    const pts = minDist < 6 ? 30 : minDist < 12 ? 15 : 0;
    const nextScore = score + pts;
    const nextLeft = ringsLeft - 1;
    setScore(nextScore);
    setRingsLeft(nextLeft);
    setLastMsg(pts === 30 ? 'Bullseye Ringer! +30 pts ✨' : pts === 15 ? 'Nice Rim Catch! +15 pts 🌸' : 'So close! Try timing the center peg!');
    if (nextLeft === 0) {
      setDone(true);
      onFinish(nextScore, `Scored ${nextScore} in Pastel Ring Toss!`);
    }
  };

  const reset = () => {
    setRingsLeft(8);
    setScore(0);
    setDone(false);
    setLastMsg('Click TOSS RING when the pastel ring aligns with a glowing peg!');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
        <span>Rings Left: <strong className="text-[#FF6FAD]">{ringsLeft}</strong></span>
        <span>Score: <strong className="text-[#58C482]">{score}</strong></span>
        <span>Personal Best: <strong>{bestScore ?? 0}</strong></span>
      </div>
      <div className="relative h-56 rounded-3xl bg-gradient-to-b from-[#E6F4FF] via-[#FFF6FA] to-[#F3EAFF] border-2 border-[#DFC088] overflow-hidden flex flex-col justify-between p-5">
        <div className="relative h-24 w-full">
          {pegs.map((px, i) => (
            <div key={px} style={{ left: `${px}%` }} className="absolute top-6 -translate-x-1/2 flex flex-col items-center">
              <div className="w-5 h-16 rounded-full border-2 border-[#263052] shadow-md" style={{ backgroundColor: ['#FF6FAD', '#FFD166', '#75BDF5'][i] }} />
              <div className="w-12 h-3 rounded-full bg-[#DFC088] -mt-1" />
            </div>
          ))}
        </div>
        <div className="relative h-14 w-full">
          <div
            style={{ left: `${aimX}%` }}
            className="absolute top-1 -translate-x-1/2 w-14 h-7 rounded-full border-4 border-[#FF6FAD] bg-[#FFE6F2]/50 shadow-md"
          />
        </div>
      </div>
      <p className="text-center text-xs font-bold text-[#5B6488]">{lastMsg}</p>
      <div className="flex justify-center gap-3">
        {!done ? (
          <button type="button" onClick={toss} className="px-6 py-2.5 rounded-2xl bg-[#FF6FAD] text-white font-pixel text-xs shadow-lg">
            ⭕ TOSS RING
          </button>
        ) : (
          <button type="button" onClick={reset} className="px-6 py-2.5 rounded-2xl bg-[#58C482] text-white font-pixel text-xs flex items-center gap-2">
            <RotateCcw className="w-4 h-4" /> PLAY AGAIN
          </button>
        )}
      </div>
    </div>
  );
};

/* 2. BALLOON POPPING */
const BalloonPopGame: React.FC<{ bestScore?: number; onFinish: (s: number, note?: string) => void }> = ({ bestScore, onFinish }) => {
  const [timeLeft, setTimeLeft] = useState(20);
  const [score, setScore] = useState(0);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [balloons, setBalloons] = useState<{ id: number; x: number; y: number; color: string; pts: number }[]>([]);
  const scoreRef = useRef(0);
  scoreRef.current = score;

  const start = () => {
    setScore(0);
    setTimeLeft(20);
    setFinished(false);
    setRunning(true);
    setBalloons(
      Array.from({ length: 7 }, (_, i) => ({
        id: Date.now() + i,
        x: 12 + Math.random() * 76,
        y: 16 + Math.random() * 68,
        color: ['#FF6FAD', '#75BDF5', '#CDBBFF', '#FFE082', '#7CE0B8'][i % 5],
        pts: i % 4 === 0 ? 20 : 10,
      }))
    );
  };

  useEffect(() => {
    if (!running) return;
    const tId = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setFinished(true);
          onFinish(scoreRef.current, `Popped balloons for ${scoreRef.current} pts!`);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    const moveId = window.setInterval(() => {
      setBalloons((prev) =>
        prev.map((b) => ({
          ...b,
          y: b.y < 10 ? 84 : b.y - 3.2,
          x: Math.max(8, Math.min(92, b.x + (Math.random() - 0.5) * 4)),
        }))
      );
    }, 180);
    return () => {
      clearInterval(tId);
      clearInterval(moveId);
    };
  }, [running, onFinish]);

  const pop = (id: number, pts: number) => {
    if (!running) return;
    setScore((s) => s + pts);
    setBalloons((prev) => [
      ...prev.filter((b) => b.id !== id),
      {
        id: Date.now() + Math.random(),
        x: 10 + Math.random() * 80,
        y: 82,
        color: ['#FF6FAD', '#75BDF5', '#CDBBFF', '#FFE082', '#7CE0B8'][Math.floor(Math.random() * 5)],
        pts: Math.random() > 0.75 ? 20 : 10,
      },
    ]);
  };

  return (
    <div className="space-y-3">
      <div className="flex justify-between text-xs font-bold">
        <span>Time: <strong className="text-[#FF6FAD]">{timeLeft}s</strong></span>
        <span>Score: <strong className="text-[#58C482]">{score}</strong></span>
        <span>Best: <strong>{bestScore ?? 0}</strong></span>
      </div>
      <div className="relative h-64 rounded-3xl bg-gradient-to-b from-[#D9EEFF] via-[#FFF4F8] to-[#FFFDF9] border-2 border-[#75BDF5] overflow-hidden">
        {!running && !finished && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <p className="text-sm font-bold">Click or tap pastel balloons to pop them! Gold balloons = +20 pts 🎈</p>
            <button type="button" onClick={start} className="px-6 py-2.5 rounded-2xl bg-[#5BA4E6] text-white font-pixel text-xs">
              START BALLOON POP
            </button>
          </div>
        )}
        {finished && (
          <div className="absolute inset-0 bg-white/85 flex flex-col items-center justify-center gap-3">
            <p className="font-pixel text-sm text-[#FF6FAD]">🎉 CARNIVAL ROUND COMPLETE!</p>
            <p className="text-sm font-bold">Final Score: {score} pts</p>
            <button type="button" onClick={start} className="px-5 py-2 rounded-2xl bg-[#58C482] text-white font-pixel text-xs">
              PLAY AGAIN
            </button>
          </div>
        )}
        {running &&
          balloons.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => pop(b.id, b.pts)}
              style={{ left: `${b.x}%`, top: `${b.y}%`, backgroundColor: b.color }}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-12 h-14 rounded-full border-2 border-[#263052] shadow-md flex items-center justify-center text-xs font-bold text-[#263052] hover:scale-110 transition-transform"
            >
              +{b.pts}
            </button>
          ))}
      </div>
    </div>
  );
};

/* 3. CATCH THE BUTTERFLIES */
const CatchButterfliesGame: React.FC<{ bestScore?: number; onFinish: (s: number, note?: string) => void }> = ({ bestScore, onFinish }) => {
  const [caught, setCaught] = useState(0);
  const [timeLeft, setTimeLeft] = useState(18);
  const [active, setActive] = useState(false);
  const [done, setDone] = useState(false);
  const [flies, setFlies] = useState<{ id: number; x: number; y: number; emoji: string }[]>([]);
  const caughtRef = useRef(0);
  caughtRef.current = caught;

  const start = () => {
    setCaught(0);
    setTimeLeft(18);
    setDone(false);
    setActive(true);
    setFlies(
      Array.from({ length: 6 }, (_, i) => ({
        id: i + 1,
        x: 15 + Math.random() * 70,
        y: 18 + Math.random() * 64,
        emoji: i % 2 === 0 ? '🦋' : '✨',
      }))
    );
  };

  useEffect(() => {
    if (!active) return;
    const t = window.setInterval(() => {
      setTimeLeft((p) => {
        if (p <= 1) {
          setActive(false);
          setDone(true);
          onFinish(caughtRef.current * 10, `Caught ${caughtRef.current} pastel butterflies!`);
          return 0;
        }
        return p - 1;
      });
    }, 1000);
    const m = window.setInterval(() => {
      setFlies((prev) =>
        prev.map((f) => ({
          ...f,
          x: Math.max(10, Math.min(90, f.x + (Math.random() - 0.5) * 18)),
          y: Math.max(14, Math.min(84, f.y + (Math.random() - 0.5) * 18)),
        }))
      );
    }, 420);
    return () => {
      clearInterval(t);
      clearInterval(m);
    };
  }, [active, onFinish]);

  const catchOne = (id: number) => {
    if (!active) return;
    setCaught((c) => c + 1);
    setFlies((prev) =>
      prev.map((f) => (f.id === id ? { ...f, x: 12 + Math.random() * 76, y: 16 + Math.random() * 68 } : f))
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex justify-between text-xs font-bold">
        <span>Time: <strong className="text-[#8E6DE0]">{timeLeft}s</strong></span>
        <span>Caught: <strong className="text-[#58C482]">{caught} ({caught * 10} pts)</strong></span>
        <span>Best: <strong>{bestScore ?? 0}</strong></span>
      </div>
      <div className="relative h-64 rounded-3xl bg-gradient-to-b from-[#EBF9F2] via-[#FFF6FA] to-[#E6F7E9] border-2 border-[#8ADAB0] overflow-hidden">
        {!active && !done && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <p className="text-sm font-bold">Tap fluttering butterflies in the Blossom Flower Garden! 🦋</p>
            <button type="button" onClick={start} className="px-6 py-2.5 rounded-2xl bg-[#8E6DE0] text-white font-pixel text-xs">
              START CATCHING
            </button>
          </div>
        )}
        {done && (
          <div className="absolute inset-0 bg-white/85 flex flex-col items-center justify-center gap-3">
            <p className="font-pixel text-sm text-[#8E6DE0]">🦋 GARDEN BUTTERFLIES CAUGHT: {caught}</p>
            <button type="button" onClick={start} className="px-5 py-2 rounded-2xl bg-[#58C482] text-white font-pixel text-xs">
              PLAY AGAIN
            </button>
          </div>
        )}
        {active &&
          flies.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => catchOne(f.id)}
              style={{ left: `${f.x}%`, top: `${f.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/75 border border-[#CDBBFF] text-2xl shadow-sm transition-all duration-300 hover:scale-125"
            >
              {f.emoji}
            </button>
          ))}
      </div>
    </div>
  );
};

/* 4. MINI BOWLING */
const MiniBowlingGame: React.FC<{ bestScore?: number; onFinish: (s: number, note?: string) => void }> = ({ bestScore, onFinish }) => {
  const [framesLeft, setFramesLeft] = useState(5);
  const [score, setScore] = useState(0);
  const [aim, setAim] = useState(50);
  const [pinsDown, setPinsDown] = useState<number[]>([]);
  const [msg, setMsg] = useState('Click ROLL BALL when the pastel ball lines up with the center pin!');
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (done) return;
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      setAim(50 + Math.sin(((now - t0) / 1000) * 2.8) * 34);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [done]);

  const roll = () => {
    if (done || framesLeft <= 0) return;
    const offset = Math.abs(aim - 50);
    const knocked = offset < 6 ? 10 : offset < 12 ? 8 : offset < 20 ? 5 : 2;
    setPinsDown(Array.from({ length: knocked }, (_, i) => i));
    const nextScore = score + knocked * 10;
    const nextFrames = framesLeft - 1;
    setScore(nextScore);
    setFramesLeft(nextFrames);
    setMsg(knocked === 10 ? '🎳 STRIKE!! All 10 pins down! +100 pts!' : `Knocked down ${knocked}/10 pins (+${knocked * 10} pts)!`);
    if (nextFrames === 0) {
      setDone(true);
      onFinish(nextScore, `Rolled ${nextScore} pts in Mini Bowling!`);
    }
  };

  const reset = () => {
    setFramesLeft(5);
    setScore(0);
    setPinsDown([]);
    setDone(false);
    setMsg('Click ROLL BALL when the pastel ball lines up with the center pin!');
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between text-xs font-bold">
        <span>Rolls Left: <strong className="text-[#F2A365]">{framesLeft}</strong></span>
        <span>Score: <strong className="text-[#58C482]">{score}</strong></span>
        <span>Best: <strong>{bestScore ?? 0}</strong></span>
      </div>
      <div className="relative h-56 rounded-3xl bg-gradient-to-b from-[#FFF3E6] to-[#F7DEC8] border-2 border-[#DFC088] flex flex-col justify-between p-5">
        <div className="flex justify-center gap-2 flex-wrap max-w-xs mx-auto">
          {Array.from({ length: 10 }, (_, i) => (
            <span
              key={i}
              className={`text-2xl transition-all duration-300 ${pinsDown.includes(i) ? 'opacity-20 rotate-45 scale-75' : 'opacity-100'}`}
            >
              🎳
            </span>
          ))}
        </div>
        <div className="relative h-12">
          <div
            style={{ left: `${aim}%` }}
            className="absolute top-0 -translate-x-1/2 w-11 h-11 rounded-full bg-[#FF6FAD] border-2 border-[#263052] shadow-md flex items-center justify-center text-white text-xs font-bold"
          >
            ••
          </div>
        </div>
      </div>
      <p className="text-center text-xs font-bold text-[#5B6488]">{msg}</p>
      <div className="flex justify-center">
        {!done ? (
          <button type="button" onClick={roll} className="px-6 py-2.5 rounded-2xl bg-[#F2A365] text-white font-pixel text-xs">
            🎳 ROLL BALL
          </button>
        ) : (
          <button type="button" onClick={reset} className="px-6 py-2.5 rounded-2xl bg-[#58C482] text-white font-pixel text-xs">
            PLAY AGAIN
          </button>
        )}
      </div>
    </div>
  );
};

/* 5. MEMORY MATCHING */
const MEMORY_ICONS = ['🎡', '🎠', '🏊‍♀️', '🌷', '🧺', '🐶'];
const ParkMemoryMatchGame: React.FC<{ bestScore?: number; onFinish: (s: number, note?: string) => void }> = ({ bestScore, onFinish }) => {
  const buildDeck = () =>
    [...MEMORY_ICONS, ...MEMORY_ICONS]
      .map((icon, i) => ({ id: i, icon, sort: Math.random() }))
      .sort((a, b) => a.sort - b.sort);

  const [deck, setDeck] = useState(buildDeck);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [won, setWon] = useState(false);

  const tapCard = (idx: number) => {
    if (won || flipped.includes(idx) || matched.includes(idx) || flipped.length === 2) return;
    const next = [...flipped, idx];
    setFlipped(next);
    if (next.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      const [a, b] = next;
      if (deck[a].icon === deck[b].icon) {
        const nextMatched = [...matched, a, b];
        setMatched(nextMatched);
        setFlipped([]);
        if (nextMatched.length === deck.length) {
          setWon(true);
          const sc = Math.max(40, 200 - nextMoves * 8);
          onFinish(sc, `Matched all SRIYA PARK ♡ pairs in ${nextMoves} moves!`);
        }
      } else {
        window.setTimeout(() => setFlipped([]), 650);
      }
    }
  };

  const reset = () => {
    setDeck(buildDeck());
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setWon(false);
  };

  return (
    <div className="space-y-3">
      <div className="flex justify-between text-xs font-bold">
        <span>Moves: <strong className="text-[#FF6FAD]">{moves}</strong></span>
        <span>Matched: <strong className="text-[#58C482]">{matched.length / 2}/{MEMORY_ICONS.length}</strong></span>
        <span>Best Score: <strong>{bestScore ?? 0}</strong></span>
      </div>
      <div className="grid grid-cols-4 gap-2.5 max-w-md mx-auto">
        {deck.map((c, idx) => {
          const open = flipped.includes(idx) || matched.includes(idx);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => tapCard(idx)}
              className={`h-20 rounded-2xl border-2 text-2xl font-bold transition-all ${
                open
                  ? 'bg-[#FFFDF9] border-[#FF6FAD] scale-[1.02]'
                  : 'bg-gradient-to-br from-[#FFE5F1] to-[#E6F4FF] border-[#DFC088]'
              }`}
            >
              {open ? c.icon : '♡'}
            </button>
          );
        })}
      </div>
      {won && (
        <div className="text-center space-y-2 pt-2">
          <p className="font-pixel text-xs text-[#2F855A]">✨ ALL PAIRS MATCHED IN {moves} MOVES!</p>
          <button type="button" onClick={reset} className="px-5 py-2 rounded-2xl bg-[#FF6FAD] text-white font-pixel text-xs">
            SHUFFLE &amp; PLAY AGAIN
          </button>
        </div>
      )}
    </div>
  );
};

/* 6. WATERING FLOWERS */
const WaterFlowersGame: React.FC<{ bestScore?: number; onFinish: (s: number, note?: string) => void }> = ({ bestScore, onFinish }) => {
  const initialPlots = [
    { id: 0, name: 'Blush Rose', emoji: '🌹', hydration: 0 },
    { id: 1, name: 'Pastel Tulip', emoji: '🌷', hydration: 0 },
    { id: 2, name: 'Sunflower', emoji: '🌻', hydration: 0 },
    { id: 3, name: 'Ivory Daisy', emoji: '🌼', hydration: 0 },
    { id: 4, name: 'Lavender', emoji: '🪻', hydration: 0 },
    { id: 5, name: 'Cherry Bloom', emoji: '🌸', hydration: 0 },
    { id: 6, name: 'Peach Rose', emoji: '🌺', hydration: 0 },
    { id: 7, name: 'Bouquet Lily', emoji: '💐', hydration: 0 },
  ];
  const [plots, setPlots] = useState(initialPlots);
  const [done, setDone] = useState(false);

  const water = (id: number) => {
    if (done) return;
    const next = plots.map((p) => (p.id === id ? { ...p, hydration: Math.min(100, p.hydration + 50) } : p));
    setPlots(next);
    if (next.every((p) => p.hydration >= 100)) {
      setDone(true);
      onFinish(100, 'All 8 SRIYA PARK ♡ flower beds are blooming brightly!');
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex justify-between text-xs font-bold">
        <span>Blooming: <strong className="text-[#58C482]">{plots.filter((p) => p.hydration >= 100).length}/8</strong></span>
        <span>Best: <strong>{bestScore ?? 0}</strong></span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {plots.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => water(p.id)}
            className={`p-3 rounded-2xl border-2 text-center transition ${
              p.hydration >= 100 ? 'bg-[#EDFFF4] border-[#58C482]' : 'bg-white border-[#EFE0EC] hover:border-[#75BDF5]'
            }`}
          >
            <div className={`text-3xl transition-transform ${p.hydration >= 100 ? 'scale-110' : 'opacity-70'}`}>{p.emoji}</div>
            <p className="text-xs font-bold mt-1">{p.name}</p>
            <div className="w-full h-2 rounded-full bg-[#EFE7F0] mt-1.5 overflow-hidden">
              <div className="h-full bg-[#5BA4E6] transition-all" style={{ width: `${p.hydration}%` }} />
            </div>
            <p className="text-[10px] font-bold text-[#5BA4E6] mt-1">{p.hydration >= 100 ? 'Blooming ✨' : '💧 Click to water'}</p>
          </button>
        ))}
      </div>
      {done && (
        <div className="text-center">
          <button type="button" onClick={() => { setPlots(initialPlots); setDone(false); }} className="px-5 py-2 rounded-2xl bg-[#58C482] text-white font-pixel text-xs">
            WATER NEW GARDEN
          </button>
        </div>
      )}
    </div>
  );
};

/* 7. FINDING HIDDEN HEARTS */
const HEART_SPOTS = [
  { id: 0, x: 12, y: 26, hint: 'Near the Entrance Arch' },
  { id: 1, x: 28, y: 68, hint: 'Behind the Rose Bush' },
  { id: 2, x: 44, y: 22, hint: 'Inside the Gazebo Roof' },
  { id: 3, x: 56, y: 74, hint: 'By the Fountain Water' },
  { id: 4, x: 71, y: 34, hint: 'On the Blossom Tree' },
  { id: 5, x: 84, y: 66, hint: 'Next to the Picnic Basket' },
  { id: 6, x: 91, y: 24, hint: 'Beside the Fairy Lights' },
];
const HiddenHeartsGame: React.FC<{ bestScore?: number; onFinish: (s: number, note?: string) => void }> = ({ bestScore, onFinish }) => {
  const [found, setFound] = useState<number[]>([]);
  const find = (id: number) => {
    if (found.includes(id)) return;
    const next = [...found, id];
    setFound(next);
    if (next.length === HEART_SPOTS.length) {
      onFinish(140, 'Found all 7 hidden pastel hearts in SRIYA PARK ♡!');
    }
  };
  return (
    <div className="space-y-3">
      <div className="flex justify-between text-xs font-bold">
        <span>Hearts Found: <strong className="text-[#FF6FAD]">{found.length}/{HEART_SPOTS.length}</strong></span>
        <span>Best: <strong>{bestScore ?? 0}</strong></span>
      </div>
      <div className="relative h-64 rounded-3xl bg-gradient-to-b from-[#FFE6F2] via-[#E8F8EE] to-[#D9EEFF] border-2 border-[#FF9FCB] overflow-hidden">
        <div className="absolute inset-0 pointer-events-none flex items-center justify-around opacity-35 text-5xl">
          <span>🌸</span><span>⛲</span><span>🏛️</span><span>🌳</span><span>🧺</span>
        </div>
        {HEART_SPOTS.map((h) => {
          const isFound = found.includes(h.id);
          return (
            <button
              key={h.id}
              type="button"
              onClick={() => find(h.id)}
              style={{ left: `${h.x}%`, top: `${h.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                isFound
                  ? 'bg-[#FF6FAD] text-white scale-110 shadow-lg text-lg'
                  : 'bg-white/30 hover:bg-white/70 text-[#FF6FAD]/65 text-base'
              }`}
              title={h.hint}
            >
              {isFound ? '💖' : '♡'}
            </button>
          );
        })}
      </div>
      {found.length === HEART_SPOTS.length && (
        <div className="text-center space-y-2">
          <p className="font-pixel text-xs text-[#FF6FAD]">💖 ALL 7 HIDDEN HEARTS DISCOVERED!</p>
          <button type="button" onClick={() => setFound([])} className="px-5 py-2 rounded-2xl bg-[#FF6FAD] text-white font-pixel text-xs">
            HIDE HEARTS AGAIN
          </button>
        </div>
      )}
    </div>
  );
};

/* 8. PET BALL-CATCHING GAME */
const PetFetchGame: React.FC<{
  bestScore?: number;
  petName: string;
  petKind: 'puppy' | 'kitty';
  onFinish: (s: number, note?: string) => void;
}> = ({ bestScore, petName, petKind, onFinish }) => {
  const [throwsLeft, setThrowsLeft] = useState(6);
  const [catches, setCatches] = useState(0);
  const [petX, setPetX] = useState(50);
  const [ballPos, setBallPos] = useState<{ x: number; y: number } | null>(null);
  const [msg, setMsg] = useState(`Click anywhere in the lawn to toss the ball for ${petName}!`);
  const [done, setDone] = useState(false);

  const tossAt = (e: React.MouseEvent<HTMLDivElement>) => {
    if (done || throwsLeft <= 0 || ballPos) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const tx = Math.max(10, Math.min(90, ((e.clientX - rect.left) / rect.width) * 100));
    const ty = Math.max(18, Math.min(80, ((e.clientY - rect.top) / rect.height) * 100));
    setBallPos({ x: tx, y: ty });
    setPetX(tx);
    window.setTimeout(() => {
      const nextCatches = catches + 1;
      const nextLeft = throwsLeft - 1;
      setCatches(nextCatches);
      setThrowsLeft(nextLeft);
      setBallPos(null);
      setMsg(`${petName} leaped and caught the ball! Good ${petKind}! 🐾✨`);
      if (nextLeft === 0) {
        setDone(true);
        onFinish(nextCatches * 25, `Played fetch with ${petName} — ${nextCatches} catches!`);
      }
    }, 520);
  };

  return (
    <div className="space-y-3">
      <div className="flex justify-between text-xs font-bold">
        <span>Tosses Left: <strong className="text-[#FF6FAD]">{throwsLeft}</strong></span>
        <span>Catches: <strong className="text-[#58C482]">{catches} ({catches * 25} pts)</strong></span>
        <span>Best: <strong>{bestScore ?? 0}</strong></span>
      </div>
      <div
        onClick={tossAt}
        className="relative h-60 rounded-3xl bg-gradient-to-b from-[#E8FAEE] to-[#D4F5DF] border-2 border-[#8ADAB0] cursor-pointer overflow-hidden"
      >
        {ballPos && (
          <div
            style={{ left: `${ballPos.x}%`, top: `${ballPos.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 text-2xl animate-bounce"
          >
            🎾
          </div>
        )}
        <div
          style={{ left: `${petX}%`, top: '76%' }}
          className="absolute -translate-x-1/2 -translate-y-1/2 text-4xl transition-all duration-500"
        >
          {petKind === 'puppy' ? '🐶' : '🐱'}
        </div>
      </div>
      <p className="text-center text-xs font-bold text-[#5B6488]">{msg}</p>
      {done && (
        <div className="text-center">
          <button type="button" onClick={() => { setThrowsLeft(6); setCatches(0); setDone(false); }} className="px-5 py-2 rounded-2xl bg-[#FF6FAD] text-white font-pixel text-xs">
            PLAY FETCH AGAIN
          </button>
        </div>
      )}
    </div>
  );
};

/* 9. FERRIS WHEEL RIDE */
const FerrisWheelRide: React.FC<{
  onFinish: (s: number, note?: string) => void;
  onSnapRidePhoto: (rideName: string, caption: string) => void;
}> = ({ onFinish, onSnapRidePhoto }) => {
  const [angle, setAngle] = useState(0);
  const [riding, setRiding] = useState(true);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (!riding) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setAngle((a) => {
        const next = a + dt * 42;
        if (next >= 360 && !completed) {
          setCompleted(true);
          onFinish(100, 'Completed a scenic Ferris Wheel ride over SRIYA PARK ♡!');
        }
        return next % 360;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [riding, completed, onFinish]);

  return (
    <div className="space-y-4 text-center">
      <div className="relative h-64 rounded-3xl bg-gradient-to-b from-[#A8D8FF] via-[#FFE6F2] to-[#FFF8EC] border-2 border-[#DFC088] flex items-center justify-center overflow-hidden">
        <svg viewBox="0 0 260 220" className="w-64 h-56">
          <line x1="90" y1="210" x2="130" y2="108" stroke="#DFC088" strokeWidth="5" />
          <line x1="170" y1="210" x2="130" y2="108" stroke="#DFC088" strokeWidth="5" />
          <circle cx="130" cy="108" r="76" fill="none" stroke="#FF6FAD" strokeWidth="4" />
          {Array.from({ length: 8 }, (_, i) => {
            const rad = ((angle + i * 45) * Math.PI) / 180;
            const gx = 130 + Math.cos(rad) * 76;
            const gy = 108 + Math.sin(rad) * 76;
            const isSriyaCar = i === 0;
            return (
              <g key={i}>
                <line x1="130" y1="108" x2={gx} y2={gy} stroke="#CDBBFF" strokeWidth="2" />
                <rect x={gx - 12} y={gy - 8} width="24" height="18" rx="6" fill={isSriyaCar ? '#FF6FAD' : i % 2 ? '#A8D8FF' : '#FFE082'} stroke="#263052" strokeWidth="1.5" />
                {isSriyaCar && <text x={gx} y={gy + 4} textAnchor="middle" fontSize="9">♡</text>}
              </g>
            );
          })}
          <circle cx="130" cy="108" r="10" fill="#FFE082" stroke="#263052" strokeWidth="2" />
        </svg>
      </div>
      <p className="text-xs font-bold text-[#5B6488]">
        Sriya is riding in the pink ♡ gondola! Rotation: {Math.round(angle)}° {completed ? '· Scenic loop complete ✨' : ''}
      </p>
      <div className="flex justify-center gap-2">
        <button type="button" onClick={() => setRiding((r) => !r)} className="px-4 py-2 rounded-2xl bg-[#75BDF5] text-[#1D254A] font-pixel text-[9px]">
          {riding ? 'PAUSE AT TOP' : 'RESUME RIDE'}
        </button>
        <button
          type="button"
          onClick={() => onSnapRidePhoto('SRIYA PARK ♡ Ferris Wheel', 'Skyline view from the pastel Ferris Wheel gondola 🎡♡')}
          className="px-4 py-2 rounded-2xl bg-[#FF6FAD] text-white font-pixel text-[9px]"
        >
          📸 SNAP SKY PHOTO
        </button>
      </div>
    </div>
  );
};

/* 10. CAROUSEL RIDE */
const CarouselRide: React.FC<{
  onFinish: (s: number, note?: string) => void;
  onSnapRidePhoto: (rideName: string, caption: string) => void;
}> = ({ onFinish, onSnapRidePhoto }) => {
  const [speed, setSpeed] = useState<'gentle' | 'joyful'>('gentle');
  const [phase, setPhase] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setPhase((p) => {
        const next = p + dt * (speed === 'joyful' ? 3.6 : 2.1);
        if (next > 8 && !done) {
          setDone(true);
          onFinish(100, 'Enjoyed a dreamy Carousel Horse Ride at SRIYA PARK ♡!');
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [speed, done, onFinish]);

  return (
    <div className="space-y-4 text-center">
      <div className="relative h-60 rounded-3xl bg-gradient-to-b from-[#F5ECFF] via-[#FFF4F8] to-[#FFFDF9] border-2 border-[#DFC088] flex flex-col items-center justify-center overflow-hidden p-4">
        <div className="w-64 h-12 rounded-t-full bg-gradient-to-r from-[#FF9FCB] via-[#FFE082] to-[#A8D8FF] border-2 border-[#DFC088] flex items-center justify-center font-pixel text-[9px] text-[#263052]">
          ✦ SRIYA CAROUSEL ♡ ✦
        </div>
        <div className="w-60 h-28 bg-white/80 border-x-2 border-[#DFC088] flex items-center justify-around px-3">
          {['#FF9FCB', '#A8D8FF', '#CDBBFF', '#FFE082'].map((col, i) => {
            const bob = Math.sin(phase + i * 1.4) * 10;
            return (
              <div key={col} className="flex flex-col items-center">
                <div className="w-1 h-24 bg-[#DFC088] relative flex items-center justify-center">
                  <div
                    style={{ transform: `translateY(${bob}px)`, backgroundColor: col }}
                    className="w-10 h-10 rounded-2xl border-2 border-[#263052] flex items-center justify-center text-lg shadow"
                  >
                    🎠
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="w-64 h-6 rounded-b-xl bg-[#DFC088] border-2 border-[#263052]" />
      </div>
      <div className="flex justify-center gap-2">
        <button
          type="button"
          onClick={() => setSpeed((s) => (s === 'gentle' ? 'joyful' : 'gentle'))}
          className="px-4 py-2 rounded-2xl bg-[#CDBBFF] text-[#263052] font-pixel text-[9px]"
        >
          SPEED: {speed.toUpperCase()}
        </button>
        <button
          type="button"
          onClick={() => onSnapRidePhoto('SRIYA PARK ♡ Carousel', 'Spinning on a painted pastel carousel horse 🎠✨')}
          className="px-4 py-2 rounded-2xl bg-[#FF6FAD] text-white font-pixel text-[9px]"
        >
          📸 SNAP CAROUSEL PHOTO
        </button>
      </div>
    </div>
  );
};

/* ==================== INTERACTIVE GUIDED PARK MAP MODAL (NO TELEPORT!) ==================== */
export const SriyaParkMapModal: React.FC<{
  playerX: number;
  guidedZoneId: string | null;
  onGuideToZone: (zone: ParkZoneDef) => void;
  onClose: () => void;
}> = ({ playerX, guidedZoneId, onGuideToZone, onClose }) => {
  const pct = useMemo(() => Math.max(3, Math.min(97, (playerX / 3840) * 100)), [playerX]);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1B2144]/70 backdrop-blur-sm flex items-center justify-center p-3"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[90vh] rounded-3xl bg-gradient-to-br from-[#FFFDF9] via-[#FFF4F8] to-[#EEFAFF] border-2 border-[#DFC088] shadow-2xl overflow-hidden flex flex-col text-[#263052]"
      >
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FFE5F1] via-[#FFF8EC] to-[#E6F4FF] border-b border-[#DFC088]/60 flex items-center justify-between">
          <div>
            <h2 className="font-pixel text-xs sm:text-sm flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#FF6FAD]" /> SRIYA PARK ♡ · INTERACTIVE GARDEN MAP
            </h2>
            <p className="text-[11px] text-[#5B6488]">
              Click any attraction zone — Sriya will walk along the pastel promenade toward it!
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-xl bg-white border border-[#F2C7DB]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto">
          {/* Live Visual Park Strip showing Sriya's real-time location */}
          <div className="relative h-14 rounded-2xl bg-gradient-to-r from-[#FFE5F1] via-[#E5F7EC] to-[#E6F4FF] border-2 border-[#DFC088] flex items-center px-3">
            <div className="w-full h-2 rounded-full bg-white/80 border border-[#DFC088]" />
            <div
              style={{ left: `${pct}%` }}
              className="absolute -translate-x-1/2 flex flex-col items-center"
            >
              <span className="px-2 py-0.5 rounded-full bg-[#FF6FAD] text-white font-pixel text-[7px] shadow">
                SRIYA ♡
              </span>
              <span className="w-3 h-3 rounded-full bg-[#FF6FAD] border-2 border-white mt-0.5 shadow" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {SRIYA_PARK_ZONES.map((z) => {
              const active = guidedZoneId === z.id;
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => onGuideToZone(z)}
                  className={`p-3.5 rounded-2xl border-2 text-left flex flex-col justify-between gap-2 transition ${
                    active ? 'bg-[#FFF0F7] border-[#FF6FAD] shadow-md' : 'bg-white border-[#EFE0EC] hover:border-[#FF9FCB]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{z.icon}</span>
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#EDFFF4] text-[#2F855A]">
                        FREE ♡
                      </span>
                    </div>
                    <p className="font-bold text-xs mt-1.5">{z.name}</p>
                    <p className="text-[10px] text-[#5B6488] mt-0.5">{z.description}</p>
                  </div>
                  <span className="font-pixel text-[8px] flex items-center gap-1" style={{ color: z.accent }}>
                    <MapPin className="w-3 h-3" /> WALK HERE →
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-center gap-2 text-[11px] text-[#5B6488]">
            <Award className="w-4 h-4 text-[#DFC088]" />
            <span>Every attraction, ride, pool float, snack &amp; mini-game in SRIYA PARK ♡ is 100% Free!</span>
            <Sparkles className="w-4 h-4 text-[#FF6FAD]" />
          </div>
        </div>
      </div>
    </div>
  );
};
