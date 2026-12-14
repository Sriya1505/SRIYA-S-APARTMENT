export type KitchenStorageZoneId =
  | 'upper-left-cupboard'
  | 'upper-right-cupboard'
  | 'lower-cabinets'
  | 'utensil-drawer'
  | 'plate-rack'
  | 'pot-pan-rack'
  | 'spice-rack';

export interface KitchenStorageItem {
  id: string;
  name: string;
  emoji: string;
  category: 'dishware' | 'cookware' | 'utensil' | 'baking' | 'spice' | 'container';
  quantity: number;
  zone: KitchenStorageZoneId;
  inUseCount: number; // Currently taken out onto counter / tray by Sriya
}

export interface KitchenStorageZoneMeta {
  id: KitchenStorageZoneId;
  name: string;
  emoji: string;
  requiresStepStool: boolean;
  description: string;
}

export const KITCHEN_STORAGE_ZONES: KitchenStorageZoneMeta[] = [
  {
    id: 'upper-left-cupboard',
    name: 'Upper Left Cupboard',
    emoji: '🍽️',
    requiresStepStool: true,
    description: 'High pastel wall cabinet holding plates, bowls, cups, glasses & containers.',
  },
  {
    id: 'upper-right-cupboard',
    name: 'Upper Right Cupboard',
    emoji: '🧁',
    requiresStepStool: true,
    description: 'High baking & cookware cabinet holding trays, pots, pans, spices & baking staples.',
  },
  {
    id: 'utensil-drawer',
    name: 'Utensil Organizer Drawer',
    emoji: '🥄',
    requiresStepStool: false,
    description: 'Neat pastel drawer for knives, whisks, spatulas, peelers & wooden spoons.',
  },
  {
    id: 'lower-cabinets',
    name: 'Lower Storage Cabinets',
    emoji: '🧺',
    requiresStepStool: false,
    description: 'Easy-reach lower cabinets for mixing bowls, cutting boards & food containers.',
  },
  {
    id: 'plate-rack',
    name: 'Pastel Plate Rack',
    emoji: '🍽️',
    requiresStepStool: false,
    description: 'Drying & quick-access ceramic plate and serving dish organizer.',
  },
  {
    id: 'pot-pan-rack',
    name: 'Pot & Pan Storage',
    emoji: '🍳',
    requiresStepStool: false,
    description: 'Everyday skillets, non-stick frying pans, tawa & saucepans.',
  },
  {
    id: 'spice-rack',
    name: 'Wall Spice Rack',
    emoji: '🌶️',
    requiresStepStool: false,
    description: 'Organized glass jars of salt, pepper, turmeric, chili & garam masala.',
  },
];

export function createStarterKitchenStorage(): KitchenStorageItem[] {
  return [
    // Upper Left Cupboard (Requires Step Stool!)
    { id: 'item-plates', name: 'Pastel Ceramic Plates', emoji: '🍽️', category: 'dishware', quantity: 6, zone: 'upper-left-cupboard', inUseCount: 0 },
    { id: 'item-bowls', name: 'Soup & Mixing Bowls', emoji: '🥣', category: 'dishware', quantity: 4, zone: 'upper-left-cupboard', inUseCount: 0 },
    { id: 'item-cups', name: 'Heart Tea Cups', emoji: '☕', category: 'dishware', quantity: 4, zone: 'upper-left-cupboard', inUseCount: 0 },
    { id: 'item-glasses', name: 'Pastel Drinking Glasses', emoji: '🥛', category: 'dishware', quantity: 4, zone: 'upper-left-cupboard', inUseCount: 0 },
    { id: 'item-containers', name: 'Airtight Food Containers', emoji: '🥡', category: 'container', quantity: 5, zone: 'upper-left-cupboard', inUseCount: 0 },

    // Upper Right Cupboard (Requires Step Stool!)
    { id: 'item-frying-pan', name: 'Non-Stick Frying Pan', emoji: '🍳', category: 'cookware', quantity: 2, zone: 'upper-right-cupboard', inUseCount: 0 },
    { id: 'item-stock-pot', name: 'Pastel Cooking Pot', emoji: '🍲', category: 'cookware', quantity: 2, zone: 'upper-right-cupboard', inUseCount: 0 },
    { id: 'item-baking-tray', name: 'Cake & Cookie Baking Tray', emoji: '🧁', category: 'baking', quantity: 2, zone: 'upper-right-cupboard', inUseCount: 0 },
    { id: 'item-baking-powder', name: 'Baking Powder & Vanilla', emoji: '✨', category: 'baking', quantity: 3, zone: 'upper-right-cupboard', inUseCount: 0 },
    { id: 'item-extra-spices', name: 'Whole Spices & Masala Box', emoji: '🌶️', category: 'spice', quantity: 3, zone: 'upper-right-cupboard', inUseCount: 0 },
    { id: 'item-extra-utensils', name: 'Silicone Spatula & Whisk Set', emoji: '🥄', category: 'utensil', quantity: 3, zone: 'upper-right-cupboard', inUseCount: 0 },

    // Lower Cabinets, Drawers, Plate Rack, Pot Rack & Spice Rack
    { id: 'item-chef-knife', name: 'Pastel Chef Knife', emoji: '🔪', category: 'utensil', quantity: 2, zone: 'utensil-drawer', inUseCount: 0 },
    { id: 'item-whisk', name: 'Wire Egg Whisk', emoji: '🥄', category: 'utensil', quantity: 2, zone: 'utensil-drawer', inUseCount: 0 },
    { id: 'item-peeler', name: 'Veggie Peeler & Grater', emoji: '🥕', category: 'utensil', quantity: 2, zone: 'utensil-drawer', inUseCount: 0 },
    { id: 'item-cutting-board', name: 'Maple Cutting Board', emoji: '🪵', category: 'utensil', quantity: 2, zone: 'lower-cabinets', inUseCount: 0 },
    { id: 'item-serving-platter', name: 'Heart Serving Plates', emoji: '🍽️', category: 'dishware', quantity: 4, zone: 'plate-rack', inUseCount: 0 },
    { id: 'item-tawa', name: 'Dosa & Chapati Tawa', emoji: '🫓', category: 'cookware', quantity: 2, zone: 'pot-pan-rack', inUseCount: 0 },
    { id: 'item-spice-jars', name: 'Everyday Spice Jars', emoji: '🧂', category: 'spice', quantity: 6, zone: 'spice-rack', inUseCount: 0 },
  ];
}
