import { CharacterAnimState } from '../character/characterTypes';
import { CharacterFacing } from '../types/apartment';

export type KitchenStationId =
  | 'refrigerator'
  | 'pantry'
  | 'sink'
  | 'cutting-board'
  | 'mixing-bowl'
  | 'stove'
  | 'oven'
  | 'microwave'
  | 'blender'
  | 'rice-cooker'
  | 'toaster'
  | 'coffee-machine'
  | 'water-dispenser'
  | 'dining-table'
  | 'recipe-book'
  | 'grocery-kiosk'
  | 'apron-hook';

export interface KitchenStationSpec {
  id: KitchenStationId;
  label: string;
  standX: number;
  standY: number;
  facing: CharacterFacing;
  animState: CharacterAnimState;
  statusText: string;
}

export const KITCHEN_STATIONS: Record<KitchenStationId, KitchenStationSpec> = {
  refrigerator: {
    id: 'refrigerator',
    label: 'Refrigerator & Freezer',
    standX: 255,
    standY: 664,
    facing: 'back',
    animState: 'INTERACTING',
    statusText: 'Checking fresh ingredients in the fridge 🧊',
  },
  pantry: {
    id: 'pantry',
    label: 'Pantry & Cabinets',
    standX: 386,
    standY: 664,
    facing: 'back',
    animState: 'INTERACTING',
    statusText: 'Organizing pantry grains & spices 🥫',
  },
  sink: {
    id: 'sink',
    label: 'Kitchen Sink',
    standX: 505,
    standY: 664,
    facing: 'back',
    animState: 'WASHING',
    statusText: 'Washing fresh veggies & dishes at sink 💧',
  },
  'cutting-board': {
    id: 'cutting-board',
    label: 'Cutting Board & Prep Counter',
    standX: 625,
    standY: 664,
    facing: 'back',
    animState: 'CHOPPING',
    statusText: 'Chopping & peeling ingredients 🔪',
  },
  'mixing-bowl': {
    id: 'mixing-bowl',
    label: 'Mixing Station',
    standX: 665,
    standY: 664,
    facing: 'back',
    animState: 'MIXING',
    statusText: 'Whisking & mixing ingredients 🥣',
  },
  stove: {
    id: 'stove',
    label: 'Pastel Cooking Stove',
    standX: 790,
    standY: 664,
    facing: 'back',
    animState: 'COOKING',
    statusText: 'Cooking & stirring at the stove 🍳',
  },
  oven: {
    id: 'oven',
    label: 'Baking Oven',
    standX: 790,
    standY: 668,
    facing: 'back',
    animState: 'COOKING',
    statusText: 'Baking warm treats in the oven 🧁',
  },
  microwave: {
    id: 'microwave',
    label: 'Microwave',
    standX: 938,
    standY: 664,
    facing: 'back',
    animState: 'INTERACTING',
    statusText: 'Heating food in the microwave ⏲️',
  },
  blender: {
    id: 'blender',
    label: 'Smoothie Blender',
    standX: 1030,
    standY: 664,
    facing: 'back',
    animState: 'MIXING',
    statusText: 'Blending fresh pastel smoothies 🍓',
  },
  'rice-cooker': {
    id: 'rice-cooker',
    label: 'Rice Cooker',
    standX: 1106,
    standY: 664,
    facing: 'back',
    animState: 'COOKING',
    statusText: 'Steaming rice & idli in rice cooker 🍚',
  },
  toaster: {
    id: 'toaster',
    label: 'Pastel Toaster',
    standX: 1178,
    standY: 664,
    facing: 'back',
    animState: 'INTERACTING',
    statusText: 'Toasting crisp sandwiches 🍞',
  },
  'coffee-machine': {
    id: 'coffee-machine',
    label: 'Espresso & Coffee Machine',
    standX: 1245,
    standY: 664,
    facing: 'back',
    animState: 'DRINKING',
    statusText: 'Brewing pastel cafe coffee ☕',
  },
  'water-dispenser': {
    id: 'water-dispenser',
    label: 'Water Dispenser',
    standX: 1278,
    standY: 726,
    facing: 'right',
    animState: 'DRINKING',
    statusText: 'Drinking chilled pure water 💧',
  },
  'dining-table': {
    id: 'dining-table',
    label: 'Kitchen Dining Table',
    standX: 440,
    standY: 722,
    facing: 'front',
    animState: 'EATING',
    statusText: 'Enjoying a homemade meal 🍽️',
  },
  'recipe-book': {
    id: 'recipe-book',
    label: 'Recipe Book Stand',
    standX: 988,
    standY: 722,
    facing: 'front',
    animState: 'INTERACTING',
    statusText: 'Browsing the Recipe Book 📖',
  },
  'grocery-kiosk': {
    id: 'grocery-kiosk',
    label: 'Grocery Market Tablet',
    standX: 1134,
    standY: 722,
    facing: 'front',
    animState: 'INTERACTING',
    statusText: 'Restocking fresh groceries 🛒',
  },
  'apron-hook': {
    id: 'apron-hook',
    label: 'Chef Apron Hook',
    standX: 180,
    standY: 670,
    facing: 'back',
    animState: 'CELEBRATING',
    statusText: 'Putting on cute pastel chef apron 👩‍🍳',
  },
};
