import React, { useState } from 'react';
import {
  Award,
  Camera,
  Check,
  Gamepad2,
  Popcorn,
  Receipt,
  Sparkles,
  Ticket,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import {
  BubbleShooterGame,
  FallingBlocksGame,
  FlappyPetalGame,
  SnakeArcadeGame,
  WhackAMoleGame,
} from './ArcadeActionGames';
import {
  Match3PuzzleGame,
  MemoryReflexGame,
  PixelAdventureGame,
  RetroSpaceShooterGame,
} from './ArcadeCabinetGames';
import {
  ColorMatchGame,
  ReactionTimeGame,
  SudokuArcadeGame,
  TicTacToeGame,
  WordPuzzleGame,
} from './ArcadeMindGames';
import {
  ARCADE_CATALOG,
  ARCADE_DECORATIONS,
  ArcadeGameKey,
  CINEMA_ACHIEVEMENTS,
  CINEMA_SNACK_MENU,
  CINEMA_TICKETS,
  CinemaArcadePersistedState,
  CinemaEventTheme,
  CinemaSnackDef,
  CinemaTicketDef,
} from './cinemaArcadeData';

export type CinemaHubTab = 'arcade' | 'snacks' | 'tickets' | 'leaderboard' | 'photobooth';

interface CinemaHubModalProps {
  initialTab: CinemaHubTab;
  initialGameId?: ArcadeGameKey | null;
  state: CinemaArcadePersistedState;
  onRecordGameScore: (gameId: ArcadeGameKey, score: number) => void;
  onConfirmSnackOrder: (items: { snack: CinemaSnackDef; qty: number }[]) => boolean;
  onEatSnack: (snackId: string) => void;
  onBuyTicket: (ticket: CinemaTicketDef) => boolean;
  onSetEventTheme: (theme: CinemaEventTheme) => void;
  onUnlockDecor: (decorId: string) => void;
  onSnapPhoto: (frameName: string, caption: string, accent: string) => void;
  onClose: () => void;
}

const EVENT_THEMES: { id: CinemaEventTheme; label: string; badge: string }[] = [
  { id: 'standard', label: 'Grand Luxury Cinema', badge: '🏛️' },
  { id: 'movie-night', label: 'Cozy Movie Night', badge: '🌙' },
  { id: 'retro-gaming', label: 'Retro Gaming Night', badge: '🕹️' },
  { id: 'friends-comp', label: 'Friends’ Arcade Comp', badge: '🏆' },
  { id: 'birthday-party', label: 'Birthday Cinema Party', badge: '🎂' },
  { id: 'couples-night', label: 'Couples’ Movie Night', badge: '💖' },
  { id: 'weekend-tournament', label: 'Weekend Tournament', badge: '⚡' },
  { id: 'seasonal-sakura', label: 'Seasonal Sakura Premiere', badge: '🌸' },
];

const PixelSnackSprite: React.FC<{ snackId: string; accent: string }> = ({ snackId, accent }) => {
  const ink = '#263052';
  return (
    <svg width={38} height={38} viewBox="0 0 36 36" className="pixel-crisp shrink-0">
      {snackId.includes('popcorn') ? (
        <g>
          <circle cx="13" cy="12" r="4.2" fill={accent} stroke={ink} strokeWidth="1.2" />
          <circle cx="18" cy="10" r="4.5" fill="#FFF8E2" stroke={ink} strokeWidth="1.2" />
          <circle cx="23" cy="12" r="4.2" fill={accent} stroke={ink} strokeWidth="1.2" />
          <polygon points="10,14 26,14 24,31 12,31" fill="#FFFDF9" stroke={ink} strokeWidth="1.4" />
          <line x1="14" y1="14" x2="15" y2="31" stroke="#FF6FAD" strokeWidth="2.4" />
          <line x1="22" y1="14" x2="21" y2="31" stroke="#FF6FAD" strokeWidth="2.4" />
        </g>
      ) : snackId === 'sn-nachos' ? (
        <g>
          <polygon points="8,26 17,11 23,26" fill={accent} stroke={ink} strokeWidth="1.3" />
          <polygon points="14,27 22,12 29,27" fill="#FFB74D" stroke={ink} strokeWidth="1.3" />
          <ellipse cx="18" cy="27" rx="11" ry="3.5" fill="#E85B7B" stroke={ink} strokeWidth="1.2" />
        </g>
      ) : snackId === 'sn-fries' ? (
        <g>
          <rect x="11" y="9" width="3" height="12" rx="1" fill="#FFE082" stroke={ink} strokeWidth="1" />
          <rect x="16" y="7" width="3" height="14" rx="1" fill={accent} stroke={ink} strokeWidth="1" />
          <rect x="21" y="9" width="3" height="12" rx="1" fill="#FFE082" stroke={ink} strokeWidth="1" />
          <polygon points="10,17 26,17 23,31 13,31" fill="#FF85B8" stroke={ink} strokeWidth="1.4" />
        </g>
      ) : snackId === 'sn-pizza' ? (
        <g>
          <polygon points="18,7 29,28 7,28" fill="#FFE082" stroke={ink} strokeWidth="1.4" />
          <rect x="7" y="26" width="22" height="4" rx="2" fill="#DFB06E" stroke={ink} strokeWidth="1.2" />
          <circle cx="16" cy="18" r="2.2" fill={accent} />
          <circle cx="21" cy="22" r="2.2" fill={accent} />
        </g>
      ) : snackId === 'sn-burger' ? (
        <g>
          <path d="M 8 18 A 10 8 0 0 1 28 18 Z" fill={accent} stroke={ink} strokeWidth="1.4" />
          <rect x="7" y="18" width="22" height="3" rx="1" fill="#58C482" />
          <rect x="8" y="21" width="20" height="4" rx="1.5" fill="#6F4332" stroke={ink} strokeWidth="1.1" />
          <rect x="8" y="25" width="20" height="4.5" rx="2" fill={accent} stroke={ink} strokeWidth="1.3" />
        </g>
      ) : snackId === 'sn-chocolate' ? (
        <g>
          <rect x="9" y="8" width="18" height="21" rx="3" fill={accent} stroke={ink} strokeWidth="1.4" />
          <line x1="18" y1="8" x2="18" y2="21" stroke="#4D2E25" strokeWidth="1.2" />
          <line x1="9" y1="15" x2="27" y2="15" stroke="#4D2E25" strokeWidth="1.2" />
          <rect x="9" y="20" width="18" height="9" rx="2" fill="#DFC088" stroke={ink} strokeWidth="1.2" />
        </g>
      ) : snackId === 'sn-donut' ? (
        <g>
          <circle cx="18" cy="18" r="10.5" fill="#E8B884" stroke={ink} strokeWidth="1.4" />
          <circle cx="18" cy="17.5" r="9" fill={accent} />
          <circle cx="18" cy="18" r="3.6" fill="#FFFDF9" stroke={ink} strokeWidth="1.2" />
          <circle cx="14" cy="13" r="1.1" fill="#FFFDF9" />
          <circle cx="23" cy="14" r="1.1" fill="#FFE082" />
        </g>
      ) : snackId === 'sn-cupcake' ? (
        <g>
          <path d="M 10 19 Q 18 7 26 19 Z" fill={accent} stroke={ink} strokeWidth="1.4" />
          <circle cx="18" cy="10" r="2.2" fill="#FF6FAD" />
          <polygon points="11,19 25,19 23,30 13,30" fill="#FFE5F1" stroke={ink} strokeWidth="1.4" />
        </g>
      ) : (
        <g>
          <line x1="21" y1="6" x2="19" y2="14" stroke="#FF6FAD" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M 11 14 Q 18 8 25 14 Z" fill="#FFFDF9" stroke={ink} strokeWidth="1.3" />
          <polygon points="11,14 25,14 23,30 13,30" fill={accent} stroke={ink} strokeWidth="1.4" />
        </g>
      )}
    </svg>
  );
};

export const CinemaHubModal: React.FC<CinemaHubModalProps> = ({
  initialTab,
  initialGameId = null,
  state,
  onRecordGameScore,
  onConfirmSnackOrder,
  onEatSnack,
  onBuyTicket,
  onSetEventTheme,
  onUnlockDecor,
  onSnapPhoto,
  onClose,
}) => {
  const [tab, setTab] = useState<CinemaHubTab>(initialTab);
  const [activeGameId, setActiveGameId] = useState<ArcadeGameKey | null>(initialGameId);
  const [gameFilter, setGameFilter] = useState<'ALL' | 'Action' | 'Puzzle' | 'Reflex' | 'Classic' | 'Strategy'>('ALL');

  // Snack Bar Cart
  const [snackCart, setSnackCart] = useState<Record<string, number>>({});
  const [confirmSnackOpen, setConfirmSnackOpen] = useState(false);

  // Ticket purchase confirm
  const [pendingTicket, setPendingTicket] = useState<CinemaTicketDef | null>(null);

  // Photo Booth
  const [photoFrame, setPhotoFrame] = useState<'VIP Premiere' | 'Neon Arcade' | 'Sakura Movie Night'>('VIP Premiere');
  const [photoCaption, setPhotoCaption] = useState('Movie night & arcade high scores at Pastel Cinema 🎬✨');
  const [flash, setFlash] = useState(false);

  const activeGameDef = activeGameId ? ARCADE_CATALOG.find((g) => g.id === activeGameId) ?? null : null;

  const cartEntries = Object.entries(snackCart)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => ({ snack: CINEMA_SNACK_MENU.find((s) => s.id === id)!, qty }))
    .filter((x) => Boolean(x.snack));
  const cartCount = cartEntries.reduce((s, e) => s + e.qty, 0);

  const renderPlayableGame = (gameId: ArcadeGameKey) => {
    const best = state.highScores[gameId] ?? 0;
    const onDone = (sc: number) => onRecordGameScore(gameId, sc);
    switch (gameId) {
      case 'pixel-adventure': return <PixelAdventureGame highScore={best} onGameComplete={onDone} />;
      case 'space-shooter': return <RetroSpaceShooterGame highScore={best} onGameComplete={onDone} />;
      case 'match-3': return <Match3PuzzleGame highScore={best} onGameComplete={onDone} />;
      case 'memory-reflex': return <MemoryReflexGame highScore={best} onGameComplete={onDone} />;
      case 'snake': return <SnakeArcadeGame highScore={best} onGameComplete={onDone} />;
      case 'tetris': return <FallingBlocksGame highScore={best} onGameComplete={onDone} />;
      case 'flappy': return <FlappyPetalGame highScore={best} onGameComplete={onDone} />;
      case 'whack-a-mole': return <WhackAMoleGame highScore={best} onGameComplete={onDone} />;
      case 'bubble-shooter': return <BubbleShooterGame highScore={best} onGameComplete={onDone} />;
      case 'tic-tac-toe': return <TicTacToeGame highScore={best} onGameComplete={onDone} />;
      case 'sudoku': return <SudokuArcadeGame highScore={best} onGameComplete={onDone} />;
      case 'word-puzzle': return <WordPuzzleGame highScore={best} onGameComplete={onDone} />;
      case 'reaction-time': return <ReactionTimeGame highScore={best} onGameComplete={onDone} />;
      case 'color-match': return <ColorMatchGame highScore={best} onGameComplete={onDone} />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0E132B]/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl max-h-[92vh] rounded-3xl bg-gradient-to-br from-[#FFFDF9] via-[#FFF3F9] to-[#F2EEFF] border-2 border-[#DFC088] shadow-2xl overflow-hidden flex flex-col text-[#263052]"
      >
        {/* Header */}
        <div className="px-5 py-3 bg-gradient-to-r from-[#1D254D] via-[#34265D] to-[#232D58] text-white border-b border-[#DFC088]/60 flex items-center justify-between gap-2">
          <div>
            <h2 className="font-pixel text-xs sm:text-sm text-[#FFE6F2]">
              🎬 PASTEL CINEMA &amp; ARCADE ENTERTAINMENT HUB
            </h2>
            <p className="text-[11px] text-[#C8D0F2]">
              14 Playable Arcade Games · Luxury Snack Bar · Tickets, Rewards &amp; Photo Booth
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-white/15 border border-[#FF9FCB] font-pixel text-[8.5px] text-[#FFE082]">
              100% FREE LOUNGE ♡
            </span>
            <button type="button" onClick={onClose} className="p-2 rounded-xl bg-white/15 hover:bg-white/25" aria-label="Close Hub">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-4 py-2 bg-white/85 border-b border-[#EADAE8] flex flex-wrap gap-1.5">
          {[
            { id: 'arcade' as const, label: 'Arcade (14 Games)', icon: <Gamepad2 className="w-3.5 h-3.5" /> },
            { id: 'snacks' as const, label: 'Luxury Snack Bar (13)', icon: <Popcorn className="w-3.5 h-3.5" /> },
            { id: 'tickets' as const, label: 'Tickets, Events & Prizes', icon: <Ticket className="w-3.5 h-3.5" /> },
            { id: 'leaderboard' as const, label: 'Local Leaderboard & Badges', icon: <Trophy className="w-3.5 h-3.5" /> },
            { id: 'photobooth' as const, label: 'Cinema Photo Booth', icon: <Camera className="w-3.5 h-3.5" /> },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-xl font-pixel text-[8px] flex items-center gap-1.5 transition ${
                tab === t.id ? 'bg-[#263052] text-white' : 'bg-white border border-[#E6D9EA] text-[#5B6488]'
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {tab === 'arcade' && (
            activeGameDef ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#EADAE8]">
                  <div>
                    <span className="font-pixel text-[8px] px-2 py-0.5 rounded-full bg-[#263052] text-[#FF9FCB] mr-2">
                      {activeGameDef.cabinetNo ? `CABINET ${activeGameDef.cabinetNo}` : 'ARCADE COLLECTION'} · {activeGameDef.modeLabel.toUpperCase()}
                    </span>
                    <span className="font-bold text-sm">{activeGameDef.title}</span>
                    <p className="text-[11px] text-[#5B6488] mt-0.5">{activeGameDef.instructions}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveGameId(null)}
                    className="px-3 py-1.5 rounded-xl bg-white border border-[#DFC088] font-pixel text-[8px]"
                  >
                    ← ALL 14 ARCADE GAMES
                  </button>
                </div>
                {renderPlayableGame(activeGameDef.id)}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {(['ALL', 'Action', 'Puzzle', 'Reflex', 'Classic', 'Strategy'] as const).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setGameFilter(cat)}
                        className={`px-3 py-1 rounded-full text-[10px] font-bold border ${
                          gameFilter === cat ? 'bg-[#FF6FAD] text-white border-[#FF6FAD]' : 'bg-white border-[#E7DCE8]'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  <span className="text-[11px] text-[#6A739C] font-medium">
                    Real playable games · Solo, AI &amp; Local 2P (no fake online rooms)
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {ARCADE_CATALOG.filter((g) => gameFilter === 'ALL' || g.category === gameFilter).map((g) => {
                    const best = state.highScores[g.id];
                    return (
                      <div key={g.id} className="p-3.5 rounded-2xl bg-white border-2 border-[#EFE2F0] hover:border-[#FF85B8] transition flex flex-col justify-between gap-2 shadow-sm">
                        <div>
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-pixel text-[8px] px-2 py-0.5 rounded-md text-white" style={{ backgroundColor: g.accent === '#FFD166' || g.accent === '#DFC088' ? '#263052' : g.accent }}>
                              {g.cabinetNo ? `CABINET ${g.cabinetNo}` : g.category.toUpperCase()}
                            </span>
                            <span className="text-[10px] font-bold text-[#7A82A3]">{g.modeLabel}</span>
                          </div>
                          <p className="font-bold text-sm mt-1.5">{g.title}</p>
                          <p className="text-[11px] text-[#5B6488] mt-0.5">{g.shortDesc}</p>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-[#F4EAF4]">
                          <span className="text-[10px] font-bold text-[#B9852E]">
                            {best !== undefined ? `🏆 Best: ${best}` : 'No score yet'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setActiveGameId(g.id)}
                            className="px-3 py-1.5 rounded-xl bg-[#263052] text-white font-pixel text-[8px] hover:bg-[#FF6FAD]"
                          >
                            PLAY NOW →
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )
          )}

          {tab === 'snacks' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-8 space-y-3">
                <p className="font-pixel text-[9px] text-[#E8669E]">🍿 LUXURY CINEMA CONCESSION MENU (13 ITEMS)</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {CINEMA_SNACK_MENU.map((sn) => {
                    const qty = snackCart[sn.id] ?? 0;
                    return (
                      <div key={sn.id} className="p-3 rounded-2xl bg-white border border-[#F0DCE8] flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-11 h-11 rounded-xl bg-[#FFF7FB] border border-[#F2D9E6] flex items-center justify-center shrink-0">
                            <PixelSnackSprite snackId={sn.id} accent={sn.accent} />
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-xs truncate">{sn.name}</p>
                            <p className="text-[10px] text-[#6A739C] mt-0.5 leading-snug">{sn.description}</p>
                            <p className="text-[9px] font-pixel text-emerald-600 mt-1">FREE ♡</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => setSnackCart((p) => ({ ...p, [sn.id]: Math.max(0, (p[sn.id] ?? 0) - 1) }))}
                            className="w-6 h-6 rounded-lg bg-[#FFF5FA] border text-xs font-bold"
                          >
                            -
                          </button>
                          <span className="w-5 text-center text-xs font-bold">{qty}</span>
                          <button
                            type="button"
                            onClick={() => setSnackCart((p) => ({ ...p, [sn.id]: Math.min(9, (p[sn.id] ?? 0) + 1) }))}
                            className="w-6 h-6 rounded-lg bg-[#E8669E] text-white text-xs font-bold"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-4 space-y-3">
                <div className="p-3.5 rounded-2xl bg-white border-2 border-[#DFC088] space-y-2.5">
                  <p className="font-pixel text-[9px] text-[#263052]">🛒 FREE SNACK TRAY ({cartCount} ITEMS)</p>
                  {cartEntries.length === 0 ? (
                    <p className="text-xs text-[#6A739C] py-4 text-center">Select popcorn, nachos, pizza, sweets or drinks — all complimentary!</p>
                  ) : (
                    <>
                      <div className="space-y-1.5 max-h-40 overflow-y-auto">
                        {cartEntries.map((e) => (
                          <div key={e.snack.id} className="flex items-center justify-between text-xs">
                            <span className="truncate">{e.qty}× {e.snack.name}</span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="font-pixel text-[7.5px] text-emerald-600">FREE</span>
                              <button type="button" onClick={() => setSnackCart((p) => ({ ...p, [e.snack.id]: 0 }))} className="text-rose-500">
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                      {!confirmSnackOpen ? (
                        <button
                          type="button"
                          onClick={() => setConfirmSnackOpen(true)}
                          className="w-full py-2.5 rounded-xl bg-[#E8669E] text-white font-pixel text-[9px]"
                        >
                          COLLECT FREE SNACKS ({cartCount})
                        </button>
                      ) : (
                        <div className="p-2.5 rounded-xl bg-[#FFF6EB] border border-[#DFC088] space-y-2">
                          <p className="text-[10px] font-bold">Prepare these {cartCount} complimentary cinema snacks?</p>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                if (onConfirmSnackOrder(cartEntries)) {
                                  setSnackCart({});
                                  setConfirmSnackOpen(false);
                                }
                              }}
                              className="flex-1 py-1.5 rounded-lg bg-[#58C482] text-white font-pixel text-[8px]"
                            >
                              CONFIRM FREE
                            </button>
                            <button type="button" onClick={() => setConfirmSnackOpen(false)} className="px-2.5 py-1.5 rounded-lg bg-white border text-[10px] font-bold">Cancel</button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-[#F0DCE8] space-y-2">
                  <p className="font-pixel text-[9px] text-[#58C482]">🍿 MY SNACK INVENTORY ({state.ownedSnacks.reduce((s, i) => s + i.qty, 0)})</p>
                  {state.ownedSnacks.length === 0 ? (
                    <p className="text-[11px] text-[#6A739C]">No snacks in hand yet. Order above to eat during movies!</p>
                  ) : (
                    state.ownedSnacks.map((item) => (
                      <div key={item.id} className="flex items-center justify-between text-xs bg-[#FFF8FB] px-2.5 py-1.5 rounded-xl">
                        <span>{item.name} ×{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => onEatSnack(item.snackId)}
                          className="px-2.5 py-1 rounded-lg bg-[#58C482] text-white font-pixel text-[8px]"
                        >
                          {item.isDrink ? 'SIP' : 'EAT'}
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {tab === 'tickets' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-7 space-y-3">
                <p className="font-pixel text-[9px] text-[#263052]">🎟️ COMPLIMENTARY VIP CINEMA PASSES</p>
                {pendingTicket && (
                  <div className="p-3 rounded-2xl bg-[#FFF6EB] border-2 border-[#DFC088] flex items-center justify-between gap-2">
                    <p className="text-xs font-bold">Claim complimentary {pendingTicket.name}?</p>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (onBuyTicket(pendingTicket)) setPendingTicket(null);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[#58C482] text-white font-pixel text-[8px]"
                      >
                        CLAIM FREE
                      </button>
                      <button type="button" onClick={() => setPendingTicket(null)} className="px-2.5 py-1.5 rounded-xl bg-white border text-xs font-bold">Cancel</button>
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {CINEMA_TICKETS.map((tk) => (
                    <div key={tk.id} className="p-3 rounded-2xl bg-white border border-[#ECE0EE] flex flex-col justify-between gap-2">
                      <div>
                        <p className="font-bold text-xs">{tk.name}</p>
                        <p className="text-[10px] text-[#5B6488] mt-0.5">{tk.description}</p>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-pixel text-[8px] text-emerald-600">FREE ♡</span>
                        <button
                          type="button"
                          onClick={() => setPendingTicket(tk)}
                          className="px-3 py-1 rounded-xl bg-[#263052] text-white font-pixel text-[8px]"
                        >
                          CLAIM FREE
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Special Event Themes */}
                <div className="p-3.5 rounded-2xl bg-white border border-[#ECE0EE]">
                  <p className="font-pixel text-[9px] text-[#8F70DB] mb-2">✨ SPECIAL CINEMA &amp; ARCADE EVENTS</p>
                  <div className="flex flex-wrap gap-1.5">
                    {EVENT_THEMES.map((ev) => (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => onSetEventTheme(ev.id)}
                        className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold border ${
                          state.activeEventTheme === ev.id
                            ? 'bg-[#263052] text-white border-[#263052]'
                            : 'bg-[#FFFDF9] border-[#E8DCE8]'
                        }`}
                      >
                        {ev.badge} {ev.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-3">
                {/* Free Luxury Arcade & Cinema Decorations */}
                <div className="p-3.5 rounded-2xl bg-white border border-[#E6DDFA] space-y-2">
                  <p className="font-pixel text-[9px] text-[#7D63C8]">🎁 LUXURY LOUNGE DECOR · FREE UNLOCKS</p>
                  {ARCADE_DECORATIONS.map((dec) => {
                    const owned = state.unlockedDecorIds.includes(dec.id);
                    return (
                      <div key={dec.id} className="p-2.5 rounded-xl bg-[#FAF8FF] border border-[#E6DDFA] flex items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold">{dec.name}</p>
                          <p className="text-[10px] text-[#6A739C]">{dec.description}</p>
                        </div>
                        {owned ? (
                          <span className="px-2.5 py-1 rounded-lg bg-[#58C482] text-white font-pixel text-[8px] flex items-center gap-1 shrink-0">
                            <Check className="w-3 h-3" /> ACTIVE
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onUnlockDecor(dec.id)}
                            className="px-2.5 py-1 rounded-lg bg-[#8F70DB] text-white font-pixel text-[8px] shrink-0"
                          >
                            UNLOCK FREE
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'leaderboard' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-6 space-y-3">
                <div className="p-4 rounded-2xl bg-white border border-[#F0DCE8]">
                  <p className="font-pixel text-[9px] text-[#263052] mb-2">🏆 LOCAL HIGH-SCORE LEADERBOARD ({state.leaderboard.length})</p>
                  {state.leaderboard.length === 0 ? (
                    <p className="text-xs text-[#6A739C] py-6 text-center bg-[#FFFDF9] rounded-xl border border-dashed border-[#E6D6E4]">
                      No scores recorded yet. Play any of the 14 arcade games to post your first genuine high score!
                    </p>
                  ) : (
                    <div className="space-y-1.5 max-h-60 overflow-y-auto">
                      {state.leaderboard.slice(0, 20).map((entry, idx) => (
                        <div key={entry.id} className="px-3 py-2 rounded-xl bg-[#FFF8FB] flex items-center justify-between text-xs">
                          <span><strong>#{idx + 1}</strong> {entry.gameTitle} · {entry.playerName}</span>
                          <span className="font-bold text-[#B9852E]">{entry.score} pts</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="p-4 rounded-2xl bg-white border border-[#F0DCE8]">
                  <p className="font-pixel text-[9px] text-[#263052] flex items-center gap-1.5 mb-2">
                    <Receipt className="w-3.5 h-3.5 text-[#C99438]" /> PURCHASE HISTORY ({state.purchaseHistory.length})
                  </p>
                  {state.purchaseHistory.length === 0 ? (
                    <p className="text-xs text-[#6A739C] py-4 text-center">Empty — real snack &amp; ticket receipts appear here after purchase.</p>
                  ) : (
                    <div className="space-y-1.5 max-h-40 overflow-y-auto">
                      {state.purchaseHistory.map((r) => (
                        <div key={r.id} className="text-[11px] flex justify-between bg-[#FFFDF9] px-2.5 py-1.5 rounded-xl border border-[#EFE2CA]">
                          <span className="truncate">{r.receiptNo} · {r.summary}</span>
                          <span className="font-pixel text-[7.5px] text-emerald-600 shrink-0">FREE ♡</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-6 p-4 rounded-2xl bg-white border border-[#E6DDFA] space-y-2">
                <p className="font-pixel text-[9px] text-[#7D63C8] flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5" /> ACHIEVEMENTS &amp; COLLECTIBLE BADGES ({state.unlockedAchievementIds.length}/{CINEMA_ACHIEVEMENTS.length})
                </p>
                {CINEMA_ACHIEVEMENTS.map((a) => {
                  const unlocked = state.unlockedAchievementIds.includes(a.id);
                  return (
                    <div key={a.id} className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${unlocked ? 'bg-[#EDFFF4] border-[#58C482]' : 'bg-[#FAF9FC] border-[#EAE6F3] opacity-75'}`}>
                      <div>
                        <p className="text-xs font-bold">{unlocked ? a.badge : '🔒'} {a.title}</p>
                        <p className="text-[10px] text-[#5B6488]">{a.description}</p>
                      </div>
                      <span className="text-[10px] font-bold text-[#58C482] shrink-0">{unlocked ? 'UNLOCKED ✓' : 'BADGE'}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'photobooth' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-7">
                <div className="relative rounded-3xl p-6 bg-gradient-to-br from-[#1C234B] via-[#3A2866] to-[#1C234B] border-4 border-[#DFC088] text-white text-center min-h-[260px] flex flex-col items-center justify-center overflow-hidden">
                  {flash && <div className="absolute inset-0 bg-white/90 z-20" />}
                  <span className="font-pixel text-[9px] px-3 py-1 rounded-full bg-[#FF6FAD]/30 border border-[#FF9FCB] text-[#FFE0EE]">
                    📸 PASTEL CINEMA PHOTO BOOTH · {photoFrame.toUpperCase()}
                  </span>
                  <div className="text-5xl my-4 flex gap-3">
                    <span>🎬</span><span>🍿</span><span>🕹️</span><span>✨</span>
                  </div>
                  <p className="px-4 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs font-bold">
                    {photoCaption}
                  </p>
                </div>
              </div>
              <div className="lg:col-span-5 p-4 rounded-2xl bg-white border border-[#E6DDFA] space-y-3">
                <p className="font-pixel text-[9px] text-[#7D63C8]">SELECT PHOTO BOOTH FRAME</p>
                <div className="flex flex-wrap gap-1.5">
                  {(['VIP Premiere', 'Neon Arcade', 'Sakura Movie Night'] as const).map((fr) => (
                    <button
                      key={fr}
                      type="button"
                      onClick={() => setPhotoFrame(fr)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                        photoFrame === fr ? 'bg-[#263052] text-white' : 'bg-white'
                      }`}
                    >
                      {fr}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={photoCaption}
                  onChange={(e) => setPhotoCaption(e.target.value)}
                  maxLength={70}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#DCD0FA] text-xs font-bold outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    setFlash(true);
                    onSnapPhoto(photoFrame, photoCaption, '#FF85B8');
                    window.setTimeout(() => setFlash(false), 350);
                  }}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#FF6FAD] to-[#8F70DB] text-white font-pixel text-[9px] flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" /> SNAP &amp; SAVE TO BLUE IPHONE 15 GALLERY ♡
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
