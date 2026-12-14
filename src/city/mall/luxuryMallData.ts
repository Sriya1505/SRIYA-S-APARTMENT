import { CharacterOutfitId, CharacterShoeId } from '../../character/characterTypes';
import { FLOOR1_LUXURY_PRODUCTS } from './mallCatalogFloor1';
import { FLOOR2_LUXURY_PRODUCTS } from './mallCatalogFloor2';
import { FLOOR3_LUXURY_PRODUCTS } from './mallCatalogFloor3';

export const DREAMLIGHT_MALL_STORAGE_KEY = 'sriyas-world-dreamlight-mall-v1';

export type LuxuryMallFloor = 1 | 2 | 3;

export type LuxuryStoreId =
  // Floor 1 — Haute Couture, Sneakers, Handbags & Fine Jewellery (4 flagship stores)
  | 'fashion'
  | 'shoes'
  | 'handbags'
  | 'jewellery'
  // Floor 2 — Beauty, Fragrance, Rolex Horology & Tech Studio (4 flagship stores)
  | 'beauty'
  | 'perfume'
  | 'watches'
  | 'electronics'
  // Floor 3 — Luxury Home Decor, Plush & Toys, Five-Star Dining & Gelato (4 flagship stores)
  | 'decor'
  | 'toys'
  | 'dining'
  | 'icecream';

export type MallEventId =
  | 'grand-atrium'
  | 'seasonal-festival'
  | 'birthday-gala'
  | 'fashion-show'
  | 'product-launch'
  | 'mall-concert';

export type FlagshipArtKey =
  // SRIYA BOUTIQUE ♡ clothing silhouettes
  | 'dress-gown'
  | 'dress-midi'
  | 'dress-couture'
  | 'dress-coord'
  | 'top-blouse'
  | 'top-shirt'
  | 'top-sweater'
  | 'bottom-skirt'
  | 'bottom-trousers'
  | 'bottom-jeans'
  | 'outer-jacket'
  | 'acc-handbag'
  | 'acc-accessories'
  | 'shoe-heels'
  // NIKE ♡ – JUST DO IT footwear silhouettes
  | 'nike-af1'
  | 'nike-airmax'
  | 'nike-dunk'
  | 'nike-jordan1'
  | 'nike-pegasus'
  | 'nike-revolution'
  | 'nike-blazer'
  | 'nike-metcon'
  | 'nike-slides'
  | 'nike-basketball'
  // SEPHORA recognizable beauty silhouettes
  | 'seph-lipstick'
  | 'seph-lipgloss'
  | 'seph-foundation'
  | 'seph-concealer'
  | 'seph-perfume-rose'
  | 'seph-perfume-vanilla'
  | 'seph-cleanser'
  | 'seph-serum'
  | 'seph-moisturizer'
  | 'seph-sunscreen'
  | 'seph-mascara'
  | 'seph-eyeliner'
  | 'seph-blush'
  | 'seph-palette'
  | 'seph-brushes'
  | 'seph-sponge';

export interface LuxuryMallProduct {
  id: string;
  storeId: LuxuryStoreId;
  name: string;
  category: string;
  section?: string;
  artKey?: FlagshipArtKey;
  price: number;
  description: string;
  colors: { label: string; hex: string; secondaryHex?: string }[];
  sizes?: string[];
  tryOnKind?: 'dress' | 'top' | 'shoes' | 'makeup' | 'perfume' | 'bag';
  wardrobeOutfitId?: CharacterOutfitId;
  wardrobeShoeId?: CharacterShoeId;
  beautyProductId?: string;
  specs?: { cushion?: string; traction?: string; weight?: string; finish?: string };
  linkedHomeCatalogId?: string;
  accent: string;
}

export interface LuxuryStoreSpec {
  id: LuxuryStoreId;
  name: string;
  shortName: string;
  tagline?: string;
  floor: LuxuryMallFloor;
  category: 'Fashion' | 'Beauty' | 'Lifestyle' | 'Tech' | 'Dining' | 'Horology';
  x: number; // Storefront X in 3200-wide floor concourse
  w: number;
  accent: string;
  wallTint: string;
  assistantName: string;
  assistantGreeting: string;
  description: string;
  interiorTheme: 'boutique' | 'nike' | 'sephora' | 'rolex' | 'gallery' | 'tech' | 'dining';
}

export interface MallCartEntry {
  key: string;
  product: LuxuryMallProduct;
  colorLabel: string;
  colorHex: string;
  size: string;
  qty: number;
}

export interface MallReceiptRecord {
  id: string;
  receiptNo: string;
  dateISO: string;
  summary: string;
  itemCount: number;
  totalCoins: number;
  balanceAfter: number;
}

export interface MallOwnedItem {
  id: string;
  productId: string;
  storeId: LuxuryStoreId;
  name: string;
  colorLabel: string;
  colorHex: string;
  size: string;
  qty: number;
  purchasedAt: string;
}

export interface MallAchievementDef {
  id: string;
  title: string;
  description: string;
  rewardCoins: number;
}

export interface DreamlightMallPersistedState {
  coins: number;
  lastAllowanceDate: string;
  ownedItems: MallOwnedItem[];
  favoriteProductIds: string[];
  purchaseHistory: MallReceiptRecord[];
  visitedStoreIds: LuxuryStoreId[];
  activeEvent: MallEventId;
  unlockedAchievementIds: string[];
  photosTaken: number;
}

export const EMPTY_DREAMLIGHT_MALL_STATE: DreamlightMallPersistedState = {
  coins: 5000,
  lastAllowanceDate: '',
  ownedItems: [],
  favoriteProductIds: [],
  purchaseHistory: [],
  visitedStoreIds: [],
  activeEvent: 'grand-atrium',
  unlockedAchievementIds: [],
  photosTaken: 0,
};

export const SRIYA_BOUTIQUE_SECTIONS = [
  'All',
  'Dresses',
  'Tops & Co-ords',
  'Bottoms & Blazers',
  'Ethnic & Traditional',
  'Winter & Active',
  'Footwear & Accessories',
] as const;

export const NIKE_STORE_SECTIONS = [
  'All',
  'Air Force & Jordan',
  'Dunk & Air Max',
  'Running & Training',
  'Sportswear',
  'Gym Accessories',
] as const;

export const SEPHORA_STORE_SECTIONS = [
  'All',
  'Face Makeup',
  'Eyes & Lips',
  'Tools',
  'Skincare',
  'Haircare',
] as const;

/**
 * 12 Grand Flagship Luxury Stores symmetrically arranged across 3 Floors (4 spacious 540px stores per floor).
 * Book Store, Stationery Store, Premium Cafe, Dessert Bakery, Food Court & Salon/Spa have been removed completely.
 */
export const LUXURY_MALL_STORES: LuxuryStoreSpec[] = [
  // ==================== FLOOR 1 — HAUTE COUTURE, SNEAKERS, HANDBAGS & JEWELLERY (4 STORES) ====================
  {
    id: 'fashion',
    name: 'SRIYA BOUTIQUE ♡',
    shortName: 'SRIYA BOUTIQUE ♡',
    tagline: 'Pink, Cream & Champagne Gold Designer Fashion · Syncs to Wardrobe',
    floor: 1,
    category: 'Fashion',
    x: 110,
    w: 540,
    accent: '#FF85B8',
    wallTint: '#FFF1F7',
    assistantName: 'Ananya (Couture Stylist)',
    assistantGreeting: 'Welcome to SRIYA BOUTIQUE ♡! Browse 24 designer dresses, co-ords, ethnic wear, coats, heels & accessories — try them live in our velvet fitting room!',
    description: 'Pink-and-cream flagship fashion atelier with mannequins, fitting rooms, ethnic couture, everyday looks & accessories.',
    interiorTheme: 'boutique',
  },
  {
    id: 'shoes',
    name: 'NIKE ♡ – JUST DO IT',
    shortName: 'NIKE ♡',
    tagline: 'JUST DO IT · Sneaker Wall, Performance Footwear & Sportswear',
    floor: 1,
    category: 'Fashion',
    x: 710,
    w: 540,
    accent: '#E11D2E',
    wallTint: '#161820',
    assistantName: 'Vikram (Nike Specialist)',
    assistantGreeting: 'Welcome to NIKE ♡ — JUST DO IT! Explore Air Force 1, Air Jordan, Dunk Low, Air Max, Pegasus, Metcon & full sportswear — purchased shoes update your footwear live!',
    description: 'Black, white & red Nike showroom with floating sneaker platforms, Swoosh wall, sportswear racks & comparison studio.',
    interiorTheme: 'nike',
  },
  {
    id: 'handbags',
    name: 'LUXURY HANDBAGS BOUTIQUE',
    shortName: 'LUXURY HANDBAGS',
    tagline: 'Dior, Chanel, LV, Gucci, Prada, YSL & Hermès-Inspired Atelier',
    floor: 1,
    category: 'Fashion',
    x: 1950,
    w: 540,
    accent: '#DFC088',
    wallTint: '#FAF5EE',
    assistantName: 'Celeste (Leather Concierge)',
    assistantGreeting: 'Bonjour Sriya! Discover our 18 haute leather icons on individual illuminated pedestals — from Lady Dior & Classic Flap to Birkin & Kelly silhouettes.',
    description: 'Ivory, black & champagne-gold designer handbag gallery with glass display cabinets and individual marble pedestals.',
    interiorTheme: 'gallery',
  },
  {
    id: 'jewellery',
    name: 'LUMIÈRE FINE JEWELLERY',
    shortName: 'FINE JEWELLERY',
    tagline: 'Diamonds, 22K Gold, Pearls & Engagement Rings',
    floor: 1,
    category: 'Fashion',
    x: 2550,
    w: 540,
    accent: '#DFC088',
    wallTint: '#FFFBF2',
    assistantName: 'Meenakshi (Gemologist)',
    assistantGreeting: 'Welcome to Lumière Fine Jewellery! Inspect solitaire diamond necklaces, 22K gold sets, engagement rings, pearls & velvet gift boxes in our illuminated salon.',
    description: 'Champagne-gold & ivory fine jewellery boutique featuring glass counters, velvet display stands & private mirrors.',
    interiorTheme: 'gallery',
  },

  // ==================== FLOOR 2 — BEAUTY, FRAGRANCE, ROLEX & TECH STUDIO (4 STORES) ====================
  {
    id: 'beauty',
    name: 'SEPHORA',
    shortName: 'SEPHORA',
    tagline: 'Makeup · Skincare · Haircare · Dior, Charlotte Tilbury, Fenty & Rare',
    floor: 2,
    category: 'Beauty',
    x: 110,
    w: 540,
    accent: '#14151A',
    wallTint: '#FAFAFC',
    assistantName: 'Nisha (Sephora Pro Artist)',
    assistantGreeting: 'Welcome to SEPHORA! Explore 26 prestige Makeup, Skincare & Haircare icons from Dior, Charlotte Tilbury, Fenty, Rare Beauty, Huda, NARS, MAC & Laneige!',
    description: 'Iconic black-and-white Sephora flagship with illuminated tester stations, mirrors & dedicated skincare, makeup & haircare zones.',
    interiorTheme: 'sephora',
  },
  {
    id: 'perfume',
    name: 'JARDIN DE PARFUM',
    shortName: 'PERFUME BOUTIQUE',
    tagline: 'Chanel, Dior, YSL, Gucci, Prada & Tom Ford Fragrance Showroom',
    floor: 2,
    category: 'Beauty',
    x: 710,
    w: 540,
    accent: '#DFC088',
    wallTint: '#FFF9F2',
    assistantName: 'Amélie (Master Perfumer)',
    assistantGreeting: 'Bienvenue! Spritz floral, vanilla, citrus, fresh, woody, musk & rare oud collections on our champagne-gold testing bar.',
    description: 'Champagne-gold and cream fragrance showroom with illuminated glass perfume stands, mirrors & luxury gift coffrets.',
    interiorTheme: 'gallery',
  },
  {
    id: 'watches',
    name: 'ROLEX — LUXURY WATCH BOUTIQUE',
    shortName: 'ROLEX BOUTIQUE',
    tagline: 'Datejust · Submariner · Daytona · GMT-Master II · Day-Date',
    floor: 2,
    category: 'Horology',
    x: 1950,
    w: 540,
    accent: '#0B6E4F',
    wallTint: '#0B3B2B',
    assistantName: 'Henri (Master Horologist)',
    assistantGreeting: 'Welcome to the ROLEX Luxury Watch Boutique. Explore our Datejust, Lady-Datejust, Submariner, Daytona, GMT-Master II, Day-Date & Oyster Perpetual collections.',
    description: 'Dark emerald green, champagne gold & black Swiss horology showroom with individual illuminated glass watch vitrines.',
    interiorTheme: 'rolex',
  },
  {
    id: 'electronics',
    name: 'LUMINA TECH STUDIO',
    shortName: 'LUMINA TECH',
    tagline: 'Apple-Inspired Laptops, iPhones, iPads, Watches, AirPods & Cameras',
    floor: 2,
    category: 'Tech',
    x: 2550,
    w: 540,
    accent: '#60A5FA',
    wallTint: '#F2F7FD',
    assistantName: 'Rohan (Tech Specialist)',
    assistantGreeting: 'Welcome to Lumina Tech Studio! Try our LuminaBook laptops, 5K Studio Displays, iPhone 16 editions, iPad Pro, AirPods Max, speakers & cameras on our glass tables.',
    description: 'Modern white, silver & baby-blue luxury technology showroom with glass display tables and illuminated stands.',
    interiorTheme: 'tech',
  },

  // ==================== FLOOR 3 — LUXURY HOME, PLUSH TOYS, FINE DINING & GELATO (4 STORES) ====================
  {
    id: 'decor',
    name: 'MAISON LUXURY HOME',
    shortName: 'HOME DECOR',
    tagline: 'Luxury Interior Design Showroom · Living, Bedroom, Dining & Florals',
    floor: 3,
    category: 'Lifestyle',
    x: 110,
    w: 540,
    accent: '#DFC088',
    wallTint: '#FCF7F0',
    assistantName: 'Clara (Interior Architect)',
    assistantGreeting: 'Welcome to Maison Luxury Home! Walk through our curated living, dining & bedroom vignettes — every sofa, chandelier, mirror & plant syncs directly to your Apartment Editor!',
    description: 'Multi-room luxury interior-design gallery showcasing sofas, marble tables, beds, chandeliers, rugs, art & plants.',
    interiorTheme: 'gallery',
  },
  {
    id: 'toys',
    name: 'CLOUD PLUSH & TOYS',
    shortName: 'TOYS & PLUSH',
    tagline: 'Giant Teddy Bears, Kawaii Plushies, Dollhouses & Collectibles',
    floor: 3,
    category: 'Lifestyle',
    x: 710,
    w: 540,
    accent: '#CDBBFF',
    wallTint: '#FAF3FF',
    assistantName: 'Mimi (Toy Curator)',
    assistantGreeting: 'Welcome to Cloud Plush & Toys ♡! Hug our giant 6ft teddy bears, Hello Kitty-inspired bow plushies, Victorian dollhouses, wooden blocks & limited collectibles!',
    description: 'Magical pastel pink and lavender toy boutique glowing with fairy lights, plush cubbies & giant teddy displays.',
    interiorTheme: 'gallery',
  },
  {
    id: 'dining',
    name: 'ÉTOILE FIVE-STAR DINING',
    shortName: 'FINE DINING',
    tagline: 'Five-Star Starters, Indian & Italian Mains, Desserts & Mocktails',
    floor: 3,
    category: 'Dining',
    x: 1950,
    w: 540,
    accent: '#DFC088',
    wallTint: '#202646',
    assistantName: 'Chef Arjun (Executive Chef)',
    assistantGreeting: 'Good evening Sriya! Welcome to Étoile Five-Star Dining. Order starters, royal Indian curries, truffle pasta, molten desserts & mocktails — prepared fresh at our live chef counter!',
    description: 'Chandelier-lit five-star marble restaurant with live chef counter, luxury table settings & 26-dish gourmet menu.',
    interiorTheme: 'dining',
  },
  {
    id: 'icecream',
    name: 'GELATO CLOUD PARLOUR',
    shortName: 'ICE CREAM SHOP',
    tagline: '18 Artisan Gelato Flavours, Waffle Cones, Sundaes, Waffles & Tubs',
    floor: 3,
    category: 'Dining',
    x: 2550,
    w: 540,
    accent: '#FF9FCB',
    wallTint: '#F2FFF9',
    assistantName: 'Lina (Gelato Artisan)',
    assistantGreeting: 'Welcome to Gelato Cloud Parlour ♡! Taste 18 pastel glass-case flavours — from Belgian Chocolate, Lotus Biscoff & Saffron Kulfi to Cotton Candy — plus sundaes & waffles!',
    description: 'Pastel dessert boutique featuring illuminated glass 18-flavour gelato counters, waffle cones, shakes & custom tubs.',
    interiorTheme: 'gallery',
  },
];

export const LUXURY_MALL_PRODUCTS: LuxuryMallProduct[] = [
  ...FLOOR1_LUXURY_PRODUCTS,
  ...FLOOR2_LUXURY_PRODUCTS,
  ...FLOOR3_LUXURY_PRODUCTS,
];

export const MALL_ACHIEVEMENTS: MallAchievementDef[] = [
  { id: 'mall-first-buy', title: 'Luxury Debut', description: 'Complete your first confirmed purchase at Dreamlight Mall.', rewardCoins: 200 },
  { id: 'mall-explorer', title: '3-Floor Connoisseur', description: 'Explore at least 4 different luxury store interiors.', rewardCoins: 250 },
  { id: 'mall-collector', title: 'VIP Boutique Collector', description: 'Collect 5 or more luxury items across mall stores.', rewardCoins: 300 },
  { id: 'mall-photo', title: 'Atrium Style Icon', description: 'Capture a luxury mall snapshot for your Blue iPhone 15 Gallery.', rewardCoins: 150 },
];

export function getMallTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function loadDreamlightMallState(): DreamlightMallPersistedState {
  try {
    const raw = window.localStorage.getItem(DREAMLIGHT_MALL_STORAGE_KEY);
    if (!raw) return EMPTY_DREAMLIGHT_MALL_STATE;
    const parsed = JSON.parse(raw) as Partial<DreamlightMallPersistedState>;
    const validIds = new Set<string>(LUXURY_MALL_STORES.map((s) => s.id));
    return {
      ...EMPTY_DREAMLIGHT_MALL_STATE,
      ...parsed,
      coins: typeof parsed.coins === 'number' && Number.isFinite(parsed.coins) ? Math.max(0, parsed.coins) : 5000,
      ownedItems: Array.isArray(parsed.ownedItems)
        ? parsed.ownedItems.filter((item) => validIds.has(item.storeId))
        : [],
      favoriteProductIds: Array.isArray(parsed.favoriteProductIds) ? parsed.favoriteProductIds : [],
      purchaseHistory: Array.isArray(parsed.purchaseHistory) ? parsed.purchaseHistory : [],
      visitedStoreIds: Array.isArray(parsed.visitedStoreIds)
        ? (parsed.visitedStoreIds.filter((id) => validIds.has(id)) as LuxuryStoreId[])
        : [],
      unlockedAchievementIds: Array.isArray(parsed.unlockedAchievementIds) ? parsed.unlockedAchievementIds : [],
    };
  } catch {
    return EMPTY_DREAMLIGHT_MALL_STATE;
  }
}

export function saveDreamlightMallState(state: DreamlightMallPersistedState): void {
  try {
    window.localStorage.setItem(DREAMLIGHT_MALL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function evaluateMallAchievements(
  state: DreamlightMallPersistedState
): { nextState: DreamlightMallPersistedState; newlyUnlocked: MallAchievementDef[] } {
  const owned = new Set(state.unlockedAchievementIds);
  const newlyUnlocked: MallAchievementDef[] = [];
  const check = (id: string, cond: boolean) => {
    if (cond && !owned.has(id)) {
      const def = MALL_ACHIEVEMENTS.find((a) => a.id === id);
      if (def) {
        owned.add(id);
        newlyUnlocked.push(def);
      }
    }
  };

  check('mall-first-buy', state.purchaseHistory.length >= 1);
  check('mall-explorer', state.visitedStoreIds.length >= 4);
  check('mall-collector', state.ownedItems.length >= 5);
  check('mall-photo', state.photosTaken >= 1);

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
