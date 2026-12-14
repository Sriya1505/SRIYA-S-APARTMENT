import { CharacterAnimState, CharacterMakeupState, HairColorId, HairstyleId } from '../../character/characterTypes';

export const VELVET_SALON_STORAGE_KEY = 'sriyas-world-velvet-salon-v1';

export type SalonStationId =
  | 'reception'
  | 'hair-wash'
  | 'hair-styling'
  | 'makeup-studio'
  | 'skincare-spa'
  | 'nail-lounge'
  | 'product-boutique';

export type SalonServiceCategory =
  | 'Hair Services'
  | 'Makeup Services'
  | 'Skincare & Facials'
  | 'Manicure & Pedicure'
  | 'Hair Spa'
  | 'Relaxation Treatments';

export interface SalonServiceDef {
  id: string;
  name: string;
  category: SalonServiceCategory;
  description: string;
  price: number;
  durationSec: number; // Real interactive treatment progress duration (3–5 sec for snappy play)
  durationLabel: string;
  stationId: SalonStationId;
  anim: CharacterAnimState;
  resultHairstyle?: HairstyleId;
  resultHairColor?: HairColorId;
}

export type BeautyProductSpriteKind =
  | 'shampoo'
  | 'hair-oil'
  | 'hair-mask'
  | 'perfume'
  | 'body-lotion'
  | 'skincare'
  | 'lipstick'
  | 'palette'
  | 'lip-care'
  | 'hair-accessory'
  | 'styling-tool'
  | 'nail-polish'
  | 'sheet-mask'
  | 'jade-roller';

export interface SalonBoutiqueProduct {
  id: string;
  category:
    | 'Shampoo & Conditioners'
    | 'Hair Oils & Serums'
    | 'Hair Masks'
    | 'Perfumes'
    | 'Body Lotions'
    | 'Skincare'
    | 'Makeup'
    | 'Lip Care'
    | 'Hair Accessories'
    | 'Brushes & Styling Tools';
  name: string;
  description: string;
  price: number;
  sprite: BeautyProductSpriteKind;
  colorHex: string;
  accentHex: string;
}

export interface SavedSalonMakeupLook {
  id: string;
  name: string;
  intensity: 'Soft' | 'Medium' | 'Glam';
  makeup: CharacterMakeupState;
  createdAt: string;
}

export interface SavedSalonNailStyle {
  id: string;
  name: string;
  polishHex: string;
  polishName: string;
  designName: string;
  treatmentType: 'Manicure' | 'Pedicure' | 'Mani + Pedi Spa';
  createdAt: string;
}

export interface SalonPurchaseRecord {
  id: string;
  receiptNo: string;
  dateISO: string;
  summary: string;
  itemCount: number;
  totalCoins: number;
  balanceAfter: number;
}

export interface VelvetSalonPersistedState {
  coins: number;
  savedMakeupLooks: SavedSalonMakeupLook[];
  savedNailStyles: SavedSalonNailStyle[];
  ownedProducts: { id: string; productId: string; name: string; qty: number; purchasedAt: string }[];
  completedTreatments: { id: string; serviceName: string; category: string; dateISO: string }[];
  purchaseHistory: SalonPurchaseRecord[];
  activeNailDesign: string | null;
  lastDailyAllowanceDate: string | null;
}

export const EMPTY_VELVET_SALON_STATE: VelvetSalonPersistedState = {
  coins: 2400,
  savedMakeupLooks: [],
  savedNailStyles: [],
  ownedProducts: [],
  completedTreatments: [],
  purchaseHistory: [], // Strictly EMPTY on first start — zero fake purchases or fake appointments!
  activeNailDesign: null,
  lastDailyAllowanceDate: null,
};

// Complete Salon Service Menu (All 10 Hair Services + Makeup + 7 Skincare Routines + Nails + Hair Spa + Relaxation)
export const SALON_SERVICES: SalonServiceDef[] = [
  // 10 Functional Hair Services
  { id: 'sv-hair-wash', name: 'Botanical Hair Wash', category: 'Hair Services', description: 'Warm jasmine scalp cleanse at our reclining ceramic basin.', price: 65, durationSec: 3.5, durationLabel: '20 min', stationId: 'hair-wash', anim: 'WASHING' },
  { id: 'sv-haircut', name: 'Signature Precision Haircut', category: 'Hair Services', description: 'Parisian layered silhouette cut tailored to Sriya’s face.', price: 145, durationSec: 4, durationLabel: '45 min', stationId: 'hair-styling', anim: 'BRUSHING_HAIR', resultHairstyle: 'short-bob' },
  { id: 'sv-hair-trim', name: 'Velvet Ends Hair Trimming', category: 'Hair Services', description: 'Fresh split-end dusting keeping length healthy & bouncy.', price: 85, durationSec: 3, durationLabel: '25 min', stationId: 'hair-styling', anim: 'BRUSHING_HAIR' },
  { id: 'sv-blowdry', name: 'Voluminous Luxury Blow-Dry', category: 'Hair Services', description: 'Dyson-style bouncy salon blowout with silk shine serum.', price: 110, durationSec: 4, durationLabel: '35 min', stationId: 'hair-styling', anim: 'DYSON_STYLING', resultHairstyle: 'voluminous-blowout' },
  { id: 'sv-straighten', name: 'Glass-Silk Straightening', category: 'Hair Services', description: 'Mirror-smooth ceramic sleek straightening with heat shield.', price: 120, durationSec: 4, durationLabel: '40 min', stationId: 'hair-styling', anim: 'DYSON_STYLING', resultHairstyle: 'smooth-sleek' },
  { id: 'sv-curling', name: 'Romantic Soft Curling', category: 'Hair Services', description: 'Dreamy Korean barrel curls set with weightless mist.', price: 125, durationSec: 4, durationLabel: '40 min', stationId: 'hair-styling', anim: 'DYSON_STYLING', resultHairstyle: 'soft-curls' },
  { id: 'sv-hair-color', name: 'Couture Pastel Hair Coloring', category: 'Hair Services', description: 'Ammonia-free gloss tint in chocolate, sakura pink or lavender.', price: 210, durationSec: 4.5, durationLabel: '75 min', stationId: 'hair-styling', anim: 'BRUSHING_HAIR' },
  { id: 'sv-hair-spa', name: 'Camellia Luxury Hair Spa', category: 'Hair Spa', description: 'Warm steam oil therapy & tension-melting scalp ritual.', price: 155, durationSec: 4.5, durationLabel: '50 min', stationId: 'hair-wash', anim: 'WASHING' },
  { id: 'sv-hair-mask', name: 'Deep Keratin Hair Mask', category: 'Hair Spa', description: 'Intensive silk protein mask under warm cashmere towel.', price: 130, durationSec: 4, durationLabel: '35 min', stationId: 'hair-wash', anim: 'WASHING' },
  { id: 'sv-hair-styling', name: 'Editorial Ribbon Hair Styling', category: 'Hair Services', description: 'Runway-ready waves, ponytail or twin-tails with gloss spray.', price: 135, durationSec: 4, durationLabel: '45 min', stationId: 'hair-styling', anim: 'DYSON_STYLING', resultHairstyle: 'wavy-hair' },

  // Makeup Services
  { id: 'sv-mk-seoul', name: 'Seoul Dewy Glass-Skin Makeup', category: 'Makeup Services', description: 'Soft blush, petal lip tint & glowing pearl highlighter.', price: 165, durationSec: 4, durationLabel: '45 min', stationId: 'makeup-studio', anim: 'APPLYING_MAKEUP' },
  { id: 'sv-mk-paris', name: 'Parisian Rose Evening Glam', category: 'Makeup Services', description: 'Winged liner, rose-velvet lips & luminous sculpted cheeks.', price: 205, durationSec: 4.5, durationLabel: '60 min', stationId: 'makeup-studio', anim: 'APPLYING_MAKEUP' },

  // Skincare & Facial Spa
  { id: 'sv-sk-cleanse', name: 'Botanical Double Cleansing', category: 'Skincare & Facials', description: 'Gentle rose-milk & amino foam pore purification.', price: 80, durationSec: 3.5, durationLabel: '20 min', stationId: 'skincare-spa', anim: 'APPLYING_SKINCARE' },
  { id: 'sv-sk-steam', name: 'Aromatic Warm Face Steaming', category: 'Skincare & Facials', description: 'Ultra-fine lavender mist steamer opening & hydrating skin.', price: 95, durationSec: 3.5, durationLabel: '25 min', stationId: 'skincare-spa', anim: 'APPLYING_SKINCARE' },
  { id: 'sv-sk-sheetmask', name: 'Collagen Pearl Sheet Mask & Facial', category: 'Skincare & Facials', description: 'Cooling essence mask + jade roller & gua sha lift.', price: 175, durationSec: 4.5, durationLabel: '50 min', stationId: 'skincare-spa', anim: 'APPLYING_SKINCARE' },

  // Manicure & Pedicure
  { id: 'sv-nail-mani', name: 'Velvet Gel Manicure & Nail Art', category: 'Manicure & Pedicure', description: 'Cuticle spa, custom pastel gel polish, art & UV lamp cure.', price: 115, durationSec: 4, durationLabel: '40 min', stationId: 'nail-lounge', anim: 'MANICURE' },
  { id: 'sv-nail-pedi', name: 'Rose-Petal Spa Pedicure', category: 'Manicure & Pedicure', description: 'Warm floral foot soak, buffing & glossy gel polish finish.', price: 135, durationSec: 4, durationLabel: '45 min', stationId: 'nail-lounge', anim: 'MANICURE' },

  // Relaxation Treatments
  { id: 'sv-relax-gua', name: 'Jade Roller & Gua Sha Lymphatic Ritual', category: 'Relaxation Treatments', description: 'Chilled rose-quartz & jade sculpting massage with herbal tea.', price: 145, durationSec: 4.5, durationLabel: '40 min', stationId: 'skincare-spa', anim: 'RESTING' },
  { id: 'sv-relax-lounge', name: 'Rose Tea & Aromatherapy Pause', category: 'Relaxation Treatments', description: 'Unwind in our plush blush velvet lounge with rose-petal tea.', price: 45, durationSec: 3, durationLabel: '15 min', stationId: 'reception', anim: 'DRINKING' },
];

export const SKINCARE_ROUTINE_STEPS = [
  { id: 'cleanse', label: '1. Face Cleansing', tool: 'Rose Amino Cleanser', desc: 'Dissolve impurities with whipped botanical cleanser.' },
  { id: 'steam', label: '2. Face Steaming', tool: 'Ionic Nano Steamer', desc: 'Warm lavender micro-mist softens pores gently.' },
  { id: 'serum', label: '3. Applying Serum', tool: 'Hyaluronic Pearl Dropper', desc: 'Press hydrating niacinamide & peptide glow drops.' },
  { id: 'moisturizer', label: '4. Applying Moisturizer', tool: 'Velvet Ceramide Cream', desc: 'Seal bouncy moisture with rich silk barrier cream.' },
  { id: 'sunscreen', label: '5. Applying Sunscreen', tool: 'SPF 50+ Dewy UV Essence', desc: 'Weightless invisible Korean sun protection.' },
  { id: 'sheet-mask', label: '6. Sheet Mask Treatment', tool: 'Collagen Sakura Mask', desc: 'Cooling essence mask infused with blossom extract.' },
  { id: 'massage', label: '7. Relaxing Facial Massage', tool: 'Jade Roller & Gua Sha', desc: 'Lifting sculpting massage for serene radiance.' },
];

export const LIPSTICK_SHADES = [
  { name: 'Sakura Rose', hex: '#FF78AC' },
  { name: 'Velvet Berry', hex: '#D64172' },
  { name: 'Peach Nude', hex: '#F09887' },
  { name: 'Parisian Red', hex: '#D93452' },
  { name: 'Mauve Silk', hex: '#C77BA4' },
];

export const BLUSH_SHADES = [
  { name: 'Blush Cloud', hex: '#FFA8CC' },
  { name: 'Apricot Glow', hex: '#FFB598' },
  { name: 'Lilac Mist', hex: '#D6B8FF' },
  { name: 'Rose Petal', hex: '#FF85B8' },
];

export const EYESHADOW_SHADES = [
  { name: 'Champagne Shimmer', hex: '#E8C794' },
  { name: 'Rose Quartz', hex: '#FF9FCB' },
  { name: 'Soft Lavender', hex: '#CDBBFF' },
  { name: 'Warm Cocoa', hex: '#9E7363' },
  { name: 'Sky Pearl', hex: '#A8D8FF' },
];

export const NAIL_POLISH_SHADES = [
  { name: 'Sakura Blush', hex: '#FF9FCB' },
  { name: 'Champagne Pearl', hex: '#F3DFBE' },
  { name: 'Rose Velvet', hex: '#E8669E' },
  { name: 'Baby Sky', hex: '#A8D8FF' },
  { name: 'Lavender Mist', hex: '#CDBBFF' },
  { name: 'Ivory Milk', hex: '#FFF8F0' },
  { name: 'Mint Sorbet', hex: '#8EEBC6' },
  { name: 'Ruby Couture', hex: '#D93B5E' },
];

export const NAIL_ART_DESIGNS = [
  'Glossy Solid Gel',
  'Pastel French Tips',
  'Sakura Petal Art',
  'Pearl & Bow Accents',
  'Champagne Gold Foil',
  'Glazed Donut Chrome',
];

// All 10 Luxury Hair & Beauty Boutique Product Categories
export const SALON_BOUTIQUE_PRODUCTS: SalonBoutiqueProduct[] = [
  { id: 'bp-shampoo', category: 'Shampoo & Conditioners', name: 'Camellia Silk Shampoo & Conditioner Duo', description: 'Sulfate-free luminous gloss duo infused with Jeju camellia.', price: 135, sprite: 'shampoo', colorHex: '#FFD4E7', accentHex: '#DFC088' },
  { id: 'bp-hair-oil', category: 'Hair Oils & Serums', name: 'Champagne Rose Argan Hair Elixir', description: 'Featherlight frizz-taming glass-hair finishing oil.', price: 120, sprite: 'hair-oil', colorHex: '#F3D282', accentHex: '#DFC088' },
  { id: 'bp-hair-mask', category: 'Hair Masks', name: 'Velvet Keratin & Pearl Repair Mask', description: 'Whipped salon treatment jar restoring mirror softness.', price: 115, sprite: 'hair-mask', colorHex: '#FFF4E6', accentHex: '#FF9FCB' },
  { id: 'bp-perfume', category: 'Perfumes', name: 'Luxury Salon Rose & Vanilla Eau de Parfum', description: 'Signature salon fragrance in fluted champagne crystal.', price: 0, sprite: 'perfume', colorHex: '#FFB3D9', accentHex: '#DFC088' },
  { id: 'bp-lotion', category: 'Body Lotions', name: 'Cashmere Peony Whipped Body Lotion', description: 'Silky 24-hour moisturizing lotion with delicate petal notes.', price: 95, sprite: 'body-lotion', colorHex: '#FFE8F2', accentHex: '#E8669E' },
  { id: 'bp-skincare', category: 'Skincare', name: 'Glass-Skin Hyaluronic & Gua Sha Set', description: 'Dewy peptide serum paired with genuine jade roller & gua sha.', price: 175, sprite: 'jade-roller', colorHex: '#78C7A5', accentHex: '#DFC088' },
  { id: 'bp-makeup', category: 'Makeup', name: 'Velvet Rose Eyeshadow & Blush Vault', description: 'Curated luxury palette with buttery matte & pearl shimmers.', price: 165, sprite: 'palette', colorHex: '#FF9FCB', accentHex: '#CDBBFF' },
  { id: 'bp-lipcare', category: 'Lip Care', name: 'Honey Sakura Overnight Lip Sleeping Mask', description: 'Plumping pastel berry balm with gold spatula.', price: 75, sprite: 'lip-care', colorHex: '#FF78AC', accentHex: '#FFE082' },
  { id: 'bp-accessory', category: 'Hair Accessories', name: 'Satin Bow & Pearl Claw Clip Collection', description: 'Parisian blush silk ribbon & ivory pearl salon clips.', price: 85, sprite: 'hair-accessory', colorHex: '#FFD4E7', accentHex: '#FFFDF9' },
  { id: 'bp-tools', category: 'Brushes & Styling Tools', name: 'Champagne Ion Blow-Dryer & Brush Kit', description: 'Salon-grade ionic dryer, ceramic round brush & silk comb.', price: 290, sprite: 'styling-tool', colorHex: '#DFC088', accentHex: '#FF85B8' },
];

export function getSalonTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function loadVelvetSalonState(): VelvetSalonPersistedState {
  try {
    const raw = window.localStorage.getItem(VELVET_SALON_STORAGE_KEY);
    if (!raw) return EMPTY_VELVET_SALON_STATE;
    const parsed = JSON.parse(raw) as Partial<VelvetSalonPersistedState>;
    return {
      ...EMPTY_VELVET_SALON_STATE,
      ...parsed,
      coins: typeof parsed.coins === 'number' && Number.isFinite(parsed.coins) ? Math.max(0, parsed.coins) : 2400,
      savedMakeupLooks: Array.isArray(parsed.savedMakeupLooks) ? parsed.savedMakeupLooks : [],
      savedNailStyles: Array.isArray(parsed.savedNailStyles) ? parsed.savedNailStyles : [],
      ownedProducts: Array.isArray(parsed.ownedProducts) ? parsed.ownedProducts : [],
      completedTreatments: Array.isArray(parsed.completedTreatments) ? parsed.completedTreatments : [],
      purchaseHistory: Array.isArray(parsed.purchaseHistory) ? parsed.purchaseHistory : [],
    };
  } catch {
    return EMPTY_VELVET_SALON_STATE;
  }
}

export function saveVelvetSalonState(state: VelvetSalonPersistedState): void {
  try {
    window.localStorage.setItem(VELVET_SALON_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}
