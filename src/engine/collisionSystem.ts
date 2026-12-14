import {
  APARTMENT_FOOT_SPEC,
  FootBoxSpec,
  findNearestWalkablePoint,
  resolveCharacterCollision,
} from '../character/CharacterCollision';
import { getCatalogItem, isCatalogItemSolidDefault } from '../editor/catalog';
import type { PlacedFurnitureItem } from '../editor/CustomizationContext';
import { RoomId } from '../types/apartment';

export type ColliderCategory = 'static' | 'placed-solid' | 'placed-walkthrough';

export interface RectCollider {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  category?: ColliderCategory;
  /** Non-solid items are kept only for debug visualization and never block movement. */
  nonBlocking?: boolean;
}

export interface WalkBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export interface RoomInteractiveAnchor {
  id: string;
  x: number;
  y: number;
  radius: number;
  prompt: string;
  actionId: string;
}

export function resolveMovementWithCollisions(
  currentX: number,
  currentY: number,
  dx: number,
  dy: number,
  bounds: WalkBounds,
  colliders: RectCollider[],
  spec: FootBoxSpec = APARTMENT_FOOT_SPEC
): { x: number; y: number; blocked: boolean } {
  const solidOnly = colliders.filter((c) => !c.nonBlocking);
  return resolveCharacterCollision(currentX, currentY, dx, dy, bounds, solidOnly, spec);
}

export function resolveSafeSpawnPoint(
  targetX: number,
  targetY: number,
  bounds: WalkBounds,
  colliders: RectCollider[],
  spec: FootBoxSpec = APARTMENT_FOOT_SPEC
): { x: number; y: number } {
  const solidOnly = colliders.filter((c) => !c.nonBlocking);
  return findNearestWalkablePoint(targetX, targetY, bounds, solidOnly, spec);
}

/**
 * Dynamically converts user-placed Edit Room furniture into accurate bottom-base
 * collision rectangles. Automatically updates whenever furniture is moved, resized,
 * rotated, toggled Solid/Walk-Through, or removed.
 */
export function buildPlacedFurnitureColliders(
  placedItems: PlacedFurnitureItem[] = [],
  includeNonBlockingForDebug = false
): RectCollider[] {
  const out: RectCollider[] = [];
  for (const placed of placedItems) {
    const meta = getCatalogItem(placed.catalogId);
    if (!meta) continue;
    const isSolid =
      typeof placed.solid === 'boolean' ? placed.solid : isCatalogItemSolidDefault(meta);

    if (!isSolid && !includeNonBlockingForDebug) continue;

    const rot90 = (placed.rotation ?? 0) % 180 !== 0;
    const visualW = (rot90 ? meta.h : meta.w) * placed.scale;
    const visualH = (rot90 ? meta.w : meta.h) * placed.scale;

    // Use a tight, realistic bottom-base footprint rather than the full sprite height
    const insetX = Math.min(10, visualW * 0.1);
    const footH = meta.layer === 'floor' ? Math.max(18, Math.min(visualH * 0.42, 46)) : visualH;
    const footY = meta.layer === 'floor' ? placed.y + visualH - footH : placed.y;

    out.push({
      id: `placed-${placed.uid}`,
      label: meta.name,
      x: Math.round(placed.x + insetX),
      y: Math.round(footY),
      w: Math.max(16, Math.round(visualW - insetX * 2)),
      h: Math.round(footH),
      category: isSolid ? 'placed-solid' : 'placed-walkthrough',
      nonBlocking: !isSolid,
    });
  }
  return out;
}

/**
 * Returns the combined active collision list for a room (static architecture/furniture +
 * dynamic Edit-Mode placed solid furniture).
 */
export function getRoomActiveColliders(
  roomId: RoomId,
  placedItems: PlacedFurnitureItem[] = [],
  includeNonBlockingForDebug = false
): RectCollider[] {
  const base = (ROOM_COLLIDERS[roomId] ?? []).map((c) => ({
    ...c,
    category: c.category ?? ('static' as const),
  }));
  const dynamic = buildPlacedFurnitureColliders(placedItems, includeNonBlockingForDebug);
  return dynamic.length > 0 ? [...base, ...dynamic] : base;
}

/**
 * Per-room solid furniture collision rectangles (in 1440x900 SVG floor coordinates).
 * Slim, accurate footprints aligned to visual bases with generous walkable aisles around
 * every island, table, appliance, and doorway.
 */
export const ROOM_COLLIDERS: Record<RoomId, RectCollider[]> = {
  exterior: [
    // Luxury Console Table & Symmetrical Potted Plants
    { id: 'ext-console-table', label: 'Entrance Console Table', x: 224, y: 610, w: 214, h: 22 },
    { id: 'ext-left-plant', label: 'Left Entrance Plant', x: 468, y: 610, w: 62, h: 24 },
    // Illuminated Boutique Shoe Cabinet & Right Planter
    { id: 'ext-shoe-rack', label: 'Boutique Shoe Display Cabinet', x: 908, y: 610, w: 176, h: 24 },
    { id: 'ext-right-plant', label: 'Right Entrance Plant', x: 1206, y: 610, w: 58, h: 24 },
  ],
  living: [
    // Coffee table with generous walkway on all 4 sides
    { id: 'living-coffee-table', label: 'Coffee Table', x: 580, y: 706, w: 228, h: 38 },
    // Sofa base footprint (allows walking close & sitting cleanly)
    { id: 'living-sofa', label: 'Sofa', x: 774, y: 614, w: 292, h: 42 },
    // TV Console along back wall
    { id: 'living-tv-console', label: 'TV Console', x: 472, y: 610, w: 272, h: 20 },
  ],
  developer: [
    // Left Desk Drawer Cabinet (wide corridor from Living Room door)
    { id: 'dev-left-drawer', label: 'Desk Cabinet', x: 206, y: 624, w: 136, h: 92 },
    // Right Desk Leg & RGB PC Tower
    { id: 'dev-pc-stand', label: 'Gaming PC', x: 1090, y: 624, w: 164, h: 92 },
    // Mini Fridge on far right
    { id: 'dev-mini-fridge', label: 'Mini Fridge', x: 1288, y: 690, w: 72, h: 96 },
    // Desk front edge (leaves chair seat open so sitting/standing up NEVER traps Sriya!)
    { id: 'dev-desk-edge', label: 'Computer Desk', x: 430, y: 616, w: 580, h: 30 },
  ],
  bedroom: [
    // Large Bed Footprint (leaves wide walkable paths on left, right, and bottom)
    { id: 'bed-main', label: 'Bed', x: 558, y: 614, w: 324, h: 72 },
    // Left & Right Bedside Tables
    { id: 'bed-left-table', label: 'Bedside Table', x: 448, y: 612, w: 88, h: 22 },
    { id: 'bed-right-table', label: 'Bedside Table', x: 904, y: 612, w: 88, h: 22 },
  ],
  kitchen: [
    // Back refrigerator & counter wall boundary (compact top strip so Sriya stands right at every appliance!)
    { id: 'kitchen-fridge', label: 'Refrigerator', x: 198, y: 604, w: 126, h: 22 },
    { id: 'kitchen-counter', label: 'Kitchen Counter', x: 328, y: 604, w: 962, h: 22 },
    // Water dispenser tucked cleanly on right wall
    { id: 'kitchen-water', label: 'Water Dispenser', x: 1314, y: 682, w: 46, h: 66 },
    // Foreground Kitchen Dining Table (walkable completely around all 4 sides!)
    { id: 'kitchen-dining-table', label: 'Kitchen Dining Table', x: 344, y: 748, w: 192, h: 44 },
    // Foreground Recipe & Grocery Island (walkable completely around all 4 sides!)
    { id: 'kitchen-island', label: 'Recipe & Grocery Island', x: 924, y: 748, w: 278, h: 44 },
  ],
  dining: [
    // Back-wall Buffet Cabinet & European Café Station
    { id: 'dining-buffet', label: 'Dining Buffet Cabinet', x: 452, y: 604, w: 268, h: 20 },
    { id: 'dining-cafe', label: 'European Café Corner', x: 1002, y: 604, w: 218, h: 20 },
    // Central Luxury Dining Table (walkable completely around all 4 sides!)
    { id: 'dining-table', label: 'Luxury Dining Table', x: 500, y: 678, w: 440, h: 66 },
  ],
  bathroom: [
    { id: 'bath-shower', label: 'Glass Rainfall Shower', x: 176, y: 604, w: 224, h: 20 },
    { id: 'bath-vanity', label: 'Double Marble Vanity', x: 438, y: 604, w: 404, h: 20 },
    { id: 'bath-tub', label: 'Freestanding Marble Tub', x: 886, y: 604, w: 300, h: 22 },
  ],
  wardrobe: [
    // Left & Right Clothes Racks
    { id: 'wardrobe-left-rack', label: 'Left Clothes Rack', x: 188, y: 608, w: 312, h: 22 },
    { id: 'wardrobe-right-rack', label: 'Right Clothes Rack', x: 940, y: 608, w: 312, h: 22 },
  ],
  balcony: [
    // Outdoor Lounge Chair
    { id: 'balcony-lounge', label: 'Lounge Chair', x: 424, y: 616, w: 152, h: 40 },
    // Balcony Coffee Table
    { id: 'balcony-table', label: 'Coffee Table', x: 654, y: 622, w: 120, h: 44 },
    // Weather Chime Stand
    { id: 'balcony-chime', label: 'Weather Stand', x: 948, y: 616, w: 100, h: 40 },
  ],
  study: [
    // ONE Continuous Built-In Floor-to-Ceiling Creative Library Wall
    { id: 'study-library-wall', label: 'Built-In Creative Library Wall', x: 118, y: 604, w: 414, h: 20 },
    // Cozy Window Reading Armchair & Round Side Table
    { id: 'study-reading-chair', label: 'Reading Armchair', x: 556, y: 604, w: 128, h: 22 },
    { id: 'study-side-table', label: 'Reading Side Table', x: 694, y: 604, w: 72, h: 20 },
    // Main Creative Study & Coding Desk
    { id: 'study-creative-desk', label: 'Creative Study Desk', x: 786, y: 604, w: 350, h: 22 },
    // Art & Painting Easel Corner
    { id: 'study-art-corner', label: 'Art Easel & Supply Cart', x: 1168, y: 604, w: 138, h: 22 },
    // Foreground Journaling Nook Table (walkable completely around all 4 sides!)
    { id: 'study-journal-table', label: 'Journaling Nook Table', x: 248, y: 748, w: 192, h: 44 },
  ],
  garden: [
    { id: 'garden-greenhouse', label: 'Glass Greenhouse', x: 162, y: 604, w: 164, h: 20 },
    { id: 'garden-flowers', label: 'Flower Paradise Beds', x: 346, y: 604, w: 222, h: 20 },
    { id: 'garden-fountain', label: 'Marble Garden Fountain', x: 598, y: 594, w: 244, h: 32 },
    { id: 'garden-edibles', label: 'Fruit & Veg Beds', x: 866, y: 604, w: 222, h: 20 },
    { id: 'garden-sofa', label: 'Pink Garden Sofa', x: 1096, y: 604, w: 126, h: 20 },
    // Foreground Florist Studio Table (walkable 360° around all 4 sides!)
    { id: 'garden-florist-table', label: 'Florist Worktable', x: 888, y: 748, w: 152, h: 42 },
  ],
  gym: [
    // Water Dispenser on left
    { id: 'gym-water', label: 'Water Station', x: 112, y: 710, w: 54, h: 64 },
    // Leg & Chest Press machine in front-right (walkable all around)
    { id: 'gym-leg-press', label: 'Leg & Chest Press', x: 980, y: 748, w: 116, h: 44 },
    // Bluetooth Speaker corner
    { id: 'gym-speaker', label: 'Bluetooth Speaker', x: 1198, y: 744, w: 46, h: 48 },
  ],
  beauty: [
    { id: 'beauty-skincare-shelf', label: 'Skincare & Haircare Shelf', x: 148, y: 604, w: 212, h: 20 },
    { id: 'beauty-vanity', label: 'Hollywood Makeup Vanity', x: 444, y: 604, w: 432, h: 20 },
    { id: 'beauty-dyson-station', label: 'Dyson Hair Styling Station', x: 914, y: 604, w: 178, h: 20 },
    { id: 'beauty-perfume-cabinet', label: 'Perfume & Jewelry Display', x: 1126, y: 604, w: 186, h: 20 },
    { id: 'beauty-nail-table', label: 'Nail & Spa Table', x: 224, y: 752, w: 184, h: 42 },
  ],
  laundry: [
    { id: 'laundry-linens', label: 'Linen & Towel Cabinet', x: 114, y: 604, w: 160, h: 20 },
    { id: 'laundry-machines', label: 'Washer & Dryer Station', x: 294, y: 604, w: 378, h: 20 },
    { id: 'laundry-sorting', label: '7-Basket Sorting Counter', x: 694, y: 604, w: 216, h: 20 },
    { id: 'laundry-ironing', label: 'Ironing & Steamer Station', x: 928, y: 604, w: 188, h: 20 },
    { id: 'laundry-care', label: 'Sewing & Fabric-Care Corner', x: 1132, y: 604, w: 106, h: 20 },
    // Central Cream Marble Folding Island (walkable 360° around all 4 sides!)
    { id: 'laundry-folding-island', label: 'Marble Folding Island', x: 500, y: 748, w: 324, h: 46 },
  ],
  theatre: [
    { id: 'theatre-snack-bar', label: 'Popcorn & Cinema Snack Bar', x: 162, y: 604, w: 158, h: 20 },
    { id: 'theatre-media-wall', label: '4K Screen & Surround System', x: 332, y: 604, w: 776, h: 20 },
    { id: 'theatre-gaming-corner', label: 'RGB Gaming Corner', x: 1126, y: 604, w: 168, h: 20 },
    // Central Luxury Cinema Seating (walkable 360° around all 4 sides!)
    { id: 'theatre-seating', label: 'Luxury Cinema Seating', x: 476, y: 744, w: 488, h: 46 },
  ],
  lounge: [
    { id: 'lounge-vinyl', label: 'Vinyl Music Console', x: 242, y: 604, w: 196, h: 22 },
    { id: 'lounge-daybed', label: 'Cloud Daybed', x: 510, y: 604, w: 388, h: 22 },
    { id: 'lounge-tea-cart', label: 'Herbal Tea Cart', x: 942, y: 604, w: 166, h: 22 },
  ],
  rooftop: [
    { id: 'roof-cabana', label: 'Luxury Cabana', x: 184, y: 604, w: 272, h: 20 },
    { id: 'roof-cinema', label: 'Open-Air Sky Cinema', x: 516, y: 604, w: 360, h: 20 },
    { id: 'roof-bar', label: 'Rooftop Smoothie Bar', x: 924, y: 604, w: 236, h: 20 },
    // Foreground Sunset Fire Pit (walkable 360° around all 4 sides!)
    { id: 'roof-firepit', label: 'Marble Fire Pit', x: 650, y: 748, w: 102, h: 42 },
  ],
  pool: [
    { id: 'pool-cabana', label: 'Poolside Cabana', x: 184, y: 604, w: 218, h: 20 },
    { id: 'pool-infinity', label: 'Infinity Pool Coping', x: 432, y: 604, w: 560, h: 20 },
    { id: 'pool-jacuzzi', label: 'Outdoor Jacuzzi', x: 1024, y: 604, w: 204, h: 20 },
    // Foreground Poolside Smoothie Bar (walkable 360° around all 4 sides!)
    { id: 'pool-bar', label: 'Poolside Smoothie Bar', x: 1042, y: 748, w: 186, h: 44 },
  ],
  'guest-bedroom': [
    // Guest Wardrobe, Vanity & Storage Left Wall
    { id: 'guest-wardrobe', label: 'Guest Wardrobe & Luggage', x: 126, y: 604, w: 194, h: 20 },
    { id: 'guest-vanity', label: 'Guest Dressing Vanity', x: 326, y: 604, w: 98, h: 20 },
    // King-Size Guest Bed & Matching Bedside Tables
    { id: 'guest-bed-left-table', label: 'Left Bedside Table', x: 432, y: 604, w: 84, h: 20 },
    { id: 'guest-king-bed', label: 'King-Size Guest Bed', x: 526, y: 604, w: 388, h: 24 },
    { id: 'guest-bed-right-table', label: 'Right Bedside Table', x: 924, y: 604, w: 84, h: 20 },
    // Entertainment TV Console & Reading Corner Right Wall
    { id: 'guest-entertainment', label: 'TV Console & Reading Nook', x: 1020, y: 604, w: 292, h: 20 },
    // Foreground Hospitality Coffee Station (walkable 360° around all 4 sides!)
    { id: 'guest-hospitality-table', label: 'Guest Hospitality Station', x: 248, y: 746, w: 204, h: 42 },
  ],
  city: [
    { id: 'city-shops', label: 'City Storefronts', x: 168, y: 614, w: 1090, h: 16 },
    { id: 'city-bench', label: 'Park Bench', x: 626, y: 794, w: 168, h: 30 },
  ],
};

/**
 * Proximity-triggered interactive object anchors for every room.
 * Non-blocking trigger circles — NEVER block physical movement.
 */
export const ROOM_INTERACTIVE_ANCHORS: Record<RoomId, RoomInteractiveAnchor[]> = {
  exterior: [
    { id: 'ext-console-act', x: 330, y: 682, radius: 125, prompt: 'Click for keys, perfume & console', actionId: 'personal:entrance-console' },
    { id: 'ext-plant-left-act', x: 498, y: 682, radius: 96, prompt: 'Click to water entrance plant', actionId: 'personal:entrance-plants' },
    { id: 'ext-doorbell-act', x: 586, y: 682, radius: 92, prompt: 'Click to ring doorbell', actionId: 'personal:doorbell' },
    { id: 'ext-shoerack-act', x: 996, y: 682, radius: 130, prompt: 'Click to open boutique shoe cabinet', actionId: 'personal:shoe-rack' },
    { id: 'ext-bench-act', x: 1126, y: 688, radius: 108, prompt: 'Click to sit on shoe bench', actionId: 'personal:shoe-bench' },
    { id: 'ext-mirror-act', x: 1172, y: 682, radius: 92, prompt: 'Click to look in full-length mirror', actionId: 'personal:entrance-mirror' },
  ],
  living: [
    { id: 'living-shoerack-act', x: 988, y: 794, radius: 108, prompt: 'Click to open shoe rack', actionId: 'personal:shoe-rack' },
    { id: 'living-sofa-act', x: 912, y: 688, radius: 185, prompt: 'Click to sit on L-shaped sofa', actionId: 'living:sofa' },
    { id: 'living-tv-act', x: 601, y: 658, radius: 132, prompt: 'Click to open YouTube Smart TV', actionId: 'living:tv' },
    { id: 'living-coffee-act', x: 690, y: 724, radius: 118, prompt: 'Click for coffee & snacks', actionId: 'living:refreshments' },
    { id: 'living-books-act', x: 242, y: 665, radius: 112, prompt: 'Click to browse bookshelf', actionId: 'living:books' },
    { id: 'living-lamp-act', x: 1224, y: 668, radius: 105, prompt: 'Click for smart lights & style', actionId: 'living:lamp' },
    { id: 'living-plant-act', x: 1230, y: 676, radius: 98, prompt: 'Click to tend indoor garden', actionId: 'living:plant' },
  ],
  developer: [
    { id: 'dev-computer-act', x: 720, y: 740, radius: 145, prompt: 'Click to use computer', actionId: 'dev:code' },
    { id: 'dev-dashboard-act', x: 520, y: 700, radius: 115, prompt: 'Click to view GitHub dashboard', actionId: 'dev:dashboard' },
    { id: 'dev-projects-act', x: 920, y: 700, radius: 115, prompt: 'Click to inspect live preview', actionId: 'dev:projects' },
    { id: 'dev-pc-act', x: 1050, y: 760, radius: 125, prompt: 'Click to boot RGB PC', actionId: 'dev:pc' },
    { id: 'dev-fridge-act', x: 1245, y: 775, radius: 125, prompt: 'Click to open mini fridge', actionId: 'dev:fridge' },
  ],
  bedroom: [
    { id: 'bed-sleep-act', x: 720, y: 720, radius: 145, prompt: 'Click to sleep', actionId: 'bedroom:sleep' },
    { id: 'bed-alarm-act', x: 480, y: 685, radius: 115, prompt: 'Click to manage alarms', actionId: 'bedroom:alarm' },
    { id: 'bed-lamp-act', x: 948, y: 685, radius: 110, prompt: 'Click to toggle bedside lamp', actionId: 'bedroom:lamp' },
    { id: 'bed-wardrobe-act', x: 1105, y: 675, radius: 120, prompt: 'Click to open wardrobe', actionId: 'bedroom:wardrobe' },
    { id: 'bed-mirror-act', x: 1235, y: 685, radius: 105, prompt: 'Click to check mirror', actionId: 'bedroom:mirror' },
  ],
  kitchen: [
    { id: 'kit-apron-act', x: 166, y: 660, radius: 90, prompt: 'Click to put on chef apron', actionId: 'kitchen:apron' },
    { id: 'kit-fridge-act', x: 260, y: 660, radius: 105, prompt: 'Click to open refrigerator', actionId: 'kitchen:fridge' },
    { id: 'kit-pantry-act', x: 390, y: 660, radius: 95, prompt: 'Click to open pantry & spices', actionId: 'kitchen:pantry' },
    { id: 'kit-sink-act', x: 505, y: 660, radius: 95, prompt: 'Click to use sink & wash dishes', actionId: 'kitchen:sink' },
    { id: 'kit-prep-act', x: 642, y: 660, radius: 105, prompt: 'Click to prep & chop on counter', actionId: 'kitchen:cook' },
    { id: 'kit-stove-act', x: 805, y: 660, radius: 105, prompt: 'Click to use stove & oven', actionId: 'kitchen:stove' },
    { id: 'kit-micro-act', x: 940, y: 660, radius: 85, prompt: 'Click to use microwave', actionId: 'kitchen:microwave' },
    { id: 'kit-blender-act', x: 1028, y: 660, radius: 85, prompt: 'Click to use blender', actionId: 'kitchen:blender' },
    { id: 'kit-rice-act', x: 1102, y: 660, radius: 80, prompt: 'Click to toggle rice cooker', actionId: 'kitchen:rice-cooker' },
    { id: 'kit-toaster-act', x: 1176, y: 660, radius: 80, prompt: 'Click to use toaster', actionId: 'kitchen:toaster' },
    { id: 'kit-coffee-act', x: 1246, y: 660, radius: 85, prompt: 'Click to brew coffee', actionId: 'kitchen:coffee' },
    { id: 'kit-water-act', x: 1278, y: 726, radius: 95, prompt: 'Click to drink chilled water', actionId: 'kitchen:water' },
    { id: 'kit-table-act', x: 440, y: 722, radius: 120, prompt: 'Click to eat at dining table', actionId: 'kitchen:dining' },
    { id: 'kit-recipes-act', x: 988, y: 722, radius: 100, prompt: 'Click to open Recipe Book', actionId: 'kitchen:recipes' },
    { id: 'kit-grocery-act', x: 1134, y: 722, radius: 105, prompt: 'Click to open Grocery Market', actionId: 'kitchen:grocery' },
  ],
  dining: [
    { id: 'din-table-act', x: 720, y: 768, radius: 155, prompt: 'Click to dine, serve meals or style table', actionId: 'dining:style' },
    { id: 'din-sit-act', x: 440, y: 710, radius: 105, prompt: 'Click to pull out chair & sit', actionId: 'dining:sit' },
    { id: 'din-buffet-act', x: 586, y: 660, radius: 115, prompt: 'Click to open Buffet & Tableware Cabinet', actionId: 'dining:buffet' },
    { id: 'din-cafe-act', x: 1110, y: 660, radius: 120, prompt: 'Click to brew coffee & tea at Café Corner', actionId: 'dining:cafe' },
  ],
  bathroom: [
    { id: 'bath-shower-act', x: 290, y: 664, radius: 125, prompt: 'Click for Glass Rainfall Shower', actionId: 'bathroom:shower' },
    { id: 'bath-mirror-act', x: 642, y: 664, radius: 125, prompt: 'Click for Double Vanity & Skincare', actionId: 'bathroom:mirror' },
    { id: 'bath-linens-act', x: 828, y: 664, radius: 105, prompt: 'Click for Heated Towels & Bathrobe', actionId: 'bathroom:linens' },
    { id: 'bath-tub-act', x: 1038, y: 668, radius: 140, prompt: 'Click for Freestanding Marble Bathtub', actionId: 'bathroom:tub' },
  ],
  wardrobe: [
    { id: 'ward-mirror-act', x: 720, y: 680, radius: 150, prompt: 'Click to open wardrobe stylist', actionId: 'wardrobe:stylist' },
    { id: 'ward-left-act', x: 344, y: 675, radius: 130, prompt: 'Click to browse casual rack', actionId: 'wardrobe:stylist' },
    { id: 'ward-right-act', x: 1096, y: 675, radius: 130, prompt: 'Click to browse cozy rack', actionId: 'wardrobe:stylist' },
  ],
  balcony: [
    { id: 'bal-lounge-act', x: 500, y: 702, radius: 130, prompt: 'Click to relax on lounge', actionId: 'balcony:relax' },
    { id: 'bal-weather-act', x: 998, y: 702, radius: 125, prompt: 'Click to toggle rain', actionId: 'balcony:weather' },
    { id: 'bal-lights-act', x: 720, y: 720, radius: 115, prompt: 'Click to toggle fairy lights', actionId: 'balcony:lights' },
  ],
  study: [
    { id: 'study-books-act', x: 325, y: 668, radius: 155, prompt: 'Click to browse Built-In Creative Library', actionId: 'study:books' },
    { id: 'study-chair-act', x: 620, y: 672, radius: 115, prompt: 'Click to curl up & read in Armchair', actionId: 'study:chair' },
    { id: 'study-computer-act', x: 880, y: 672, radius: 105, prompt: 'Click to use DreamOS Computer', actionId: 'dev:code' },
    { id: 'study-inspiration-act', x: 955, y: 668, radius: 100, prompt: 'Click to edit Ideas & Moodboard Wall', actionId: 'studio:inspiration' },
    { id: 'study-hub-act', x: 1030, y: 672, radius: 115, prompt: 'Click to open Productivity Board', actionId: 'study:hub' },
    { id: 'study-art-act', x: 1218, y: 678, radius: 125, prompt: 'Click to paint at Art Studio', actionId: 'studio:art' },
    { id: 'study-journal-act', x: 344, y: 722, radius: 125, prompt: 'Click to open Journaling Corner', actionId: 'studio:journal' },
  ],
  garden: [
    { id: 'garden-greenhouse-act', x: 246, y: 664, radius: 115, prompt: 'Click for Glass Greenhouse (11 Plants)', actionId: 'garden:greenhouse' },
    { id: 'garden-flowers-act', x: 456, y: 664, radius: 120, prompt: 'Click to tend Flower Paradise (15 Species)', actionId: 'garden:hub' },
    { id: 'garden-fountain-act', x: 720, y: 675, radius: 135, prompt: 'Click for Marble Fountain & Garden Hub', actionId: 'garden:hub' },
    { id: 'garden-edibles-act', x: 974, y: 664, radius: 120, prompt: 'Click to harvest Kitchen Fruit & Veg Beds', actionId: 'garden:edibles' },
    { id: 'garden-florist-act', x: 964, y: 724, radius: 120, prompt: 'Click to craft Bouquets at Florist Studio', actionId: 'garden:florist' },
    { id: 'garden-bench-act', x: 1158, y: 668, radius: 120, prompt: 'Click to sit on Pink Garden Sofa', actionId: 'garden:bench' },
  ],
  gym: [
    { id: 'gym-treadmill-act', x: 256, y: 660, radius: 110, prompt: 'Click to start treadmill', actionId: 'gym:treadmill' },
    { id: 'gym-bike-act', x: 430, y: 660, radius: 105, prompt: 'Click to start cycling', actionId: 'gym:bicycle' },
    { id: 'gym-elliptical-act', x: 576, y: 660, radius: 100, prompt: 'Click to use elliptical', actionId: 'gym:elliptical' },
    { id: 'gym-display-act', x: 720, y: 654, radius: 95, prompt: 'Click to open Workout Tracker', actionId: 'gym:digital-display' },
    { id: 'gym-dumbbells-act', x: 778, y: 668, radius: 105, prompt: 'Click to lift dumbbells', actionId: 'gym:dumbbells' },
    { id: 'gym-bench-act', x: 938, y: 672, radius: 110, prompt: 'Click to bench press', actionId: 'gym:bench-barbell' },
    { id: 'gym-smith-act', x: 1118, y: 664, radius: 105, prompt: 'Click to squat on Smith machine', actionId: 'gym:smith-machine' },
    { id: 'gym-cable-act', x: 1236, y: 664, radius: 105, prompt: 'Click to use cable machine', actionId: 'gym:cable-lat' },
    { id: 'gym-rope-act', x: 336, y: 776, radius: 95, prompt: 'Click to skip rope', actionId: 'gym:skipping-rope' },
    { id: 'gym-yoga-act', x: 564, y: 774, radius: 125, prompt: 'Click to perform yoga', actionId: 'gym:yoga-mat' },
    { id: 'gym-kettle-act', x: 800, y: 774, radius: 105, prompt: 'Click for kettlebells', actionId: 'gym:kettlebell' },
    { id: 'gym-press-act', x: 1030, y: 724, radius: 115, prompt: 'Click to train legs & chest', actionId: 'gym:leg-chest-press' },
    { id: 'gym-water-act', x: 196, y: 742, radius: 105, prompt: 'Click to drink water', actionId: 'gym:water-station' },
    { id: 'gym-speaker-act', x: 1168, y: 766, radius: 95, prompt: 'Click for workout music', actionId: 'gym:speaker' },
  ],
  beauty: [
    { id: 'beauty-skincare-act', x: 254, y: 668, radius: 115, prompt: 'Click for Skincare & Haircare Shelf', actionId: 'beauty:skincare' },
    { id: 'beauty-vanity-act', x: 660, y: 676, radius: 135, prompt: 'Click to sit at Makeup Vanity', actionId: 'beauty:vanity' },
    { id: 'beauty-dyson-act', x: 1002, y: 668, radius: 115, prompt: 'Click to use Dyson Airwrap Station', actionId: 'beauty:dyson' },
    { id: 'beauty-perfume-act', x: 1218, y: 668, radius: 115, prompt: 'Click for Perfumes & Jewelry', actionId: 'beauty:perfume-jewelry' },
    { id: 'beauty-nails-act', x: 316, y: 720, radius: 115, prompt: 'Click for Nail & Self-Care Spa', actionId: 'beauty:nails' },
  ],
  laundry: [
    { id: 'laundry-linens-act', x: 194, y: 654, radius: 105, prompt: 'Click to organize Linen & Towel Cabinet', actionId: 'laundry:linens' },
    { id: 'laundry-wash-act', x: 388, y: 654, radius: 110, prompt: 'Click for Washing Machine & Detergents', actionId: 'world:wash' },
    { id: 'laundry-dry-act', x: 578, y: 654, radius: 110, prompt: 'Click for Tumble Dryer & Drying Rack', actionId: 'world:dry' },
    { id: 'laundry-sort-act', x: 802, y: 654, radius: 110, prompt: 'Click to sort 7 Laundry Baskets', actionId: 'laundry:sort' },
    { id: 'laundry-iron-act', x: 1022, y: 654, radius: 110, prompt: 'Click for Ironing & Garment Steamer', actionId: 'laundry:iron' },
    { id: 'laundry-care-act', x: 1184, y: 654, radius: 105, prompt: 'Click for Sewing & Clothing Repair', actionId: 'laundry:care' },
    { id: 'laundry-fold-act', x: 662, y: 720, radius: 125, prompt: 'Click to fold clothes at Marble Island', actionId: 'world:fold' },
  ],
  theatre: [
    { id: 'theatre-popcorn-act', x: 248, y: 662, radius: 115, prompt: 'Click for Popcorn & Cinema Snack Bar', actionId: 'world:popcorn' },
    { id: 'theatre-screen-act', x: 720, y: 664, radius: 140, prompt: 'Click to watch YouTube on 4K Cinema Screen', actionId: 'theatre:screen' },
    { id: 'theatre-gaming-act', x: 1196, y: 662, radius: 115, prompt: 'Click for RGB Gaming Corner mini-games', actionId: 'theatre:gaming' },
    { id: 'theatre-movie-act', x: 720, y: 726, radius: 135, prompt: 'Click for Luxury Seating & Movie Night', actionId: 'world:movie-night' },
  ],
  lounge: [
    { id: 'lounge-vinyl-act', x: 340, y: 674, radius: 115, prompt: 'Click to play lo-fi vinyl music', actionId: 'world:lounge-music' },
    { id: 'lounge-daybed-act', x: 705, y: 678, radius: 145, prompt: 'Click to unwind on cloud daybed', actionId: 'world:lounge-relax' },
    { id: 'lounge-tea-act', x: 1015, y: 674, radius: 120, prompt: 'Click to pour rose matcha tea', actionId: 'world:lounge-tea' },
  ],
  rooftop: [
    { id: 'roof-cabana-act', x: 320, y: 674, radius: 130, prompt: 'Click for Rooftop Cabanas & Ambience', actionId: 'world:roof-flowers' },
    { id: 'roof-cinema-act', x: 706, y: 674, radius: 140, prompt: 'Click for Open-Air Sky Cinema & Yoga', actionId: 'world:roof-sunset' },
    { id: 'roof-bar-act', x: 1054, y: 674, radius: 130, prompt: 'Click for Rooftop Dining & Smoothie Bar', actionId: 'rooftop:bar' },
  ],
  pool: [
    { id: 'pool-swim-act', x: 712, y: 694, radius: 165, prompt: 'Click to swim in Infinity Pool', actionId: 'world:swim' },
    { id: 'pool-jacuzzi-act', x: 1124, y: 684, radius: 135, prompt: 'Click to relax in Outdoor Jacuzzi', actionId: 'rooftop:jacuzzi' },
    { id: 'pool-bar-act', x: 1002, y: 756, radius: 125, prompt: 'Click for Poolside Smoothie Bar', actionId: 'rooftop:bar' },
  ],
  'guest-bedroom': [
    { id: 'guest-wardrobe-act', x: 224, y: 668, radius: 115, prompt: 'Click to organize Guest Wardrobe & Luggage', actionId: 'guest:wardrobe' },
    { id: 'guest-vanity-act', x: 374, y: 668, radius: 95, prompt: 'Click to sit at Guest Dressing Vanity', actionId: 'guest:vanity' },
    { id: 'guest-bed-act', x: 720, y: 678, radius: 155, prompt: 'Click for King Guest Bed (Sit, Sleep & Style)', actionId: 'guest:bed' },
    { id: 'guest-tv-act', x: 1086, y: 668, radius: 110, prompt: 'Click for Smart TV & Bluetooth Speaker', actionId: 'guest:tv' },
    { id: 'guest-chair-act', x: 1228, y: 672, radius: 105, prompt: 'Click to sit in Reading Chair & Bookshelf', actionId: 'guest:chair' },
    { id: 'guest-hospitality-act', x: 350, y: 720, radius: 125, prompt: 'Click for Guest Tea, Coffee & Welcome Tray', actionId: 'guest:hospitality' },
  ],
  city: [
    { id: 'city-cafe-act', x: 240, y: 685, radius: 95, prompt: 'Click to enjoy Pastel Café latte', actionId: 'world:city-cafe' },
    { id: 'city-mall-act', x: 396, y: 685, radius: 95, prompt: 'Click to browse Dream Mall', actionId: 'world:city-mall' },
    { id: 'city-books-act', x: 554, y: 685, radius: 95, prompt: 'Click to visit Bookstore', actionId: 'study:books' },
    { id: 'city-salon-act', x: 712, y: 685, radius: 95, prompt: 'Click to visit Hair Salon', actionId: 'wardrobe:stylist' },
    { id: 'city-grocery-act', x: 870, y: 685, radius: 95, prompt: 'Click to visit Grocery Market', actionId: 'kitchen:grocery' },
    { id: 'city-flowers-act', x: 1028, y: 685, radius: 95, prompt: 'Click to pick pastel flowers', actionId: 'world:roof-flowers' },
    { id: 'city-tea-act', x: 1186, y: 685, radius: 95, prompt: 'Click to visit Matcha Tea House', actionId: 'world:lounge-tea' },
  ],
};
