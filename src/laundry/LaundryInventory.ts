export type LaundryBasketCategoryId =
  | 'whites'
  | 'darks'
  | 'colors'
  | 'delicates'
  | 'towels'
  | 'bedsheets'
  | 'gym-clothes';

export type WashProgramId =
  | 'quick-wash'
  | 'cotton'
  | 'delicates'
  | 'wool'
  | 'bedding'
  | 'towels'
  | 'sportswear'
  | 'heavy-wash'
  | 'eco-wash';

export type WashTempId = 'cold-20' | 'warm-40' | 'hot-60';
export type WashSpinId = 600 | 1000 | 1400;
export type DryProgramId = 'delicate-air' | 'normal-warm' | 'towel-heavy' | 'quick-refresh';
export type IronHeatId = 'low' | 'medium' | 'high';

export interface LaundryBasketCategory {
  id: LaundryBasketCategoryId;
  label: string;
  emoji: string;
  color: string;
  recommendedProgram: WashProgramId;
  recommendedTemp: WashTempId;
  safeIronHeat: IronHeatId;
}

export const LAUNDRY_BASKET_CATEGORIES: LaundryBasketCategory[] = [
  { id: 'whites', label: 'Whites', emoji: '🤍', color: '#FFF8F5', recommendedProgram: 'cotton', recommendedTemp: 'warm-40', safeIronHeat: 'medium' },
  { id: 'darks', label: 'Darks', emoji: '🖤', color: '#CBD5E1', recommendedProgram: 'eco-wash', recommendedTemp: 'cold-20', safeIronHeat: 'medium' },
  { id: 'colors', label: 'Pastels & Colors', emoji: '🌸', color: '#FF9FCB', recommendedProgram: 'cotton', recommendedTemp: 'warm-40', safeIronHeat: 'medium' },
  { id: 'delicates', label: 'Delicates & Silk', emoji: '🎀', color: '#EBDDFD', recommendedProgram: 'delicates', recommendedTemp: 'cold-20', safeIronHeat: 'low' },
  { id: 'towels', label: 'Towels', emoji: '🛁', color: '#A8D8FF', recommendedProgram: 'towels', recommendedTemp: 'hot-60', safeIronHeat: 'high' },
  { id: 'bedsheets', label: 'Bedsheets', emoji: '🛏️', color: '#FFE6F2', recommendedProgram: 'bedding', recommendedTemp: 'warm-40', safeIronHeat: 'high' },
  { id: 'gym-clothes', label: 'Gym Clothes', emoji: '🏋️‍♀️', color: '#B8F0D2', recommendedProgram: 'sportswear', recommendedTemp: 'cold-20', safeIronHeat: 'low' },
];

export interface DetergentProductDef {
  id: string;
  brand: string;
  name: string;
  role: 'detergent' | 'softener' | 'stain-remover' | 'booster';
  primaryColor: string;
  accentColor: string;
  capColor: string;
  shape: 'bottle' | 'tub' | 'pods' | 'spray';
  description: string;
  maxUses: number;
}

export const DETERGENT_PRODUCTS: DetergentProductDef[] = [
  {
    id: 'ariel-detergent',
    brand: 'Ariel',
    name: 'Ariel Matic Liquid Detergent',
    role: 'detergent',
    primaryColor: '#16A34A',
    accentColor: '#FFFFFF',
    capColor: '#22C55E',
    shape: 'bottle',
    description: 'Deep-clean brightener liquid detergent in signature emerald-green bottle.',
    maxUses: 35,
  },
  {
    id: 'tide-detergent',
    brand: 'Tide',
    name: 'Tide Ultra Clean Detergent',
    role: 'detergent',
    primaryColor: '#F97316',
    accentColor: '#FACC15',
    capColor: '#2563EB',
    shape: 'bottle',
    description: 'Iconic vibrant orange bottle for crisp everyday cotton & color freshness.',
    maxUses: 35,
  },
  {
    id: 'surf-excel',
    brand: 'Surf Excel',
    name: 'Surf Excel Matic Liquid',
    role: 'detergent',
    primaryColor: '#2563EB',
    accentColor: '#EC4899',
    capColor: '#1D4ED8',
    shape: 'bottle',
    description: 'Cobalt-blue front-load stain-fighting liquid detergent.',
    maxUses: 35,
  },
  {
    id: 'comfort-conditioner',
    brand: 'Comfort',
    name: 'Comfort Lily Fresh Fabric Conditioner',
    role: 'softener',
    primaryColor: '#60A5FA',
    accentColor: '#FFFFFF',
    capColor: '#FF9FCB',
    shape: 'bottle',
    description: 'Baby-blue pastel bottle for cloud-soft, fragrant everyday fabrics.',
    maxUses: 40,
  },
  {
    id: 'downy-softener',
    brand: 'Downy',
    name: 'Downy Rose & Cotton Fabric Softener',
    role: 'softener',
    primaryColor: '#F472B6',
    accentColor: '#DBEAFE',
    capColor: '#FFFFFF',
    shape: 'bottle',
    description: 'Silky wrinkle-protecting floral fabric softener.',
    maxUses: 40,
  },
  {
    id: 'vanish-stain',
    brand: 'Vanish',
    name: 'Vanish Oxi Action Stain Remover',
    role: 'stain-remover',
    primaryColor: '#EC4899',
    accentColor: '#FEF08A',
    capColor: '#BE185D',
    shape: 'tub',
    description: 'Signature magenta tub that lifts coffee, makeup & food stains safely.',
    maxUses: 30,
  },
  {
    id: 'laundry-pods',
    brand: 'Cloud Pods',
    name: '3-in-1 Pastel Laundry Pods',
    role: 'detergent',
    primaryColor: '#C4B5FD',
    accentColor: '#75BDF5',
    capColor: '#FFFFFF',
    shape: 'pods',
    description: 'Pre-measured swirl gel pods for quick, mess-free washing.',
    maxUses: 30,
  },
  {
    id: 'fabric-disinfectant',
    brand: 'PureCare',
    name: 'Botanical Fabric Disinfectant Rinse',
    role: 'booster',
    primaryColor: '#34D399',
    accentColor: '#FFFFFF',
    capColor: '#059669',
    shape: 'bottle',
    description: 'Gentle hygienic rinse ideal for gym clothes, towels & bedsheets.',
    maxUses: 35,
  },
  {
    id: 'delicate-detergent',
    brand: 'SilkCloud',
    name: 'Delicate Silk & Lace Wash',
    role: 'detergent',
    primaryColor: '#FBCFE8',
    accentColor: '#FF6FAD',
    capColor: '#FFFFFF',
    shape: 'bottle',
    description: 'pH-neutral mild wash for pastel dresses, sarees & delicate lace.',
    maxUses: 35,
  },
  {
    id: 'wool-detergent',
    brand: 'CozyKnit',
    name: 'Wool & Knitwear Care Wash',
    role: 'detergent',
    primaryColor: '#DDD6FE',
    accentColor: '#7C3AED',
    capColor: '#FFFFFF',
    shape: 'bottle',
    description: 'Keeps Sriya’s oversized pastel sweaters fluffy and shrink-free.',
    maxUses: 35,
  },
  {
    id: 'fragrance-boosters',
    brand: 'Sakura Pearls',
    name: 'Laundry Scent Booster Beads',
    role: 'booster',
    primaryColor: '#FF9FCB',
    accentColor: '#FFF3B0',
    capColor: '#CDBBFF',
    shape: 'pods',
    description: 'In-wash cherry blossom & vanilla scent pearls for lasting aroma.',
    maxUses: 40,
  },
];

export const WASH_PROGRAMS: {
  id: WashProgramId;
  label: string;
  durationSec: number;
  emoji: string;
}[] = [
  { id: 'quick-wash', label: 'Quick Wash', durationSec: 4, emoji: '⚡' },
  { id: 'cotton', label: 'Cotton', durationSec: 6, emoji: '👕' },
  { id: 'delicates', label: 'Delicates', durationSec: 5, emoji: '🎀' },
  { id: 'wool', label: 'Wool & Knits', durationSec: 6, emoji: '🧶' },
  { id: 'bedding', label: 'Bedding', durationSec: 7, emoji: '🛏️' },
  { id: 'towels', label: 'Towels', durationSec: 7, emoji: '🛁' },
  { id: 'sportswear', label: 'Sportswear', durationSec: 5, emoji: '🏋️‍♀️' },
  { id: 'heavy-wash', label: 'Heavy Wash', durationSec: 8, emoji: '💪' },
  { id: 'eco-wash', label: 'Eco Wash', durationSec: 6, emoji: '🌿' },
];

export const DRY_PROGRAMS: {
  id: DryProgramId;
  label: string;
  durationSec: number;
  emoji: string;
}[] = [
  { id: 'quick-refresh', label: 'Quick Refresh', durationSec: 4, emoji: '✨' },
  { id: 'delicate-air', label: 'Delicate Cool Air', durationSec: 5, emoji: '🎀' },
  { id: 'normal-warm', label: 'Normal Warm', durationSec: 6, emoji: '☀️' },
  { id: 'towel-heavy', label: 'Fluffy Towels', durationSec: 7, emoji: '🛁' },
];

export interface LinenStorageItem {
  id: string;
  name: string;
  emoji: string;
  color: string;
  count: number;
  folded: boolean;
}

export const DEFAULT_LINEN_ITEMS: LinenStorageItem[] = [
  { id: 'ln-bath', name: 'Fluffy Bath Towels', emoji: '🛁', color: '#FF9FCB', count: 4, folded: true },
  { id: 'ln-hand', name: 'Pastel Hand Towels', emoji: '🧴', color: '#A8D8FF', count: 4, folded: true },
  { id: 'ln-face', name: 'Soft Face Towels', emoji: '🫧', color: '#FFF8F5', count: 6, folded: true },
  { id: 'ln-sheets', name: 'Cotton Bedsheets', emoji: '🛏️', color: '#FFE6F2', count: 3, folded: true },
  { id: 'ln-pillows', name: 'Satin Pillowcases', emoji: '☁️', color: '#EBDDFD', count: 6, folded: true },
  { id: 'ln-blankets', name: 'Knit Throw Blankets', emoji: '🧶', color: '#B8F0D2', count: 2, folded: true },
  { id: 'ln-comforter', name: 'Cloud Duvet Comforter', emoji: '🌙', color: '#D9EEFF', count: 2, folded: true },
  { id: 'ln-bags', name: 'Mesh Laundry Bags', emoji: '🛍️', color: '#FFD1A9', count: 3, folded: true },
];

export interface FabricCareActivity {
  id: string;
  label: string;
  tool: string;
  emoji: string;
  anim: 'SEWING' | 'CLEANING' | 'INTERACTING';
  description: string;
}

export const FABRIC_CARE_ACTIVITIES: FabricCareActivity[] = [
  { id: 'care-lint', label: 'Remove Lint', tool: 'Pastel Lint Roller', emoji: '🧻', anim: 'CLEANING', description: 'Roll over sweaters & coats to lift fuzz cleanly.' },
  { id: 'care-button', label: 'Sew Loose Button', tool: 'Sewing Kit & Thread Spools', emoji: '🧵', anim: 'SEWING', description: 'Match pastel thread & stitch loose cardigan buttons securely.' },
  { id: 'care-patch', label: 'Repair Small Tear', tool: 'Sewing Machine & Fabric Patches', emoji: '🪡', anim: 'SEWING', description: 'Reinforce seams & stitch cute heart patches smoothly.' },
  { id: 'care-stain', label: 'Pre-Treat Stain', tool: 'Vanish Stain Remover', emoji: '🫧', anim: 'CLEANING', description: 'Dab Oxi Action solution onto coffee or berry spots.' },
  { id: 'care-shoes', label: 'Clean Sneakers & Shoes', tool: 'Shoe-Cleaning Brush & Foam', emoji: '👟', anim: 'CLEANING', description: 'Buff white soles & pastel sneakers sparkling fresh.' },
  { id: 'care-shaver', label: 'De-Pill Knitwear', tool: 'Electric Fabric Shaver', emoji: '✨', anim: 'CLEANING', description: 'Restore cozy knit sweaters to brand-new smoothness.' },
];
