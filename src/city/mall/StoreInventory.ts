import { BEAUTY_PRODUCTS, BeautyProductDef } from '../../beauty/MakeupInventory';
import { CatalogItem, FURNITURE_CATALOG } from '../../editor/catalog';
import { BASE_INGREDIENTS, IngredientItem } from '../../kitchen/kitchenData';
import { BOOK_CATALOG, LibraryBook } from '../../library/BookCatalog';
import { CLOTHING_CATALOG, ClothingItem } from '../../wardrobe/ClothingCatalog';

export type MallStoreId =
  | 'fashion'
  | 'shoes'
  | 'beauty'
  | 'electronics'
  | 'bookstore'
  | 'decor'
  | 'grocery';

export type MallFloor = 1 | 2;

export interface MallStoreMeta {
  id: MallStoreId;
  name: string;
  shortName: string;
  icon: string;
  floor: MallFloor;
  accent: string;
  wallBg: string;
  floorTileA: string;
  floorTileB: string;
  assistantName: string;
  assistantGreeting: string;
  tagline: string;
  atriumX: number; // Store entrance X in the 1440-wide Mall Atrium
  hasChangingRoom?: boolean;
  displayZones: {
    id: string;
    label: string;
    x: number;
    y: number;
    w: number;
    filterKey: string;
    icon: string;
  }[];
}

export interface MallProductItem {
  id: string;
  storeId: MallStoreId;
  name: string;
  subtitle: string;
  category: string;
  emoji: string;
  colorHex: string;
  description: string;
  // Direct apartment-system bindings (zero disconnected fake items!)
  clothingRef?: ClothingItem;
  beautyRef?: BeautyProductDef;
  bookRef?: LibraryBook;
  furnitureRef?: CatalogItem;
  ingredientRef?: IngredientItem;
  electronicSpec?: {
    specs: string;
    linkedCatalogId?: string;
  };
  stationerySpec?: {
    kind: 'book' | 'magazine' | 'journal' | 'stationery';
  };
}

export interface MallBagEntry {
  product: MallProductItem;
  qty: number;
  selectedColor?: string;
  selectedShadeId?: string;
}

export const MALL_STORES: MallStoreMeta[] = [
  // ==================== FLOOR 1 (GROUND ATRIUM) ====================
  {
    id: 'fashion',
    name: 'Pastel Couture Fashion Boutique',
    shortName: 'Fashion Boutique',
    icon: '👗',
    floor: 1,
    accent: '#FF6FAD',
    wallBg: '#FFF3F8',
    floorTileA: '#FFF9FC',
    floorTileB: '#FFEBF4',
    assistantName: 'Stylist Ananya',
    assistantGreeting: 'Welcome! Try anything on in our pastel Changing Room — 100% free ♡',
    tagline: 'Dresses, Tops, Jeans, Skirts, Blazers, Jackets, Ethnicwear & Party Looks',
    atriumX: 220,
    hasChangingRoom: true,
    displayZones: [
      { id: 'fash-dresses', label: 'Dresses & Partywear', x: 200, y: 470, w: 220, filterKey: 'Dresses', icon: '👗' },
      { id: 'fash-tops', label: 'Tops & Bottoms', x: 460, y: 470, w: 220, filterKey: 'TopsBottoms', icon: '👚' },
      { id: 'fash-outer', label: 'Blazers, Jackets & Formal', x: 720, y: 470, w: 220, filterKey: 'OuterFormal', icon: '🧥' },
      { id: 'fash-ethnic', label: 'Ethnicwear & Casual Sets', x: 980, y: 470, w: 220, filterKey: 'Ethnic', icon: '🪷' },
    ],
  },
  {
    id: 'shoes',
    name: 'Cloud Step Shoe Store',
    shortName: 'Shoe Store',
    icon: '👟',
    floor: 1,
    accent: '#5BA4E6',
    wallBg: '#F2F8FF',
    floorTileA: '#FFFFFF',
    floorTileB: '#EBF6FF',
    assistantName: 'Specialist Kabir',
    assistantGreeting: 'Try on sneakers, Nike-style kicks, heels, boots & cozy slippers live! 👟',
    tagline: 'Sneakers, Nike Sports Shoes, Casuals, Heels, Sandals, Boots & Slippers',
    atriumX: 525,
    hasChangingRoom: true,
    displayZones: [
      { id: 'shoe-sneakers', label: 'Sneakers & Nike Sports', x: 220, y: 470, w: 260, filterKey: 'Sneakers', icon: '👟' },
      { id: 'shoe-heels', label: 'Heels, Flats & Sandals', x: 540, y: 470, w: 260, filterKey: 'HeelsSandals', icon: '👠' },
      { id: 'shoe-boots', label: 'Boots, Loafers & Slippers', x: 860, y: 470, w: 260, filterKey: 'BootsSlippers', icon: '🥾' },
    ],
  },
  {
    id: 'beauty',
    name: 'Velvet Glow Beauty & Cosmetics',
    shortName: 'Beauty Store',
    icon: '💄',
    floor: 1,
    accent: '#FF85B8',
    wallBg: '#FFF4FA',
    floorTileA: '#FFFDF9',
    floorTileB: '#FFE8F3',
    assistantName: 'Makeup Artist Meera',
    assistantGreeting: 'Swatch lipsticks, blush & palettes right onto your look, then send to Beauty Studio! 💄',
    tagline: 'Lipsticks, Gloss, Blush, Foundation, Palettes, Skincare, Perfumes & Haircare',
    atriumX: 915,
    displayZones: [
      { id: 'beau-lips', label: 'Lipsticks & Gloss Bar', x: 200, y: 470, w: 220, filterKey: 'Lips', icon: '💄' },
      { id: 'beau-face', label: 'Foundation, Blush & Eyes', x: 460, y: 470, w: 220, filterKey: 'FaceEyes', icon: '✨' },
      { id: 'beau-skin', label: 'Skincare & Haircare Wall', x: 720, y: 470, w: 220, filterKey: 'SkinHair', icon: '🧴' },
      { id: 'beau-perfume', label: 'Luxury Perfume Counter', x: 980, y: 470, w: 220, filterKey: 'Perfume', icon: '🌸' },
    ],
  },
  {
    id: 'grocery',
    name: 'Blossom Fresh Grocery & Lifestyle',
    shortName: 'Grocery Market',
    icon: '🍓',
    floor: 1,
    accent: '#58C482',
    wallBg: '#F3FFF8',
    floorTileA: '#FFFDF9',
    floorTileB: '#E7FAF0',
    assistantName: 'Grocer Aarav',
    assistantGreeting: 'Everything you pick goes straight into your Apartment Fridge, Freezer & Pantry! 🥕',
    tagline: 'Fresh Fruits, Vegetables, Dairy, Snacks, Chocolates, Cereals & Essentials',
    atriumX: 1215,
    displayZones: [
      { id: 'groc-produce', label: 'Fresh Fruits & Vegetables', x: 200, y: 470, w: 220, filterKey: 'Produce', icon: '🍓' },
      { id: 'groc-dairy', label: 'Dairy & Fresh Protein', x: 460, y: 470, w: 220, filterKey: 'DairyProtein', icon: '🥛' },
      { id: 'groc-grains', label: 'Cereals, Pasta & Grains', x: 720, y: 470, w: 220, filterKey: 'Grains', icon: '🌾' },
      { id: 'groc-snacks', label: 'Chocolates, Drinks & Pantry', x: 980, y: 470, w: 220, filterKey: 'Snacks', icon: '🍫' },
    ],
  },

  // ==================== FLOOR 2 (UPPER SKYWALK GALLERY) ====================
  {
    id: 'electronics',
    name: 'DreamTech Pastel Electronics',
    shortName: 'Electronics',
    icon: '🎧',
    floor: 2,
    accent: '#5BA4E6',
    wallBg: '#F0F6FF',
    floorTileA: '#FFFFFF',
    floorTileB: '#E4F0FF',
    assistantName: 'Tech Guide Dev',
    assistantGreeting: 'Inspect pastel laptops, smartphones, cameras, headphones & RGB keyboards! 💻',
    tagline: 'Smartphones, Laptops, Headphones, Smartwatches, Cameras, Speakers & Gaming',
    atriumX: 280,
    displayZones: [
      { id: 'elec-mobile', label: 'Smartphones & Smartwatches', x: 220, y: 470, w: 250, filterKey: 'Mobile', icon: '📱' },
      { id: 'elec-comp', label: 'Laptops, Keyboards & Gaming', x: 540, y: 470, w: 250, filterKey: 'Computing', icon: '💻' },
      { id: 'elec-audio', label: 'Headphones, Cameras & Audio', x: 860, y: 470, w: 250, filterKey: 'AudioPhoto', icon: '🎧' },
    ],
  },
  {
    id: 'bookstore',
    name: 'Starlight Mall Bookstore',
    shortName: 'Mall Bookstore',
    icon: '📚',
    floor: 2,
    accent: '#8E6DE0',
    wallBg: '#F7F2FF',
    floorTileA: '#FFFDF9',
    floorTileB: '#F0E8FF',
    assistantName: 'Bookseller Nisha',
    assistantGreeting: 'Browse romance, fiction, CS & programming books — all sync to your Study Library! 📚',
    tagline: 'Novels, Romance, Fiction, Fantasy, CS & Programming, Journals & Stationery',
    atriumX: 720,
    displayZones: [
      { id: 'book-novels', label: 'Romance, Novels & Fiction', x: 220, y: 470, w: 260, filterKey: 'Novels', icon: '📖' },
      { id: 'book-tech', label: 'CS, Programming & Tech Mags', x: 540, y: 470, w: 260, filterKey: 'TechCS', icon: '💻' },
      { id: 'book-stationery', label: 'Journals, Notebooks & Pens', x: 860, y: 470, w: 260, filterKey: 'Stationery', icon: '📓' },
    ],
  },
  {
    id: 'decor',
    name: 'Pastel Atelier Home Décor',
    shortName: 'Home Décor',
    icon: '🛋️',
    floor: 2,
    accent: '#E89B6B',
    wallBg: '#FFF8F2',
    floorTileA: '#FFFDF9',
    floorTileB: '#FFEFE5',
    assistantName: 'Designer Mira',
    assistantGreeting: 'Select sofas, beds, lamps, rugs & plants — place them anytime in Edit Room mode! 🏡',
    tagline: 'Sofas, Beds, Tables, Chairs, Lamps, Rugs, Curtains, Wall Art & Indoor Plants',
    atriumX: 1155,
    displayZones: [
      { id: 'dec-furniture', label: 'Sofas, Beds & Seating', x: 200, y: 470, w: 220, filterKey: 'LargeFurniture', icon: '🛋️' },
      { id: 'dec-tables', label: 'Tables, Desks & Lighting', x: 460, y: 470, w: 220, filterKey: 'TablesLamps', icon: '💡' },
      { id: 'dec-rugs', label: 'Rugs, Curtains & Wall Art', x: 720, y: 470, w: 220, filterKey: 'RugsArt', icon: '🖼️' },
      { id: 'dec-plants', label: 'Indoor Plants & Cute Decor', x: 980, y: 470, w: 220, filterKey: 'PlantsDecor', icon: '🪴' },
    ],
  },
];

export function getMallStoreMeta(id: MallStoreId): MallStoreMeta {
  return MALL_STORES.find((s) => s.id === id) ?? MALL_STORES[0];
}

// Curated Electronics Store Catalog
const ELECTRONICS_PRODUCTS: MallProductItem[] = [
  {
    id: 'elec-iphone15-sky',
    storeId: 'electronics',
    name: 'Pastel Sky Smartphone 15 Pro',
    subtitle: 'Smartphones · 256GB Ceramic Pastel',
    category: 'Mobile',
    emoji: '📱',
    colorHex: '#A8D8FF',
    description: 'Ultra-crisp triple camera smartphone with pastel titanium frame and all-day battery.',
    electronicSpec: { specs: '6.1" OLED · 48MP Camera · Sky Blue Finish' },
  },
  {
    id: 'elec-smartwatch-blush',
    storeId: 'electronics',
    name: 'Blush Petal Smartwatch',
    subtitle: 'Smartwatches · Wellness & Steps',
    category: 'Mobile',
    emoji: '⌚',
    colorHex: '#FF9FCB',
    description: 'Tracks gym workouts, sleep, notifications & pairs seamlessly with Sriya’s iPhone 15.',
    electronicSpec: { specs: 'AMOLED Display · Rose Gold Band · Water Resistant' },
  },
  {
    id: 'elec-laptop-dream',
    storeId: 'electronics',
    name: 'DreamBook Air Pastel Laptop',
    subtitle: 'Laptops · Ultra-Slim Creator Edition',
    category: 'Computing',
    emoji: '💻',
    colorHex: '#CDBBFF',
    description: 'Featherweight pastel lavender laptop built for coding, design & cozy café sessions.',
    electronicSpec: { specs: '14" Retina · 24GB RAM · Silent Cooling', linkedCatalogId: 'cat-monitor' },
  },
  {
    id: 'elec-keyboard-rgb',
    storeId: 'electronics',
    name: 'Sakura Mechanical RGB Keyboard',
    subtitle: 'Keyboards · Hot-Swap Creamy Switches',
    category: 'Computing',
    emoji: '⌨️',
    colorHex: '#FF6FAD',
    description: 'Thocky pastel pink & cream mechanical keyboard with soft per-key pastel backlighting.',
    electronicSpec: { specs: '75% Layout · Creamy Linear Switches · Wireless' },
  },
  {
    id: 'elec-gaming-kit',
    storeId: 'electronics',
    name: 'Cloud Pro Gaming Mouse & Controller',
    subtitle: 'Gaming Accessories · Dual Wireless',
    category: 'Computing',
    emoji: '🎮',
    colorHex: '#75BDF5',
    description: 'Ergonomic baby-blue gaming controller and ultralight mouse for cinema & dev room play.',
    electronicSpec: { specs: 'Low-Latency 2.4GHz · Pastel LED Ring' },
  },
  {
    id: 'elec-headphones-cat',
    storeId: 'electronics',
    name: 'Velvet Cloud Studio Headphones',
    subtitle: 'Headphones · Active Noise Cancelling',
    category: 'AudioPhoto',
    emoji: '🎧',
    colorHex: '#FFB3D9',
    description: 'Plush memory-foam pastel over-ear headphones for lo-fi coding & city walks.',
    electronicSpec: { specs: '45h Battery · Spatial Audio · Blush Pearl' },
  },
  {
    id: 'elec-camera-vintage',
    storeId: 'electronics',
    name: 'Sakura MirrorLess Vlog Camera',
    subtitle: 'Cameras · 4K Aesthetic Film Filters',
    category: 'AudioPhoto',
    emoji: '📷',
    colorHex: '#FFF1D0',
    description: 'Compact cream-and-silver mirrorless camera for capturing Blossom City memories.',
    electronicSpec: { specs: '26MP APS-C · Flip Screen · Pastel Film Presets' },
  },
  {
    id: 'elec-speaker-pastel',
    storeId: 'electronics',
    name: 'Aura Pastel Studio Speaker',
    subtitle: 'Speakers · Warm 360° Room Sound',
    category: 'AudioPhoto',
    emoji: '🔊',
    colorHex: '#A8D8FF',
    description: 'Deliver warm acoustic music to any apartment room (also adds a placeable speaker!).',
    electronicSpec: { specs: '360° Hi-Fi · Bluetooth 5.3 · Adds to Room Inventory', linkedCatalogId: 'cat-speaker' },
  },
];

// Curated CS/Programming Books & Stationery for Mall Bookstore (alongside real BOOK_CATALOG novels!)
const BOOKSTORE_TECH_AND_STATIONERY: MallProductItem[] = [
  {
    id: 'bk-cs-clean-architecture',
    storeId: 'bookstore',
    name: 'Pastel Systems & Algorithms Handbook',
    subtitle: 'Computer Science · Illustrated Guide',
    category: 'TechCS',
    emoji: '💻',
    colorHex: '#75BDF5',
    description: 'Visual guide to data structures, graphs, recursion & elegant software design.',
    stationerySpec: { kind: 'book' },
  },
  {
    id: 'bk-prog-typescript',
    storeId: 'bookstore',
    name: 'Creative TypeScript & React Craft',
    subtitle: 'Programming · Full-Stack Patterns',
    category: 'TechCS',
    emoji: '📘',
    colorHex: '#5BA4E6',
    description: 'Hands-on patterns for building delightful interactive web apps and games.',
    stationerySpec: { kind: 'book' },
  },
  {
    id: 'bk-prog-python-ai',
    storeId: 'bookstore',
    name: 'Python & Creative AI Studio',
    subtitle: 'Programming · Machine Learning',
    category: 'TechCS',
    emoji: '🐍',
    colorHex: '#7CE0B8',
    description: 'Clear explanations of neural networks, generative art & practical Python projects.',
    stationerySpec: { kind: 'book' },
  },
  {
    id: 'bk-mag-design',
    storeId: 'bookstore',
    name: 'Pixel & Pastel Tech Magazine (Issue #15)',
    subtitle: 'Technology Magazine · UI & Indie Games',
    category: 'TechCS',
    emoji: '🗞️',
    colorHex: '#FF9FCB',
    description: 'Monthly magazine celebrating cozy game design, pastel aesthetics & creator desks.',
    stationerySpec: { kind: 'magazine' },
  },
  {
    id: 'bk-journal-sakura',
    storeId: 'bookstore',
    name: 'Sakura Velvet Hardcover Journal',
    subtitle: 'Journals · 240 Dotted Cream Pages',
    category: 'Stationery',
    emoji: '📔',
    colorHex: '#FF9FCB',
    description: 'Lay-flat fountain-pen friendly journal with gold ribbon bookmark.',
    stationerySpec: { kind: 'journal' },
  },
  {
    id: 'bk-notebook-grid',
    storeId: 'bookstore',
    name: 'Lavender Study & Idea Notebook Set',
    subtitle: 'Notebooks · 3-Pack Pastel Grid',
    category: 'Stationery',
    emoji: '📓',
    colorHex: '#CDBBFF',
    description: 'Matching blush, baby-blue and lavender grid notebooks for lectures & sketches.',
    stationerySpec: { kind: 'journal' },
  },
  {
    id: 'bk-stationery-pack',
    storeId: 'bookstore',
    name: 'Kawaii Gel Pens, Highlighters & Washi Kit',
    subtitle: 'Stationery · 24-Piece Aesthetic Box',
    category: 'Stationery',
    emoji: '✏️',
    colorHex: '#FFE082',
    description: 'Pastel mildliners, sakura gel pens, sticky tabs & floral washi tape rolls.',
    stationerySpec: { kind: 'stationery' },
  },
];

export function getStoreProducts(storeId: MallStoreId, filterKey?: string): MallProductItem[] {
  if (storeId === 'fashion') {
    const clothes = CLOTHING_CATALOG.filter((c) =>
      ['Tops', 'Bottoms', 'Dresses', 'Outerwear', 'Formalwear', 'Ethnicwear', 'Activewear', 'Nightwear'].includes(
        c.category
      )
    );
    const filtered = !filterKey || filterKey === 'ALL'
      ? clothes
      : clothes.filter((c) => {
          if (filterKey === 'Dresses') return c.category === 'Dresses';
          if (filterKey === 'TopsBottoms') return c.category === 'Tops' || c.category === 'Bottoms';
          if (filterKey === 'OuterFormal') return c.category === 'Outerwear' || c.category === 'Formalwear';
          if (filterKey === 'Ethnic')
            return c.category === 'Ethnicwear' || c.category === 'Activewear' || c.category === 'Nightwear';
          return true;
        });
    return filtered.slice(0, 28).map((c) => ({
      id: `mall-cloth-${c.id}`,
      storeId: 'fashion',
      name: c.name,
      subtitle: `${c.category} · ${c.occasions[0] ?? 'Casual'}`,
      category: c.category,
      emoji: c.category === 'Dresses' ? '👗' : c.category === 'Ethnicwear' ? '🪷' : c.category === 'Outerwear' ? '🧥' : '👚',
      colorHex: c.defaultColor,
      description: c.description,
      clothingRef: c,
    }));
  }

  if (storeId === 'shoes') {
    const shoes = CLOTHING_CATALOG.filter((c) => c.category === 'Shoes');
    const filtered = !filterKey || filterKey === 'ALL'
      ? shoes
      : shoes.filter((c) => {
          const style = c.style;
          if (filterKey === 'Sneakers')
            return style.includes('sneaker') || style.includes('running');
          if (filterKey === 'HeelsSandals')
            return style.includes('heel') || style.includes('stiletto') || style.includes('sandal') || style.includes('ballet') || style.includes('slide');
          if (filterKey === 'BootsSlippers')
            return style.includes('boot') || style.includes('loafer') || style.includes('slipper') || style.includes('jutti');
          return true;
        });
    return filtered.map((c) => ({
      id: `mall-shoe-${c.id}`,
      storeId: 'shoes',
      name: c.name,
      subtitle: `Footwear · ${c.occasions[0] ?? 'Casual'}`,
      category: 'Shoes',
      emoji: c.style.includes('heel') ? '👠' : c.style.includes('boot') ? '🥾' : '👟',
      colorHex: c.defaultColor,
      description: c.description,
      clothingRef: c,
    }));
  }

  if (storeId === 'beauty') {
    const filtered = !filterKey || filterKey === 'ALL'
      ? BEAUTY_PRODUCTS
      : BEAUTY_PRODUCTS.filter((p) => {
          if (filterKey === 'Lips') return p.category === 'lip-products';
          if (filterKey === 'FaceEyes')
            return (
              p.category === 'foundation-concealer' ||
              p.category === 'blush-highlighter' ||
              p.category === 'eye-makeup'
            );
          if (filterKey === 'SkinHair') return p.category === 'skincare' || p.category === 'haircare';
          if (filterKey === 'Perfume') return p.category === 'perfume' || p.category === 'nail-care';
          return true;
        });
    return filtered.slice(0, 28).map((p) => ({
      id: `mall-beauty-${p.id}`,
      storeId: 'beauty',
      name: `${p.brand} ${p.name}`,
      subtitle: `${p.brand} · ${p.storageZone}`,
      category: p.category,
      emoji:
        p.category === 'lip-products'
          ? '💄'
          : p.category === 'perfume'
          ? '🌸'
          : p.category === 'skincare'
          ? '🧴'
          : '✨',
      colorHex: p.shades?.[0]?.hex ?? p.primaryColor,
      description: p.description,
      beautyRef: p,
    }));
  }

  if (storeId === 'electronics') {
    if (!filterKey || filterKey === 'ALL') return ELECTRONICS_PRODUCTS;
    return ELECTRONICS_PRODUCTS.filter((p) => p.category === filterKey);
  }

  if (storeId === 'bookstore') {
    const novelProducts: MallProductItem[] = BOOK_CATALOG.slice(0, 18).map((b) => ({
      id: `mall-book-${b.id}`,
      storeId: 'bookstore',
      name: b.title,
      subtitle: `${b.author} · ${b.series}`,
      category: 'Novels',
      emoji: '📖',
      colorHex: b.coverPalette.bg,
      description: b.description,
      bookRef: b,
    }));
    const all = [...novelProducts, ...BOOKSTORE_TECH_AND_STATIONERY];
    if (!filterKey || filterKey === 'ALL') return all;
    return all.filter((p) => p.category === filterKey);
  }

  if (storeId === 'decor') {
    const filtered = !filterKey || filterKey === 'ALL'
      ? FURNITURE_CATALOG
      : FURNITURE_CATALOG.filter((f) => {
          if (filterKey === 'LargeFurniture')
            return ['Bedroom', 'Living Room', 'Luxury Furniture', 'Balcony'].includes(f.category);
          if (filterKey === 'TablesLamps')
            return ['Dining Room', 'Study & Gaming', 'Lighting', 'Kitchen'].includes(f.category);
          if (filterKey === 'RugsArt')
            return ['Rugs & Carpets', 'Wall Decorations', 'Bathroom'].includes(f.category);
          if (filterKey === 'PlantsDecor')
            return ['Indoor Plants', 'Cute Accessories', 'Electronics'].includes(f.category);
          return true;
        });
    return filtered.slice(0, 28).map((f) => ({
      id: `mall-decor-${f.id}`,
      storeId: 'decor',
      name: f.name,
      subtitle: `${f.category} · Edit Room Ready`,
      category: f.category,
      emoji: f.category === 'Indoor Plants' ? '🪴' : f.category === 'Lighting' ? '💡' : '🛋️',
      colorHex: f.defaultColor,
      description: f.description,
      furnitureRef: f,
    }));
  }

  // grocery
  const filtered = !filterKey || filterKey === 'ALL'
    ? BASE_INGREDIENTS
    : BASE_INGREDIENTS.filter((ing) => {
        if (filterKey === 'Produce') return ing.category === 'Fruits' || ing.category === 'Vegetables';
        if (filterKey === 'DairyProtein') return ing.category === 'Dairy' || ing.category === 'Protein';
        if (filterKey === 'Grains') return ing.category === 'Grains';
        if (filterKey === 'Snacks') return ing.category === 'Other';
        return true;
      });
  return filtered.map((ing) => ({
    id: `mall-groc-${ing.id}`,
    storeId: 'grocery',
    name: ing.name,
    subtitle: `${ing.category} → Kitchen ${ing.storage.toUpperCase()}`,
    category: ing.category,
    emoji: ing.emoji,
    colorHex: ing.color,
    description: `Fresh ${ing.name.toLowerCase()} (${ing.unit}) stocked directly into your Apartment Kitchen ${ing.storage}.`,
    ingredientRef: ing,
  }));
}
