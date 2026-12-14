export type AchievementId =
  | 'first-coffee'
  | 'first-recipe'
  | 'fitness-girl'
  | 'first-computer-session'
  | 'first-code-project'
  | 'first-saved-file'
  | 'code-queen'
  | 'plant-mom'
  | 'interior-designer'
  | 'first-furniture-purchase'
  | 'dream-bedroom'
  | 'gaming-room-makeover'
  | 'zen-lounge'
  | 'movie-night'
  | 'shopping-queen'
  | 'apartment-perfectionist';

export interface AchievementDef {
  id: AchievementId;
  title: string;
  description: string;
  icon: string;
  unlockLabel: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-coffee',
    title: 'First Coffee',
    description: 'Brew a cozy cup of pastel coffee in the Kitchen or City Café.',
    icon: '☕',
    unlockLabel: 'Barista Collectible Badge',
  },
  {
    id: 'first-recipe',
    title: 'First Recipe',
    description: 'Cook and plate your very first homemade dish step by step.',
    icon: '🍳',
    unlockLabel: 'Chef Star Ribbon',
  },
  {
    id: 'fitness-girl',
    title: 'Fitness Girl',
    description: 'Complete a workout session in Sriya’s Home Gym.',
    icon: '🏋️‍♀️',
    unlockLabel: 'Wellness Trophy',
  },
  {
    id: 'first-computer-session',
    title: 'First Computer Session',
    description: 'Walk to the Developer Room desk and boot up Sriya’s Virtual Computer.',
    icon: '🖥️',
    unlockLabel: 'DreamOS Starter Sticker',
  },
  {
    id: 'first-saved-file',
    title: 'First Saved File',
    description: 'Create and save a real file in DreamCode Studio or File Explorer.',
    icon: '💾',
    unlockLabel: 'VFS Archivist Badge',
  },
  {
    id: 'first-code-project',
    title: 'First Code Project',
    description: 'Run a real HTML, CSS, or JavaScript project in Live Preview.',
    icon: '🚀',
    unlockLabel: 'Builder Star Charm',
  },
  {
    id: 'code-queen',
    title: 'Coding Queen',
    description: 'Save 3+ files or run 2+ code projects on Sriya’s Virtual Computer.',
    icon: '💻',
    unlockLabel: 'Coding Queen Crown',
  },
  {
    id: 'plant-mom',
    title: 'Plant Mom',
    description: 'Water flowers in the Indoor Garden or Rooftop Terrace.',
    icon: '🌿',
    unlockLabel: 'Botanical Ribbon',
  },
  {
    id: 'interior-designer',
    title: 'Interior Designer',
    description: 'Place furniture or restyle walls & floors using Room Edit Mode.',
    icon: '🎨',
    unlockLabel: 'Designer Ribbon',
  },
  {
    id: 'first-furniture-purchase',
    title: 'First Home Decor',
    description: 'Add your first decor piece from the Pastel Furniture Showroom.',
    icon: '🛋️',
    unlockLabel: 'Showroom Collector Star',
  },
  {
    id: 'dream-bedroom',
    title: 'Dream Bedroom',
    description: 'Place 2+ custom pieces or restyle your Bedroom in Edit Mode.',
    icon: '🛏️',
    unlockLabel: 'Cozy Suite Badge',
  },
  {
    id: 'gaming-room-makeover',
    title: 'Gaming Room Makeover',
    description: 'Upgrade your Developer & Gaming Room with custom furniture or RGB setup.',
    icon: '🎮',
    unlockLabel: 'Battlestation Trophy',
  },
  {
    id: 'zen-lounge',
    title: 'Zen Lounge Queen',
    description: 'Unwind with rose matcha tea & lo-fi vibes in the Relaxation Lounge.',
    icon: '🫖',
    unlockLabel: 'Serenity Tea Ribbon',
  },
  {
    id: 'movie-night',
    title: 'Movie Night',
    description: 'Start Movie-Night Mode with popcorn in the Home Theatre.',
    icon: '🎬',
    unlockLabel: 'Cinema Star Badge',
  },
  {
    id: 'shopping-queen',
    title: 'Style Collector',
    description: 'Add a new piece from the Boutique, Showroom, or City Mall.',
    icon: '🛍️',
    unlockLabel: 'Boutique Stylist Ribbon',
  },
  {
    id: 'apartment-perfectionist',
    title: 'Apartment Perfectionist',
    description: 'Unlock 5+ achievements or complete a full self-care & home routine.',
    icon: '👑',
    unlockLabel: 'Golden Crown Collectible',
  },
];

export type SmartHomeModeId = 'morning' | 'study' | 'gym' | 'movie' | 'relax' | 'night';

export interface SmartHomeModeDef {
  id: SmartHomeModeId;
  label: string;
  icon: string;
  description: string;
  targetTime: 'morning' | 'evening' | 'night';
  acTemp: number;
  lightsOn: boolean;
  curtainsOpen: boolean;
}

export const SMART_HOME_MODES: SmartHomeModeDef[] = [
  {
    id: 'morning',
    label: 'Morning Mode',
    icon: '☀️',
    description: 'Opens curtains, bright morning lighting, fresh 22°C breeze.',
    targetTime: 'morning',
    acTemp: 22,
    lightsOn: true,
    curtainsOpen: true,
  },
  {
    id: 'study',
    label: 'Study Mode',
    icon: '📚',
    description: 'Focus lighting, crisp 21°C AC, quiet lo-fi atmosphere.',
    targetTime: 'morning',
    acTemp: 21,
    lightsOn: true,
    curtainsOpen: true,
  },
  {
    id: 'gym',
    label: 'Gym Mode',
    icon: '💪',
    description: 'Cool 19°C workout AC, energetic lighting across studio.',
    targetTime: 'morning',
    acTemp: 19,
    lightsOn: true,
    curtainsOpen: true,
  },
  {
    id: 'movie',
    label: 'Movie Mode',
    icon: '🎬',
    description: 'Dims room lights, draws curtains, cozy 21°C cinema glow.',
    targetTime: 'night',
    acTemp: 21,
    lightsOn: false,
    curtainsOpen: false,
  },
  {
    id: 'relax',
    label: 'Relax Mode',
    icon: '🌸',
    description: 'Warm pink sunset glow, 23°C cozy temp, soft fairy lights.',
    targetTime: 'evening',
    acTemp: 23,
    lightsOn: true,
    curtainsOpen: true,
  },
  {
    id: 'night',
    label: 'Night Mode',
    icon: '🌙',
    description: 'Starry night sky, dimmed bedroom lamps, peaceful 22°C sleep.',
    targetTime: 'night',
    acTemp: 22,
    lightsOn: false,
    curtainsOpen: false,
  },
];

export type SeasonOccasionId = 'none' | 'sakura' | 'valentine' | 'birthday' | 'christmas';

export const SEASON_OCCASIONS: {
  id: SeasonOccasionId;
  label: string;
  emoji: string;
  bannerText: string;
}[] = [
  { id: 'none', label: 'Everyday Pastel', emoji: '✨', bannerText: '' },
  { id: 'sakura', label: 'Spring Sakura', emoji: '🌸', bannerText: 'Cherry Blossom Festival 🌸' },
  { id: 'valentine', label: "Valentine's Day", emoji: '💝', bannerText: "Happy Valentine's Day 💝" },
  { id: 'birthday', label: "Sriya's Birthday", emoji: '🎂', bannerText: "Happy Birthday, Sriya! 🎂♡" },
  { id: 'christmas', label: 'Cozy Christmas', emoji: '🎄', bannerText: 'Cozy Pastel Winter Holidays 🎄' },
];

export interface DailyRoutineTask {
  id: string;
  period: 'Morning' | 'Afternoon' | 'Evening' | 'Night';
  label: string;
  emoji: string;
}

export const DAILY_ROUTINE_TASKS: DailyRoutineTask[] = [
  // Morning
  { id: 'm-wake', period: 'Morning', label: 'Wake up & check alarm', emoji: '⏰' },
  { id: 'm-skin', period: 'Morning', label: 'Morning skincare routine', emoji: '🧴' },
  { id: 'm-outfit', period: 'Morning', label: 'Choose pastel outfit & shoes', emoji: '👗' },
  { id: 'm-coffee', period: 'Morning', label: 'Make breakfast & drink coffee', emoji: '☕' },
  // Afternoon
  { id: 'a-code', period: 'Afternoon', label: 'Code or study on DreamOS', emoji: '💻' },
  { id: 'a-lunch', period: 'Afternoon', label: 'Cook homemade lunch', emoji: '🍛' },
  { id: 'a-plants', period: 'Afternoon', label: 'Water garden & rooftop flowers', emoji: '🌿' },
  // Evening
  { id: 'e-gym', period: 'Evening', label: 'Exercise in Home Gym', emoji: '🏋️‍♀️' },
  { id: 'e-tea', period: 'Evening', label: 'Unwind with herbal tea in Relaxation Lounge', emoji: '🫖' },
  { id: 'e-city', period: 'Evening', label: 'Explore City or go shopping', emoji: '🏙️' },
  // Night
  { id: 'n-movie', period: 'Night', label: 'Watch Home Theatre movie night', emoji: '🎬' },
  { id: 'n-laundry', period: 'Night', label: 'Wash & fold laundry', emoji: '🧺' },
  { id: 'n-sleep', period: 'Night', label: 'Check iPhone & rest in Bedroom', emoji: '🌙' },
];

export interface NpcVisitorDef {
  id: 'maya' | 'aarav' | 'chloe';
  name: string;
  role: string;
  hairColor: string;
  topColor: string;
  bottomColor: string;
  greeting: string;
}

export const NPC_VISITORS: NpcVisitorDef[] = [
  {
    id: 'maya',
    name: 'Maya',
    role: 'Best Friend · Coffee Lover',
    hairColor: '#5B3A29',
    topColor: '#CDBBFF',
    bottomColor: '#FF9FCB',
    greeting: 'Your pastel apartment is literally dream goals, Sriya! ♡',
  },
  {
    id: 'chloe',
    name: 'Chloe',
    role: 'Design Buddy · Plant Fan',
    hairColor: '#E09F7D',
    topColor: '#A8D8FF',
    bottomColor: '#FFF8F5',
    greeting: 'Movie night or rooftop sunset? Count me in! ✨',
  },
  {
    id: 'aarav',
    name: 'Aarav',
    role: 'Dev Friend · Foodie',
    hairColor: '#25232E',
    topColor: '#75BDF5',
    bottomColor: '#303B60',
    greeting: 'Did someone say homemade biryani & coding sprint?! 🍛',
  },
];

export const PERSONAL_BEAUTY_ITEMS = {
  skincare: [
    { id: 'cleanser', label: 'Cloud Foam Cleanser', emoji: '🫧' },
    { id: 'toner', label: 'Rose Water Toner', emoji: '🌹' },
    { id: 'serum', label: 'Glow Vitamin Serum', emoji: '✨' },
    { id: 'moisturizer', label: 'Pastel Gel Cream', emoji: '💧' },
    { id: 'lipbalm', label: 'Strawberry Lip Balm', emoji: '🍓' },
  ],
  perfumes: [
    { id: 'sakura-mist', label: 'Sakura Cloud Mist', emoji: '🌸' },
    { id: 'vanilla-dream', label: 'Vanilla Cotton Dream', emoji: '🧁' },
    { id: 'ocean-breeze', label: 'Baby-Blue Ocean Dew', emoji: '🌊' },
  ],
  accessories: [
    { id: 'pearl-watch', label: 'Rose-Gold Pearl Watch', emoji: '⌚' },
    { id: 'heart-necklace', label: 'Crystal Heart Necklace', emoji: '💎' },
    { id: 'mini-handbag', label: 'Pastel Quilted Handbag', emoji: '👜' },
    { id: 'hydro-flask', label: 'Baby-Blue Water Bottle', emoji: '🧴' },
  ],
};

export interface CinemaChannel {
  id: string;
  title: string;
  genre: string;
  bgA: string;
  bgB: string;
  accent: string;
  tagline: string;
}

export const CINEMA_CHANNELS: CinemaChannel[] = [
  {
    id: 'pastel-sky',
    title: 'Clouds Over Sakura Hill',
    genre: 'Original Cozy Animation',
    bgA: '#FF9FCB',
    bgB: '#A8D8FF',
    accent: '#FFF8F5',
    tagline: 'Drifting clouds, floating blossoms & dreamy lo-fi chords',
  },
  {
    id: 'starry-voyage',
    title: 'Pixel Galaxy Express',
    genre: 'Original Sci-Fi Short',
    bgA: '#1E2448',
    bgB: '#5B4B9A',
    accent: '#A8D8FF',
    tagline: 'A cozy pastel train gliding through sparkling constellations',
  },
  {
    id: 'cafe-fireplace',
    title: 'Rainy Café Hearth',
    genre: 'Ambient Cozy Fireplace',
    bgA: '#4A314D',
    bgB: '#FF8552',
    accent: '#FFD166',
    tagline: 'Crackling warm pixel hearth with soft evening rain',
  },
  {
    id: 'sakura-live',
    title: 'Neon Pastel Synth Concert',
    genre: 'Music Visualizer',
    bgA: '#303B60',
    bgB: '#FF6FAD',
    accent: '#75BDF5',
    tagline: 'Animated retro synth waves & dancing pastel lights',
  },
];
