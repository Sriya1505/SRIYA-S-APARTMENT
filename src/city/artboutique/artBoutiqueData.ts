export const ART_BOUTIQUE_STORAGE_KEY = 'sriyas-world-art-boutique-v1';

export type BoutiqueSectionId =
  | 'sketchbooks'
  | 'paints'
  | 'markers'
  | 'crafts'
  | 'korean'
  | 'japanese'
  | 'fountain-pens'
  | 'calligraphy'
  | 'scrapbooking'
  | 'jewellery'
  | 'canvas-gallery'
  | 'gift-wrap'
  | 'collectibles'
  | 'desk-decor'
  | 'collections';

export type StationerySpriteKey =
  | 'sketchbook'
  | 'journal'
  | 'watercolor'
  | 'paint-tubes'
  | 'brushes'
  | 'easel'
  | 'canvas'
  | 'markers'
  | 'fountain-pen'
  | 'calligraphy'
  | 'washi'
  | 'stickers'
  | 'wax-seal'
  | 'scissors'
  | 'korean-planner'
  | 'scrapbook'
  | 'jewellery'
  | 'gift-box'
  | 'ribbon'
  | 'collectible'
  | 'desk-organizer';

export interface ProductColorVariant {
  id: string;
  label: string;
  hex: string;
}

export interface BoutiqueProduct {
  id: string;
  sectionId: BoutiqueSectionId;
  name: string;
  spriteKey: StationerySpriteKey;
  description: string;
  details: string;
  price: number; // Virtual Boutique Coins
  variants: ProductColorVariant[];
  badge?: 'Weekly Pick' | 'Seasonal' | 'Limited Edition' | 'Gift Set';
  linkedHomeCatalogId?: string;
}

export interface BoutiqueSectionSpec {
  id: BoutiqueSectionId;
  title: string;
  shortLabel: string;
  subtitle: string;
  accent: string;
  row: 'back' | 'front';
  x: number;
  y: number;
  w: number;
  h: number;
  displayKind: 'shelf' | 'glass-cabinet' | 'island' | 'gallery-wall';
}

export interface BoutiqueBasketEntry {
  key: string; // productId + variantId
  product: BoutiqueProduct;
  variant: ProductColorVariant;
  qty: number;
}

export interface BoutiqueInventoryItem {
  id: string;
  productId: string;
  sectionId: BoutiqueSectionId;
  name: string;
  spriteKey: StationerySpriteKey;
  variantLabel: string;
  variantHex: string;
  qty: number;
  purchasedAt: string;
}

export interface CustomStationeryCreation {
  id: string;
  kind: 'Notebook' | 'Journal' | 'Greeting Card' | 'Bookmark' | 'Gift Box';
  customName: string;
  coverPattern: 'sakura' | 'celestial' | 'pastel-check' | 'monogram' | 'botanical';
  coverColor: string;
  foilColor: string;
  stickerSet: string[];
  price: number;
  createdAt: string;
}

export interface BoutiquePurchaseRecord {
  id: string;
  dateISO: string;
  receiptNo: string;
  itemsSummary: string;
  itemCount: number;
  totalCoins: number;
  balanceAfter: number;
}

export interface BoutiqueWorkshopDef {
  id: string;
  title: string;
  category: 'Art Workshop' | 'Calligraphy Workshop' | 'Scrapbooking Session' | 'Painting Event';
  instructor: string;
  durationLabel: string;
  description: string;
  steps: string[];
  rewardCoins: number;
}

export interface BoutiqueAchievementDef {
  id: string;
  title: string;
  description: string;
  rewardCoins: number;
}

export interface ArtBoutiquePersistedState {
  coins: number;
  inventory: BoutiqueInventoryItem[];
  customCreations: CustomStationeryCreation[];
  purchaseHistory: BoutiquePurchaseRecord[];
  completedWorkshopIds: string[];
  unlockedAchievementIds: string[];
  artworksCreatedCount: number;
  lastDailyAllowanceDate: string | null;
}

export const STARTING_BOUTIQUE_COINS = 1800;

// Strictly empty purchase history, inventory, custom creations, and artwork counter on fresh start!
export const EMPTY_ART_BOUTIQUE_STATE: ArtBoutiquePersistedState = {
  coins: STARTING_BOUTIQUE_COINS,
  inventory: [],
  customCreations: [],
  purchaseHistory: [],
  completedWorkshopIds: [],
  unlockedAchievementIds: [],
  artworksCreatedCount: 0,
  lastDailyAllowanceDate: null,
};

const PASTEL_VARIANTS: ProductColorVariant[] = [
  { id: 'blush', label: 'Blush Pink', hex: '#FF9FCB' },
  { id: 'champagne', label: 'Champagne Gold', hex: '#E8C88A' },
  { id: 'lavender', label: 'Soft Lavender', hex: '#CDBBFF' },
  { id: 'baby-blue', label: 'Baby Blue', hex: '#A8D8FF' },
];

const LUXE_INK_VARIANTS: ProductColorVariant[] = [
  { id: 'rose-gold', label: 'Rose Gold', hex: '#E8A5B8' },
  { id: 'ivory-pearl', label: 'Ivory Pearl', hex: '#FFF4E6' },
  { id: 'midnight-navy', label: 'Midnight Ink', hex: '#303B60' },
  { id: 'sakura-mist', label: 'Sakura Mist', hex: '#FFB3D9' },
];

export const BOUTIQUE_SECTIONS: BoutiqueSectionSpec[] = [
  // Back Wall Luxury Display Shelves & Glass Cabinets (y: 448..544)
  { id: 'sketchbooks', title: 'Sketchbooks & Journals', shortLabel: 'SKETCHBOOKS', subtitle: 'Hardcover, 300gsm watercolour, bullet & leather journals', accent: '#FF85B8', row: 'back', x: 350, y: 446, w: 196, h: 102, displayKind: 'shelf' },
  { id: 'paints', title: 'Paints & Brushes', shortLabel: 'PAINTS & BRUSHES', subtitle: 'Watercolour, acrylic, gouache, oils, canvases & easels', accent: '#5BA4E6', row: 'back', x: 572, y: 446, w: 196, h: 102, displayKind: 'shelf' },
  { id: 'markers', title: 'Markers & Pens', shortLabel: 'MARKERS & PENS', subtitle: 'Alcohol markers, brush pens, fineliners & gel pens', accent: '#8E6DE0', row: 'back', x: 794, y: 446, w: 196, h: 102, displayKind: 'shelf' },
  { id: 'crafts', title: 'Washi, Stickers & Crafts', shortLabel: 'WASHI & CRAFTS', subtitle: 'Washi rolls, vintage stickers, wax seals, stamps & ribbons', accent: '#E2A95B', row: 'back', x: 1016, y: 446, w: 196, h: 102, displayKind: 'shelf' },
  { id: 'korean', title: 'Korean Stationery Collection', shortLabel: 'KOREAN STUDIO', subtitle: 'Seoul aesthetic planners, memo pads & translucent clips', accent: '#FF9FCB', row: 'back', x: 1238, y: 446, w: 196, h: 102, displayKind: 'glass-cabinet' },
  { id: 'japanese', title: 'Japanese Stationery Collection', shortLabel: 'JAPANESE CRAFT', subtitle: 'Kyoto fountain-friendly notebooks, sakura pens & origami', accent: '#75BDF5', row: 'back', x: 1460, y: 446, w: 196, h: 102, displayKind: 'glass-cabinet' },
  { id: 'fountain-pens', title: 'Luxury Fountain Pen Gallery', shortLabel: 'FOUNTAIN PENS', subtitle: '14K gold-nib fountain pens, bottled inks & velvet cases', accent: '#D6A954', row: 'back', x: 1682, y: 446, w: 196, h: 102, displayKind: 'glass-cabinet' },
  { id: 'calligraphy', title: 'Calligraphy Corner', shortLabel: 'CALLIGRAPHY', subtitle: 'Glass dip pens, metallic inks & oblique nib sets', accent: '#9B7CF6', row: 'back', x: 1904, y: 446, w: 196, h: 102, displayKind: 'glass-cabinet' },
  { id: 'canvas-gallery', title: 'Art Canvas Gallery', shortLabel: 'CANVAS GALLERY', subtitle: 'Gallery-wrapped canvases, gold floating frames & panels', accent: '#F07A9E', row: 'back', x: 2126, y: 446, w: 196, h: 102, displayKind: 'gallery-wall' },

  // Front Luxury Islands & Boutique Tables (y: 678..754, generous aisles all around!)
  { id: 'scrapbooking', title: 'Scrapbooking Studio', shortLabel: 'SCRAPBOOKING', subtitle: 'Linen albums, pressed flowers, lace & vintage paper packs', accent: '#FF6FAD', row: 'front', x: 430, y: 678, w: 192, h: 76, displayKind: 'island' },
  { id: 'jewellery', title: 'DIY Jewellery-Making', shortLabel: 'DIY JEWELLERY', subtitle: 'Pastel pearls, gold charms, clasps & beading kits', accent: '#CDBBFF', row: 'front', x: 668, y: 678, w: 192, h: 76, displayKind: 'island' },
  { id: 'gift-wrap', title: 'Premium Gift-Wrapping', shortLabel: 'GIFT WRAPPING', subtitle: 'Champagne silk wraps, satin ribbons & embossed gift boxes', accent: '#E2A95B', row: 'front', x: 906, y: 678, w: 192, h: 76, displayKind: 'island' },
  { id: 'collectibles', title: 'Cute Collectible Stationery', shortLabel: 'COLLECTIBLES', subtitle: 'Desk figurines, enamel pins, sakura charms & standees', accent: '#FF9FCB', row: 'front', x: 1144, y: 678, w: 192, h: 76, displayKind: 'island' },
  { id: 'desk-decor', title: 'Desk Organization & Study', shortLabel: 'DESK AESTHETICS', subtitle: 'Rose-gold pen cups, acrylic drawers, mats & bookends', accent: '#5BA4E6', row: 'front', x: 1382, y: 678, w: 192, h: 76, displayKind: 'island' },
  { id: 'collections', title: 'Weekly & Seasonal Gift Sets', shortLabel: 'LIMITED EDITIONS', subtitle: 'Weekly collections, seasonal journals & luxury gift hampers', accent: '#8E6DE0', row: 'front', x: 1620, y: 678, w: 198, h: 76, displayKind: 'island' },
];

export const BOUTIQUE_PRODUCTS: BoutiqueProduct[] = [
  // 1. Sketchbooks & Journals
  { id: 'ab-hardcover-sketch', sectionId: 'sketchbooks', name: 'Heirloom Hardcover Sketchbook', spriteKey: 'sketchbook', description: 'Linen-bound 200gsm acid-free ivory sketchbook with gold foil spine.', details: 'A4 · 120 lay-flat pages · Ribbon bookmark', price: 140, variants: PASTEL_VARIANTS },
  { id: 'ab-spiral-note', sectionId: 'sketchbooks', name: 'Gold-Coil Spiral Notebook', spriteKey: 'sketchbook', description: 'Twin-wire champagne gold spiral notebook with thick bleed-proof paper.', details: 'B5 · 160 pages · Soft-touch matte cover', price: 95, variants: PASTEL_VARIANTS },
  { id: 'ab-wc-journal', sectionId: 'sketchbooks', name: '300gsm Watercolour Journal', spriteKey: 'journal', description: '100% cotton cold-press pages built for luminous pastel washes.', details: 'Landscape · 64 cotton pages · Elastic band', price: 175, variants: PASTEL_VARIANTS },
  { id: 'ab-bullet-journal', sectionId: 'sketchbooks', name: 'Pastel Dotted Bullet Journal', spriteKey: 'journal', description: 'Subtle 5mm dot-grid journal with numbered index pages.', details: 'A5 · 160gsm paper · Back pocket', price: 130, variants: PASTEL_VARIANTS },
  { id: 'ab-leather-diary', sectionId: 'sketchbooks', name: 'Vegan Leather-Bound Diary', spriteKey: 'journal', description: 'Supple stitched pastel leather diary with magnetic gold clasp.', details: 'A5 · Refillable 180 lined pages', price: 210, variants: LUXE_INK_VARIANTS },
  { id: 'ab-dotted-lined', sectionId: 'sketchbooks', name: 'Dotted & Lined Duo Pack', spriteKey: 'sketchbook', description: 'Matched pair of dotted & ruled notebooks in pastel gift sleeve.', details: '2 × A5 notebooks · 120gsm ivory paper', price: 115, variants: PASTEL_VARIANTS },

  // 2. Paints & Brushes
  { id: 'ab-wc-palette', sectionId: 'paints', name: '36-Pan Pastel Watercolour Palette', spriteKey: 'watercolor', description: 'Velvety sakura, sky, lilac & shimmer gold pigment pans in metal tin.', details: 'Includes mixing lid & water brush', price: 220, variants: PASTEL_VARIANTS },
  { id: 'ab-acrylic-set', sectionId: 'paints', name: 'Studio Acrylic Paint Tubes (24)', spriteKey: 'paint-tubes', description: 'Heavy-body satin pastel & vibrant acrylic pigments.', details: '24 × 22ml tubes · High opacity', price: 195, variants: PASTEL_VARIANTS },
  { id: 'ab-gouache-set', sectionId: 'paints', name: 'Creamy Jelly Gouache Box (18)', spriteKey: 'watercolor', description: 'Opaque matte Japanese-style jelly gouache cups for storybook art.', details: '18 × 30ml cups · Travel locking case', price: 205, variants: PASTEL_VARIANTS },
  { id: 'ab-oil-paints', sectionId: 'paints', name: 'Atelier Fine Oil Paint Set', spriteKey: 'paint-tubes', description: 'Rich buttery artist oils with linseed glazing medium.', details: '12 × 37ml tubes · Cedar storage tray', price: 260, variants: LUXE_INK_VARIANTS },
  { id: 'ab-brush-set', sectionId: 'paints', name: 'Rose-Gold Artist Brush Set (12)', spriteKey: 'brushes', description: 'Hand-shaped synthetic sable round, flat, filbert & liner brushes.', details: 'Champagne handles + velvet roll case', price: 165, variants: LUXE_INK_VARIANTS },
  { id: 'ab-canvas-boards', sectionId: 'paints', name: 'Primed Cotton Canvas Boards (5)', spriteKey: 'canvas', description: 'Triple-gessoed archival cotton panels ready for paint.', details: '5 × 12×16" panels', price: 135, variants: PASTEL_VARIANTS, linkedHomeCatalogId: 'cat-painting' },
  { id: 'ab-ceramic-palette', sectionId: 'paints', name: 'Petal Porcelain Paint Palette', spriteKey: 'watercolor', description: 'Glazed 8-well flower-shaped ceramic mixing palette.', details: 'Stain-proof glazed porcelain', price: 90, variants: PASTEL_VARIANTS },
  { id: 'ab-easel', sectionId: 'paints', name: 'Champagne Studio Beechwood Easel', spriteKey: 'easel', description: 'Adjustable tabletop A-frame artist easel with supply drawer.', details: 'Holds canvases up to 24" tall', price: 245, variants: LUXE_INK_VARIANTS },

  // 3. Markers & Pens
  { id: 'ab-alcohol-markers', sectionId: 'markers', name: '48 Pastel Alcohol Markers', spriteKey: 'markers', description: 'Dual brush + chisel seamless-blending illustration markers.', details: '48 curated pastel shades + zipper tote', price: 270, variants: PASTEL_VARIANTS },
  { id: 'ab-brush-pens', sectionId: 'markers', name: 'Flexible Brush Lettering Pens (18)', spriteKey: 'markers', description: 'Responsive nylon brush tips ideal for modern calligraphy.', details: 'Water-based blendable dye ink', price: 130, variants: PASTEL_VARIANTS },
  { id: 'ab-fineliners', sectionId: 'markers', name: 'Archival Micro Fineliners (8)', spriteKey: 'calligraphy', description: 'Waterproof pigment liners from 0.05mm to 0.8mm + brush tip.', details: 'Smudge-proof under watercolours', price: 105, variants: LUXE_INK_VARIANTS },
  { id: 'ab-gel-pens', sectionId: 'markers', name: 'Silky Pastel Gel Pen Collection', spriteKey: 'markers', description: 'Quick-dry 0.5mm smooth gel pens in milky pastel & gold inks.', details: '12 pens · Pearlized matte barrels', price: 85, variants: PASTEL_VARIANTS },
  { id: 'ab-highlighters', sectionId: 'markers', name: 'Soft Pastel Mildliner Set (10)', spriteKey: 'markers', description: 'Gentle eye-friendly chisel + fine highlighters for study notes.', details: 'No bleed-through on notebook paper', price: 80, variants: PASTEL_VARIANTS },
  { id: 'ab-mech-pencil', sectionId: 'markers', name: 'Weighted Rose-Gold Mechanical Pencil', spriteKey: 'fountain-pen', description: 'Precision 0.5mm brass-body drafting pencil with anti-break tip.', details: 'Includes 2B lead refills & erasers', price: 95, variants: LUXE_INK_VARIANTS },

  // 4. Washi, Stickers & Crafts
  { id: 'ab-washi-box', sectionId: 'crafts', name: 'Gold-Foil Sakura Washi Tape Set', spriteKey: 'washi', description: '16 delicate Japanese rice-paper washi rolls with gilded botanicals.', details: '15mm & 10mm widths · Gift box', price: 110, variants: PASTEL_VARIANTS },
  { id: 'ab-vintage-stickers', sectionId: 'crafts', name: 'Vintage Botanical Sticker Book', spriteKey: 'stickers', description: '400+ translucent PET & matte washi floral, ribbon & café stickers.', details: '20 themed sheets · Easy peel', price: 90, variants: PASTEL_VARIANTS },
  { id: 'ab-wax-seal', sectionId: 'crafts', name: 'Royal Wax Seal & Pearl Beads Kit', spriteKey: 'wax-seal', description: 'Brass sakura & heart stamp heads, melting spoon & pastel wax beads.', details: '240 pastel wax beads + candle warmer', price: 160, variants: LUXE_INK_VARIANTS },
  { id: 'ab-stamps', sectionId: 'crafts', name: 'Wooden Calendar & Floral Stamp Set', spriteKey: 'wax-seal', description: 'Carved maple rubber stamps with 4 pastel pigment ink pads.', details: '18 stamps + 4 pastel ink pads', price: 120, variants: PASTEL_VARIANTS },
  { id: 'ab-ribbons', sectionId: 'crafts', name: 'Satin & Organza Ribbon Spools', spriteKey: 'ribbon', description: '6 shimmering pastel ribbons for journals, gifts & bouquets.', details: '6 × 5m luxury silk-finish spools', price: 75, variants: PASTEL_VARIANTS },
  { id: 'ab-craft-scissors', sectionId: 'crafts', name: 'Gold Crane Embroidery Craft Scissors', spriteKey: 'scissors', description: 'Precision stainless steel decorative scissors for crisp cutouts.', details: 'Champagne gold finish + velvet sheath', price: 85, variants: LUXE_INK_VARIANTS },
  { id: 'ab-diy-kit', sectionId: 'crafts', name: 'Complete DIY Stationery Craft Box', spriteKey: 'gift-box', description: 'Decorative papers, stickers, washi, envelopes & lace trims.', details: '120-piece curated craft starter box', price: 185, variants: PASTEL_VARIANTS },

  // 5. Korean Stationery Collection
  { id: 'ab-kr-planner', sectionId: 'korean', name: 'Seoul Pastel Weekly Study Planner', spriteKey: 'korean-planner', description: 'Minimalist Korean undated weekly & habit tracker with PVC dust cover.', details: '120gsm smooth snow-white paper', price: 125, variants: PASTEL_VARIANTS, badge: 'Weekly Pick' },
  { id: 'ab-kr-binder', sectionId: 'korean', name: 'Cream 6-Ring Aesthetic Binder', spriteKey: 'korean-planner', description: 'Puffy quilted pastel A5 binder with zipper pouch & grid refills.', details: 'Includes 80 dotted & checklist sheets', price: 155, variants: PASTEL_VARIANTS },
  { id: 'ab-kr-memopad', sectionId: 'korean', name: 'Dreamy Cloud Sticky & Memo Stack', spriteKey: 'stickers', description: '6 pastel Korean check-off & grid memo pads for desk notes.', details: '600 total tear-off sheets', price: 70, variants: PASTEL_VARIANTS },

  // 6. Japanese Stationery Collection
  { id: 'ab-jp-notebook', sectionId: 'japanese', name: 'Kyoto Fountain-Paper Notebook', spriteKey: 'journal', description: 'Ultra-smooth 52gsm Tomoe-style Japanese paper showing full ink sheen.', details: 'A5 · 240 feather-light pages', price: 165, variants: LUXE_INK_VARIANTS },
  { id: 'ab-jp-origami', sectionId: 'japanese', name: 'Gilded Yuzen Washi Origami Pack', spriteKey: 'washi', description: 'Hand-screened Japanese floral & gold-leaf paper sheets.', details: '60 sheets · 15 traditional patterns', price: 95, variants: PASTEL_VARIANTS },
  { id: 'ab-jp-pen-set', sectionId: 'japanese', name: 'Tokyo 0.38mm Gel & Pencil Set', spriteKey: 'markers', description: 'Ultra-fine Japanese precision pens in curated sakura tones.', details: '8 micro-tip pens + mechanical pencil', price: 115, variants: PASTEL_VARIANTS },

  // 7. Luxury Fountain Pen Gallery
  { id: 'ab-fp-gold', sectionId: 'fountain-pens', name: 'Champagne 14K Nib Fountain Pen', spriteKey: 'fountain-pen', description: 'Hand-tuned fine gold nib housed in pearlescent blush resin.', details: 'Includes converter & velvet box', price: 320, variants: LUXE_INK_VARIANTS, badge: 'Limited Edition' },
  { id: 'ab-fp-ink', sectionId: 'fountain-pens', name: 'Crystal Shimmer Bottled Ink Trio', spriteKey: 'wax-seal', description: 'Faceted glass inkwells in Sakura Rose, Starlight Blue & Lilac Gold.', details: '3 × 30ml fountain-safe shimmer inks', price: 145, variants: PASTEL_VARIANTS },

  // 8. Calligraphy Corner
  { id: 'ab-cal-glass', sectionId: 'calligraphy', name: 'Hand-Blown Spiral Glass Dip Pen', spriteKey: 'calligraphy', description: 'Crystal pastel glass dip pen with fluted tip holding generous ink.', details: 'Includes crystal pen rest & ink pot', price: 165, variants: PASTEL_VARIANTS },
  { id: 'ab-cal-nib', sectionId: 'calligraphy', name: 'Oblique Copperplate Calligraphy Kit', spriteKey: 'calligraphy', description: 'Pearl oblique holder, 5 flex nibs, gold ink & exemplar guide.', details: 'Complete beginner-to-pro set', price: 190, variants: LUXE_INK_VARIANTS },

  // 9. Scrapbooking Studio
  { id: 'ab-sb-album', sectionId: 'scrapbooking', name: 'Heirloom Linen Scrapbook Album', spriteKey: 'scrapbook', description: 'Thick archival black & ivory pages bound in embroidered linen.', details: '10×10" · 60 heavyweight sheets', price: 175, variants: PASTEL_VARIANTS },
  { id: 'ab-sb-ephemera', sectionId: 'scrapbooking', name: 'Pressed Flower & Lace Ephemera Pack', spriteKey: 'stickers', description: 'Real dried botanicals, doily cut-outs, tickets & pastel frames.', details: '150+ layered collage elements', price: 95, variants: PASTEL_VARIANTS },

  // 10. DIY Jewellery-Making Supplies
  { id: 'ab-jw-beads', sectionId: 'jewellery', name: 'Pastel Pearl & Glass Bead Chest', spriteKey: 'jewellery', description: 'Freshwater-style pearls, heart beads, crystal spacers & letter charms.', details: '24-compartment organizer box', price: 145, variants: PASTEL_VARIANTS },
  { id: 'ab-jw-tools', sectionId: 'jewellery', name: 'Gold Charm & Jewellery Pliers Kit', spriteKey: 'jewellery', description: '18K gold-plated clasps, butterfly charms, jump rings & pink pliers.', details: 'Make bracelets, phone charms & necklaces', price: 130, variants: LUXE_INK_VARIANTS },

  // 11. Art Canvas Gallery
  { id: 'ab-cg-round', sectionId: 'canvas-gallery', name: 'Circular Gallery Canvas Trio', spriteKey: 'canvas', description: 'Round 100% cotton canvases for dreamy pastel moon & floral paintings.', details: '8", 10" & 12" stretched rounds', price: 155, variants: PASTEL_VARIANTS, linkedHomeCatalogId: 'cat-painting' },
  { id: 'ab-cg-frame', sectionId: 'canvas-gallery', name: 'Champagne Gold Floating Frame', spriteKey: 'canvas', description: 'Museum-grade brushed gold frame ready to display Sriya’s artworks.', details: 'Fits standard studio canvases', price: 140, variants: LUXE_INK_VARIANTS },

  // 12. Premium Gift-Wrapping
  { id: 'ab-gw-paper', sectionId: 'gift-wrap', name: 'Silk-Touch Pastel Wrapping Roll Trio', spriteKey: 'gift-box', description: 'Blush floral, champagne stripes & lavender star wrapping paper.', details: '3 heavyweight matte rolls + gold tags', price: 85, variants: PASTEL_VARIANTS },
  { id: 'ab-gw-boxes', sectionId: 'gift-wrap', name: 'Magnetic Keepsake Gift Box Set', spriteKey: 'gift-box', description: 'Luxury rigid gift boxes with satin ribbon closure & tissue paper.', details: 'Set of 3 nested pastel sizes', price: 120, variants: PASTEL_VARIANTS },

  // 13. Cute Collectible Stationery
  { id: 'ab-col-bunny', sectionId: 'collectibles', name: 'Pastel Bunny Painter Desk Figurine', spriteKey: 'collectible', description: 'Hand-painted porcelain bunny holding a tiny brush & palette.', details: 'Boutique Collector Series #01', price: 135, variants: PASTEL_VARIANTS, badge: 'Limited Edition' },
  { id: 'ab-col-pins', sectionId: 'collectibles', name: 'Sakura & Palette Enamel Pin Trio', spriteKey: 'collectible', description: 'Gold-plated hard enamel pins for tote bags & pencil pouches.', details: '3 collector pins on velvet card', price: 90, variants: PASTEL_VARIANTS },

  // 14. Desk Organization & Study Aesthetics
  { id: 'ab-dk-organizer', sectionId: 'desk-decor', name: 'Rose-Gold & Acrylic Desk Organizer', spriteKey: 'desk-organizer', description: 'Tiered clear pastel drawers with brushed gold handles & pen cup.', details: 'Keeps pens, washi & notes pristine', price: 165, variants: PASTEL_VARIANTS },
  { id: 'ab-dk-mat', sectionId: 'desk-decor', name: 'Cloud Vegan-Leather Desk Pad', spriteKey: 'desk-organizer', description: 'Soft cushioned waterproof pastel desk mat with stitched edges.', details: '80×40cm · Smooth writing surface', price: 120, variants: PASTEL_VARIANTS },

  // 15. Weekly, Seasonal & Gift Sets
  { id: 'ab-lt-sakura', sectionId: 'collections', name: 'Sakura Blossom Limited Journal Set', spriteKey: 'journal', description: 'Numbered seasonal journal, gold pen, sakura washi & wax seal.', details: 'Seasonal Collector Edition', price: 295, variants: PASTEL_VARIANTS, badge: 'Seasonal' },
  { id: 'ab-lt-hamper', sectionId: 'collections', name: 'Grand Artist Luxury Gift Hamper', spriteKey: 'gift-box', description: 'Watercolour tin, brush set, cotton sketchbook & gold ribbon box.', details: 'Premium Gift Set · Gift-wrapped', price: 360, variants: LUXE_INK_VARIANTS, badge: 'Gift Set' },
  { id: 'ab-lt-weekly', sectionId: 'collections', name: 'Weekly Pastel Stationery Mystery Box', spriteKey: 'gift-box', description: 'Curated weekly assortment of Korean/Japanese pens, stickers & pads.', details: 'Refreshes every week', price: 215, variants: PASTEL_VARIANTS, badge: 'Weekly Pick' },
];

export const BOUTIQUE_WORKSHOPS: BoutiqueWorkshopDef[] = [
  {
    id: 'ws-watercolor',
    title: 'Pastel Watercolour Clouds Workshop',
    category: 'Art Workshop',
    instructor: 'Instructor Hana',
    durationLabel: 'Guided 3-Step Session',
    description: 'Master wet-on-wet blush pink & sky blue cloud gradients on 300gsm paper.',
    steps: [
      'Wet the cotton paper evenly with clean water for soft edges.',
      'Drop blush pink & baby-blue pigment along the upper sky curve.',
      'Lift soft cloud highlights gently with a clean damp sable brush.',
    ],
    rewardCoins: 180,
  },
  {
    id: 'ws-calligraphy',
    title: 'Modern Gold-Ink Calligraphy Workshop',
    category: 'Calligraphy Workshop',
    instructor: 'Instructor Hana',
    durationLabel: 'Guided 3-Step Session',
    description: 'Learn thick downstrokes, hairline upstrokes & flourishing monograms.',
    steps: [
      'Dip the spiral glass pen lightly into shimmering gold ink.',
      'Apply gentle pressure on downstrokes and feather-light lift on upstrokes.',
      'Add a graceful sakura flourish to finish your signature monogram.',
    ],
    rewardCoins: 200,
  },
  {
    id: 'ws-scrapbook',
    title: 'Dreamy Vintage Scrapbooking Session',
    category: 'Scrapbooking Session',
    instructor: 'Assistant Sora',
    durationLabel: 'Guided 3-Step Session',
    description: 'Layer textured paper, gold-foil washi, pressed florals & wax seals.',
    steps: [
      'Anchor your page with torn cream deckle-edge paper & pastel grid.',
      'Layer botanical stickers, photo corners & delicate satin ribbon.',
      'Press a warm pastel wax seal to complete your heirloom spread.',
    ],
    rewardCoins: 170,
  },
  {
    id: 'ws-painting',
    title: 'Boutique Evening Canvas Painting Event',
    category: 'Painting Event',
    instructor: 'Owner Evelyn',
    durationLabel: 'Guided 3-Step Session',
    description: 'Create a gallery-ready pastel botanical canvas alongside fellow artists.',
    steps: [
      'Sketch soft cherry blossom branches lightly in HB pencil.',
      'Block in creamy acrylic petals with layered blush & ivory tones.',
      'Highlight petals with champagne-gold accents and sign your canvas!',
    ],
    rewardCoins: 220,
  },
];

export const BOUTIQUE_ACHIEVEMENTS: BoutiqueAchievementDef[] = [
  { id: 'first-boutique-buy', title: 'Boutique Debut', description: 'Complete your first checkout at Pastel Palette Boutique.', rewardCoins: 150 },
  { id: 'stationery-collector', title: 'Stationery Collector', description: 'Collect 5+ different stationery or art supply items.', rewardCoins: 250 },
  { id: 'bespoke-designer', title: 'Bespoke Designer', description: 'Create a personalized notebook, journal, card, bookmark, or gift box.', rewardCoins: 200 },
  { id: 'studio-painter', title: 'Boutique Studio Artist', description: 'Create & save an original artwork in the Art Testing Studio.', rewardCoins: 250 },
  { id: 'workshop-graduate', title: 'Creative Workshop Muse', description: 'Attend and complete at least 2 creative workshops.', rewardCoins: 300 },
];

export function getBoutiqueTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function loadArtBoutiqueState(): ArtBoutiquePersistedState {
  try {
    const raw = window.localStorage.getItem(ART_BOUTIQUE_STORAGE_KEY);
    if (!raw) return EMPTY_ART_BOUTIQUE_STATE;
    const parsed = JSON.parse(raw) as Partial<ArtBoutiquePersistedState>;
    return {
      ...EMPTY_ART_BOUTIQUE_STATE,
      ...parsed,
      coins: typeof parsed.coins === 'number' && Number.isFinite(parsed.coins) ? Math.max(0, parsed.coins) : STARTING_BOUTIQUE_COINS,
      inventory: Array.isArray(parsed.inventory) ? parsed.inventory : [],
      customCreations: Array.isArray(parsed.customCreations) ? parsed.customCreations : [],
      purchaseHistory: Array.isArray(parsed.purchaseHistory) ? parsed.purchaseHistory : [],
      completedWorkshopIds: Array.isArray(parsed.completedWorkshopIds) ? parsed.completedWorkshopIds : [],
      unlockedAchievementIds: Array.isArray(parsed.unlockedAchievementIds) ? parsed.unlockedAchievementIds : [],
    };
  } catch {
    return EMPTY_ART_BOUTIQUE_STATE;
  }
}

export function saveArtBoutiqueState(state: ArtBoutiquePersistedState): void {
  try {
    window.localStorage.setItem(ART_BOUTIQUE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function evaluateBoutiqueAchievements(
  state: ArtBoutiquePersistedState
): { nextState: ArtBoutiquePersistedState; newlyUnlocked: BoutiqueAchievementDef[] } {
  const owned = new Set(state.unlockedAchievementIds);
  const newlyUnlocked: BoutiqueAchievementDef[] = [];

  const check = (id: string, cond: boolean) => {
    if (cond && !owned.has(id)) {
      const def = BOUTIQUE_ACHIEVEMENTS.find((a) => a.id === id);
      if (def) {
        owned.add(id);
        newlyUnlocked.push(def);
      }
    }
  };

  check('first-boutique-buy', state.purchaseHistory.length >= 1);
  check('stationery-collector', state.inventory.length >= 5);
  check('bespoke-designer', state.customCreations.length >= 1);
  check('studio-painter', state.artworksCreatedCount >= 1);
  check('workshop-graduate', state.completedWorkshopIds.length >= 2);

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
