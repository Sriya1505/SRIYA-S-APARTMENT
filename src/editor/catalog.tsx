import React from 'react';
import { GYM_CATALOG_ITEMS } from '../gym/GymInventory';
import { RoomId } from '../types/apartment';

export type ShopCategory =
  | 'Bedroom'
  | 'Living Room'
  | 'Study & Gaming'
  | 'Kitchen'
  | 'Bathroom'
  | 'Dining Room'
  | 'Balcony'
  | 'Lighting'
  | 'Indoor Plants'
  | 'Wall Decorations'
  | 'Rugs & Carpets'
  | 'Electronics'
  | 'Cute Accessories'
  | 'Luxury Furniture';

/** Keeps legacy GymInventory categories compatible while exposing all 14 Shop categories */
export type InventoryCategory =
  | ShopCategory
  | 'Furniture'
  | 'Plants'
  | 'Wall decorations'
  | 'Rugs'
  | 'Bedroom accessories'
  | 'Kitchen accessories'
  | 'Gaming accessories';

export const SHOP_CATEGORIES: ShopCategory[] = [
  'Bedroom',
  'Living Room',
  'Study & Gaming',
  'Kitchen',
  'Bathroom',
  'Dining Room',
  'Balcony',
  'Lighting',
  'Indoor Plants',
  'Wall Decorations',
  'Rugs & Carpets',
  'Electronics',
  'Cute Accessories',
  'Luxury Furniture',
];

export const INVENTORY_CATEGORIES: ShopCategory[] = SHOP_CATEGORIES;

export type FurnitureMaterial = 'pastel' | 'wood' | 'velvet' | 'pearl' | 'gold';

export const FURNITURE_MATERIALS: { id: FurnitureMaterial; label: string; sheen: string }[] = [
  { id: 'pastel', label: 'Matte Pastel', sheen: '0.18' },
  { id: 'wood', label: 'Warm Wood', sheen: '0.12' },
  { id: 'velvet', label: 'Velvet Plush', sheen: '0.26' },
  { id: 'pearl', label: 'Glossy Pearl', sheen: '0.42' },
  { id: 'gold', label: 'Gold Trim', sheen: '0.35' },
];

export interface CatalogItem {
  id: string;
  name: string;
  category: InventoryCategory;
  defaultColor: string;
  w: number;
  h: number;
  layer: 'floor' | 'wall' | 'rug';
  description: string;
  allowFreePlacement?: boolean;
  /** Default physical blocking behavior (can be overridden per placed item in Edit Mode). */
  isSolidDefault?: boolean;
  compatibleRooms?: RoomId[];
}

/**
 * Determines whether a placed catalog item blocks physical walking by default.
 * Solid: large furniture, beds, sofas, tables, desks, cabinets, wardrobes, appliances.
 * Non-blocking: rugs, wall decor, lighting, plants, small floor decor & accessories.
 */
export function isCatalogItemSolidDefault(item: CatalogItem): boolean {
  if (typeof item.isSolidDefault === 'boolean') return item.isSolidDefault;
  if (item.layer !== 'floor') return false;
  if (item.allowFreePlacement) return false;
  if (
    item.category === 'Indoor Plants' ||
    item.category === 'Plants' ||
    item.category === 'Lighting' ||
    item.category === 'Cute Accessories' ||
    item.category === 'Rugs' ||
    item.category === 'Rugs & Carpets' ||
    item.category === 'Wall Decorations' ||
    item.category === 'Wall decorations'
  ) {
    return false;
  }
  return true;
}

export function normalizeShopCategory(cat: InventoryCategory): ShopCategory {
  switch (cat) {
    case 'Furniture':
      return 'Living Room';
    case 'Plants':
      return 'Indoor Plants';
    case 'Wall decorations':
      return 'Wall Decorations';
    case 'Rugs':
      return 'Rugs & Carpets';
    case 'Bedroom accessories':
      return 'Bedroom';
    case 'Kitchen accessories':
      return 'Kitchen';
    case 'Gaming accessories':
      return 'Study & Gaming';
    default:
      return cat;
  }
}

export const FURNITURE_PALETTE = [
  { name: 'Pastel Pink', hex: '#FF9FCB' },
  { name: 'Baby Blue', hex: '#A8D8FF' },
  { name: 'Soft Lavender', hex: '#CDBBFF' },
  { name: 'Cream White', hex: '#FFF8F5' },
  { name: 'Rose Pink', hex: '#FF6FAD' },
  { name: 'Peach Cream', hex: '#FFD1A9' },
  { name: 'Mint Sage', hex: '#8EEBC6' },
  { name: 'Dark Navy', hex: '#303B60' },
];

export const FURNITURE_CATALOG: CatalogItem[] = [
  // 1. Bedroom
  { id: 'cat-bed', name: 'Pink Canopy Bed', category: 'Bedroom', defaultColor: '#FF9FCB', w: 170, h: 112, layer: 'floor', description: 'Dreamy pink canopy bed with ruffled curtains and cloud pillows.' },
  { id: 'cat-whitebed', name: 'Minimalist White Bed', category: 'Bedroom', defaultColor: '#FFF8F5', w: 164, h: 102, layer: 'floor', description: 'Crisp minimalist cream bed with baby-blue throw blanket.' },
  { id: 'cat-bedside', name: 'Baby-Blue Bedside Table', category: 'Bedroom', defaultColor: '#A8D8FF', w: 72, h: 66, layer: 'floor', description: 'Two-drawer pastel nightstand with gold pulls.', allowFreePlacement: true },
  { id: 'cat-wardrobe', name: 'Boutique Wardrobe', category: 'Bedroom', defaultColor: '#FF9FCB', w: 112, h: 160, layer: 'floor', description: 'Tall pastel double-door closet with brass handles.' },
  { id: 'cat-dressingtable', name: 'Pastel Dressing Table', category: 'Bedroom', defaultColor: '#FFE4EF', w: 124, h: 112, layer: 'floor', description: 'Cozy vanity desk with perfume trays and drawers.' },
  { id: 'cat-mirror', name: 'Illuminated Vanity Mirror', category: 'Bedroom', defaultColor: '#FF9FCB', w: 74, h: 150, layer: 'floor', description: 'Full-length LED Hollywood pastel standing mirror.' },
  { id: 'cat-bedsidelamp', name: 'Ribbon Bedside Lamp', category: 'Bedroom', defaultColor: '#FF9FCB', w: 50, h: 64, layer: 'floor', description: 'Warm glow nightstand lamp with pastel bow.', allowFreePlacement: true },

  // 2. Living Room
  { id: 'cat-sofa', name: 'Pastel Cloud Sofa', category: 'Living Room', defaultColor: '#A8D8FF', w: 164, h: 82, layer: 'floor', description: 'Plush 2-seater pastel lounge sofa with accent cushions.' },
  { id: 'cat-table', name: 'Pastel Coffee Table', category: 'Living Room', defaultColor: '#CDBBFF', w: 104, h: 56, layer: 'floor', description: 'Low scalloped coffee table for tea and magazines.' },
  { id: 'cat-tvstand', name: 'Pastel TV Stand', category: 'Living Room', defaultColor: '#FFF8F5', w: 144, h: 70, layer: 'floor', description: 'Wide media console with sliding pastel cabinets.' },
  { id: 'cat-bookshelf', name: 'Pastel Bookshelf', category: 'Living Room', defaultColor: '#FFF8F5', w: 104, h: 156, layer: 'floor', description: 'Multi-tier pixel bookshelf packed with pastel spines.' },
  { id: 'cat-chair', name: 'Accent Lounge Chair', category: 'Living Room', defaultColor: '#FF9FCB', w: 80, h: 80, layer: 'floor', description: 'Cozy tufted reading armchair.' },
  { id: 'cat-cushions', name: 'Decorative Floor Cushions', category: 'Living Room', defaultColor: '#FF9FCB', w: 76, h: 48, layer: 'floor', description: 'Stacked heart and cloud velvet lounge cushions.', allowFreePlacement: true },

  // 3. Study & Gaming
  { id: 'cat-desk', name: 'Pro Gaming Desk', category: 'Study & Gaming', defaultColor: '#FFF8F5', w: 156, h: 82, layer: 'floor', description: 'Wide pastel coding & gaming desk with cable tray.' },
  { id: 'cat-gamingchair', name: 'Ergonomic Gaming Chair', category: 'Study & Gaming', defaultColor: '#FF9FCB', w: 94, h: 124, layer: 'floor', description: 'Lumbar-support pastel pink & baby-blue pro chair.' },
  { id: 'cat-multimonitor', name: 'Dual Monitor Rig', category: 'Study & Gaming', defaultColor: '#A8D8FF', w: 140, h: 80, layer: 'floor', description: 'Ultra-crisp dual curved developer displays.' },
  { id: 'cat-mechkeyboard', name: 'Mechanical Keyboard Set', category: 'Study & Gaming', defaultColor: '#FF8FB8', w: 74, h: 40, layer: 'floor', description: 'Custom pastel keycap board with coiled cable & mouse.', allowFreePlacement: true },
  { id: 'cat-headphones', name: 'Cat-Ear Headphone Stand', category: 'Study & Gaming', defaultColor: '#FF6FAD', w: 58, h: 78, layer: 'floor', description: 'Glowing pastel cat-ear headset dock.', allowFreePlacement: true },
  { id: 'cat-pctower', name: 'RGB Gaming PC Tower', category: 'Study & Gaming', defaultColor: '#303B60', w: 88, h: 116, layer: 'floor', description: 'Tempered-glass dual-fan pastel RGB battlestation.' },
  { id: 'cat-gamingposter', name: 'Retro Gaming Posters', category: 'Study & Gaming', defaultColor: '#CDBBFF', w: 108, h: 92, layer: 'wall', description: 'Framed neon pixel arcade & dev art triptych.' },
  { id: 'cat-arteasel', name: 'Wooden Studio Art Easel', category: 'Study & Gaming', defaultColor: '#E6C3A5', w: 92, h: 128, layer: 'floor', description: 'Artist tripod easel holding a pastel canvas for your studio.' },
  { id: 'cat-corkboard', name: 'Pinterest Moodboard Frame', category: 'Study & Gaming', defaultColor: '#E6C3A5', w: 136, h: 92, layer: 'wall', description: 'Warm cork moodboard pinned with Polaroids & pastel notes.' },
  { id: 'cat-journalcart', name: 'Art & Journaling Supply Cart', category: 'Study & Gaming', defaultColor: '#FFE6F2', w: 72, h: 96, layer: 'floor', description: 'Rolling pastel tiered trolley for brushes, washi tape & journals.', allowFreePlacement: true },
  { id: 'cat-neonsign-create', name: 'Create & Dream Neon Sign', category: 'Lighting', defaultColor: '#FF6FAD', w: 132, h: 46, layer: 'wall', description: 'Glowing pastel script neon sign for creative study corners.' },
  { id: 'cat-camerashelf', name: 'Floating Vintage Camera Shelf', category: 'Wall Decorations', defaultColor: '#E8C2A2', w: 132, h: 58, layer: 'wall', description: 'Floating wood shelf with pastel instant camera, perfume & ivy.' },
  { id: 'cat-ottoman', name: 'Plush Reading Footrest', category: 'Living Room', defaultColor: '#CDBBFF', w: 80, h: 48, layer: 'floor', description: 'Soft scalloped pastel footrest ottoman for cozy reading.', allowFreePlacement: true },

  // 4. Kitchen
  { id: 'cat-fridge', name: 'Pastel Retro Refrigerator', category: 'Kitchen', defaultColor: '#A8D8FF', w: 96, h: 156, layer: 'floor', description: 'Rounded baby-blue vintage fridge with chrome handle.' },
  { id: 'cat-cabinets', name: 'Kitchen Pantry Cabinet', category: 'Kitchen', defaultColor: '#FFF8F5', w: 118, h: 136, layer: 'floor', description: 'Glass-front pastel cupboard for dishware & spices.' },
  { id: 'cat-island', name: 'Pastel Kitchen Island', category: 'Kitchen', defaultColor: '#FFE4EF', w: 150, h: 86, layer: 'floor', description: 'Marble-top prep island with bar stools.' },
  { id: 'cat-countertop', name: 'Marble Countertop Unit', category: 'Kitchen', defaultColor: '#FFF8F5', w: 132, h: 82, layer: 'floor', description: 'Clean pastel prep counter with lower drawers.' },
  { id: 'cat-espresso', name: 'Espresso Barista', category: 'Kitchen', defaultColor: '#FF9FCB', w: 68, h: 70, layer: 'floor', description: 'Compact pastel coffee & latte art machine.', allowFreePlacement: true },
  { id: 'cat-cakestand', name: 'Sakura Cake Stand', category: 'Kitchen', defaultColor: '#FFF8F5', w: 64, h: 64, layer: 'floor', description: 'Ceramic dome stand with strawberry shortcake.', allowFreePlacement: true },

  // 5. Bathroom
  { id: 'cat-bathtub', name: 'Clawfoot Pastel Tub', category: 'Bathroom', defaultColor: '#FFF8F5', w: 156, h: 88, layer: 'floor', description: 'Bubble-ready pastel soaking tub with gold feet.' },
  { id: 'cat-vanitysink', name: 'Pastel Vanity Sink', category: 'Bathroom', defaultColor: '#A8D8FF', w: 108, h: 98, layer: 'floor', description: 'Ceramic basin cabinet with round mirror.' },
  { id: 'cat-towelrack', name: 'Heated Towel Ladder', category: 'Bathroom', defaultColor: '#FF9FCB', w: 62, h: 120, layer: 'floor', description: 'Fluffy rolled pastel spa towels on warm rails.' },

  // 6. Dining Room
  { id: 'cat-diningtable', name: 'Pastel Dining Table', category: 'Dining Room', defaultColor: '#FFF8F5', w: 164, h: 86, layer: 'floor', description: 'Four-seater pastel oak dining table with runner.' },
  { id: 'cat-sideboard', name: 'Dining Buffet Sideboard', category: 'Dining Room', defaultColor: '#CDBBFF', w: 138, h: 84, layer: 'floor', description: 'Elegant crockery storage console with flower vase.' },
  { id: 'cat-diningset', name: 'Macaron Dining Chairs', category: 'Dining Room', defaultColor: '#FF9FCB', w: 96, h: 76, layer: 'floor', description: 'Matching pair of cushioned pastel dining chairs.' },
  { id: 'cat-chandelier', name: 'Crystal Dining Chandelier', category: 'Dining Room', defaultColor: '#E8C58E', w: 120, h: 72, layer: 'wall', description: 'Sparkling gold & crystal pastel pendant chandelier.' },
  { id: 'cat-buffethutch', name: 'Glass Tableware Buffet Hutch', category: 'Dining Room', defaultColor: '#FFF8F5', w: 146, h: 132, layer: 'floor', description: 'Display cabinet filled with fine plates, teacups & stemware.' },
  { id: 'cat-rosecentrepiece', name: 'Pink & White Roses Vase', category: 'Dining Room', defaultColor: '#FF9FCB', w: 56, h: 66, layer: 'floor', description: 'Crystal vase bursting with fresh pink & ivory roses.', allowFreePlacement: true },

  // 7. Balcony
  { id: 'cat-swingchair', name: 'Pastel Egg Swing Chair', category: 'Balcony', defaultColor: '#FFF8F5', w: 102, h: 138, layer: 'floor', description: 'Cozy hanging rattan swing chair with pink cushion.' },
  { id: 'cat-bistro', name: 'Cafe Bistro Patio Set', category: 'Balcony', defaultColor: '#A8D8FF', w: 126, h: 78, layer: 'floor', description: 'Parisian pastel outdoor table for morning coffee.' },
  { id: 'cat-planterbox', name: 'Blossom Planter Box', category: 'Balcony', defaultColor: '#FF9FCB', w: 118, h: 66, layer: 'floor', description: 'Long balcony box bursting with pink & blue blooms.' },

  // 8. Lighting
  { id: 'cat-floorlamp', name: 'Pastel Arc Floor Lamp', category: 'Lighting', defaultColor: '#FF9FCB', w: 68, h: 144, layer: 'floor', description: 'Tall ambient glow floor lamp.' },
  { id: 'cat-mushroomlamp', name: 'Mushroom Glow Lamp', category: 'Lighting', defaultColor: '#FF6FAD', w: 56, h: 66, layer: 'floor', description: 'Dreamy soft mushroom table lamp.', allowFreePlacement: true },
  { id: 'cat-neonheart', name: 'Neon Heart Wall Sign', category: 'Lighting', defaultColor: '#FF6FAD', w: 88, h: 74, layer: 'wall', description: 'Glowing pastel pixel heart neon light.' },
  { id: 'cat-fairylights', name: 'Twinkle Fairy Lights', category: 'Lighting', defaultColor: '#FFD166', w: 170, h: 52, layer: 'wall', description: 'Draped warm pastel star garland lights.' },
  { id: 'cat-rgblightbar', name: 'RGB Wall Light Bar', category: 'Lighting', defaultColor: '#A8D8FF', w: 144, h: 40, layer: 'wall', description: 'Gradient pink-to-blue ambient RGB LED strip.' },

  // 9. Indoor Plants
  { id: 'cat-monstera', name: 'Potted Monstera', category: 'Indoor Plants', defaultColor: '#FF9FCB', w: 72, h: 100, layer: 'floor', description: 'Lush swaying pixel-art monstera.' },
  { id: 'cat-bonsai', name: 'Sakura Bonsai', category: 'Indoor Plants', defaultColor: '#CDBBFF', w: 80, h: 96, layer: 'floor', description: 'Blooming pink cherry blossom bonsai.' },
  { id: 'cat-cactus', name: 'Mini Blossom Cactus', category: 'Indoor Plants', defaultColor: '#A8D8FF', w: 54, h: 72, layer: 'floor', description: 'Cute smiling pot with blooming cactus.', allowFreePlacement: true },
  { id: 'cat-flowervase', name: 'Pastel Flower Vase', category: 'Indoor Plants', defaultColor: '#FF9FCB', w: 56, h: 82, layer: 'floor', description: 'Fresh tulip & sakura ceramic bouquet vase.', allowFreePlacement: true },

  // 10. Wall Decorations
  { id: 'cat-painting', name: 'Skyline Painting', category: 'Wall Decorations', defaultColor: '#A8D8FF', w: 112, h: 86, layer: 'wall', description: 'Framed pastel sunset horizon canvas.' },
  { id: 'cat-poster', name: 'Pixel Rocket Poster', category: 'Wall Decorations', defaultColor: '#CDBBFF', w: 92, h: 110, layer: 'wall', description: 'Cozy developer studio rocket art.' },
  { id: 'cat-wallclock', name: 'Pastel Wall Clock', category: 'Wall Decorations', defaultColor: '#FF9FCB', w: 72, h: 72, layer: 'wall', description: 'Minimal cute studio wall clock.' },
  { id: 'cat-photoframes', name: 'Memory Photo Frames', category: 'Wall Decorations', defaultColor: '#FFF8F5', w: 124, h: 76, layer: 'wall', description: 'Trio of Polaroid-style pastel wall frames.' },

  // 11. Rugs & Carpets
  { id: 'cat-pinkrug', name: 'Fluffy Ribbon Rug', category: 'Rugs & Carpets', defaultColor: '#FF9FCB', w: 220, h: 88, layer: 'rug', description: 'Soft bordered pastel pink area rug.' },
  { id: 'cat-cloudrug', name: 'Dream Cloud Rug', category: 'Rugs & Carpets', defaultColor: '#D9EEFF', w: 210, h: 88, layer: 'rug', description: 'Fluffy cloud-shaped floor rug.' },
  { id: 'cat-starcarpet', name: 'Starlight Velvet Carpet', category: 'Rugs & Carpets', defaultColor: '#CDBBFF', w: 230, h: 94, layer: 'rug', description: 'Plush lavender carpet woven with pastel stars.' },

  // 12. Electronics
  { id: 'cat-speaker', name: 'Studio RGB Speakers', category: 'Electronics', defaultColor: '#303B60', w: 56, h: 76, layer: 'floor', description: 'Hi-fi desk/floor speakers with pastel LEDs.', allowFreePlacement: true },
  { id: 'cat-tv', name: 'Retro Pixel TV', category: 'Electronics', defaultColor: '#303B60', w: 116, h: 92, layer: 'floor', description: 'Nostalgic CRT-inspired pastel TV.' },
  { id: 'cat-monitor', name: 'Extra Widescreen Monitor', category: 'Electronics', defaultColor: '#A8D8FF', w: 112, h: 80, layer: 'floor', description: 'Additional pastel display for your setup.' },
  { id: 'cat-minifridge', name: 'Drink Mini Fridge', category: 'Electronics', defaultColor: '#A8D8FF', w: 72, h: 96, layer: 'floor', description: 'Chilled beverage fridge for any room.' },
  { id: 'cat-vinylplayer', name: 'Pastel Vinyl Turntable', category: 'Electronics', defaultColor: '#FF9FCB', w: 86, h: 66, layer: 'floor', description: 'Warm lo-fi vinyl record player with pastel lid.' },

  // 13. Cute Accessories
  { id: 'cat-plushie', name: 'Bunny Plushie', category: 'Cute Accessories', defaultColor: '#FFF8F5', w: 56, h: 68, layer: 'floor', description: 'Adorable pastel pixel bunny plush.', allowFreePlacement: true },
  { id: 'cat-teddybear', name: 'Giant Pastel Teddy Bear', category: 'Cute Accessories', defaultColor: '#FFD1A9', w: 74, h: 88, layer: 'floor', description: 'Huggable ribbon teddy bear for cozy corners.', allowFreePlacement: true },
  { id: 'cat-organizer', name: 'Pastel Desk Organizer', category: 'Cute Accessories', defaultColor: '#CDBBFF', w: 62, h: 52, layer: 'floor', description: 'Cute stationery tray with pens & sticky notes.', allowFreePlacement: true },

  // 14. Luxury Furniture
  { id: 'cat-velvetchaise', name: 'Velvet Chaise Lounge', category: 'Luxury Furniture', defaultColor: '#FF6FAD', w: 168, h: 88, layer: 'floor', description: 'Tufted rose-velvet chaise with gold tapered legs.' },
  { id: 'cat-crystalvanity', name: 'Crystal Pearl Vanity', category: 'Luxury Furniture', defaultColor: '#FFF8F5', w: 140, h: 132, layer: 'floor', description: 'Gold-trimmed luxury dressing vanity with pearl lights.' },
  { id: 'cat-marbletable', name: 'Gold & Marble Console', category: 'Luxury Furniture', defaultColor: '#FFF8F5', w: 146, h: 74, layer: 'floor', description: 'Designer pastel-veined marble table with brass frame.' },
  { id: 'cat-washer', name: 'Pastel Front-Load Washer', category: 'Luxury Furniture', defaultColor: '#A8D8FF', w: 96, h: 112, layer: 'floor', description: 'Luxury pastel front-loading washing machine with porthole drum.' },
  { id: 'cat-foldingisland', name: 'Marble Laundry Folding Island', category: 'Luxury Furniture', defaultColor: '#FFE6F2', w: 160, h: 86, layer: 'floor', description: 'Cream marble & blush-pink folding island with folded towel stacks.' },
  { id: 'cat-ironboard', name: 'Pastel Ironing & Steamer Set', category: 'Luxury Furniture', defaultColor: '#FF9FCB', w: 112, h: 84, layer: 'floor', description: 'Pastel ironing board with steam iron and spray bottle.' },
  { id: 'cat-sewingdesk', name: 'Pastel Sewing & Care Desk', category: 'Luxury Furniture', defaultColor: '#CDBBFF', w: 102, h: 98, layer: 'floor', description: 'Boutique fabric-care desk with pastel sewing machine & thread spools.' },
  { id: 'cat-cinemasofa', name: 'Luxury Cinema Recliner Sofa', category: 'Luxury Furniture', defaultColor: '#FF9FCB', w: 168, h: 86, layer: 'floor', description: 'Plush velvet cinema sofa with glowing armrest cup holders & footrest.' },
  { id: 'cat-popcornbar', name: 'Retro Cinema Popcorn Cart', category: 'Luxury Furniture', defaultColor: '#FF6FAD', w: 92, h: 112, layer: 'floor', description: 'Pastel popcorn popper with striped buckets & warm golden kernels.' },
  { id: 'cat-towerspeaker', name: 'Cinema Tower Speaker', category: 'Electronics', defaultColor: '#303B60', w: 48, h: 116, layer: 'floor', description: 'Floorstanding pastel-rimmed home cinema surround speaker.' },
  { id: 'cat-cinemaneon', name: 'Now Showing Neon Sign', category: 'Lighting', defaultColor: '#FF6FAD', w: 136, h: 46, layer: 'wall', description: 'Glowing pastel "NOW SHOWING ♡" cinema neon wall sign.' },
  { id: 'cat-gardenswing', name: 'White Pastel Garden Swing', category: 'Balcony', defaultColor: '#FFE6F2', w: 124, h: 112, layer: 'floor', description: 'Romantic white timber swing with pastel cushions for gardens & terraces.' },
  { id: 'cat-marblefountain', name: 'Pastel Marble Garden Fountain', category: 'Indoor Plants', defaultColor: '#FFFDF9', w: 128, h: 108, layer: 'floor', description: 'Two-tier pastel marble water fountain with floating rose petals.' },
  { id: 'cat-jacuzzi', name: 'Luxury Marble Jacuzzi Spa', category: 'Bathroom', defaultColor: '#A8D8FF', w: 152, h: 96, layer: 'floor', description: 'Warm bubbling marble outdoor/spa jacuzzi with gold trim.' },
  { id: 'cat-cabana', name: 'Five-Star Draped Sky Cabana', category: 'Luxury Furniture', defaultColor: '#FFE6F2', w: 176, h: 128, layer: 'floor', description: 'Private luxury resort cabana with silk drapes & plush sofa.' },

  // Preserve existing Home Gym catalog items!
  ...GYM_CATALOG_ITEMS,
];

export function getCatalogItem(id: string): CatalogItem | undefined {
  return FURNITURE_CATALOG.find((c) => c.id === id);
}

/**
 * Reusable crisp pixel-art SVG sprite for every Furniture Catalog item.
 * Supports dynamic color AND material texture sheen/trim!
 */
export const CatalogItemSprite: React.FC<{
  item: CatalogItem;
  color: string;
  material?: FurnitureMaterial;
}> = ({ item, color, material = 'pastel' }) => {
  const { w, h, id } = item;
  const trimStroke = material === 'gold' ? '#F5C451' : material === 'wood' ? '#9C6B43' : '#303B60';
  const sheenOpacity = material === 'pearl' ? 0.34 : material === 'velvet' ? 0.2 : 0.14;

  // Rugs & Carpets
  if (item.layer === 'rug') {
    return (
      <g className="pixel-crisp">
        <rect
          x="0"
          y="0"
          width={w}
          height={h}
          rx={id === 'cat-cloudrug' ? 30 : 8}
          fill={color}
          stroke={trimStroke}
          strokeWidth="2"
          opacity="0.9"
        />
        <rect
          x="12"
          y="10"
          width={w - 24}
          height={h - 20}
          rx={id === 'cat-cloudrug' ? 20 : 4}
          fill="#FFF8F5"
          opacity="0.82"
        />
        <rect x="26" y="20" width={w - 52} height={h - 40} rx="4" fill="#D9EEFF" opacity="0.65" />
        {id === 'cat-starcarpet' && (
          <>
            <circle cx={w * 0.3} cy={h * 0.5} r="5" fill="#FFD166" />
            <circle cx={w * 0.5} cy={h * 0.45} r="6" fill="#FF6FAD" />
            <circle cx={w * 0.7} cy={h * 0.52} r="5" fill="#75BDF5" />
          </>
        )}
      </g>
    );
  }

  // Beds
  if (id === 'cat-bed' || id === 'cat-whitebed') {
    return (
      <g className="pixel-crisp">
        {id === 'cat-bed' && (
          <>
            <rect x="4" y="0" width="8" height={h} fill={trimStroke} opacity="0.7" />
            <rect x={w - 12} y="0" width="8" height={h} fill={trimStroke} opacity="0.7" />
            <rect x="4" y="0" width={w - 8} height="12" fill={color} />
          </>
        )}
        <rect x="8" y="14" width={w - 16} height="30" fill={color} stroke={trimStroke} strokeWidth="2" />
        <rect x="20" y="24" width="52" height="22" rx="4" fill="#FFF8F5" />
        <rect x={w - 72} y="24" width="52" height="22" rx="4" fill="#D9EEFF" />
        <rect x="4" y="42" width={w - 8} height={h - 52} fill="#A8D8FF" stroke={trimStroke} strokeWidth="2" />
        <rect x="4" y="42" width={w - 8} height="22" fill={color} />
        <rect x="4" y={h - 14} width={w - 8} height="12" fill="#FFF8F5" />
      </g>
    );
  }

  // Sofas & Chaise
  if (id === 'cat-sofa' || id === 'cat-velvetchaise') {
    return (
      <g className="pixel-crisp">
        <rect x="10" y="4" width={w - 20} height="42" rx="6" fill={color} stroke={trimStroke} strokeWidth="2" />
        <rect x="2" y="28" width={w - 4} height="44" rx="6" fill={color} stroke={trimStroke} strokeWidth="2" />
        <rect x="20" y="14" width="38" height="26" rx="4" fill="#FFF8F5" opacity="0.88" />
        <rect x={w - 58} y="14" width="38" height="26" rx="4" fill="#CDBBFF" opacity="0.88" />
        <rect x="14" y="72" width="12" height="10" fill={trimStroke} />
        <rect x={w - 26} y="72" width="12" height="10" fill={trimStroke} />
      </g>
    );
  }

  // Desks, Tables, Islands, Counters, Consoles
  if (
    id === 'cat-desk' ||
    id === 'cat-table' ||
    id === 'cat-tvstand' ||
    id === 'cat-diningtable' ||
    id === 'cat-island' ||
    id === 'cat-countertop' ||
    id === 'cat-sideboard' ||
    id === 'cat-marbletable' ||
    id === 'cat-bistro' ||
    id === 'cat-bedside'
  ) {
    return (
      <g className="pixel-crisp">
        <rect x="2" y="8" width={w - 4} height="16" rx="3" fill={color} stroke={trimStroke} strokeWidth="2" />
        <rect x="8" y="24" width={w - 16} height={h - 36} fill="#FFF8F5" stroke={trimStroke} strokeWidth="1.5" />
        <rect x="14" y="30" width={(w - 36) / 2} height="16" fill={color} opacity="0.45" />
        <rect x={w / 2 + 4} y="30" width={(w - 36) / 2} height="16" fill="#D9EEFF" opacity="0.7" />
        <rect x="8" y={h - 14} width="12" height="14" fill={trimStroke} />
        <rect x={w - 20} y={h - 14} width="12" height="14" fill={trimStroke} />
      </g>
    );
  }

  // Tall Cabinets, Wardrobes, Bookshelves, Fridge, Mirrors
  if (
    id === 'cat-wardrobe' ||
    id === 'cat-bookshelf' ||
    id === 'cat-fridge' ||
    id === 'cat-cabinets' ||
    id === 'cat-mirror' ||
    id === 'cat-dressingtable' ||
    id === 'cat-crystalvanity' ||
    id === 'cat-vanitysink'
  ) {
    return (
      <g className="pixel-crisp">
        <rect x="4" y="4" width={w - 8} height={h - 12} rx="6" fill={color} stroke={trimStroke} strokeWidth="2" />
        {id === 'cat-bookshelf' ? (
          <>
            <rect x="12" y="18" width={w - 24} height="22" fill="#FFF8F5" />
            <rect x="16" y="22" width="12" height="18" fill="#FF6FAD" />
            <rect x="32" y="22" width="12" height="18" fill="#75BDF5" />
            <rect x="48" y="22" width="12" height="18" fill="#CDBBFF" />
            <rect x="12" y="54" width={w - 24} height="22" fill="#FFF8F5" />
            <rect x="18" y="58" width="14" height="18" fill="#FFD1A9" />
            <rect x="36" y="58" width="14" height="18" fill="#8EEBC6" />
            <rect x="12" y="90" width={w - 24} height="22" fill="#FFF8F5" />
          </>
        ) : id === 'cat-mirror' || id === 'cat-crystalvanity' || id === 'cat-dressingtable' ? (
          <>
            <rect x="14" y="14" width={w - 28} height={h * 0.54} rx="8" fill="#E6F4FF" stroke="#FFFFFF" strokeWidth="3" />
            <line x1="22" y1="24" x2={w - 26} y2={h * 0.32} stroke="#FFFFFF" strokeWidth="3" opacity="0.8" />
            <rect x="12" y={h * 0.72} width={w - 24} height="16" fill="#FFF8F5" />
          </>
        ) : (
          <>
            <line x1={w / 2} y1="8" x2={w / 2} y2={h - 16} stroke={trimStroke} strokeWidth="1.5" opacity="0.5" />
            <rect x={w / 2 - 10} y={h * 0.45} width="4" height="16" rx="2" fill={trimStroke} />
            <rect x={w / 2 + 6} y={h * 0.45} width="4" height="16" rx="2" fill={trimStroke} />
          </>
        )}
        <rect x="10" y={h - 10} width="12" height="10" fill={trimStroke} />
        <rect x={w - 22} y={h - 10} width="12" height="10" fill={trimStroke} />
      </g>
    );
  }

  // Plants & Flowers
  if (
    id === 'cat-monstera' ||
    id === 'cat-bonsai' ||
    id === 'cat-cactus' ||
    id === 'cat-flowervase' ||
    id === 'cat-planterbox'
  ) {
    return (
      <g className="pixel-crisp">
        <rect x={w * 0.16} y={h * 0.56} width={w * 0.68} height={h * 0.4} rx="4" fill={color} stroke={trimStroke} strokeWidth="2" />
        <rect x={w * 0.12} y={h * 0.5} width={w * 0.76} height="10" fill="#FFF8F5" opacity="0.8" />
        <g className="animate-leaf-sway">
          <rect x={w * 0.42} y={h * 0.18} width={w * 0.16} height={h * 0.34} fill="#5CC99F" />
          <rect x={w * 0.14} y={h * 0.22} width={w * 0.34} height={h * 0.2} rx="4" fill="#7CE0B8" />
          <rect x={w * 0.52} y={h * 0.2} width={w * 0.34} height={h * 0.2} rx="4" fill="#8EEBC6" />
          {(id === 'cat-bonsai' || id === 'cat-flowervase' || id === 'cat-planterbox') && (
            <>
              <circle cx={w * 0.32} cy={h * 0.18} r="9" fill="#FF9FCB" />
              <circle cx={w * 0.52} cy={h * 0.14} r="10" fill="#FF6FAD" />
              <circle cx={w * 0.7} cy={h * 0.2} r="8" fill="#A8D8FF" />
            </>
          )}
        </g>
      </g>
    );
  }

  // Lighting (Floor lamps, Mushroom lamp, Neon heart, Fairy lights, RGB bar)
  if (item.category === 'Lighting' || id === 'cat-bedsidelamp') {
    if (id === 'cat-fairylights') {
      return (
        <g className="pixel-crisp">
          <path d={`M 6 12 Q ${w * 0.25} 40 ${w * 0.5} 18 T ${w - 6} 14`} fill="none" stroke="#303B60" strokeWidth="2" />
          {[0.14, 0.3, 0.46, 0.62, 0.78, 0.9].map((p, idx) => (
            <circle
              key={idx}
              cx={w * p}
              cy={idx % 2 === 0 ? 24 : 18}
              r="6"
              fill={idx % 2 === 0 ? color : '#FF9FCB'}
              className="animate-twinkle"
            />
          ))}
        </g>
      );
    }
    if (id === 'cat-rgblightbar') {
      return (
        <g className="pixel-crisp">
          <rect x="4" y="10" width={w - 8} height="16" rx="8" fill={color} stroke="#FFFFFF" strokeWidth="2" />
          <rect x="12" y="14" width={w - 24} height="8" rx="4" fill="#FF9FCB" opacity="0.85" />
        </g>
      );
    }
    if (id === 'cat-neonheart' || id === 'cat-neonsign-create' || id === 'cat-cinemaneon') {
      return (
        <g className="pixel-crisp">
          <rect x="4" y="4" width={w - 8} height={h - 8} rx="12" fill="#1F2544" stroke={color} strokeWidth="3" />
          {id === 'cat-neonsign-create' || id === 'cat-cinemaneon' ? (
            <text
              x={w / 2}
              y={h / 2 + 4}
              textAnchor="middle"
              fill={id === 'cat-cinemaneon' ? '#FFE6F2' : color}
              fontFamily="'Silkscreen', monospace"
              fontSize={id === 'cat-cinemaneon' ? '7.5' : '8.5'}
              className="animate-twinkle"
            >
              {id === 'cat-cinemaneon' ? 'NOW SHOWING ♡' : 'CREATE ♡'}
            </text>
          ) : (
            <path
              d={`M ${w / 2} ${h - 18} C ${w * 0.18} ${h * 0.56} ${w * 0.2} ${h * 0.22} ${w / 2} ${h * 0.38} C ${w * 0.8} ${h * 0.22} ${w * 0.82} ${h * 0.56} ${w / 2} ${h - 18} Z`}
              fill={color}
              className="animate-twinkle"
            />
          )}
        </g>
      );
    }
    return (
      <g className="pixel-crisp">
        <ellipse cx={w / 2} cy={h * 0.34} rx={w * 0.42} ry={h * 0.22} fill={color} stroke={trimStroke} strokeWidth="2" />
        <rect x={w / 2 - 4} y={h * 0.44} width="8" height={h * 0.44} fill="#FFF8F5" stroke={trimStroke} strokeWidth="1.5" />
        <ellipse cx={w / 2} cy={h - 8} rx={w * 0.28} ry="6" fill={trimStroke} />
      </g>
    );
  }

  // Creative Studio Easel, Moodboard, Supply Cart, Floating Shelf & Ottoman
  if (id === 'cat-arteasel') {
    return (
      <g className="pixel-crisp">
        <line x1={w / 2} y1="6" x2="14" y2={h - 6} stroke={color} strokeWidth="6" strokeLinecap="round" />
        <line x1={w / 2} y1="6" x2={w - 14} y2={h - 6} stroke={color} strokeWidth="6" strokeLinecap="round" />
        <rect x="10" y="18" width={w - 20} height={h * 0.54} rx="4" fill="#FFFDF9" stroke={trimStroke} strokeWidth="2" />
        <circle cx={w * 0.38} cy={h * 0.42} r="10" fill="#FF9FCB" />
        <circle cx={w * 0.62} cy={h * 0.48} r="11" fill="#A8D8FF" opacity="0.88" />
        <rect x="6" y={h * 0.72} width={w - 12} height="8" rx="3" fill={color} stroke={trimStroke} strokeWidth="1.5" />
      </g>
    );
  }
  if (id === 'cat-corkboard') {
    return (
      <g className="pixel-crisp">
        <rect x="2" y="2" width={w - 4} height={h - 4} rx="6" fill={color} stroke={trimStroke} strokeWidth="2" />
        <rect x="10" y="10" width={w - 20} height={h - 20} rx="3" fill="#F2D7B6" />
        <rect x="18" y="18" width="28" height="32" rx="2" fill="#FFF8F5" />
        <rect x="21" y="21" width="22" height="18" fill="#A8D8FF" />
        <rect x="54" y="20" width="30" height="24" rx="2" fill="#FFE6F2" />
        <rect x="92" y="18" width="26" height="30" rx="2" fill="#EBDDFD" />
        <circle cx="32" cy="18" r="3" fill="#FF6FAD" />
        <circle cx="69" cy="20" r="3" fill="#75BDF5" />
        <circle cx="105" cy="18" r="3" fill="#FFD166" />
      </g>
    );
  }
  if (id === 'cat-camerashelf') {
    return (
      <g className="pixel-crisp">
        <rect x="4" y={h - 16} width={w - 8} height="10" rx="3" fill={color} stroke={trimStroke} strokeWidth="1.8" />
        <rect x="16" y="12" width="34" height="26" rx="4" fill="#FF9FCB" stroke={trimStroke} strokeWidth="1.5" />
        <circle cx="33" cy="25" r="7" fill="#303B60" />
        <circle cx="33" cy="25" r="3.5" fill="#A8D8FF" />
        <rect x="62" y="16" width="16" height="22" rx="3" fill="#E8D8FF" stroke={trimStroke} strokeWidth="1.3" />
        <rect x="92" y="18" width="24" height="20" rx="3" fill="#A8D8FF" stroke={trimStroke} strokeWidth="1.3" />
        <circle cx="104" cy="12" r="7" fill="#5CC99F" />
      </g>
    );
  }
  if (id === 'cat-journalcart') {
    return (
      <g className="pixel-crisp">
        <rect x="6" y="14" width={w - 12} height={h - 24} rx="6" fill={color} stroke={trimStroke} strokeWidth="2" />
        <rect x="12" y="24" width={w - 24} height="16" rx="3" fill="#FFF8F5" />
        <rect x="12" y="46" width={w - 24} height="16" rx="3" fill="#D9EEFF" />
        <rect x="12" y="68" width={w - 24} height="14" rx="3" fill="#EBDDFD" />
        <circle cx="16" cy={h - 6} r="4.5" fill={trimStroke} />
        <circle cx={w - 16} cy={h - 6} r="4.5" fill={trimStroke} />
      </g>
    );
  }
  if (id === 'cat-ottoman') {
    return (
      <g className="pixel-crisp">
        <rect x="6" y="8" width={w - 12} height={h - 18} rx="14" fill={color} stroke={trimStroke} strokeWidth="2" />
        <rect x="14" y="14" width={w - 28} height="8" rx="4" fill="#FFF8F5" opacity="0.7" />
        <rect x="14" y={h - 10} width="8" height="8" fill={trimStroke} />
        <rect x={w - 22} y={h - 10} width="8" height="8" fill={trimStroke} />
      </g>
    );
  }

  if (id === 'cat-chandelier') {
    return (
      <g className="pixel-crisp">
        <line x1={w / 2} y1="2" x2={w / 2} y2="26" stroke={color} strokeWidth="3.5" />
        <path d={`M 14 38 Q ${w / 2} 54 ${w - 14} 38`} fill="none" stroke={color} strokeWidth="3" />
        {[0.2, 0.5, 0.8].map((p, i) => (
          <g key={i}>
            <circle cx={w * p} cy="34" r="6" fill="#FFF3B0" className="animate-twinkle" />
            <polygon points={`${w * p},42 ${w * p + 4},52 ${w * p},60 ${w * p - 4},52`} fill="#D9EEFF" />
          </g>
        ))}
      </g>
    );
  }
  if (id === 'cat-buffethutch') {
    return (
      <g className="pixel-crisp">
        <rect x="6" y="6" width={w - 12} height={h - 14} rx="6" fill={color} stroke="#E8C58E" strokeWidth="2.5" />
        <rect x="14" y="14" width={w - 28} height={h * 0.48} rx="4" fill="#FFF3F8" />
        <circle cx={w * 0.34} cy={h * 0.34} r="10" fill="#FFFDF9" stroke="#FF9FCB" strokeWidth="2" />
        <circle cx={w * 0.64} cy={h * 0.34} r="10" fill="#D9EEFF" stroke="#75BDF5" strokeWidth="2" />
        <rect x="14" y={h * 0.66} width={w - 28} height={h * 0.22} rx="4" fill="#FFEBF4" stroke="#FF9FCB" strokeWidth="1.5" />
      </g>
    );
  }
  if (id === 'cat-rosecentrepiece') {
    return (
      <g className="pixel-crisp">
        <rect x={w * 0.3} y={h * 0.44} width={w * 0.4} height={h * 0.5} rx="6" fill="#D9EEFF" stroke={trimStroke} strokeWidth="1.6" />
        <circle cx={w * 0.36} cy={h * 0.34} r="10" fill={color} />
        <circle cx={w * 0.52} cy={h * 0.24} r="11" fill="#FFF8F5" stroke={color} strokeWidth="1.5" />
        <circle cx={w * 0.66} cy={h * 0.34} r="10" fill="#FF6FAD" />
      </g>
    );
  }

  // Wall Art, Posters, Clocks, Frames
  if (item.layer === 'wall') {
    if (id === 'cat-wallclock') {
      return (
        <g className="pixel-crisp">
          <circle cx={w / 2} cy={h / 2} r={w * 0.44} fill={color} stroke={trimStroke} strokeWidth="2.5" />
          <circle cx={w / 2} cy={h / 2} r={w * 0.34} fill="#FFF8F5" />
          <line x1={w / 2} y1={h / 2} x2={w / 2} y2={h * 0.28} stroke="#303B60" strokeWidth="3" />
          <line x1={w / 2} y1={h / 2} x2={w * 0.7} y2={h / 2} stroke="#FF6FAD" strokeWidth="2.5" />
        </g>
      );
    }
    return (
      <g className="pixel-crisp">
        <rect x="2" y="2" width={w - 4} height={h - 4} rx="6" fill="#FFF8F5" stroke={trimStroke} strokeWidth="2.5" />
        <rect x="10" y="10" width={w - 20} height={h - 20} rx="3" fill={color} opacity="0.88" />
        <circle cx={w * 0.34} cy={h * 0.4} r="10" fill="#FFD166" />
        <polygon points={`14,${h - 14} ${w * 0.48},${h * 0.46} ${w - 14},${h - 14}`} fill="#FF9FCB" opacity="0.75" />
      </g>
    );
  }

  // Gaming Chair / Swing Chair / Lounge Chair / Dining Chairs
  if (
    id === 'cat-gamingchair' ||
    id === 'cat-chair' ||
    id === 'cat-swingchair' ||
    id === 'cat-diningset'
  ) {
    return (
      <g className="pixel-crisp">
        <rect x={w * 0.16} y="6" width={w * 0.68} height={h * 0.56} rx="14" fill={color} stroke={trimStroke} strokeWidth="2" />
        <rect x={w * 0.28} y="16" width={w * 0.44} height={h * 0.24} rx="6" fill="#FFF8F5" opacity="0.85" />
        <rect x={w * 0.12} y={h * 0.58} width={w * 0.76} height={h * 0.2} rx="6" fill={color} stroke={trimStroke} strokeWidth="2" />
        <rect x={w / 2 - 5} y={h * 0.78} width="10" height={h * 0.16} fill={trimStroke} />
        <rect x={w * 0.22} y={h - 8} width={w * 0.56} height="8" rx="3" fill={trimStroke} />
      </g>
    );
  }

  // Plushies & Teddy Bears
  if (id === 'cat-plushie' || id === 'cat-teddybear') {
    return (
      <g className="pixel-crisp">
        <circle cx={w * 0.3} cy={h * 0.2} r="9" fill={color} stroke={trimStroke} strokeWidth="1.5" />
        <circle cx={w * 0.7} cy={h * 0.2} r="9" fill={color} stroke={trimStroke} strokeWidth="1.5" />
        <circle cx={w / 2} cy={h * 0.36} r={w * 0.3} fill={color} stroke={trimStroke} strokeWidth="2" />
        <ellipse cx={w / 2} cy={h * 0.74} rx={w * 0.32} ry={h * 0.22} fill={color} stroke={trimStroke} strokeWidth="2" />
        <circle cx={w * 0.4} cy={h * 0.34} r="2.5" fill="#303B60" />
        <circle cx={w * 0.6} cy={h * 0.34} r="2.5" fill="#303B60" />
        <ellipse cx={w / 2} cy={h * 0.42} rx="4" ry="2.5" fill="#FF6FAD" />
      </g>
    );
  }

  // Electronics (Monitors, TV, PC Tower, Speakers, Vinyl, Espresso)
  if (
    id === 'cat-pctower' ||
    id === 'cat-tv' ||
    id === 'cat-monitor' ||
    id === 'cat-multimonitor' ||
    id === 'cat-speaker' ||
    id === 'cat-vinylplayer' ||
    id === 'cat-minifridge' ||
    id === 'cat-espresso'
  ) {
    return (
      <g className="pixel-crisp">
        <rect x="4" y="4" width={w - 8} height={h - 14} rx="8" fill={color} stroke={trimStroke} strokeWidth="2" />
        <rect x="12" y="12" width={w - 24} height={h * 0.52} rx="4" fill="#1D2342" />
        <circle cx={w * 0.38} cy={h * 0.38} r="8" fill="#FF9FCB" className="animate-twinkle" />
        <circle cx={w * 0.64} cy={h * 0.38} r="8" fill="#A8D8FF" className="animate-twinkle" />
        <rect x={w * 0.28} y={h - 10} width={w * 0.44} height="8" rx="3" fill={trimStroke} />
      </g>
    );
  }

  // Luxury Laundry Boutique Furniture Sprites
  if (id === 'cat-washer') {
    return (
      <g className="pixel-crisp">
        <rect x="4" y="4" width={w - 8} height={h - 8} rx="10" fill="#FFFDF9" stroke={color} strokeWidth="3" />
        <rect x="6" y="6" width={w - 12} height="22" rx="6" fill={color} opacity="0.5" />
        <circle cx={w / 2} cy={h * 0.6} r={Math.min(w, h) * 0.28} fill={color} stroke={trimStroke} strokeWidth="2.5" />
        <circle cx={w / 2} cy={h * 0.6} r={Math.min(w, h) * 0.2} fill="#EBF6FF" />
      </g>
    );
  }
  if (id === 'cat-foldingisland') {
    return (
      <g className="pixel-crisp">
        <rect x="6" y="24" width={w - 12} height={h - 30} rx="8" fill={color} stroke={trimStroke} strokeWidth="2" />
        <rect x="2" y="14" width={w - 4} height="16" rx="5" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="2" />
        <rect x="18" y="4" width="38" height="10" rx="3" fill="#FF9FCB" stroke={trimStroke} strokeWidth="1.2" />
        <rect x="64" y="4" width="36" height="10" rx="3" fill="#A8D8FF" stroke={trimStroke} strokeWidth="1.2" />
      </g>
    );
  }
  if (id === 'cat-ironboard') {
    return (
      <g className="pixel-crisp">
        <line x1="22" y1="36" x2={w - 22} y2={h - 8} stroke="#E8C58E" strokeWidth="4" />
        <line x1={w - 22} y1="36" x2="22" y2={h - 8} stroke="#E8C58E" strokeWidth="4" />
        <rect x="6" y="24" width={w - 12} height="16" rx="8" fill={color} stroke={trimStroke} strokeWidth="2" />
        <polygon points="18,24 50,24 44,10 26,10" fill="#A8D8FF" stroke={trimStroke} strokeWidth="1.5" />
      </g>
    );
  }
  if (id === 'cat-sewingdesk') {
    return (
      <g className="pixel-crisp">
        <rect x="6" y="38" width={w - 12} height={h - 44} rx="8" fill="#FFFDF9" stroke={trimStroke} strokeWidth="2" />
        <rect x="14" y="48" width={w - 28} height="20" rx="4" fill={color} opacity="0.65" />
        <rect x="18" y="26" width="52" height="12" rx="3" fill="#FF9FCB" stroke={trimStroke} strokeWidth="1.5" />
        <rect x="52" y="10" width="16" height="22" rx="4" fill="#FF9FCB" stroke={trimStroke} strokeWidth="1.5" />
        <rect x="22" y="10" width="44" height="10" rx="3" fill="#FF9FCB" stroke={trimStroke} strokeWidth="1.5" />
      </g>
    );
  }

  if (id === 'cat-cinemasofa') {
    return (
      <g className="pixel-crisp">
        <rect x="6" y="10" width={w - 12} height={h - 24} rx="14" fill={color} stroke={trimStroke} strokeWidth="2.2" />
        <rect x="18" y="18" width={w - 36} height={h * 0.34} rx="8" fill="#FFF8F5" opacity="0.45" />
        <rect x="14" y={h - 18} width={w - 28} height="12" rx="5" fill="#FFE6F2" stroke={trimStroke} strokeWidth="1.5" />
        <circle cx="14" cy="40" r="4" fill="#141830" stroke="#75BDF5" strokeWidth="1.2" />
        <circle cx={w - 14} cy="40" r="4" fill="#141830" stroke="#75BDF5" strokeWidth="1.2" />
      </g>
    );
  }
  if (id === 'cat-popcornbar') {
    return (
      <g className="pixel-crisp">
        <rect x="8" y="6" width={w - 16} height="12" rx="4" fill={color} stroke={trimStroke} strokeWidth="1.8" />
        <rect x="14" y="18" width={w - 28} height="44" rx="4" fill="#EBF6FF" stroke={color} strokeWidth="2" />
        <rect x="20" y="44" width={w - 40} height="14" rx="4" fill="#FFF3B0" />
        <rect x="8" y="62" width={w - 16} height={h - 68} rx="6" fill={color} stroke={trimStroke} strokeWidth="2" />
      </g>
    );
  }
  if (id === 'cat-towerspeaker') {
    return (
      <g className="pixel-crisp">
        <rect x="6" y="4" width={w - 12} height={h - 8} rx="8" fill={color} stroke="#A8D8FF" strokeWidth="2.5" />
        <circle cx={w / 2} cy={h * 0.25} r="9" fill="#FF9FCB" />
        <circle cx={w / 2} cy={h * 0.55} r="11" fill="#75BDF5" />
        <circle cx={w / 2} cy={h * 0.82} r="9" fill="#CDBBFF" />
      </g>
    );
  }
  if (id === 'cat-cinemaneon') {
    return (
      <g className="pixel-crisp">
        <rect x="4" y="6" width={w - 8} height={h - 12} rx="10" fill="#141830" stroke={color} strokeWidth="2.5" />
        <text x={w / 2} y={h / 2 + 4} textAnchor="middle" fill="#FFE6F2" fontFamily="'Silkscreen', monospace" fontSize="8">
          NOW SHOWING ♡
        </text>
      </g>
    );
  }

  // Bathtub & Remaining Cute/Gym Props
  return (
    <g className="pixel-crisp">
      <rect x="4" y="8" width={w - 8} height={h - 16} rx="10" fill={color} stroke={trimStroke} strokeWidth="2" />
      <rect x="12" y="16" width={w - 24} height={h * 0.36} rx="6" fill="#FFFFFF" opacity={sheenOpacity + 0.5} />
      <rect x="16" y={h * 0.62} width={w - 32} height="8" rx="3" fill="#FF9FCB" opacity="0.85" />
      <rect x="12" y={h - 10} width="12" height="8" rx="2" fill={trimStroke} />
      <rect x={w - 24} y={h - 10} width="12" height="8" rx="2" fill={trimStroke} />
    </g>
  );
};
