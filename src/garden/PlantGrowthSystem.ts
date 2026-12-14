export type GrowthStage = 'seedling' | 'sprouting' | 'budding' | 'blooming';

export interface FlowerSpeciesDef {
  id: string;
  name: string;
  emoji: string;
  petalColor: string;
  accentColor: string;
  section: 'Rose Garden' | 'Meadow & Sun' | 'Pastel Perennials' | 'Blossom & Vine';
}

export const FLOWER_SPECIES: FlowerSpeciesDef[] = [
  { id: 'pink-rose', name: 'Pink Roses', emoji: '🌹', petalColor: '#FF9FCB', accentColor: '#FF6FAD', section: 'Rose Garden' },
  { id: 'white-rose', name: 'White Roses', emoji: '🤍', petalColor: '#FFFDF9', accentColor: '#FFE6F2', section: 'Rose Garden' },
  { id: 'red-rose', name: 'Red Roses', emoji: '🥀', petalColor: '#F43F5E', accentColor: '#FDA4AF', section: 'Rose Garden' },
  { id: 'pink-peony', name: 'Pink Peonies', emoji: '🌸', petalColor: '#FFB8DC', accentColor: '#FF85BD', section: 'Rose Garden' },
  { id: 'tulip', name: 'Pastel Tulips', emoji: '🌷', petalColor: '#FF85B3', accentColor: '#FDE047', section: 'Meadow & Sun' },
  { id: 'sunflower', name: 'Sunflowers', emoji: '🌻', petalColor: '#FACC15', accentColor: '#92400E', section: 'Meadow & Sun' },
  { id: 'daisy', name: 'White Daisies', emoji: '🌼', petalColor: '#FFFFFF', accentColor: '#FDE047', section: 'Meadow & Sun' },
  { id: 'lavender', name: 'French Lavender', emoji: '🪻', petalColor: '#B598F7', accentColor: '#E0D4FF', section: 'Pastel Perennials' },
  { id: 'hydrangea', name: 'Blue Hydrangeas', emoji: '💐', petalColor: '#75BDF5', accentColor: '#D9EEFF', section: 'Pastel Perennials' },
  { id: 'orchid', name: 'Royal Orchids', emoji: '🌺', petalColor: '#E879F9', accentColor: '#F5D0FE', section: 'Pastel Perennials' },
  { id: 'lily', name: 'Pearl Lilies', emoji: '🪷', petalColor: '#FFF8F5', accentColor: '#FF9FCB', section: 'Pastel Perennials' },
  { id: 'cherry-blossom', name: 'Cherry Blossoms', emoji: '🌸', petalColor: '#FFC4E0', accentColor: '#FFF0F7', section: 'Blossom & Vine' },
  { id: 'bougainvillea', name: 'Bougainvillea', emoji: '🌺', petalColor: '#EC4899', accentColor: '#F9A8D4', section: 'Blossom & Vine' },
  { id: 'jasmine', name: 'Star Jasmine', emoji: '✨', petalColor: '#FFFDF9', accentColor: '#BEF264', section: 'Blossom & Vine' },
  { id: 'babys-breath', name: "Baby's Breath", emoji: '☁️', petalColor: '#F8FAFC', accentColor: '#E2E8F0', section: 'Blossom & Vine' },
];

export interface EdibleCropDef {
  id: string;
  name: string;
  emoji: string;
  color: string;
  kitchenIngredientId: string;
  kitchenIngredientName: string;
}

export const EDIBLE_CROPS: EdibleCropDef[] = [
  { id: 'tomato', name: 'Cherry Tomatoes', emoji: '🍅', color: '#EF4444', kitchenIngredientId: 'tomato', kitchenIngredientName: 'Tomatoes' },
  { id: 'chilli', name: 'Green Chillies', emoji: '🌶️', color: '#22C55E', kitchenIngredientId: 'green-chilli', kitchenIngredientName: 'Green Chillies' },
  { id: 'mint', name: 'Fresh Mint', emoji: '🌿', color: '#34D399', kitchenIngredientId: 'mint', kitchenIngredientName: 'Fresh Mint' },
  { id: 'coriander', name: 'Garden Coriander', emoji: '🌱', color: '#4ADE80', kitchenIngredientId: 'coriander', kitchenIngredientName: 'Coriander' },
  { id: 'basil', name: 'Sweet Basil', emoji: '🍃', color: '#10B981', kitchenIngredientId: 'basil', kitchenIngredientName: 'Sweet Basil' },
  { id: 'curry-leaves', name: 'Curry Leaves', emoji: '🌿', color: '#16A34A', kitchenIngredientId: 'curry-leaves', kitchenIngredientName: 'Curry Leaves' },
  { id: 'spinach', name: 'Baby Spinach', emoji: '🥬', color: '#15803D', kitchenIngredientId: 'spinach', kitchenIngredientName: 'Spinach' },
  { id: 'lettuce', name: 'Crisp Lettuce', emoji: '🥗', color: '#86EFAC', kitchenIngredientId: 'lettuce', kitchenIngredientName: 'Lettuce' },
  { id: 'strawberry', name: 'Sweet Strawberries', emoji: '🍓', color: '#FB7185', kitchenIngredientId: 'strawberry', kitchenIngredientName: 'Strawberries' },
  { id: 'lemon', name: 'Sunny Lemons', emoji: '🍋', color: '#FACC15', kitchenIngredientId: 'lemon', kitchenIngredientName: 'Lemons' },
];

export type GreenhousePotStyle = 'terracotta' | 'pink-ceramic' | 'blue-ceramic' | 'lavender-ceramic' | 'cream-marble';

export interface GreenhousePlantDef {
  id: string;
  name: string;
  emoji: string;
  foliageColor: string;
}

export const GREENHOUSE_PLANTS: GreenhousePlantDef[] = [
  { id: 'monstera', name: 'Monstera Deliciosa', emoji: '🪴', foliageColor: '#34D399' },
  { id: 'money-plant', name: 'Golden Money Plant', emoji: '🌿', foliageColor: '#4ADE80' },
  { id: 'pothos', name: 'Trailing Pothos', emoji: '🍃', foliageColor: '#5CC99F' },
  { id: 'peace-lily', name: 'Peace Lily', emoji: '🤍', foliageColor: '#6EE7B7' },
  { id: 'snake-plant', name: 'Snake Plant', emoji: '🌵', foliageColor: '#10B981' },
  { id: 'zz-plant', name: 'Glossy ZZ Plant', emoji: '🌱', foliageColor: '#059669' },
  { id: 'fern', name: 'Boston Fern', emoji: '🌿', foliageColor: '#7CE0B8' },
  { id: 'succulent', name: 'Pastel Succulents', emoji: '🪴', foliageColor: '#86EFAC' },
  { id: 'cactus', name: 'Blossom Mini Cactus', emoji: '🌵', foliageColor: '#4ADE80' },
  { id: 'fiddle-fig', name: 'Fiddle-Leaf Fig', emoji: '🌳', foliageColor: '#16A34A' },
  { id: 'areca-palm', name: 'Areca Palm', emoji: '🌴', foliageColor: '#22C55E' },
];

export interface PlantedBedSlot {
  slotId: string;
  speciesId: string;
  growth: number; // 0..100
  watered: boolean;
  fertilized: boolean;
  hasWeeds: boolean;
  pruned: boolean;
}

export function getGrowthStage(growth: number): GrowthStage {
  if (growth >= 90) return 'blooming';
  if (growth >= 60) return 'budding';
  if (growth >= 30) return 'sprouting';
  return 'seedling';
}

export const DEFAULT_FLOWER_SLOTS: PlantedBedSlot[] = [
  { slotId: 'fl-1', speciesId: 'pink-rose', growth: 100, watered: true, fertilized: true, hasWeeds: false, pruned: true },
  { slotId: 'fl-2', speciesId: 'tulip', growth: 95, watered: true, fertilized: false, hasWeeds: false, pruned: false },
  { slotId: 'fl-3', speciesId: 'lavender', growth: 100, watered: true, fertilized: true, hasWeeds: false, pruned: true },
  { slotId: 'fl-4', speciesId: 'hydrangea', growth: 92, watered: true, fertilized: false, hasWeeds: false, pruned: false },
  { slotId: 'fl-5', speciesId: 'sunflower', growth: 85, watered: false, fertilized: false, hasWeeds: true, pruned: false },
  { slotId: 'fl-6', speciesId: 'pink-peony', growth: 100, watered: true, fertilized: true, hasWeeds: false, pruned: true },
  { slotId: 'fl-7', speciesId: 'orchid', growth: 75, watered: false, fertilized: false, hasWeeds: false, pruned: false },
  { slotId: 'fl-8', speciesId: 'cherry-blossom', growth: 100, watered: true, fertilized: true, hasWeeds: false, pruned: true },
];

export const DEFAULT_EDIBLE_SLOTS: PlantedBedSlot[] = [
  { slotId: 'ed-1', speciesId: 'strawberry', growth: 100, watered: true, fertilized: true, hasWeeds: false, pruned: true },
  { slotId: 'ed-2', speciesId: 'tomato', growth: 95, watered: true, fertilized: false, hasWeeds: false, pruned: false },
  { slotId: 'ed-3', speciesId: 'mint', growth: 100, watered: true, fertilized: true, hasWeeds: false, pruned: true },
  { slotId: 'ed-4', speciesId: 'basil', growth: 80, watered: false, fertilized: false, hasWeeds: false, pruned: false },
  { slotId: 'ed-5', speciesId: 'lemon', growth: 95, watered: true, fertilized: false, hasWeeds: false, pruned: false },
  { slotId: 'ed-6', speciesId: 'spinach', growth: 70, watered: false, fertilized: false, hasWeeds: true, pruned: false },
];
