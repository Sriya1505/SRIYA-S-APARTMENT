import { InteractionPanelType, RoomId } from '../types/apartment';

export const ISO_TILE_W = 132;
export const ISO_TILE_H = 66;
export const ISO_ORIGIN_X = 760;
export const ISO_ORIGIN_Y = 230;

/**
 * Pure 2:1 isometric projection: converts room grid (u, v) and elevation (z)
 * into crisp SVG screen coordinates (x, y) for the center of a room floor diamond.
 */
export function isoToScreen(u: number, v: number, z = 0): { x: number; y: number } {
  return {
    x: Math.round(ISO_ORIGIN_X + (u - v) * ISO_TILE_W),
    y: Math.round(ISO_ORIGIN_Y + (u + v) * ISO_TILE_H - z),
  };
}

/**
 * Returns the 4 corner vertices of an isometric floor diamond centered at (cx, cy).
 */
export function getIsoDiamondPoints(cx: number, cy: number, scale = 0.94): string {
  const hw = ISO_TILE_W * scale;
  const hh = ISO_TILE_H * scale;
  return `${cx},${cy - hh} ${cx + hw},${cy} ${cx},${cy + hh} ${cx - hw},${cy}`;
}

export interface IsoObjectInteraction {
  id: string;
  label: string;
  emoji: string;
  description: string;
  openPanel?: InteractionPanelType;
  actionToast?: string;
}

export interface IsoRoomPlacement {
  roomId: RoomId;
  u: number;
  v: number;
  z: number; // Elevation offset (upper terrace rooms float slightly higher!)
  wallHeight: number;
  floorColor: string;
  floorAccent: string;
  wallLeft: string;
  wallRight: string;
  isOutdoor?: boolean;
  objects: IsoObjectInteraction[];
}

/**
 * Complete 19-location connected dollhouse layout preserving the real apartment door graph:
 * - Upper Terrace Wing (v = -1, z = 18): Balcony <-> Rooftop Garden <-> Swimming Pool
 * - Top Interior Row (v = 0): Laundry <-> Bathroom <-> Bedroom <-> Wardrobe <-> Beauty Studio
 * - Main Central Row (v = 1): Relaxation Lounge <-> Indoor Garden <-> Study <-> Living Room <-> Dev Studio <-> Home Theatre
 * - South Wing (v = 2): Home Gym <-> Dining Room <-> Kitchen
 * - Front Exterior (v = 3): Main Entrance (APT #15 ♡ + Shoe Rack) <-> City Boulevard
 */
export const ISO_ROOM_LAYOUT: IsoRoomPlacement[] = [
  // Upper Rooftop & Balcony Terrace Wing
  {
    roomId: 'balcony',
    u: 3,
    v: -1,
    z: 18,
    wallHeight: 28,
    floorColor: '#F3DFEC',
    floorAccent: '#FF9FCB',
    wallLeft: '#D9EEFF',
    wallRight: '#FFE6F2',
    isOutdoor: true,
    objects: [
      { id: 'bal-chairs', label: 'Outdoor Lounge Chairs', emoji: '🪑', description: 'Relax under pastel clouds & fairy lights' },
      { id: 'bal-lights', label: 'Fairy Lights & City View', emoji: '✨', description: 'Toggle evening sparkle & rain weather' },
    ],
  },
  {
    roomId: 'rooftop',
    u: 4,
    v: -1,
    z: 18,
    wallHeight: 28,
    floorColor: '#F2E5F6',
    floorAccent: '#CDBBFF',
    wallLeft: '#D9EEFF',
    wallRight: '#FFE6F2',
    isOutdoor: true,
    objects: [
      { id: 'roof-cabanas', label: 'Private Luxury Cabanas & Sky Cinema', emoji: '🌴', description: 'Relax under silk drapes, fire pit & open-air YouTube cinema', openPanel: 'rooftop-resort' },
      { id: 'roof-bar', label: 'Rooftop Smoothie Bar & Yoga Deck', emoji: '🍹', description: 'Enjoy smoothies, gelato & sunset rooftop yoga', openPanel: 'rooftop-resort' },
    ],
  },
  {
    roomId: 'pool',
    u: 5,
    v: -1,
    z: 18,
    wallHeight: 28,
    floorColor: '#EBF6FF',
    floorAccent: '#75BDF5',
    wallLeft: '#D9EEFF',
    wallRight: '#EBF6FF',
    isOutdoor: true,
    objects: [
      { id: 'pool-water', label: 'Five-Star Infinity Pool & Jacuzzi', emoji: '🏊‍♀️', description: 'Swim, float on flamingo & relax in warm marble jacuzzi', openPanel: 'rooftop-resort' },
      { id: 'pool-umbrella', label: 'Private Cabana & Smoothie Bar', emoji: '🏖️', description: 'Sunbeds, tropical drinks & underwater LEDs', openPanel: 'rooftop-resort' },
    ],
  },

  // Boutique Guest Bedroom Suite (Directly connected to Luxury Bathroom & Living Room!)
  {
    roomId: 'guest-bedroom',
    u: 1,
    v: -1,
    z: 0,
    wallHeight: 54,
    floorColor: '#FFF4F8',
    floorAccent: '#FF9FCB',
    wallLeft: '#FFF8F5',
    wallRight: '#F3EBFF',
    objects: [
      { id: 'gb-bed', label: 'King-Size Boutique Guest Bed', emoji: '🛏️', description: 'Sit, sleep, make bed & style plush sheets and pillows' },
      { id: 'gb-host', label: 'Guest Hospitality & Hosting Suite', emoji: '🛎️', description: 'Brew welcome tea, organize guest wardrobe & optionally invite friends' },
    ],
  },
  // Top Interior Row (v = 0)
  {
    roomId: 'laundry',
    u: 0,
    v: 0,
    z: 0,
    wallHeight: 54,
    floorColor: '#FFF4F8',
    floorAccent: '#A8D8FF',
    wallLeft: '#FFF8F5',
    wallRight: '#E6F2FF',
    objects: [
      { id: 'l-washer', label: 'Washer, Dryer & Detergents', emoji: '🫧', description: 'Use Ariel, Tide, Surf Excel, Comfort & Downy with 9 wash cycles', openPanel: 'laundry-studio' },
      { id: 'l-fold', label: 'Marble Folding Island & Baskets', emoji: '🧺', description: 'Sort 7 baskets, fold warm clothes & store neatly in Wardrobe', openPanel: 'laundry-studio' },
      { id: 'l-care', label: 'Ironing, Steamer & Sewing Corner', emoji: '🧵', description: 'Steam outfits, sew buttons & organize fresh linens', openPanel: 'laundry-studio' },
    ],
  },
  {
    roomId: 'bathroom',
    u: 1,
    v: 0,
    z: 0,
    wallHeight: 54,
    floorColor: '#E6F5FF',
    floorAccent: '#A8D8FF',
    wallLeft: '#F3EEFF',
    wallRight: '#EBF6FF',
    objects: [
      { id: 'b-tub', label: 'Freestanding Marble Soaking Tub', emoji: '🛁', description: 'Rose petal, lavender & bubble spa baths with warm steam', openPanel: 'bathroom-spa' },
      { id: 'b-mirror', label: 'Double Vanity, Shower & Real Skincare', emoji: '🚿', description: 'Cetaphil, CeraVe, Plum, heated towels & rainfall shower', openPanel: 'bathroom-spa' },
    ],
  },
  {
    roomId: 'bedroom',
    u: 2,
    v: 0,
    z: 0,
    wallHeight: 56,
    floorColor: '#F5DFD3',
    floorAccent: '#E7C8B8',
    wallLeft: '#FFF0F7',
    wallRight: '#F3EBFF',
    objects: [
      { id: 'bed-main', label: 'Cloud Pastel Bed', emoji: '🛏️', description: 'Soft pink & baby-blue bedding with bunny plush' },
      { id: 'bed-phone', label: "Sriya's Blue iPhone 15", emoji: '📱', description: 'Pick up or open Sriya’s Blue iPhone 15', openPanel: 'iphone' },
      { id: 'bed-alarm', label: 'Alarm Clock & Mirror', emoji: '⏰', description: 'Manage morning alarms & lamps', openPanel: 'alarm' },
    ],
  },
  {
    roomId: 'wardrobe',
    u: 3,
    v: 0,
    z: 0,
    wallHeight: 56,
    floorColor: '#F7E3EC',
    floorAccent: '#FF9FCB',
    wallLeft: '#FFF5FA',
    wallRight: '#F7EFFF',
    objects: [
      { id: 'w-racks', label: 'Pastel Outfit Racks', emoji: '👗', description: 'Change hairstyles, outfits, gym & cooking looks', openPanel: 'wardrobe' },
      { id: 'w-mirror', label: 'Full-Length Mirror', emoji: '🪞', description: 'Preview Sriya’s complete look', openPanel: 'mirror' },
    ],
  },
  {
    roomId: 'beauty',
    u: 4,
    v: 0,
    z: 0,
    wallHeight: 56,
    floorColor: '#F8E3EE',
    floorAccent: '#FF9FCB',
    wallLeft: '#FFF0F7',
    wallRight: '#F3EAFF',
    objects: [
      { id: 'be-vanity', label: 'Hollywood LED Makeup Vanity', emoji: '💄', description: 'MAC, Charlotte Tilbury, Fenty, Rare Beauty, Dior & Huda makeup', openPanel: 'beauty-studio' },
      { id: 'be-dyson', label: 'Dyson Airwrap Hair Station', emoji: '💨', description: 'Interactive Dyson Airwrap, Supersonic, Airstrait & haircare', openPanel: 'beauty-studio' },
      { id: 'be-skin', label: 'Skincare, Perfume & Nail Spa', emoji: '🫧', description: 'Cetaphil, CeraVe, Miss Dior, Chanel Chance, jewelry & gel nails', openPanel: 'beauty-studio' },
    ],
  },

  // Main Central Row (v = 1)
  {
    roomId: 'lounge',
    u: 0,
    v: 1,
    z: 0,
    wallHeight: 54,
    floorColor: '#F5E7EA',
    floorAccent: '#FF9FCB',
    wallLeft: '#FFF5F8',
    wallRight: '#EDF9F3',
    objects: [
      { id: 'lounge-daybed', label: 'Cloud Daybed & Tea Cart', emoji: '🫖', description: 'Unwind by the garden window with rose matcha tea' },
      { id: 'lounge-vinyl', label: 'Lo-Fi Vinyl & Aromatherapy', emoji: '🎶', description: 'Play cozy lo-fi records, rain & chimes', openPanel: 'music' },
      { id: 'lounge-reading', label: 'Reading Cushion Nook', emoji: '📚', description: 'Curl up with books from Sriya’s Personal Library', openPanel: 'books' },
    ],
  },
  {
    roomId: 'garden',
    u: 1,
    v: 1,
    z: 0,
    wallHeight: 54,
    floorColor: '#DCF5E6',
    floorAccent: '#7CE0B8',
    wallLeft: '#F0FFF7',
    wallRight: '#E6F5FF',
    objects: [
      { id: 'g-fountain', label: 'Marble Fountain, 15 Flowers & Greenhouse', emoji: '🌸', description: 'Plant flowers, harvest kitchen crops & craft bouquets', openPanel: 'garden-hub' },
      { id: 'g-swing', label: 'White Garden Swing & Cherry Blossoms', emoji: '🌿', description: 'Relax by the lily-pad pond, butterflies & fairy lights', openPanel: 'garden-hub' },
    ],
  },
  {
    roomId: 'study',
    u: 2,
    v: 1,
    z: 0,
    wallHeight: 56,
    floorColor: '#F3DFD6',
    floorAccent: '#FF9FCB',
    wallLeft: '#FFF0F7',
    wallRight: '#F3EBFF',
    objects: [
      { id: 's-desk', label: 'Creative Desk & Productivity Board', emoji: '🎓', description: 'Tasks, Pomodoro timer, projects, notes & DreamOS link', openPanel: 'study-hub' },
      { id: 's-art', label: 'Art & Painting Corner', emoji: '🎨', description: 'Paint on canvas, watercolor, sketch & display on wall', openPanel: 'studio-art' },
      { id: 's-mood', label: 'Pinterest Inspiration Wall', emoji: '📌', description: 'Pin Polaroids, quotes, palettes & upload custom images', openPanel: 'studio-inspiration' },
      { id: 's-journal', label: 'Journaling & Scrapbooking Nook', emoji: '📔', description: 'Pink journal, weekly planner & iPhone calendar sync', openPanel: 'studio-journal' },
      { id: 's-books', label: 'Personal Creative Library', emoji: '📚', description: 'Browse Rina Kent, Ana Huang, Dork Diaries & art books', openPanel: 'books' },
    ],
  },
  {
    roomId: 'living',
    u: 3,
    v: 1,
    z: 0,
    wallHeight: 58,
    floorColor: '#F4DFD0',
    floorAccent: '#FF9FCB',
    wallLeft: '#FFF5FA',
    wallRight: '#EBF5FF',
    objects: [
      { id: 'l-sofa', label: 'Plush Baby-Blue Sofa & TV', emoji: '🛋️', description: 'Relax on sofa, toggle retro pixel TV & lamp' },
      { id: 'l-smart', label: 'Smart Home Hub', emoji: '🏠', description: 'Control lights, AC, modes & seasonal decor', openPanel: 'smart-home' },
      { id: 'l-shoes', label: 'Indoor Entry Shoe Tray', emoji: '👟', description: 'Switch between outdoor Nike & indoor slippers', openPanel: 'shoe-rack' },
    ],
  },
  {
    roomId: 'developer',
    u: 4,
    v: 1,
    z: 0,
    wallHeight: 58,
    floorColor: '#EADCF5',
    floorAccent: '#75BDF5',
    wallLeft: '#F0E8FF',
    wallRight: '#E3F0FF',
    objects: [
      { id: 'd-pc', label: 'Triple-Monitor DreamOS PC', emoji: '💻', description: 'Code Editor, Terminal, File Explorer & GitHub', openPanel: 'computer' },
      { id: 'd-rgb', label: 'RGB Gaming Tower & Chair', emoji: '🖥️', description: 'Customize dual/triple monitors & desk RGB' },
    ],
  },
  {
    roomId: 'theatre',
    u: 5,
    v: 1,
    z: 0,
    wallHeight: 56,
    floorColor: '#292F59',
    floorAccent: '#FF6FAD',
    wallLeft: '#22274A',
    wallRight: '#1C2140',
    objects: [
      { id: 't-screen', label: '4K YouTube Cinema Screen', emoji: '🎬', description: 'Watch real YouTube videos with official player controls & remote', openPanel: 'cinema-studio' },
      { id: 't-popcorn', label: 'Popcorn Bar & Luxury Recliners', emoji: '🍿', description: 'Popcorn, nachos, chilled drinks & Solo/Duo/Group recliners', openPanel: 'cinema-studio' },
      { id: 't-gaming', label: 'RGB Gaming & Arcade Corner', emoji: '🎮', description: 'Play Star Catcher Arcade & Pastel Memory Match', openPanel: 'cinema-studio' },
    ],
  },

  // South Interior Wing (v = 2)
  {
    roomId: 'gym',
    u: 1,
    v: 2,
    z: 0,
    wallHeight: 56,
    floorColor: '#F2E8F7',
    floorAccent: '#FF91BD',
    wallLeft: '#FFF0F7',
    wallRight: '#E6F2FF',
    objects: [
      { id: 'gym-cardio', label: 'Treadmill & Exercise Bike', emoji: '🏃‍♀️', description: 'Cardio workouts with live timer & animations' },
      { id: 'gym-weights', label: 'Dumbbells, Bench & Yoga Mat', emoji: '🏋️‍♀️', description: 'Open Workout Tracker & exercise library', openPanel: 'gym-tracker' },
    ],
  },
  {
    roomId: 'dining',
    u: 2,
    v: 2,
    z: 0,
    wallHeight: 56,
    floorColor: '#F5E0D2',
    floorAccent: '#FF9FCB',
    wallLeft: '#FFF6FA',
    wallRight: '#F2ECFF',
    objects: [
      { id: 'din-table', label: 'Luxury Marble Dining Table', emoji: '🍽️', description: 'Eat freshly cooked Kitchen meals, light candles & style 7 setups', openPanel: 'dining' },
      { id: 'din-buffet', label: 'Glass Buffet & Café Corner', emoji: '☕', description: 'Fine ceramic tableware, espresso bar, masala chai & pastries', openPanel: 'dining' },
      { id: 'din-kitchen', label: 'Serve & Eat Fresh Dishes', emoji: '🍰', description: 'Progressive meal eating synced directly with Kitchen', openPanel: 'kitchen-dining' },
    ],
  },
  {
    roomId: 'kitchen',
    u: 3,
    v: 2,
    z: 0,
    wallHeight: 56,
    floorColor: '#FFF0F7',
    floorAccent: '#A8D8FF',
    wallLeft: '#FFF8F5',
    wallRight: '#E8F4FF',
    objects: [
      { id: 'k-fridge', label: 'Pastel Refrigerator & Freezer', emoji: '🧊', description: '32 ingredients across 6 categories & basket', openPanel: 'kitchen-fridge' },
      { id: 'k-recipes', label: 'Interactive Recipe Book (31+)', emoji: '📖', description: 'Step-by-step Indian, Breakfast, Snacks & Desserts', openPanel: 'kitchen-recipes' },
      { id: 'k-stove', label: 'Stove, Oven & Prep Counter', emoji: '🍳', description: 'Cook with live timers, heat controls & plating', openPanel: 'kitchen-cook' },
    ],
  },

  // Front Exterior Entrance & City Boulevard (v = 3)
  {
    roomId: 'exterior',
    u: 3,
    v: 3,
    z: -4,
    wallHeight: 38,
    floorColor: '#F4EAF9',
    floorAccent: '#FF9FCB',
    wallLeft: '#FFE6F2',
    wallRight: '#D9EEFF',
    isOutdoor: true,
    objects: [
      { id: 'e-door', label: 'APT #15 ♡ Main Entrance Door', emoji: '🚪', description: 'Ring doorbell & walk inside Sriya’s apartment' },
      { id: 'e-shoes', label: 'Outdoor Pastel Shoe Rack', emoji: '👟', description: 'Nike sneakers, sandals, cute slippers & flip-flops', openPanel: 'shoe-rack' },
    ],
  },
  {
    roomId: 'city',
    u: 4,
    v: 3,
    z: -4,
    wallHeight: 36,
    floorColor: '#E8EFF8',
    floorAccent: '#7CE0B8',
    wallLeft: '#FFE8F2',
    wallRight: '#D9EEFF',
    isOutdoor: true,
    objects: [
      { id: 'c-shops', label: 'Café, Mall, Salon & Shops', emoji: '🏙️', description: 'Explore 8 cozy city destinations & Sakura Park' },
      { id: 'c-grocery', label: 'City Grocery & Matcha Tea House', emoji: '🛒', description: 'Restock fresh groceries or sip rose matcha & boba', openPanel: 'kitchen-grocery' },
    ],
  },
];

export function getIsoPlacement(roomId: RoomId): IsoRoomPlacement {
  return ISO_ROOM_LAYOUT.find((r) => r.roomId === roomId) ?? ISO_ROOM_LAYOUT[0];
}
