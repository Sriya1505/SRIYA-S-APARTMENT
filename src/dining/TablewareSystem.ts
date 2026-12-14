export type TableDesignId = 'cream-marble-gold' | 'pastel-pink' | 'light-oak' | 'elegant-oval';

export type DiningArrangementId =
  | 'everyday-breakfast'
  | 'family-lunch'
  | 'candlelight-dinner'
  | 'dinner-party'
  | 'birthday-celebration'
  | 'dessert-tea'
  | 'festive-indian';

export type CentrepieceId =
  | 'pink-white-roses'
  | 'candle-trio'
  | 'fruit-berry-bowl'
  | 'gold-serving-tray'
  | 'birthday-cake-stand'
  | 'festive-marigold-diya';

export type PlateStyleId = 'cream-gold' | 'blush-floral' | 'baby-blue' | 'lavender-porcelain' | 'brass-thali';
export type GlassStyleId = 'crystal-goblet' | 'pastel-tumbler' | 'fluted-stem' | 'rose-tinted';
export type CutleryStyleId = 'gold-flatware' | 'silver-classic' | 'rose-gold' | 'pearl-handle';

export interface TableDesignOption {
  id: TableDesignId;
  label: string;
  topColor: string;
  edgeColor: string;
  legColor: string;
  trimColor: string;
  isOval?: boolean;
}

export const TABLE_DESIGNS: TableDesignOption[] = [
  {
    id: 'cream-marble-gold',
    label: 'Cream Marble & Gold',
    topColor: '#FFFDF9',
    edgeColor: '#F3E8DC',
    legColor: '#E8C58E',
    trimColor: '#D4A85E',
  },
  {
    id: 'pastel-pink',
    label: 'Soft Pastel Pink',
    topColor: '#FFE8F3',
    edgeColor: '#FF9FCB',
    legColor: '#FFF8F5',
    trimColor: '#FF6FAD',
  },
  {
    id: 'light-oak',
    label: 'Light Oak Wood',
    topColor: '#F2D6B8',
    edgeColor: '#D8B18B',
    legColor: '#C99B74',
    trimColor: '#FFF8F5',
  },
  {
    id: 'elegant-oval',
    label: 'Elegant Oval Marble',
    topColor: '#FFF8F5',
    edgeColor: '#EBDDFD',
    legColor: '#E8C58E',
    trimColor: '#D4A85E',
    isOval: true,
  },
];

export const CHAIR_COLOR_OPTIONS = [
  { id: 'blush-velvet', label: 'Blush Velvet', fill: '#FF9FCB', cushion: '#FFEBF4', frame: '#E8C58E' },
  { id: 'baby-blue', label: 'Baby-Blue Linen', fill: '#A8D8FF', cushion: '#EBF6FF', frame: '#FFF8F5' },
  { id: 'cream-boucle', label: 'Cream Bouclé', fill: '#FFF8F5', cushion: '#FFF0E6', frame: '#D8B18B' },
  { id: 'lavender-silk', label: 'Lavender Silk', fill: '#CDBBFF', cushion: '#F5EEFF', frame: '#E8C58E' },
  { id: 'sage-pastel', label: 'Mint Sage', fill: '#B8F0D2', cushion: '#ECFFF5', frame: '#D8B18B' },
  { id: 'rose-gold', label: 'Dusty Rose', fill: '#F08FB0', cushion: '#FFE6F2', frame: '#D4A85E' },
] as const;

export const TABLECLOTH_OPTIONS = [
  { id: 'none', label: 'Bare Tabletop', color: 'transparent' },
  { id: 'ivory-lace', label: 'Ivory Lace', color: '#FFFDF9' },
  { id: 'blush-silk', label: 'Blush Silk', color: '#FFE6F2' },
  { id: 'sky-linen', label: 'Baby-Blue Linen', color: '#E6F4FF' },
  { id: 'lavender-mist', label: 'Lavender Mist', color: '#F3EBFF' },
  { id: 'champagne-cream', label: 'Champagne Cream', color: '#FDF2E4' },
] as const;

export const TABLE_RUNNER_OPTIONS = [
  { id: 'rose-satin', label: 'Rose Satin Runner', color: '#FF9FCB', trim: '#E8C58E' },
  { id: 'sky-lace', label: 'Sky Blue Lace', color: '#A8D8FF', trim: '#FFFFFF' },
  { id: 'lavender-velvet', label: 'Lavender Velvet', color: '#CDBBFF', trim: '#FFF8F5' },
  { id: 'gold-brocade', label: 'Gold Brocade', color: '#F3D49B', trim: '#D4A85E' },
  { id: 'cream-gauze', label: 'Cream Café Gauze', color: '#FFF8F5', trim: '#FF9FCB' },
  { id: 'festive-magenta', label: 'Festive Silk & Gold', color: '#E85D95', trim: '#FACC15' },
] as const;

export const PLATE_STYLES: { id: PlateStyleId; label: string; rim: string; center: string }[] = [
  { id: 'cream-gold', label: 'Cream & Gold Rim', rim: '#E8C58E', center: '#FFFDF9' },
  { id: 'blush-floral', label: 'Blush Rose Ceramic', rim: '#FF9FCB', center: '#FFF5FA' },
  { id: 'baby-blue', label: 'Baby-Blue Porcelain', rim: '#75BDF5', center: '#F0F8FF' },
  { id: 'lavender-porcelain', label: 'Lavender Scalloped', rim: '#B79DF7', center: '#F8F4FF' },
  { id: 'brass-thali', label: 'Festive Gold Thali', rim: '#D97706', center: '#FDE68A' },
];

export const GLASS_STYLES: { id: GlassStyleId; label: string; color: string }[] = [
  { id: 'crystal-goblet', label: 'Crystal Goblet', color: '#D9EEFF' },
  { id: 'pastel-tumbler', label: 'Pastel Tumbler', color: '#FFE6F2' },
  { id: 'fluted-stem', label: 'Fluted Stemware', color: '#EBF6FF' },
  { id: 'rose-tinted', label: 'Rose Crystal Glass', color: '#FFC4DC' },
];

export const CUTLERY_STYLES: { id: CutleryStyleId; label: string; color: string }[] = [
  { id: 'gold-flatware', label: 'Brushed Gold', color: '#E8C58E' },
  { id: 'silver-classic', label: 'Classic Silver', color: '#CBD5E1' },
  { id: 'rose-gold', label: 'Rose Gold', color: '#E8A598' },
  { id: 'pearl-handle', label: 'Pearl & Gold', color: '#FFF8F5' },
];

export const CENTREPIECE_OPTIONS: {
  id: CentrepieceId;
  label: string;
  emoji: string;
  description: string;
}[] = [
  {
    id: 'pink-white-roses',
    label: 'Pink & White Roses Vase',
    emoji: '🌹',
    description: 'Fresh pastel pink & ivory roses arranged in a crystal vase.',
  },
  {
    id: 'candle-trio',
    label: 'Flickering Pastel Candles',
    emoji: '🕯️',
    description: 'Trio of blush & cream taper candles in golden holders.',
  },
  {
    id: 'fruit-berry-bowl',
    label: 'Fresh Berry & Fruit Bowl',
    emoji: '🍓',
    description: 'Ceramic pedestal bowl filled with strawberries, peaches & grapes.',
  },
  {
    id: 'gold-serving-tray',
    label: 'Gold Tea & Macaron Tray',
    emoji: '🧁',
    description: 'Mirrored gold café tray with pastel macarons & mini teapot.',
  },
  {
    id: 'birthday-cake-stand',
    label: 'Birthday Cake & Sparkles',
    emoji: '🎂',
    description: 'Tiered pastel strawberry celebration cake with glowing candles.',
  },
  {
    id: 'festive-marigold-diya',
    label: 'Festive Florals & Brass Diya',
    emoji: '🪔',
    description: 'Marigold & rose petals encircling a warm flickering brass diya.',
  },
];

export interface DiningArrangementPreset {
  id: DiningArrangementId;
  label: string;
  emoji: string;
  vibe: string;
  tableDesign: TableDesignId;
  chairColorId: string;
  tableclothId: string;
  runnerId: string;
  plateStyle: PlateStyleId;
  glassStyle: GlassStyleId;
  cutleryStyle: CutleryStyleId;
  centrepiece: CentrepieceId;
  candlesLit: boolean;
  recommendedTime: 'morning' | 'evening' | 'night';
}

export const DINING_ARRANGEMENTS: DiningArrangementPreset[] = [
  {
    id: 'everyday-breakfast',
    label: 'Everyday Breakfast',
    emoji: '☀️',
    vibe: 'Sunlit morning croissants, coffee & fresh fruit bowl',
    tableDesign: 'light-oak',
    chairColorId: 'cream-boucle',
    tableclothId: 'none',
    runnerId: 'cream-gauze',
    plateStyle: 'baby-blue',
    glassStyle: 'pastel-tumbler',
    cutleryStyle: 'silver-classic',
    centrepiece: 'fruit-berry-bowl',
    candlesLit: false,
    recommendedTime: 'morning',
  },
  {
    id: 'family-lunch',
    label: 'Family Lunch',
    emoji: '🍽️',
    vibe: 'Warm inviting spread with blush florals & full place settings',
    tableDesign: 'cream-marble-gold',
    chairColorId: 'baby-blue',
    tableclothId: 'ivory-lace',
    runnerId: 'sky-lace',
    plateStyle: 'cream-gold',
    glassStyle: 'crystal-goblet',
    cutleryStyle: 'gold-flatware',
    centrepiece: 'pink-white-roses',
    candlesLit: false,
    recommendedTime: 'morning',
  },
  {
    id: 'candlelight-dinner',
    label: 'Romantic Candlelight',
    emoji: '🕯️',
    vibe: 'Flickering golden taper candles, rose crystal & soft evening glow',
    tableDesign: 'cream-marble-gold',
    chairColorId: 'blush-velvet',
    tableclothId: 'blush-silk',
    runnerId: 'rose-satin',
    plateStyle: 'cream-gold',
    glassStyle: 'rose-tinted',
    cutleryStyle: 'rose-gold',
    centrepiece: 'candle-trio',
    candlesLit: true,
    recommendedTime: 'night',
  },
  {
    id: 'dinner-party',
    label: 'Elegant Dinner Party',
    emoji: '🥂',
    vibe: 'Oval marble dining with gold flatware, lavender silk & roses',
    tableDesign: 'elegant-oval',
    chairColorId: 'lavender-silk',
    tableclothId: 'lavender-mist',
    runnerId: 'gold-brocade',
    plateStyle: 'lavender-porcelain',
    glassStyle: 'fluted-stem',
    cutleryStyle: 'gold-flatware',
    centrepiece: 'pink-white-roses',
    candlesLit: true,
    recommendedTime: 'evening',
  },
  {
    id: 'birthday-celebration',
    label: 'Birthday Celebration',
    emoji: '🎂',
    vibe: 'Pastel pink celebration table with tiered cake & sparkling candles',
    tableDesign: 'pastel-pink',
    chairColorId: 'blush-velvet',
    tableclothId: 'blush-silk',
    runnerId: 'rose-satin',
    plateStyle: 'blush-floral',
    glassStyle: 'rose-tinted',
    cutleryStyle: 'pearl-handle',
    centrepiece: 'birthday-cake-stand',
    candlesLit: true,
    recommendedTime: 'evening',
  },
  {
    id: 'dessert-tea',
    label: 'Dessert & Tea Time',
    emoji: '🫖',
    vibe: 'European café afternoon tea with macarons, scones & floral porcelain',
    tableDesign: 'elegant-oval',
    chairColorId: 'sage-pastel',
    tableclothId: 'champagne-cream',
    runnerId: 'cream-gauze',
    plateStyle: 'blush-floral',
    glassStyle: 'pastel-tumbler',
    cutleryStyle: 'pearl-handle',
    centrepiece: 'gold-serving-tray',
    candlesLit: false,
    recommendedTime: 'evening',
  },
  {
    id: 'festive-indian',
    label: 'Festive Indian Dining',
    emoji: '🪔',
    vibe: 'Warm brass thali plates, gold silk runner & glowing festive diya',
    tableDesign: 'light-oak',
    chairColorId: 'rose-gold',
    tableclothId: 'champagne-cream',
    runnerId: 'festive-magenta',
    plateStyle: 'brass-thali',
    glassStyle: 'crystal-goblet',
    cutleryStyle: 'gold-flatware',
    centrepiece: 'festive-marigold-diya',
    candlesLit: true,
    recommendedTime: 'evening',
  },
];

export interface CafeDrinkSpec {
  id: string;
  name: string;
  emoji: string;
  category: 'coffee' | 'tea' | 'juice' | 'pastry';
  color: string;
  description: string;
  kitchenIngredientHints: string[];
}

export const CAFE_CORNER_ITEMS: CafeDrinkSpec[] = [
  {
    id: 'cafe-espresso',
    name: 'Creamy Vanilla Latte',
    emoji: '☕',
    category: 'coffee',
    color: '#D8A47F',
    description: 'Fresh espresso pulled with steamed kitchen milk & vanilla foam.',
    kitchenIngredientHints: ['milk', 'sugar'],
  },
  {
    id: 'cafe-iced-mocha',
    name: 'Iced Pastel Mocha',
    emoji: '🧋',
    category: 'coffee',
    color: '#A97866',
    description: 'Chilled espresso over milk & cocoa swirl in a glass tumbler.',
    kitchenIngredientHints: ['milk', 'chocolate'],
  },
  {
    id: 'cafe-masala-chai',
    name: 'Cardamom Masala Chai',
    emoji: '🫖',
    category: 'tea',
    color: '#C68B59',
    description: 'Steaming Indian spiced milk tea brewed fresh from the electric kettle.',
    kitchenIngredientHints: ['milk', 'sugar'],
  },
  {
    id: 'cafe-rose-tea',
    name: 'Rose Chamomile Tea',
    emoji: '🌹',
    category: 'tea',
    color: '#FF9FCB',
    description: 'Fragrant pink herbal blossom tea served in a porcelain teacup.',
    kitchenIngredientHints: ['sugar'],
  },
  {
    id: 'cafe-fresh-juice',
    name: 'Fresh Berry & Citrus Juice',
    emoji: '🍹',
    category: 'juice',
    color: '#FDA4AF',
    description: 'Chilled fruit juice poured into crystal dining glassware.',
    kitchenIngredientHints: ['strawberry', 'apple'],
  },
  {
    id: 'cafe-pastry',
    name: 'Strawberry Croissant & Cookies',
    emoji: '🥐',
    category: 'pastry',
    color: '#F3C77C',
    description: 'Warm café pastry & butter cookies served from the glass cake stand.',
    kitchenIngredientHints: ['butter', 'sugar'],
  },
];

export interface BuffetTablewareItem {
  id: string;
  name: string;
  emoji: string;
  slot: 'plates' | 'bowls' | 'cutlery' | 'glasses' | 'napkins' | 'tray';
  description: string;
}

export const BUFFET_TABLEWARE_ITEMS: BuffetTablewareItem[] = [
  { id: 'bw-plates', name: 'Fine Ceramic Dinner Plates (×6)', emoji: '🍽️', slot: 'plates', description: 'Set 6 coordinated plates around the dining table.' },
  { id: 'bw-bowls', name: 'Matching Soup & Curry Bowls', emoji: '🥣', slot: 'bowls', description: 'Arrange matching ceramic bowls for Indian curries, dal & soups.' },
  { id: 'bw-cutlery', name: 'Forks, Spoons & Knives Set', emoji: '🍴', slot: 'cutlery', description: 'Place aligned flatware beside every placemat.' },
  { id: 'bw-glasses', name: 'Crystal Drinking & Wine Glasses', emoji: '🥂', slot: 'glasses', description: 'Set sparkling stemware & water glasses at every seat.' },
  { id: 'bw-napkins', name: 'Linen Napkins & Gold Rings', emoji: '🎀', slot: 'napkins', description: 'Fold pastel table linens cleanly with napkin rings.' },
  { id: 'bw-tray', name: 'Elegant Serving Tray', emoji: '🛎️', slot: 'tray', description: 'Place a mirrored serving tray for hot dishes & drinks.' },
];
