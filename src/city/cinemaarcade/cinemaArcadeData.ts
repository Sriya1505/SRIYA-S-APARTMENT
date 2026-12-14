export const CINEMA_ARCADE_STORAGE_KEY = 'sriyas-world-cinema-arcade-v1';

export type ArcadeGameKey =
  | 'pixel-adventure'
  | 'space-shooter'
  | 'match-3'
  | 'memory-reflex'
  | 'snake'
  | 'tetris'
  | 'flappy'
  | 'whack-a-mole'
  | 'bubble-shooter'
  | 'tic-tac-toe'
  | 'sudoku'
  | 'word-puzzle'
  | 'reaction-time'
  | 'color-match';

export type CinemaEventTheme =
  | 'standard'
  | 'movie-night'
  | 'retro-gaming'
  | 'friends-comp'
  | 'birthday-party'
  | 'couples-night'
  | 'weekend-tournament'
  | 'seasonal-sakura';

export interface ArcadeGameDef {
  id: ArcadeGameKey;
  title: string;
  cabinetNo?: 1 | 2 | 3 | 4;
  category: 'Action' | 'Puzzle' | 'Reflex' | 'Classic' | 'Strategy';
  accent: string;
  modeLabel: 'Solo' | 'AI / Local 2P';
  shortDesc: string;
  instructions: string;
  rewardCoinsPerPlay: number;
}

export interface CinemaSnackDef {
  id: string;
  name: string;
  category: 'Popcorn' | 'Savory' | 'Sweets' | 'Drinks';
  price: number;
  accent: string;
  description: string;
  isDrink?: boolean;
}

export interface CinemaTicketDef {
  id: string;
  name: string;
  price: number;
  grantsTokens?: number;
  grantsEvent?: CinemaEventTheme;
  description: string;
  accent: string;
}

export interface LocalScoreEntry {
  id: string;
  gameId: ArcadeGameKey;
  gameTitle: string;
  playerName: string;
  score: number;
  dateISO: string;
}

export interface CinemaPurchaseRecord {
  id: string;
  receiptNo: string;
  dateISO: string;
  summary: string;
  itemCount: number;
  totalCoins: number;
  balanceAfter: number;
}

export interface CinemaAchievementDef {
  id: string;
  title: string;
  badge: string;
  description: string;
  rewardCoins: number;
}

export interface ArcadeDecorationDef {
  id: string;
  name: string;
  costPoints: number;
  accent: string;
  description: string;
}

export interface CinemaArcadePersistedState {
  coins: number;
  tokens: number;
  rewardPoints: number;
  highScores: Partial<Record<ArcadeGameKey, number>>;
  gamesPlayed: number;
  moviesWatchedCount: number;
  leaderboard: LocalScoreEntry[];
  ownedSnacks: { id: string; snackId: string; name: string; qty: number; isDrink?: boolean }[];
  ownedTickets: { id: string; ticketId: string; name: string; purchasedAt: string }[];
  purchaseHistory: CinemaPurchaseRecord[];
  unlockedAchievementIds: string[];
  unlockedDecorIds: string[];
  activeEventTheme: CinemaEventTheme;
  photosTaken: number;
  lastDailyChallengeDate: string | null;
  completedDailyChallenge: boolean;
}

export const EMPTY_CINEMA_ARCADE_STATE: CinemaArcadePersistedState = {
  coins: 1500,
  tokens: 8,
  rewardPoints: 0,
  highScores: {},
  gamesPlayed: 0,
  moviesWatchedCount: 0,
  leaderboard: [], // Strictly EMPTY on first start — only real locally earned scores!
  ownedSnacks: [],
  ownedTickets: [],
  purchaseHistory: [], // Strictly EMPTY on first start — zero fake transactions!
  unlockedAchievementIds: [],
  unlockedDecorIds: [],
  activeEventTheme: 'standard',
  photosTaken: 0,
  lastDailyChallengeDate: null,
  completedDailyChallenge: false,
};

export const ARCADE_CATALOG: ArcadeGameDef[] = [
  // 4 FEATURED ARCADE CABINETS
  {
    id: 'pixel-adventure',
    cabinetNo: 1,
    title: 'Pixel Adventure',
    category: 'Action',
    accent: '#FF6FAD',
    modeLabel: 'Solo',
    shortDesc: 'Side-scrolling platformer with jumps, hazards, golden coins & levels.',
    instructions: 'Arrow Left/Right or A/D to run, Space or Up/W to jump. Collect coins & reach the star portal!',
    rewardCoinsPerPlay: 45,
  },
  {
    id: 'space-shooter',
    cabinetNo: 2,
    title: 'Retro Space Shooter',
    category: 'Action',
    accent: '#75BDF5',
    modeLabel: 'Solo',
    shortDesc: 'Pilot a pastel starfighter, blast targets & dodge waves with 3 lives.',
    instructions: 'Left/Right or A/D to steer ship, Space to fire lasers. Destroy meteors & saucers before they pass!',
    rewardCoinsPerPlay: 45,
  },
  {
    id: 'match-3',
    cabinetNo: 3,
    title: 'Match-3 Puzzle',
    category: 'Puzzle',
    accent: '#CDBBFF',
    modeLabel: 'Solo',
    shortDesc: 'Swap adjacent pastel gems to match 3+, cascade combos in Timed or Relaxed mode.',
    instructions: 'Click one gem, then an adjacent gem to swap and align 3 or more matching gems.',
    rewardCoinsPerPlay: 40,
  },
  {
    id: 'memory-reflex',
    cabinetNo: 4,
    title: 'Memory & Reflex Challenge',
    category: 'Reflex',
    accent: '#58C482',
    modeLabel: 'Solo',
    shortDesc: 'Match pairs across escalating grid sizes with timer, move counter & combos.',
    instructions: 'Click two cards to flip and find matching pastel pixel symbols quickly for combo bonuses!',
    rewardCoinsPerPlay: 40,
  },
  // 10 ARCADE COLLECTION GAMES
  {
    id: 'snake',
    title: 'Pastel Snake',
    category: 'Classic',
    accent: '#63D496',
    modeLabel: 'Solo',
    shortDesc: 'Steer your pastel ribbon snake to gather berries without hitting walls.',
    instructions: 'Use the on-screen directional buttons or click to steer. Each berry grows your tail and adds +10 points.',
    rewardCoinsPerPlay: 30,
  },
  {
    id: 'tetris',
    title: 'Block Cascade',
    category: 'Classic',
    accent: '#A992FF',
    modeLabel: 'Solo',
    shortDesc: 'Tetris-style falling pastel blocks with rotation, soft drop & line clears.',
    instructions: 'Left/Right move, Up/W rotate, Down soft-drop, Space hard-drop. Clear horizontal lines!',
    rewardCoinsPerPlay: 35,
  },
  {
    id: 'flappy',
    title: 'Sky Petal Dash',
    category: 'Action',
    accent: '#FF9FCB',
    modeLabel: 'Solo',
    shortDesc: 'Original pastel bird obstacle glider weaving through sakura pillars.',
    instructions: 'Click or tap the canvas to flap upward through gaps between sakura columns.',
    rewardCoinsPerPlay: 35,
  },
  {
    id: 'whack-a-mole',
    title: 'Whack-a-Plush',
    category: 'Reflex',
    accent: '#FFD166',
    modeLabel: 'Solo',
    shortDesc: 'Tap popping pastel plushies & golden bonus stars before time runs out.',
    instructions: 'Click active pads quickly during the 35-second round. Golden stars award +25 points!',
    rewardCoinsPerPlay: 30,
  },
  {
    id: 'bubble-shooter',
    title: 'Bubble Pop Studio',
    category: 'Puzzle',
    accent: '#8CCBFF',
    modeLabel: 'Solo',
    shortDesc: 'Aim and fire pastel bubbles to clear clusters of 3 or more matching colors.',
    instructions: 'Move mouse to aim cannon and click or tap to launch bubble.',
    rewardCoinsPerPlay: 35,
  },
  {
    id: 'tic-tac-toe',
    title: 'Tic-Tac-Toe Duel',
    category: 'Strategy',
    accent: '#FF85B8',
    modeLabel: 'AI / Local 2P',
    shortDesc: 'Play against Cinema AI Rival or a friend in Local 2-Player mode.',
    instructions: 'Select vs AI or Local 2-Player, then click any empty square to place X or O.',
    rewardCoinsPerPlay: 25,
  },
  {
    id: 'sudoku',
    title: 'Pastel Sudoku',
    category: 'Puzzle',
    accent: '#DFC088',
    modeLabel: 'Solo',
    shortDesc: 'Complete valid 9×9 Sudoku grids with live conflict detection & hints.',
    instructions: 'Click an editable cell and enter 1–9 so every row, column & 3×3 box contains 1–9.',
    rewardCoinsPerPlay: 50,
  },
  {
    id: 'word-puzzle',
    title: 'Word Studio 5',
    category: 'Puzzle',
    accent: '#B89BF5',
    modeLabel: 'Solo',
    shortDesc: 'Guess the hidden 5-letter word in 6 tries with pastel letter-tile clues.',
    instructions: 'Type a 5-letter word and press Enter. Mint = exact spot, Gold = wrong spot, Slate = absent.',
    rewardCoinsPerPlay: 40,
  },
  {
    id: 'reaction-time',
    title: 'Reaction-Time Meter',
    category: 'Reflex',
    accent: '#58C482',
    modeLabel: 'Solo',
    shortDesc: '5-round millisecond reflex sprint — click the instant the pad turns mint!',
    instructions: 'Click Start, wait until the pad turns mint green, then click immediately. Don’t jump early!',
    rewardCoinsPerPlay: 30,
  },
  {
    id: 'color-match',
    title: 'Color-Match Blitz',
    category: 'Reflex',
    accent: '#F59E84',
    modeLabel: 'Solo',
    shortDesc: '30-second Stroop reflex challenge: match the INK color, not the word!',
    instructions: 'Choose whether the word’s INK COLOR matches the target swatch before the timer ends.',
    rewardCoinsPerPlay: 35,
  },
];

// All 13 Luxury Cinema Snack Bar Menu Items
export const CINEMA_SNACK_MENU: CinemaSnackDef[] = [
  { id: 'sn-butter-popcorn', name: 'Butter Popcorn', category: 'Popcorn', price: 65, accent: '#FFE082', description: 'Warm theatre-popped golden kernels drizzled with cultured butter.' },
  { id: 'sn-caramel-popcorn', name: 'Caramel Popcorn', category: 'Popcorn', price: 75, accent: '#E8A857', description: 'Crisp artisan-glazed salted caramel cinema popcorn.' },
  { id: 'sn-cheese-popcorn', name: 'Cheese Popcorn', category: 'Popcorn', price: 70, accent: '#FFB74D', description: 'Savory aged cheddar dusted warm crunchy popcorn.' },
  { id: 'sn-nachos', name: 'Loaded Nachos', category: 'Savory', price: 95, accent: '#FFCC80', description: 'Crisp tortilla chips with warm cheese dip & salsa.' },
  { id: 'sn-fries', name: 'Truffle French Fries', category: 'Savory', price: 80, accent: '#FFD54F', description: 'Golden shoestring fries served hot in a pastel cone.' },
  { id: 'sn-pizza', name: 'Artisan Pizza Slice', category: 'Savory', price: 110, accent: '#FF8A80', description: 'Wood-fired margherita slice with stretchy mozzarella.' },
  { id: 'sn-burger', name: 'Brioche Cinema Burger', category: 'Savory', price: 135, accent: '#D99B66', description: 'Toasted brioche bun with crisp patty & house sauce.' },
  { id: 'sn-chocolate', name: 'Belgian Chocolate Bar', category: 'Sweets', price: 60, accent: '#8D5B4C', description: 'Velvety milk chocolate bar wrapped in gold foil.' },
  { id: 'sn-donut', name: 'Strawberry Glazed Donut', category: 'Sweets', price: 55, accent: '#FF9FCB', description: 'Fluffy ring donut dipped in pastel berry glaze & sprinkles.' },
  { id: 'sn-cupcake', name: 'Lavender Velvet Cupcake', category: 'Sweets', price: 65, accent: '#CDBBFF', description: 'Swirled vanilla buttercream crown over soft sponge.' },
  { id: 'sn-soft-drink', name: 'Sparkling Soft Drink', category: 'Drinks', price: 45, accent: '#8CCBFF', description: 'Chilled sparkling berry-citrus cinema fountain soda.', isDrink: true },
  { id: 'sn-milkshake', name: 'Pastel Vanilla Milkshake', category: 'Drinks', price: 85, accent: '#FFD4E7', description: 'Thick hand-spun milkshake topped with whipped cream.', isDrink: true },
  { id: 'sn-iced-coffee', name: 'Caramel Iced Coffee', category: 'Drinks', price: 80, accent: '#C49A6C', description: 'Cold-brew espresso over ice with silky oat milk.', isDrink: true },
];

export const CINEMA_TICKETS: CinemaTicketDef[] = [
  { id: 'tk-movie', name: '4K Private Movie Ticket', price: 90, description: 'Gold-embossed collector ticket for Sriya’s Private Cinema.', accent: '#DFC088' },
  { id: 'tk-tokens-10', name: 'Arcade Token Pack (10 Tokens)', price: 100, grantsTokens: 10, description: '10 shiny brass arcade tokens for prize challenges.', accent: '#FF6FAD' },
  { id: 'tk-movie-night', name: 'Movie Night Atmosphere Pass', price: 120, grantsEvent: 'movie-night', description: 'Activates glowing dimmed Movie Night ambience & star ceiling.', accent: '#CDBBFF' },
  { id: 'tk-birthday', name: 'Birthday Cinema Party Decor', price: 160, grantsEvent: 'birthday-party', description: 'Festive pastel balloons, banners & celebratory cinema lighting.', accent: '#FF9FCB' },
  { id: 'tk-couples', name: 'Couples’ Movie Night Setup', price: 150, grantsEvent: 'couples-night', description: 'Rose-gold lantern glow & cozy romantic reclining ambience.', accent: '#FFB49A' },
  { id: 'tk-tournament', name: 'Weekend Gaming Tournament Banner', price: 140, grantsEvent: 'weekend-tournament', description: 'Neon tournament banners & arcade spotlight energy.', accent: '#75BDF5' },
];

export const ARCADE_DECORATIONS: ArcadeDecorationDef[] = [
  { id: 'dec-neon-crown', name: 'Neon Pastel Crown Sign', costPoints: 80, accent: '#FF85B8', description: 'Illuminates the Arcade Wing ceiling with a pink neon crown.' },
  { id: 'dec-star-curtain', name: 'Twinkling Fairy-Light Curtain', costPoints: 120, accent: '#FFE082', description: 'Adds golden starlight curtains framing the 4K Cinema screen.' },
  { id: 'dec-sakura-carpet', name: 'VIP Sakura Red Carpet', costPoints: 160, accent: '#CDBBFF', description: 'Unrolls an illuminated VIP velvet aisle runner.' },
];

export const CINEMA_ACHIEVEMENTS: CinemaAchievementDef[] = [
  { id: 'cin-first-play', title: 'Arcade Debut', badge: '🎮', description: 'Complete your first playable game in the Arcade.', rewardCoins: 120 },
  { id: 'cin-high-roller', title: 'High-Score Star', badge: '⭐', description: 'Record local high scores in 3 different arcade games.', rewardCoins: 200 },
  { id: 'cin-snack-lover', title: 'Concession Connoisseur', badge: '🍿', description: 'Purchase a snack or drink from the Luxury Snack Bar.', rewardCoins: 100 },
  { id: 'cin-film-buff', title: 'Private Cinema Host', badge: '🎬', description: 'Load a real YouTube video on the 4K Cinema Screen.', rewardCoins: 150 },
  { id: 'cin-photo-star', title: 'Premiere Paparazzi', badge: '📸', description: 'Capture a snapshot at the Cinema Photo Booth.', rewardCoins: 120 },
];

export function getCinemaTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function loadCinemaArcadeState(): CinemaArcadePersistedState {
  try {
    const raw = window.localStorage.getItem(CINEMA_ARCADE_STORAGE_KEY);
    if (!raw) return EMPTY_CINEMA_ARCADE_STATE;
    const parsed = JSON.parse(raw) as Partial<CinemaArcadePersistedState>;
    return {
      ...EMPTY_CINEMA_ARCADE_STATE,
      ...parsed,
      coins: typeof parsed.coins === 'number' && Number.isFinite(parsed.coins) ? Math.max(0, parsed.coins) : 1500,
      tokens: typeof parsed.tokens === 'number' ? Math.max(0, parsed.tokens) : 8,
      rewardPoints: typeof parsed.rewardPoints === 'number' ? Math.max(0, parsed.rewardPoints) : 0,
      highScores: parsed.highScores && typeof parsed.highScores === 'object' ? parsed.highScores : {},
      leaderboard: Array.isArray(parsed.leaderboard) ? parsed.leaderboard : [],
      ownedSnacks: Array.isArray(parsed.ownedSnacks) ? parsed.ownedSnacks : [],
      ownedTickets: Array.isArray(parsed.ownedTickets) ? parsed.ownedTickets : [],
      purchaseHistory: Array.isArray(parsed.purchaseHistory) ? parsed.purchaseHistory : [],
      unlockedAchievementIds: Array.isArray(parsed.unlockedAchievementIds) ? parsed.unlockedAchievementIds : [],
      unlockedDecorIds: Array.isArray(parsed.unlockedDecorIds) ? parsed.unlockedDecorIds : [],
    };
  } catch {
    return EMPTY_CINEMA_ARCADE_STATE;
  }
}

export function saveCinemaArcadeState(state: CinemaArcadePersistedState): void {
  try {
    window.localStorage.setItem(CINEMA_ARCADE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function evaluateCinemaAchievements(
  state: CinemaArcadePersistedState
): { nextState: CinemaArcadePersistedState; newlyUnlocked: CinemaAchievementDef[] } {
  const owned = new Set(state.unlockedAchievementIds);
  const newlyUnlocked: CinemaAchievementDef[] = [];
  const check = (id: string, cond: boolean) => {
    if (cond && !owned.has(id)) {
      const def = CINEMA_ACHIEVEMENTS.find((a) => a.id === id);
      if (def) {
        owned.add(id);
        newlyUnlocked.push(def);
      }
    }
  };

  check('cin-first-play', state.gamesPlayed >= 1);
  check('cin-high-roller', Object.keys(state.highScores).length >= 3);
  check('cin-snack-lover', state.purchaseHistory.length >= 1);
  check('cin-film-buff', state.moviesWatchedCount >= 1);
  check('cin-photo-star', state.photosTaken >= 1);

  if (newlyUnlocked.length === 0) return { nextState: state, newlyUnlocked: [] };
  const bonus = newlyUnlocked.reduce((s, a) => s + a.rewardCoins, 0);
  return {
    nextState: {
      ...state,
      coins: state.coins + bonus,
      unlockedAchievementIds: Array.from(owned),
    },
    newlyUnlocked,
  };
}
