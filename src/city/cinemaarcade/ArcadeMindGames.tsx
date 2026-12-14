import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Trophy } from 'lucide-react';

interface MindGameProps {
  highScore: number;
  onGameComplete: (score: number) => void;
}

/* ============================================================================
   GAME 10 — TIC-TAC-TOE DUEL (AI Opponent OR Local 2-Player explicitly labeled)
   ============================================================================ */
const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function checkWinner(b: (string | null)[]): string | null {
  for (const [a, c, d] of WIN_LINES) {
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
  }
  return b.every(Boolean) ? 'DRAW' : null;
}

export const TicTacToeGame: React.FC<MindGameProps> = ({ highScore, onGameComplete }) => {
  const [mode, setMode] = useState<'ai' | 'local-2p'>('ai');
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const [winner, setWinner] = useState<string | null>(null);
  const [streakScore, setStreakScore] = useState(0);

  const resetBoard = (nextMode = mode) => {
    setMode(nextMode);
    setBoard(Array(9).fill(null));
    setTurn('X');
    setWinner(null);
  };

  const playCell = (idx: number) => {
    if (board[idx] || winner) return;
    const next = [...board];
    next[idx] = turn;
    const w = checkWinner(next);
    setBoard(next);
    if (w) {
      setWinner(w);
      if (w === 'X') {
        const sc = streakScore + 100;
        setStreakScore(sc);
        onGameComplete(sc);
      }
      return;
    }

    if (mode === 'local-2p') {
      setTurn(turn === 'X' ? 'O' : 'X');
      return;
    }

    // Smart AI Opponent move ('O')
    const empties = next.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
    let aiMove = empties.find((i) => { const t = [...next]; t[i] = 'O'; return checkWinner(t) === 'O'; });
    if (aiMove === undefined) aiMove = empties.find((i) => { const t = [...next]; t[i] = 'X'; return checkWinner(t) === 'X'; });
    if (aiMove === undefined) aiMove = next[4] === null ? 4 : empties[Math.floor(Math.random() * empties.length)];

    if (aiMove !== undefined) {
      next[aiMove] = 'O';
      const w2 = checkWinner(next);
      setBoard([...next]);
      if (w2) {
        setWinner(w2);
        if (w2 === 'O') setStreakScore(0);
      }
    }
  };

  return (
    <div className="space-y-3 text-center">
      <div className="flex justify-center gap-2">
        <button type="button" onClick={() => resetBoard('ai')} className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${mode === 'ai' ? 'bg-[#FF6FAD] text-white border-[#FF6FAD]' : 'bg-white'}`}>
          🤖 vs AI Opponent
        </button>
        <button type="button" onClick={() => resetBoard('local-2p')} className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${mode === 'local-2p' ? 'bg-[#75BDF5] text-white border-[#75BDF5]' : 'bg-white'}`}>
          👥 Local 2-Player
        </button>
      </div>
      <div className="flex justify-between text-xs font-bold max-w-xs mx-auto">
        <span>{winner ? (winner === 'DRAW' ? 'Draw Match!' : `${winner} Wins!`) : `Turn: ${turn}`}</span>
        <span className="text-[#C99438] flex items-center gap-1"><Trophy className="w-3.5 h-3.5" /> Best: {Math.max(highScore, streakScore)}</span>
      </div>
      <div className="grid grid-cols-3 gap-2 max-w-[240px] mx-auto p-3 rounded-2xl bg-[#1C2146] border-2 border-[#FF9FCB]">
        {board.map((val, i) => (
          <button
            key={i}
            type="button"
            onClick={() => playCell(i)}
            className="h-16 rounded-xl bg-[#2A3368] border border-[#5B68A8] text-2xl font-pixel text-white hover:border-[#FF9FCB]"
          >
            <span className={val === 'X' ? 'text-[#FF9FCB]' : 'text-[#8EEBC6]'}>{val ?? ''}</span>
          </button>
        ))}
      </div>
      <button type="button" onClick={() => resetBoard(mode)} className="px-3.5 py-1.5 rounded-xl bg-white border text-xs font-bold">
        <RotateCcw className="w-3.5 h-3.5 inline mr-1" /> New Match
      </button>
    </div>
  );
};

/* ============================================================================
   GAME 11 — PASTEL SUDOKU (Valid 9x9 Puzzle + Live Validator + Hint)
   ============================================================================ */
const SUDOKU_SOLUTION = [
  5,3,4,6,7,8,9,1,2, 6,7,2,1,9,5,3,4,8, 1,9,8,3,4,2,5,6,7,
  8,5,9,7,6,1,4,2,3, 4,2,6,8,5,3,7,9,1, 7,1,3,9,2,4,8,5,6,
  9,6,1,5,3,7,2,8,4, 2,8,7,4,1,9,6,3,5, 3,4,5,2,8,6,1,7,9,
];
const SUDOKU_GIVEN_MASK = [
  1,1,0,0,1,0,0,0,0, 1,0,0,1,1,1,0,0,0, 0,1,1,0,0,0,0,1,0,
  1,0,0,0,1,0,0,0,1, 1,0,0,1,0,1,0,0,1, 1,0,0,0,1,0,0,0,1,
  0,1,0,0,0,0,1,1,0, 0,0,0,1,1,1,0,0,1, 0,0,0,0,1,0,0,1,1,
];

export const SudokuArcadeGame: React.FC<MindGameProps> = ({ highScore, onGameComplete }) => {
  const initialCells = () => SUDOKU_SOLUTION.map((v, i) => (SUDOKU_GIVEN_MASK[i] ? v : 0));
  const [cells, setCells] = useState<number[]>(initialCells);
  const [selected, setSelected] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);

  const setNum = (n: number) => {
    if (selected === null || SUDOKU_GIVEN_MASK[selected] || solved) return;
    const next = cells.map((v, i) => (i === selected ? n : v));
    setCells(next);
    if (next.every((v, i) => v === SUDOKU_SOLUTION[i])) {
      setSolved(true);
      onGameComplete(500);
    }
  };

  const giveHint = () => {
    const emptyIdx = cells.findIndex((v, i) => v !== SUDOKU_SOLUTION[i]);
    if (emptyIdx < 0) return;
    const next = cells.map((v, i) => (i === emptyIdx ? SUDOKU_SOLUTION[emptyIdx] : v));
    setCells(next);
    if (next.every((v, i) => v === SUDOKU_SOLUTION[i])) {
      setSolved(true);
      onGameComplete(350);
    }
  };

  return (
    <div className="space-y-2.5 text-center">
      <div className="flex justify-between text-xs font-bold max-w-sm mx-auto">
        <span>{solved ? '🎉 Sudoku Solved! +500 pts' : 'Fill 1–9 without repeats'}</span>
        <span className="text-[#C99438] flex items-center gap-1"><Trophy className="w-3.5 h-3.5" /> Best: {highScore}</span>
      </div>
      <div className="grid grid-cols-9 gap-0.5 max-w-[324px] mx-auto p-2 rounded-2xl bg-[#1C2146] border-2 border-[#DFC088]">
        {cells.map((v, i) => {
          const r = Math.floor(i / 9);
          const c = i % 9;
          const wrong = v !== 0 && v !== SUDOKU_SOLUTION[i];
          const given = Boolean(SUDOKU_GIVEN_MASK[i]);
          return (
            <button
              key={i}
              type="button"
              onClick={() => setSelected(i)}
              className={`w-8 h-8 text-xs font-bold flex items-center justify-center rounded ${
                given ? 'bg-[#2C356A] text-[#FFE082]' : selected === i ? 'bg-[#FF6FAD] text-white' : 'bg-[#FFFDF9] text-[#263052]'
              } ${wrong ? 'ring-2 ring-rose-500 text-rose-600' : ''} ${c === 2 || c === 5 ? 'mr-1' : ''} ${r === 2 || r === 5 ? 'mb-1' : ''}`}
            >
              {v || ''}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap justify-center gap-1">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <button key={n} type="button" onClick={() => setNum(n)} className="w-8 h-8 rounded-lg bg-white border font-bold text-xs hover:bg-[#FFF0F7]">
            {n}
          </button>
        ))}
        <button type="button" onClick={() => setNum(0)} className="px-2.5 h-8 rounded-lg bg-white border text-[10px] font-bold">Clear</button>
        <button type="button" onClick={giveHint} className="px-2.5 h-8 rounded-lg bg-[#DFC088] text-[#263052] text-[10px] font-bold">Hint</button>
        <button type="button" onClick={() => { setCells(initialCells()); setSolved(false); }} className="px-2.5 h-8 rounded-lg bg-white border text-[10px] font-bold">Reset</button>
      </div>
    </div>
  );
};

/* ============================================================================
   GAME 12 — WORD STUDIO 5 (5-Letter Word Puzzle)
   ============================================================================ */
const WORD_BANK = ['BLOOM', 'PIXEL', 'CLOUD', 'DREAM', 'PEACH', 'MUSIC', 'LIGHT', 'SPARK', 'MAGIC', 'LATTE'];

export const WordPuzzleGame: React.FC<MindGameProps> = ({ highScore, onGameComplete }) => {
  const [target, setTarget] = useState(() => WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)]);
  const [guesses, setGuesses] = useState<string[]>([]);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const submitGuess = (e: React.FormEvent) => {
    e.preventDefault();
    const word = input.trim().toUpperCase();
    if (status !== 'playing' || word.length !== 5 || !/^[A-Z]{5}$/.test(word)) return;
    const next = [...guesses, word];
    setGuesses(next);
    setInput('');
    if (word === target) {
      setStatus('won');
      onGameComplete((7 - next.length) * 60);
    } else if (next.length >= 6) {
      setStatus('lost');
      onGameComplete(20);
    }
  };

  const restart = () => {
    setTarget(WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)]);
    setGuesses([]);
    setInput('');
    setStatus('playing');
  };

  return (
    <div className="space-y-3 text-center max-w-xs mx-auto">
      <div className="flex justify-between text-xs font-bold">
        <span>Tries: {guesses.length}/6</span>
        <span className="text-[#C99438] flex items-center gap-1"><Trophy className="w-3.5 h-3.5" /> Best: {highScore}</span>
      </div>
      <div className="space-y-1.5 p-3 rounded-2xl bg-[#1C2146] border-2 border-[#B89BF5]">
        {Array.from({ length: 6 }, (_, r) => {
          const g = guesses[r] || '';
          return (
            <div key={r} className="grid grid-cols-5 gap-1.5">
              {Array.from({ length: 5 }, (_, c) => {
                const ch = g[c] || '';
                let bg = 'bg-[#2A3368] text-white';
                if (g) {
                  if (ch === target[c]) bg = 'bg-[#58C482] text-white';
                  else if (target.includes(ch)) bg = 'bg-[#DFB06E] text-[#263052]';
                  else bg = 'bg-[#464F7B] text-white/75';
                }
                return <div key={c} className={`h-10 rounded-lg font-pixel text-sm flex items-center justify-center ${bg}`}>{ch}</div>;
              })}
            </div>
          );
        })}
      </div>
      {status === 'playing' ? (
        <form onSubmit={submitGuess} className="flex gap-2">
          <input
            type="text"
            maxLength={5}
            value={input}
            onChange={(e) => setInput(e.target.value.replace(/[^a-zA-Z]/g, '').toUpperCase())}
            placeholder="5-letter word..."
            className="flex-1 px-3 py-2 rounded-xl bg-white border-2 border-[#B89BF5] text-xs font-bold uppercase text-center outline-none"
          />
          <button type="submit" className="px-3.5 py-2 rounded-xl bg-[#8F70DB] text-white font-pixel text-[9px]">GUESS</button>
        </form>
      ) : (
        <div className="space-y-2">
          <p className="text-xs font-bold">{status === 'won' ? `🎉 You guessed ${target}!` : `Word was ${target}`}</p>
          <button type="button" onClick={restart} className="px-4 py-2 rounded-xl bg-[#8F70DB] text-white font-pixel text-[9px]">NEW WORD</button>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   GAME 13 — REACTION-TIME METER (5-Round Millisecond Reflex Sprint)
   ============================================================================ */
export const ReactionTimeGame: React.FC<MindGameProps> = ({ highScore, onGameComplete }) => {
  const [stage, setStage] = useState<'idle' | 'wait' | 'go' | 'early' | 'done'>('idle');
  const [times, setTimes] = useState<number[]>([]);
  const goTimeRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  const triggerRound = () => {
    setStage('wait');
    timerRef.current = window.setTimeout(() => {
      goTimeRef.current = performance.now();
      setStage('go');
    }, 1200 + Math.random() * 2000);
  };

  useEffect(() => () => { if (timerRef.current) window.clearTimeout(timerRef.current); }, []);

  const handlePadClick = () => {
    if (stage === 'idle' || stage === 'done') {
      setTimes([]);
      triggerRound();
    } else if (stage === 'wait') {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      setStage('early');
    } else if (stage === 'early') {
      triggerRound();
    } else if (stage === 'go') {
      const ms = Math.round(performance.now() - goTimeRef.current);
      const next = [...times, ms];
      setTimes(next);
      if (next.length >= 5) {
        const avg = Math.round(next.reduce((a, b) => a + b, 0) / next.length);
        const pts = Math.max(50, 600 - avg);
        setStage('done');
        onGameComplete(pts);
      } else {
        triggerRound();
      }
    }
  };

  const avgMs = times.length > 0 ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0;

  return (
    <div className="space-y-3 text-center max-w-sm mx-auto">
      <div className="flex justify-between text-xs font-bold">
        <span>Round: {Math.min(5, times.length + (stage === 'done' ? 0 : 1))}/5</span>
        <span className="text-[#C99438] flex items-center gap-1"><Trophy className="w-3.5 h-3.5" /> Best Score: {highScore}</span>
      </div>
      <button
        type="button"
        onClick={handlePadClick}
        className={`w-full h-48 rounded-3xl border-4 font-pixel text-xs text-white transition shadow-lg ${
          stage === 'go' ? 'bg-[#58C482] border-white scale-[1.02]'
            : stage === 'wait' ? 'bg-[#E8669E] border-[#FFCCE2]'
            : stage === 'early' ? 'bg-amber-500 border-amber-200'
            : 'bg-[#263052] border-[#DFC088]'
        }`}
      >
        {stage === 'idle' && 'CLICK TO START 5-ROUND REFLEX TEST'}
        {stage === 'wait' && 'WAIT FOR MINT GREEN...'}
        {stage === 'go' && 'CLICK NOW!! ⚡'}
        {stage === 'early' && 'TOO EARLY! CLICK TO RETRY ROUND'}
        {stage === 'done' && `DONE! AVG ${avgMs}ms · CLICK TO REPLAY`}
      </button>
      {times.length > 0 && (
        <p className="text-xs font-bold text-[#5B6488]">
          Rounds: {times.map((t) => `${t}ms`).join(' · ')}
        </p>
      )}
    </div>
  );
};

/* ============================================================================
   GAME 14 — COLOR-MATCH BLITZ (Stroop Ink-Color Challenge)
   ============================================================================ */
const COLOR_DEFS = [
  { name: 'PINK', hex: '#FF6FAD' },
  { name: 'BLUE', hex: '#5BA4E6' },
  { name: 'MINT', hex: '#3CB371' },
  { name: 'GOLD', hex: '#D99B26' },
  { name: 'LILAC', hex: '#9B7FE6' },
];

export const ColorMatchGame: React.FC<MindGameProps> = ({ highScore, onGameComplete }) => {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'gameover'>('ready');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [prompt, setPrompt] = useState({ word: 'PINK', ink: COLOR_DEFS[0] });

  const nextPrompt = () => {
    const word = COLOR_DEFS[Math.floor(Math.random() * COLOR_DEFS.length)].name;
    const ink = COLOR_DEFS[Math.floor(Math.random() * COLOR_DEFS.length)];
    setPrompt({ word, ink });
  };

  const start = () => {
    setScore(0);
    setTimeLeft(30);
    nextPrompt();
    setPhase('playing');
  };

  useEffect(() => {
    if (phase !== 'playing') return;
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
  }, [phase, score, onGameComplete]);

  const chooseColor = (hex: string) => {
    if (phase !== 'playing') return;
    if (hex === prompt.ink.hex) setScore((s) => s + 25);
    else setScore((s) => Math.max(0, s - 10));
    nextPrompt();
  };

  return (
    <div className="space-y-3 text-center max-w-sm mx-auto">
      <div className="flex justify-between text-xs font-bold">
        <span>⏱️ {timeLeft}s · Score: {score}</span>
        <span className="text-[#C99438] flex items-center gap-1"><Trophy className="w-3.5 h-3.5" /> Best: {Math.max(highScore, score)}</span>
      </div>
      <div className="p-6 rounded-3xl bg-[#1C2146] border-2 border-[#F59E84]">
        {phase === 'playing' ? (
          <>
            <p className="text-[10px] text-[#B8C2EA] mb-2">CLICK THE INK COLOR (NOT THE WORD!)</p>
            <p className="font-pixel text-3xl tracking-wider" style={{ color: prompt.ink.hex }}>
              {prompt.word}
            </p>
            <div className="grid grid-cols-5 gap-2 mt-5">
              {COLOR_DEFS.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => chooseColor(c.hex)}
                  className="py-2.5 rounded-xl border-2 border-white/60 text-[9px] font-pixel text-white"
                  style={{ backgroundColor: c.hex }}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="space-y-2 text-white">
            <p className="font-pixel text-xs text-[#F59E84]">{phase === 'ready' ? 'COLOR-MATCH BLITZ' : `TIME UP · SCORE ${score}`}</p>
            <button type="button" onClick={start} className="px-4 py-2 rounded-xl bg-[#F59E84] text-[#263052] font-pixel text-[9px]">
              {phase === 'ready' ? 'START 30S BLITZ' : 'PLAY AGAIN'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
