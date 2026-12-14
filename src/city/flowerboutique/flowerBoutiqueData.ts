export const FLOWER_BOUTIQUE_STORAGE_KEY = 'sriyas-world-flower-boutique-v1';

export type FlowerDisplayId =
  | 'roses-table'
  | 'romantic-buckets'
  | 'glass-cooler'
  | 'bouquet-showcase'
  | 'boxes-vases'
  | 'dried-floral-wall'
  | 'plant-conservatory';

export type FlowerSpriteType =
  | 'rose'
  | 'tulip'
  | 'peony'
  | 'hydrangea'
  | 'lily'
  | 'orchid'
  | 'carnation'
  | 'babys-breath'
  | 'daisy'
  | 'sunflower'
  | 'cherry-blossom'
  | 'bouquet'
  | 'rose-box'
  | 'dried'
  | 'vase'
  | 'seeds'
  | 'supplies';

export type PlantSpeciesId =
  | 'monstera'
  | 'money-plant'
  | 'peace-lily'
  | 'snake-plant'
  | 'pothos'
  | 'bonsai'
  | 'succulents'
  | 'cactus'
  | 'indoor-palm'
  | 'flowering-plant';

export type PotStyleId = 'ceramic' | 'glass' | 'pastel' | 'terracotta';

export interface FlowerColorOption {
  id: string;
  label: string;
  hex: string;
}

export interface FlowerProductDef {
  id: string;
  displayId: FlowerDisplayId;
  category: 'Roses' | 'Romantic Flowers' | 'Premium Collections' | 'Dried Flowers' | 'Vases & Supplies' | 'Seeds';
  name: string;
  spriteType: FlowerSpriteType;
  description: string;
  price: number;
  colors: FlowerColorOption[];
  badge?: 'Daily Special' | 'Seasonal' | 'Limited Edition' | 'Weekly Pick';
  linkedHomeCatalogId?: string;
}

export interface IndoorPlantDef {
  id: PlantSpeciesId;
  name: string;
  description: string;
  price: number;
  leafColor: string;
  accentColor: string;
  linkedHomeCatalogId: string;
}

export interface OwnedBoutiquePlant {
  id: string;
  speciesId: PlantSpeciesId;
  name: string;
  potStyle: PotStyleId;
  potColor: string;
  growthStage: 1 | 2 | 3 | 4; // 1=Young, 2=Leafy, 3=Lush, 4=Radiant Bloom
  waterCount: number;
  lastWateredISO: string | null;
  rotationDeg: number;
  decorCharm: 'none' | 'gold-ribbon' | 'pearl-pins' | 'fairy-lights';
  placedInApartment: boolean;
  purchasedAt: string;
}

export interface CraftedBouquetItem {
  id: string;
  name: string;
  size: 'petite' | 'classic' | 'grand';
  stems: { spriteType: FlowerSpriteType; name: string; colorHex: string; count: number }[];
  greenery: 'eucalyptus' | 'babys-breath' | 'fern' | 'olive';
  wrapPaperHex: string;
  wrapPaperLabel: string;
  ribbonHex: string;
  ribbonLabel: string;
  messageCard: string;
  price: number;
  createdAt: string;
}

export interface FloralGiftCreation {
  id: string;
  occasion:
    | 'Birthday Bouquet'
    | 'Anniversary Bouquet'
    | 'Romantic Flower Box'
    | 'Friendship Bouquet'
    | 'Congratulations Arrangement'
    | 'Thank-You Gift'
    | 'Personalized Floral Gift';
  recipientName: string;
  flowerType: FlowerSpriteType;
  flowerColor: string;
  boxOrWrap: 'Velvet Gift Box' | 'Silk Wrap' | 'Crystal Vase';
  ribbonColor: string;
  message: string;
  price: number;
  giftedToNpc?: string | null;
  createdAt: string;
}

export interface FloralCartItem {
  key: string;
  product: FlowerProductDef;
  color: FlowerColorOption;
  qty: number;
}

export interface FlowerPurchaseRecord {
  id: string;
  dateISO: string;
  receiptNo: string;
  summary: string;
  itemCount: number;
  totalCoins: number;
  balanceAfter: number;
}

export interface FloralWorkshopDef {
  id: string;
  title: string;
  challengeTag: string;
  description: string;
  steps: string[];
  rewardCoins: number;
  accentColor: string;
}

export interface FlowerAchievementDef {
  id: string;
  title: string;
  description: string;
  rewardCoins: number;
}

export interface FlowerBoutiquePersistedState {
  coins: number;
  ownedFlowers: {
    id: string;
    productId: string;
    name: string;
    spriteType: FlowerSpriteType;
    colorLabel: string;
    colorHex: string;
    qty: number;
    purchasedAt: string;
  }[];
  craftedBouquets: CraftedBouquetItem[];
  ownedPlants: OwnedBoutiquePlant[];
  floralGifts: FloralGiftCreation[];
  workshopGallery: {
    id: string;
    title: string;
    workshopId: string;
    accentColor: string;
    createdAt: string;
  }[];
  purchaseHistory: FlowerPurchaseRecord[];
  unlockedAchievementIds: string[];
  photosTaken: number;
  lastDailyAllowanceDate: string | null;
}

export const STARTING_FLORAL_COINS = 1600;

export const EMPTY_FLOWER_BOUTIQUE_STATE: FlowerBoutiquePersistedState = {
  coins: STARTING_FLORAL_COINS,
  ownedFlowers: [],
  craftedBouquets: [],
  ownedPlants: [],
  floralGifts: [],
  workshopGallery: [],
  purchaseHistory: [], // Strictly EMPTY on first start!
  unlockedAchievementIds: [],
  photosTaken: 0,
  lastDailyAllowanceDate: null,
};

export interface FlowerDisplayZoneSpec {
  id: FlowerDisplayId;
  title: string;
  shortLabel: string;
  subtitle: string;
  accent: string;
  x: number;
  w: number;
  style: 'rose-table' | 'buckets' | 'glass-cabinet' | 'showcase' | 'boxes' | 'floral-wall' | 'conservatory';
}

export const FLOWER_DISPLAY_ZONES: FlowerDisplayZoneSpec[] = [
  { id: 'roses-table', title: 'Parisian Rose Atelier', shortLabel: 'ROSES TABLE', subtitle: 'Red, pink, white, peach, lavender & yellow long-stem roses', accent: '#FF6FAD', x: 356, w: 230, style: 'rose-table' },
  { id: 'romantic-buckets', title: 'Fresh Flower Buckets', shortLabel: 'FRESH STEMS', subtitle: 'Tulips, peonies, hydrangeas, lilies, daisies & cherry blossoms', accent: '#FF9FCB', x: 616, w: 230, style: 'buckets' },
  { id: 'glass-cooler', title: 'Glass Flower Cabinet', shortLabel: 'GLASS COOLER', subtitle: 'Delicate orchids, carnations, baby’s breath & sunflowers', accent: '#A8D8FF', x: 876, w: 230, style: 'glass-cabinet' },
  { id: 'bouquet-showcase', title: 'Premium Bouquet Showcase', shortLabel: 'BOUQUETS', subtitle: 'Blue hydrangea, pink peony, orchid & seasonal luxury bouquets', accent: '#CDBBFF', x: 1136, w: 230, style: 'showcase' },
  { id: 'boxes-vases', title: 'Rose Boxes, Vases & Seeds', shortLabel: 'BOXES & VASES', subtitle: 'Luxury hat boxes, ceramic vases, gardening tools & seeds', accent: '#DFC088', x: 1396, w: 230, style: 'boxes' },
  { id: 'dried-floral-wall', title: 'Dried Flowers & Floral Wall', shortLabel: 'DRIED BLOOMS', subtitle: 'Preserved lavender, pampas plumes & floral photo backdrop', accent: '#D8A2B8', x: 1656, w: 230, style: 'floral-wall' },
  { id: 'plant-conservatory', title: 'Botanical Plant Conservatory', shortLabel: 'INDOOR PLANTS', subtitle: 'Monstera, bonsai, peace lily, succulents & designer pots', accent: '#58C482', x: 1916, w: 248, style: 'conservatory' },
];

export const FLOWER_SHOP_PRODUCTS: FlowerProductDef[] = [
  // ROSES (6 varieties)
  { id: 'fl-rose-red', displayId: 'roses-table', category: 'Roses', name: 'Velvet Red Roses', spriteType: 'rose', description: 'Deep crimson Parisian garden roses with lush emerald stems.', price: 85, colors: [{ id: 'crimson', label: 'Velvet Red', hex: '#E13B63' }, { id: 'ruby', label: 'Deep Ruby', hex: '#B8254A' }] },
  { id: 'fl-rose-pink', displayId: 'roses-table', category: 'Roses', name: 'Blush Pink Roses', spriteType: 'rose', description: 'Fragrant pastel blush cabbage roses tied with silk twine.', price: 85, colors: [{ id: 'blush', label: 'Blush Pink', hex: '#FF85B8' }, { id: 'rose-quartz', label: 'Rose Quartz', hex: '#FFB3D9' }] },
  { id: 'fl-rose-white', displayId: 'roses-table', category: 'Roses', name: 'Ivory White Roses', spriteType: 'rose', description: 'Crisp snow-ivory roses symbolizing timeless elegance.', price: 80, colors: [{ id: 'ivory', label: 'Ivory Pearl', hex: '#FFF8F0' }, { id: 'cream', label: 'Warm Cream', hex: '#FCECD8' }] },
  { id: 'fl-rose-peach', displayId: 'roses-table', category: 'Roses', name: 'Juliet Peach Roses', spriteType: 'rose', description: 'Ruffled apricot-peach garden roses with soft sweet scent.', price: 90, colors: [{ id: 'peach', label: 'Soft Peach', hex: '#FFB49A' }, { id: 'apricot', label: 'Warm Apricot', hex: '#F79D7E' }] },
  { id: 'fl-rose-lavender', displayId: 'roses-table', category: 'Roses', name: 'Lavender Mist Roses', spriteType: 'rose', description: 'Dreamy lilac-lavender specialty roses loved in Korean studios.', price: 95, colors: [{ id: 'lavender', label: 'Lavender Mist', hex: '#C6A8FF' }, { id: 'lilac', label: 'Soft Lilac', hex: '#DFC7FF' }] },
  { id: 'fl-rose-yellow', displayId: 'roses-table', category: 'Roses', name: 'Buttercup Yellow Roses', spriteType: 'rose', description: 'Sunny pastel butter-yellow roses radiating warm joy.', price: 80, colors: [{ id: 'butter', label: 'Butter Yellow', hex: '#FFE082' }, { id: 'honey', label: 'Honey Gold', hex: '#F5C45E' }] },

  // ROMANTIC FLOWERS (10 species split cleanly across Fresh Buckets & Glass Cooler)
  { id: 'fl-tulips', displayId: 'romantic-buckets', category: 'Romantic Flowers', name: 'Dutch Pastel Tulips', spriteType: 'tulip', description: 'Graceful spring tulips with silky cupped petals.', price: 75, colors: [{ id: 'pink', label: 'Blush Tulip', hex: '#FF9FCB' }, { id: 'peach', label: 'Apricot Tulip', hex: '#FFB598' }, { id: 'butter', label: 'Butter Tulip', hex: '#FFE082' }] },
  { id: 'fl-peonies', displayId: 'romantic-buckets', category: 'Romantic Flowers', name: 'Cloud Pink Peonies', spriteType: 'peony', description: 'Billowy multi-layered luxury peonies in full bloom.', price: 120, colors: [{ id: 'blush', label: 'Sarah Bernhardt Pink', hex: '#FF94C2' }, { id: 'ivory', label: 'Cream Peony', hex: '#FFF2E6' }, { id: 'coral', label: 'Coral Charm', hex: '#FF8A80' }], badge: 'Weekly Pick' },
  { id: 'fl-hydrangeas', displayId: 'romantic-buckets', category: 'Romantic Flowers', name: 'Pastel Hydrangea Clusters', spriteType: 'hydrangea', description: 'Voluminous cloud-like globes of sky blue & lilac petals.', price: 110, colors: [{ id: 'sky', label: 'Baby Blue', hex: '#8CCBFF' }, { id: 'lilac', label: 'Periwinkle Lilac', hex: '#CDBBFF' }, { id: 'pink', label: 'Blush Pink', hex: '#FFB3D9' }] },
  { id: 'fl-lilies', displayId: 'romantic-buckets', category: 'Romantic Flowers', name: 'Starlight Oriental Lilies', spriteType: 'lily', description: 'Fragrant star-shaped white & blush petals on tall stems.', price: 95, colors: [{ id: 'white', label: 'Pure White', hex: '#FFFDF9' }, { id: 'blush', label: 'Stargazer Pink', hex: '#FF9FCB' }] },
  { id: 'fl-daisies', displayId: 'romantic-buckets', category: 'Romantic Flowers', name: 'Meadow Chamomile Daisies', spriteType: 'daisy', description: 'Cheerful sunny-centered white & pastel garden daisies.', price: 55, colors: [{ id: 'white', label: 'Ivory Daisy', hex: '#FFFDF9' }, { id: 'pink', label: 'Pink Daisy', hex: '#FFC1DA' }] },
  { id: 'fl-cherry', displayId: 'romantic-buckets', category: 'Romantic Flowers', name: 'Sakura Cherry Blossoms', spriteType: 'cherry-blossom', description: 'Delicate flowering pink sakura branches from spring orchards.', price: 105, colors: [{ id: 'sakura', label: 'Sakura Blush', hex: '#FFB3D9' }, { id: 'snow', label: 'Petal Ivory', hex: '#FFEBF4' }], badge: 'Seasonal' },

  { id: 'fl-orchids', displayId: 'glass-cooler', category: 'Romantic Flowers', name: 'Phalaenopsis Orchids', spriteType: 'orchid', description: 'Sculptural porcelain-white & lilac moth orchids kept chilled.', price: 135, colors: [{ id: 'white', label: 'Porcelain White', hex: '#FFFDF9' }, { id: 'lavender', label: 'Lilac Orchid', hex: '#CDBBFF' }, { id: 'blush', label: 'Blush Orchid', hex: '#FF9FCB' }] },
  { id: 'fl-carnations', displayId: 'glass-cooler', category: 'Romantic Flowers', name: 'Ruffled Pastel Carnations', spriteType: 'carnation', description: 'Long-lasting scalloped vintage carnations in soft hues.', price: 65, colors: [{ id: 'rose', label: 'Dusty Rose', hex: '#F29BB8' }, { id: 'cream', label: 'Cream Peach', hex: '#FFE1CE' }, { id: 'lilac', label: 'Soft Lilac', hex: '#D6C2FF' }] },
  { id: 'fl-babys-breath', displayId: 'glass-cooler', category: 'Romantic Flowers', name: "Cloud Baby's Breath", spriteType: 'babys-breath', description: 'Airy starry clusters of tiny white & pastel-tinted blooms.', price: 50, colors: [{ id: 'white', label: 'Snow Cloud', hex: '#FFFFFF' }, { id: 'pink', label: 'Blush Mist', hex: '#FFD4E7' }, { id: 'blue', label: 'Sky Mist', hex: '#D4EEFF' }] },
  { id: 'fl-sunflowers', displayId: 'glass-cooler', category: 'Romantic Flowers', name: 'Golden Sunflowers', spriteType: 'sunflower', description: 'Radiant golden-petalled sunflowers that brighten any room.', price: 75, colors: [{ id: 'gold', label: 'Sunny Gold', hex: '#FFD166' }, { id: 'lemon', label: 'Pastel Lemon', hex: '#FFE89A' }] },

  // PREMIUM COLLECTIONS (6 luxury ready-made arrangements)
  { id: 'fl-prem-hydrangea', displayId: 'bouquet-showcase', category: 'Premium Collections', name: 'Blue Hydrangea Bouquet', spriteType: 'bouquet', description: 'Signature Korean-wrapped baby blue hydrangeas & ivory ribbon.', price: 215, colors: [{ id: 'sky', label: 'Sky Blue', hex: '#8CCBFF' }, { id: 'periwinkle', label: 'Periwinkle', hex: '#A9B8FF' }], linkedHomeCatalogId: 'cat-rosecentrepiece' },
  { id: 'fl-prem-peony', displayId: 'bouquet-showcase', category: 'Premium Collections', name: 'Pink Peony Arrangement', spriteType: 'bouquet', description: 'Lush blush peonies paired with eucalyptus in champagne wrap.', price: 245, colors: [{ id: 'blush', label: 'Blush Peony', hex: '#FF85B8' }, { id: 'cream', label: 'Cream Peony', hex: '#FFE6DC' }], badge: 'Limited Edition' },
  { id: 'fl-prem-orchid', displayId: 'bouquet-showcase', category: 'Premium Collections', name: 'White Orchid Arrangement', spriteType: 'orchid', description: 'Cascading white orchids styled in a fluted champagne vessel.', price: 260, colors: [{ id: 'ivory', label: 'Pure Ivory', hex: '#FFFDF9' }, { id: 'blush', label: 'Blush Lip', hex: '#FFE0EE' }] },
  { id: 'fl-prem-pastel', displayId: 'bouquet-showcase', category: 'Premium Collections', name: 'Pastel Mixed Bouquet', spriteType: 'bouquet', description: 'Roses, tulips, ranunculus & baby’s breath wrapped in silk.', price: 205, colors: [{ id: 'pastel', label: 'Sakura Mix', hex: '#FF9FCB' }, { id: 'lavender', label: 'Lilac Dream', hex: '#CDBBFF' }] },
  { id: 'fl-prem-seasonal', displayId: 'bouquet-showcase', category: 'Premium Collections', name: 'Seasonal Sakura Festival Bouquet', spriteType: 'bouquet', description: 'Limited spring sakura branches, blush roses & gold satin bow.', price: 275, colors: [{ id: 'sakura', label: 'Spring Sakura', hex: '#FFB3D9' }], badge: 'Seasonal' },

  // BOXES, VASES, SEEDS & SUPPLIES
  { id: 'fl-rose-box', displayId: 'boxes-vases', category: 'Premium Collections', name: 'Parisian Luxury Rose Box', spriteType: 'rose-box', description: 'Round champagne hat box overflowing with 18 velvet roses.', price: 290, colors: [{ id: 'blush', label: 'Blush Velvet Box', hex: '#FF9FCB' }, { id: 'ivory', label: 'Ivory Gold Box', hex: '#FFF4E6' }, { id: 'crimson', label: 'Crimson Rose Box', hex: '#E13B63' }], badge: 'Limited Edition', linkedHomeCatalogId: 'cat-rosecentrepiece' },
  { id: 'fl-crystal-vase', displayId: 'boxes-vases', category: 'Vases & Supplies', name: 'Fluted Crystal & Ceramic Vase', spriteType: 'vase', description: 'Ribbed luxury glass & pastel glaze vase for fresh stems.', price: 135, colors: [{ id: 'blush', label: 'Blush Ceramic', hex: '#FFB3D9' }, { id: 'crystal', label: 'Clear Crystal', hex: '#D4EEFF' }, { id: 'sage', label: 'Sage Glaze', hex: '#B8E2C8' }] },
  { id: 'fl-garden-kit', displayId: 'boxes-vases', category: 'Vases & Supplies', name: 'Champagne Brass Gardening Kit', spriteType: 'supplies', description: 'Mini brass watering can, floral shears & organic bloom food.', price: 120, colors: [{ id: 'gold', label: 'Champagne Brass', hex: '#DFC088' }, { id: 'sage', label: 'Sage Matte', hex: '#88C9A1' }] },
  { id: 'fl-seeds-pack', displayId: 'boxes-vases', category: 'Seeds', name: 'Heirloom Rose & Tulip Seeds', spriteType: 'seeds', description: 'Botanical seed envelopes for your apartment Indoor Garden.', price: 60, colors: [{ id: 'mixed', label: 'Pastel Garden Mix', hex: '#FF9FCB' }, { id: 'lavender', label: 'Lavender & Chamomile', hex: '#CDBBFF' }] },

  // DRIED FLOWERS
  { id: 'fl-dried-lavender', displayId: 'dried-floral-wall', category: 'Dried Flowers', name: 'Dried French Lavender Bundle', spriteType: 'dried', description: 'Aromatic sun-dried Provence lavender tied with linen twine.', price: 95, colors: [{ id: 'lavender', label: 'Provence Lilac', hex: '#B89BF5' }, { id: 'blush', label: 'Blush Wheat', hex: '#F4B8CC' }] },
  { id: 'fl-dried-pampas', displayId: 'dried-floral-wall', category: 'Dried Flowers', name: 'Fluffy Pastel Pampas & Bunny Tails', spriteType: 'dried', description: 'Feathery cream & blush preserved plumes for aesthetic vases.', price: 115, colors: [{ id: 'cream', label: 'Ivory Pampas', hex: '#F6E8D5' }, { id: 'pink', label: 'Dusty Blush', hex: '#F2B5CA' }] },
];

export const INDOOR_PLANTS_CATALOG: IndoorPlantDef[] = [
  { id: 'monstera', name: 'Monstera Deliciosa', description: 'Iconic fenestrated tropical leaves thriving in sunlit corners.', price: 165, leafColor: '#48A868', accentColor: '#7CE0B8', linkedHomeCatalogId: 'cat-monstera' },
  { id: 'money-plant', name: 'Golden Money Plant', description: 'Trailing heart-shaped prosperity vines for shelves & desks.', price: 110, leafColor: '#58C482', accentColor: '#A8E6B8', linkedHomeCatalogId: 'cat-plant' },
  { id: 'peace-lily', name: 'Ivory Peace Lily', description: 'Glossy dark-green foliage crowned with graceful white spathes.', price: 145, leafColor: '#3D8E5A', accentColor: '#FFFDF9', linkedHomeCatalogId: 'cat-plant' },
  { id: 'snake-plant', name: 'Variegated Snake Plant', description: 'Sculptural upright sword leaves trimmed in soft cream gold.', price: 120, leafColor: '#4E9E6E', accentColor: '#F3DF9A', linkedHomeCatalogId: 'cat-plant' },
  { id: 'pothos', name: 'Marble Queen Pothos', description: 'Cascading cream-and-sage variegated vines for hanging baskets.', price: 115, leafColor: '#66BD89', accentColor: '#E9FFF4', linkedHomeCatalogId: 'cat-hangingplant' },
  { id: 'bonsai', name: 'Sakura Zen Bonsai Tree', description: 'Artfully pruned miniature blossom bonsai in shallow artisan dish.', price: 245, leafColor: '#52A872', accentColor: '#FF9FCB', linkedHomeCatalogId: 'cat-plant' },
  { id: 'succulents', name: 'Pastel Rosette Succulents', description: 'Plump sage & blush-tipped echeveria trio for sunny windowsills.', price: 90, leafColor: '#78C7A5', accentColor: '#FFB3D9', linkedHomeCatalogId: 'cat-plant' },
  { id: 'cactus', name: 'Mini Flowering Cactus Collection', description: 'Cute ribbed desktop cacti topped with tiny pastel blooms.', price: 85, leafColor: '#5EB47C', accentColor: '#FF85B8', linkedHomeCatalogId: 'cat-plant' },
  { id: 'indoor-palm', name: 'Parlour Indoor Palm', description: 'Feathery arching palm fronds adding Parisian resort calm.', price: 180, leafColor: '#4BA46C', accentColor: '#8EEBC6', linkedHomeCatalogId: 'cat-monstera' },
  { id: 'flowering-plant', name: 'Blush Anthurium Flowering Plant', description: 'Glossy heart-shaped pink blooms flourishing year-round.', price: 155, leafColor: '#449862', accentColor: '#FF6FAD', linkedHomeCatalogId: 'cat-plant' },
];

export const POT_OPTIONS: { id: PotStyleId; label: string; defaultColor: string }[] = [
  { id: 'ceramic', label: 'Ivory Ribbed Ceramic', defaultColor: '#FFF6EB' },
  { id: 'glass', label: 'Crystal Glass Vessel', defaultColor: '#D9EEFF' },
  { id: 'pastel', label: 'Blush Pastel Glaze', defaultColor: '#FFC9E2' },
  { id: 'terracotta', label: 'Warm Terracotta Pot', defaultColor: '#DF9B78' },
];

export const FLORAL_WORKSHOPS: FloralWorkshopDef[] = [
  {
    id: 'fw-parisian-spiral',
    title: 'Parisian Hand-Tied Rose Spiral',
    challengeTag: 'Floral Workshop',
    description: 'Arrange long-stem blush roses & eucalyptus using the classic spiral technique.',
    steps: [
      'Trim stems cleanly at a 45° angle with champagne floral shears.',
      'Cross each rose stem clockwise in a balanced spiral with sage eucalyptus.',
      'Wrap in crinkled ivory silk paper and finish with a blush satin bow.',
    ],
    rewardCoins: 180,
    accentColor: '#FF85B8',
  },
  {
    id: 'fw-korean-wrap',
    title: 'Korean Cloud Wrapping Challenge',
    challengeTag: 'Arranging Challenge',
    description: 'Create airy layered Korean boutique folds around blue hydrangeas & tulips.',
    steps: [
      'Nestle pastel hydrangea blooms as a soft cloud centerpiece.',
      'Tuck fluttering Dutch tulips and baby’s breath around the halo.',
      'Fold airy pleated pastel sheets into a sculptural Korean boutique wrap.',
    ],
    rewardCoins: 210,
    accentColor: '#A8D8FF',
  },
  {
    id: 'fw-hat-box',
    title: 'Seasonal Hat-Box Centerpiece',
    challengeTag: 'Festival Special',
    description: 'Design a soaked floral-foam hat box filled with peonies, sakura & gold ribbon.',
    steps: [
      'Fit hydrated floral foam snugly inside the champagne hat box.',
      'Anchor lush peonies and sakura branches evenly around the rim.',
      'Tuck a handwritten cream calligraphy card into the blooms.',
    ],
    rewardCoins: 230,
    accentColor: '#CDBBFF',
  },
];

export const FLOWER_ACHIEVEMENTS: FlowerAchievementDef[] = [
  { id: 'first-bloom-purchase', title: 'First Bloom', description: 'Complete your first purchase at Petal & Bloom Boutique.', rewardCoins: 150 },
  { id: 'master-florist', title: 'Boutique Florist', description: 'Craft 2 custom bouquets in the Bouquet Making Studio.', rewardCoins: 220 },
  { id: 'plant-parent', title: 'Greenhouse Curator', description: 'Adopt & water an indoor plant until it reaches Lush growth.', rewardCoins: 200 },
  { id: 'thoughtful-gifter', title: 'Thoughtful Gifter', description: 'Create a personalized floral gift at the Gift Counter.', rewardCoins: 180 },
  { id: 'floral-artist', title: 'Floral Workshop Graduate', description: 'Complete a floral workshop & capture a boutique photo.', rewardCoins: 250 },
];

export function getFlowerTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getDailyFloristSpecialId(): string {
  const dayNum = Math.floor(Date.now() / 86400000);
  return FLOWER_SHOP_PRODUCTS[dayNum % FLOWER_SHOP_PRODUCTS.length].id;
}

export function loadFlowerBoutiqueState(): FlowerBoutiquePersistedState {
  try {
    const raw = window.localStorage.getItem(FLOWER_BOUTIQUE_STORAGE_KEY);
    if (!raw) return EMPTY_FLOWER_BOUTIQUE_STATE;
    const parsed = JSON.parse(raw) as Partial<FlowerBoutiquePersistedState>;
    return {
      ...EMPTY_FLOWER_BOUTIQUE_STATE,
      ...parsed,
      coins: typeof parsed.coins === 'number' && Number.isFinite(parsed.coins) ? Math.max(0, parsed.coins) : STARTING_FLORAL_COINS,
      ownedFlowers: Array.isArray(parsed.ownedFlowers) ? parsed.ownedFlowers : [],
      craftedBouquets: Array.isArray(parsed.craftedBouquets) ? parsed.craftedBouquets : [],
      ownedPlants: Array.isArray(parsed.ownedPlants) ? parsed.ownedPlants : [],
      floralGifts: Array.isArray(parsed.floralGifts) ? parsed.floralGifts : [],
      workshopGallery: Array.isArray(parsed.workshopGallery) ? parsed.workshopGallery : [],
      purchaseHistory: Array.isArray(parsed.purchaseHistory) ? parsed.purchaseHistory : [],
      unlockedAchievementIds: Array.isArray(parsed.unlockedAchievementIds) ? parsed.unlockedAchievementIds : [],
    };
  } catch {
    return EMPTY_FLOWER_BOUTIQUE_STATE;
  }
}

export function saveFlowerBoutiqueState(state: FlowerBoutiquePersistedState): void {
  try {
    window.localStorage.setItem(FLOWER_BOUTIQUE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function evaluateFlowerAchievements(
  state: FlowerBoutiquePersistedState
): { nextState: FlowerBoutiquePersistedState; newlyUnlocked: FlowerAchievementDef[] } {
  const owned = new Set(state.unlockedAchievementIds);
  const newlyUnlocked: FlowerAchievementDef[] = [];

  const check = (id: string, cond: boolean) => {
    if (cond && !owned.has(id)) {
      const def = FLOWER_ACHIEVEMENTS.find((a) => a.id === id);
      if (def) {
        owned.add(id);
        newlyUnlocked.push(def);
      }
    }
  };

  check('first-bloom-purchase', state.purchaseHistory.length >= 1);
  check('master-florist', state.craftedBouquets.length >= 2);
  check('plant-parent', state.ownedPlants.some((p) => p.growthStage >= 3));
  check('thoughtful-gifter', state.floralGifts.length >= 1);
  check('floral-artist', state.workshopGallery.length >= 1 && state.photosTaken >= 1);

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
