import { RectCollider } from '../../engine/collisionSystem';

export const PARK_WORLD_W = 3840;
export const PARK_WORLD_H = 900;
export const PARK_WALK_BOUNDS = {
  minX: 64,
  maxX: PARK_WORLD_W - 64,
  minY: 544,
  maxY: 856,
};

export type ParkZoneId =
  | 'romantic-garden'
  | 'swimming-pool'
  | 'playground'
  | 'flower-garden'
  | 'picnic-area'
  | 'mini-carnival'
  | 'pet-playground'
  | 'outdoor-fitness';

export type SriyaParkGameId =
  | 'ring-toss'
  | 'balloon-pop'
  | 'catch-butterflies'
  | 'mini-bowling'
  | 'memory-match'
  | 'water-flowers'
  | 'hidden-hearts'
  | 'pet-fetch'
  | 'ferris-wheel'
  | 'carousel-ride';

export type ParkAttractionAction =
  | { kind: 'pool' }
  | { kind: 'playground'; toy: 'swing' | 'slide' | 'seesaw' | 'merry-go-round' | 'climbing' }
  | { kind: 'flowers' }
  | { kind: 'picnic' }
  | { kind: 'carnival-treats' }
  | { kind: 'pet-area' }
  | { kind: 'fitness' }
  | { kind: 'romantic-photo' }
  | { kind: 'bench'; seatX: number; seatY: number; label: string }
  | { kind: 'game'; gameId: SriyaParkGameId };

export interface ParkZoneDef {
  id: ParkZoneId;
  name: string;
  shortName: string;
  icon: string;
  accent: string;
  startX: number;
  endX: number;
  guideX: number;
  guideY: number;
  description: string;
}

export interface ParkAttractionSpot {
  id: string;
  zoneId: ParkZoneId;
  label: string;
  icon: string;
  x: number;
  y: number;
  walkX: number;
  walkY: number;
  radius: number;
  action: ParkAttractionAction;
}

export interface ParkGameMeta {
  id: SriyaParkGameId;
  title: string;
  icon: string;
  category: 'Carnival' | 'Garden' | 'Pet' | 'Rides';
  accent: string;
  description: string;
}

export interface ParkVisitorNpc {
  id: string;
  name: string;
  role: string;
  hairColor: string;
  outfitColor: string;
  skinTone: string;
  x: number;
  y: number;
  waypoints: { x: number; y: number }[];
  wpIdx: number;
  pauseSec: number;
  stepPhase: number;
  greeting: string;
}

export interface SriyaParkPersistedState {
  bestScores: Partial<Record<SriyaParkGameId, number>>;
  completedGames: SriyaParkGameId[];
  flowersWatered: number;
  pickedFlowers: string[];
  craftedBouquets: { id: string; name: string; flowers: string[]; createdAt: string }[];
  snacksEnjoyed: number;
  ridesTaken: number;
  swimsCompleted: number;
  outdoorWorkouts: number;
  petCompanion: 'puppy' | 'kitty';
  petName: string;
  swimwearOn: boolean;
}

const STORAGE_KEY = 'sriya-world-sriya-park-v1';

export const DEFAULT_SRIYA_PARK_STATE: SriyaParkPersistedState = {
  bestScores: {},
  completedGames: [],
  flowersWatered: 0,
  pickedFlowers: [],
  craftedBouquets: [],
  snacksEnjoyed: 0,
  ridesTaken: 0,
  swimsCompleted: 0,
  outdoorWorkouts: 0,
  petCompanion: 'puppy',
  petName: 'Mochi',
  swimwearOn: false,
};

export function loadSriyaParkState(): SriyaParkPersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SRIYA_PARK_STATE;
    const parsed = JSON.parse(raw) as Partial<SriyaParkPersistedState>;
    return {
      ...DEFAULT_SRIYA_PARK_STATE,
      ...parsed,
      bestScores: parsed.bestScores ?? {},
      completedGames: Array.isArray(parsed.completedGames) ? parsed.completedGames : [],
      pickedFlowers: Array.isArray(parsed.pickedFlowers) ? parsed.pickedFlowers : [],
      craftedBouquets: Array.isArray(parsed.craftedBouquets) ? parsed.craftedBouquets : [],
    };
  } catch {
    return DEFAULT_SRIYA_PARK_STATE;
  }
}

export function saveSriyaParkState(state: SriyaParkPersistedState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota
  }
}

export const SRIYA_PARK_ZONES: ParkZoneDef[] = [
  {
    id: 'romantic-garden',
    name: 'Entrance & Romantic Garden',
    shortName: 'Romantic Garden',
    icon: '💖',
    accent: '#FF6FAD',
    startX: 40,
    endX: 540,
    guideX: 300,
    guideY: 660,
    description: 'Welcome Arch, Heart Flower Beds, Gazebo, Fountain & Photo Spot',
  },
  {
    id: 'swimming-pool',
    name: 'Pastel Lagoon Swimming Pool',
    shortName: 'Swimming Pool',
    icon: '🏊‍♀️',
    accent: '#5BA4E6',
    startX: 550,
    endX: 1050,
    guideX: 800,
    guideY: 685,
    description: 'Animated Pool, Flamingo Floats, Diving Board & Lounge Chairs',
  },
  {
    id: 'playground',
    name: 'Dreamy Pastel Playground',
    shortName: 'Playground',
    icon: '🛝',
    accent: '#FF9FCB',
    startX: 1060,
    endX: 1550,
    guideX: 1300,
    guideY: 680,
    description: 'Swings, Slide, Seesaw, Merry-Go-Round & Climbing Frame',
  },
  {
    id: 'flower-garden',
    name: 'Blossom Flower Garden',
    shortName: 'Flower Garden',
    icon: '🌷',
    accent: '#58C482',
    startX: 1560,
    endX: 2020,
    guideX: 1790,
    guideY: 675,
    description: 'Roses, Tulips, Sunflowers, Daisies, Lavender & Bouquet Studio',
  },
  {
    id: 'picnic-area',
    name: 'Pastel Picnic Lawn',
    shortName: 'Picnic Area',
    icon: '🧺',
    accent: '#F2A365',
    startX: 2030,
    endX: 2430,
    guideX: 2230,
    guideY: 690,
    description: 'Picnic Blankets, Baskets, Strawberry Cake & Outdoor Dining',
  },
  {
    id: 'mini-carnival',
    name: 'SRIYA PARK ♡ Mini Carnival',
    shortName: 'Mini Carnival',
    icon: '🎡',
    accent: '#8E6DE0',
    startX: 2440,
    endX: 3080,
    guideX: 2760,
    guideY: 675,
    description: 'Ferris Wheel, Carousel, Mini Train, Treats & Carnival Games',
  },
  {
    id: 'pet-playground',
    name: 'Pastel Pet Playground',
    shortName: 'Pet Playground',
    icon: '🐶',
    accent: '#FF85B8',
    startX: 3090,
    endX: 3460,
    guideX: 3275,
    guideY: 685,
    description: 'Dog & Cat Agility Tunnels, Balls, Toys & Fetch Mini-Game',
  },
  {
    id: 'outdoor-fitness',
    name: 'Outdoor Fitness Zone',
    shortName: 'Fitness Zone',
    icon: '🧘‍♀️',
    accent: '#4FB8A0',
    startX: 3470,
    endX: 3800,
    guideX: 3635,
    guideY: 685,
    description: 'Yoga Mats, Stretching Bars & Skipping Rope Wellness Deck',
  },
];

export const SRIYA_PARK_GAMES: ParkGameMeta[] = [
  { id: 'ring-toss', title: 'Pastel Ring Toss', icon: '⭕', category: 'Carnival', accent: '#FF6FAD', description: 'Time the moving aim ring and toss 8 rings onto the glowing pastel pegs!' },
  { id: 'balloon-pop', title: 'Balloon Popping', icon: '🎈', category: 'Carnival', accent: '#5BA4E6', description: 'Pop floating pastel balloons before the 20-second carnival timer ends!' },
  { id: 'catch-butterflies', title: 'Catch the Butterflies', icon: '🦋', category: 'Garden', accent: '#8E6DE0', description: 'Gently catch fluttering garden butterflies with your pastel net!' },
  { id: 'mini-bowling', title: 'Mini Bowling', icon: '🎳', category: 'Carnival', accent: '#F2A365', description: 'Line up your shot and roll the pastel bowling ball to knock down pins!' },
  { id: 'memory-match', title: 'Park Memory Match', icon: '🃏', category: 'Carnival', accent: '#FF85B8', description: 'Flip and match pairs of adorable SRIYA PARK ♡ attractions in fewest moves!' },
  { id: 'water-flowers', title: 'Watering Flowers', icon: '💧', category: 'Garden', accent: '#58C482', description: 'Water every thirsty rose, tulip, sunflower, daisy & lavender until all 8 bloom!' },
  { id: 'hidden-hearts', title: 'Find Hidden Hearts', icon: '💗', category: 'Garden', accent: '#E8669E', description: 'Spot and tap all 7 sparkling pastel hearts hidden across the garden!' },
  { id: 'pet-fetch', title: 'Pet Ball-Catching', icon: '🐾', category: 'Pet', accent: '#FF9FCB', description: 'Toss the pastel ball and guide Mochi or Luna to catch it mid-air!' },
  { id: 'ferris-wheel', title: 'Ferris Wheel Ride', icon: '🎡', category: 'Rides', accent: '#75BDF5', description: 'Board a pastel gondola and enjoy a full scenic sky rotation over SRIYA PARK ♡!' },
  { id: 'carousel-ride', title: 'Carousel Horse Ride', icon: '🎠', category: 'Rides', accent: '#CDBBFF', description: 'Choose a painted pastel horse and spin to dreamy carnival music!' },
];

export const PARK_COLLIDERS: RectCollider[] = [
  // Keep main central promenade (y = 580..655 & y = 760..855) completely wide and snag-free!
  { id: 'sp-col-gazebo', label: 'Romantic Gazebo', x: 108, y: 472, w: 184, h: 66 },
  { id: 'sp-col-fountain', label: 'Heart Fountain', x: 356, y: 492, w: 120, h: 52 },
  { id: 'sp-col-pool-top', label: 'Swimming Pool Edge', x: 604, y: 500, w: 382, h: 42 },
  { id: 'sp-col-ferris-base', label: 'Ferris Wheel Base', x: 2470, y: 484, w: 188, h: 58 },
  { id: 'sp-col-carousel-base', label: 'Carousel Platform', x: 2700, y: 488, w: 168, h: 54 },
];

export const PARK_ATTRACTIONS: ParkAttractionSpot[] = [
  { id: 'attr-gazebo', zoneId: 'romantic-garden', label: 'Romantic Gazebo & Photo Spot', icon: '📸', x: 200, y: 490, walkX: 200, walkY: 615, radius: 130, action: { kind: 'romantic-photo' } },
  { id: 'attr-fountain-hearts', zoneId: 'romantic-garden', label: 'Find Hidden Hearts', icon: '💗', x: 416, y: 520, walkX: 416, walkY: 625, radius: 110, action: { kind: 'game', gameId: 'hidden-hearts' } },
  { id: 'attr-bench-romantic', zoneId: 'romantic-garden', label: 'Sit on Heart Garden Bench', icon: '🪑', x: 310, y: 745, walkX: 310, walkY: 752, radius: 95, action: { kind: 'bench', seatX: 310, seatY: 734, label: 'Heart Garden Bench' } },

  { id: 'attr-pool', zoneId: 'swimming-pool', label: 'Swim, Float & Dive in Pool', icon: '🏊‍♀️', x: 795, y: 590, walkX: 795, walkY: 722, radius: 165, action: { kind: 'pool' } },

  { id: 'attr-swing', zoneId: 'playground', label: 'Play on Pastel Swings', icon: '🎀', x: 1128, y: 510, walkX: 1128, walkY: 622, radius: 100, action: { kind: 'playground', toy: 'swing' } },
  { id: 'attr-slide', zoneId: 'playground', label: 'Ride Curly Pastel Slide', icon: '🛝', x: 1255, y: 510, walkX: 1255, walkY: 622, radius: 100, action: { kind: 'playground', toy: 'slide' } },
  { id: 'attr-seesaw', zoneId: 'playground', label: 'Play on Seesaw', icon: '⚖️', x: 1385, y: 530, walkX: 1385, walkY: 628, radius: 95, action: { kind: 'playground', toy: 'seesaw' } },
  { id: 'attr-merry', zoneId: 'playground', label: 'Spin Merry-Go-Round', icon: '🎡', x: 1185, y: 745, walkX: 1185, walkY: 765, radius: 105, action: { kind: 'playground', toy: 'merry-go-round' } },
  { id: 'attr-climb', zoneId: 'playground', label: 'Climb Pastel Frame', icon: '🧗‍♀️', x: 1445, y: 735, walkX: 1445, walkY: 760, radius: 105, action: { kind: 'playground', toy: 'climbing' } },

  { id: 'attr-flowers', zoneId: 'flower-garden', label: 'Water & Pick Flowers', icon: '🌷', x: 1715, y: 530, walkX: 1715, walkY: 635, radius: 135, action: { kind: 'flowers' } },
  { id: 'attr-butterflies', zoneId: 'flower-garden', label: 'Catch Butterflies Game', icon: '🦋', x: 1915, y: 540, walkX: 1915, walkY: 645, radius: 120, action: { kind: 'game', gameId: 'catch-butterflies' } },
  { id: 'attr-bench-garden', zoneId: 'flower-garden', label: 'Sit on Blossom Bench', icon: '🪑', x: 1805, y: 755, walkX: 1805, walkY: 762, radius: 95, action: { kind: 'bench', seatX: 1805, seatY: 742, label: 'Blossom Bench' } },

  { id: 'attr-picnic', zoneId: 'picnic-area', label: 'Pastel Picnic & Outdoor Dining', icon: '🧺', x: 2230, y: 690, walkX: 2230, walkY: 735, radius: 155, action: { kind: 'picnic' } },

  { id: 'attr-ferris', zoneId: 'mini-carnival', label: 'Ride Pastel Ferris Wheel', icon: '🎡', x: 2564, y: 495, walkX: 2564, walkY: 612, radius: 135, action: { kind: 'game', gameId: 'ferris-wheel' } },
  { id: 'attr-carousel', zoneId: 'mini-carnival', label: 'Ride Painted Carousel', icon: '🎠', x: 2784, y: 505, walkX: 2784, walkY: 618, radius: 130, action: { kind: 'game', gameId: 'carousel-ride' } },
  { id: 'attr-treats', zoneId: 'mini-carnival', label: 'Free Cotton Candy & Popcorn', icon: '🍿', x: 2980, y: 515, walkX: 2980, walkY: 625, radius: 120, action: { kind: 'carnival-treats' } },
  { id: 'attr-ringtoss', zoneId: 'mini-carnival', label: 'Play Ring Toss & Balloons', icon: '⭕', x: 2645, y: 745, walkX: 2645, walkY: 765, radius: 120, action: { kind: 'game', gameId: 'ring-toss' } },
  { id: 'attr-bowling', zoneId: 'mini-carnival', label: 'Play Mini Bowling & Memory', icon: '🎳', x: 2915, y: 745, walkX: 2915, walkY: 765, radius: 120, action: { kind: 'game', gameId: 'mini-bowling' } },

  { id: 'attr-pets', zoneId: 'pet-playground', label: 'Play in Pet Playground', icon: '🐶', x: 3275, y: 635, walkX: 3275, walkY: 705, radius: 150, action: { kind: 'pet-area' } },

  { id: 'attr-fitness', zoneId: 'outdoor-fitness', label: 'Outdoor Yoga & Fitness', icon: '🧘‍♀️', x: 3635, y: 635, walkX: 3635, walkY: 705, radius: 145, action: { kind: 'fitness' } },
];

export const PARK_FLOWERS_CATALOG = [
  { id: 'rose', name: 'Blush Rose', emoji: '🌹', color: '#FF6FAD' },
  { id: 'tulip', name: 'Pastel Tulip', emoji: '🌷', color: '#FF9FCB' },
  { id: 'sunflower', name: 'Golden Sunflower', emoji: '🌻', color: '#FFD166' },
  { id: 'daisy', name: 'Ivory Daisy', emoji: '🌼', color: '#FFFDF9' },
  { id: 'lavender', name: 'Dream Lavender', emoji: '🪻', color: '#B59CFF' },
];

export const PARK_TREATS_CATALOG = [
  { id: 'strawberry-cake', name: 'Strawberry Cloud Cake', emoji: '🍰', kind: 'food' as const, area: 'picnic' as const },
  { id: 'finger-sandwiches', name: 'Pastel Fruit Sandwiches', emoji: '🥪', kind: 'food' as const, area: 'picnic' as const },
  { id: 'peach-tea', name: 'Iced Peach Blossom Tea', emoji: '🧋', kind: 'drink' as const, area: 'picnic' as const },
  { id: 'rose-lemonade', name: 'Sparkling Rose Lemonade', emoji: '🍹', kind: 'drink' as const, area: 'picnic' as const },
  { id: 'cotton-candy', name: 'Fluffy Pink Cotton Candy', emoji: '☁️', kind: 'food' as const, area: 'carnival' as const },
  { id: 'caramel-popcorn', name: 'Warm Butter Caramel Popcorn', emoji: '🍿', kind: 'food' as const, area: 'carnival' as const },
  { id: 'berry-slush', name: 'Blueberry Carnival Slush', emoji: '🥤', kind: 'drink' as const, area: 'carnival' as const },
];

export function createInitialParkVisitors(): ParkVisitorNpc[] {
  return [
    {
      id: 'pv-ananya',
      name: 'Ananya',
      role: 'Garden Painter',
      hairColor: '#3B2520',
      outfitColor: '#FFB3D9',
      skinTone: '#F6CFB6',
      x: 340,
      y: 660,
      waypoints: [
        { x: 340, y: 660 },
        { x: 520, y: 740 },
        { x: 240, y: 720 },
      ],
      wpIdx: 0,
      pauseSec: 2,
      stepPhase: 0,
      greeting: 'SRIYA PARK ♡ is the most magical pastel garden in the whole city! Every ride and flower bed is free to enjoy 🌸',
    },
    {
      id: 'pv-arjun',
      name: 'Arjun',
      role: 'Park Photographer',
      hairColor: '#222638',
      outfitColor: '#A8D8FF',
      skinTone: '#E8BC9E',
      x: 1750,
      y: 665,
      waypoints: [
        { x: 1750, y: 665 },
        { x: 2120, y: 650 },
        { x: 1620, y: 740 },
      ],
      wpIdx: 0,
      pauseSec: 3,
      stepPhase: 1.5,
      greeting: 'The butterflies over the tulip beds and sunset reflections on the Ferris wheel are pure magic 📸✨',
    },
    {
      id: 'pv-meera',
      name: 'Meera',
      role: 'Carnival Host',
      hairColor: '#4A2C2A',
      outfitColor: '#CDBBFF',
      skinTone: '#F4C8AC',
      x: 2740,
      y: 655,
      waypoints: [
        { x: 2740, y: 655 },
        { x: 2960, y: 665 },
        { x: 2560, y: 680 },
      ],
      wpIdx: 0,
      pauseSec: 2.5,
      stepPhase: 3,
      greeting: 'Welcome to the Mini Carnival! Enjoy unlimited free Ferris wheel rides, carousel spins, cotton candy & mini-games 🎡♡',
    },
    {
      id: 'pv-kabir',
      name: 'Kabir',
      role: 'Pet Lover',
      hairColor: '#2B2233',
      outfitColor: '#7CE0B8',
      skinTone: '#E6B696',
      x: 3240,
      y: 745,
      waypoints: [
        { x: 3240, y: 745 },
        { x: 3420, y: 720 },
        { x: 3590, y: 735 },
      ],
      wpIdx: 0,
      pauseSec: 2,
      stepPhase: 4,
      greeting: 'Your pet loves chasing balls in the Pet Playground! Try the outdoor yoga deck right next door too 🐶🧘‍♀️',
    },
  ];
}
