export type IngredientCategory =
  | 'Vegetables'
  | 'Fruits'
  | 'Dairy'
  | 'Protein'
  | 'Grains'
  | 'Other';

export type StorageLocation = 'fridge' | 'freezer' | 'pantry';

export type RecipeCategory =
  | 'Breakfast'
  | 'Indian Food'
  | 'Lunch & Dinner'
  | 'Snacks'
  | 'Desserts';

export type ApplianceType =
  | 'stove'
  | 'oven'
  | 'microwave'
  | 'blender'
  | 'rice-cooker'
  | 'toaster'
  | 'counter';

export type HeatLevel = 'low' | 'medium' | 'high';

export type FoodVisualStage =
  | 'raw'
  | 'washed'
  | 'chopped'
  | 'mixed'
  | 'cooking'
  | 'plated'
  | 'burnt';

export type DishShape =
  | 'pancakes'
  | 'omelette'
  | 'toast'
  | 'sandwich'
  | 'bowl'
  | 'smoothie'
  | 'idli'
  | 'dosa'
  | 'curry'
  | 'rice'
  | 'flatbread'
  | 'pasta'
  | 'salad'
  | 'fries'
  | 'popcorn'
  | 'cake'
  | 'cupcake'
  | 'cookies'
  | 'icecream'
  | 'brownie';

export interface IngredientItem {
  id: string;
  name: string;
  category: IngredientCategory;
  storage: StorageLocation;
  unit: string;
  color: string;
  accent: string;
  emoji: string;
  needsWashing: boolean;
  needsChopping: boolean;
  shelfLifeDays: number;
  isCustom?: boolean;
}

export interface InventoryEntry {
  ingredientId: string;
  quantity: number;
  /** Days remaining before expiry; 0 means expired */
  daysLeft: number;
}

export interface RecipeIngredientReq {
  ingredientId: string;
  quantity: number;
}

export interface KitchenRecipe {
  id: string;
  name: string;
  category: RecipeCategory;
  description: string;
  ingredients: RecipeIngredientReq[];
  prepTimeMin: number;
  cookTimeSec: number;
  appliance: ApplianceType;
  idealHeat: HeatLevel;
  idealOvenTemp?: number;
  servings: number;
  dishShape: DishShape;
  foodColor: string;
  accentColor: string;
  prepSteps: string[];
  cookSteps: string[];
  isCustom?: boolean;
}

export const INGREDIENT_CATEGORIES: IngredientCategory[] = [
  'Vegetables',
  'Fruits',
  'Dairy',
  'Protein',
  'Grains',
  'Other',
];

export const RECIPE_CATEGORIES: RecipeCategory[] = [
  'Breakfast',
  'Indian Food',
  'Lunch & Dinner',
  'Snacks',
  'Desserts',
];

export const BASE_INGREDIENTS: IngredientItem[] = [
  // VEGETABLES (7)
  { id: 'tomatoes', name: 'Tomatoes', category: 'Vegetables', storage: 'fridge', unit: 'pcs', color: '#FF6B7A', accent: '#6BD490', emoji: '🍅', needsWashing: true, needsChopping: true, shelfLifeDays: 6 },
  { id: 'onions', name: 'Onions', category: 'Vegetables', storage: 'fridge', unit: 'pcs', color: '#E8B4D8', accent: '#FFF3E6', emoji: '🧅', needsWashing: true, needsChopping: true, shelfLifeDays: 12 },
  { id: 'potatoes', name: 'Potatoes', category: 'Vegetables', storage: 'fridge', unit: 'pcs', color: '#E8C594', accent: '#C69C6D', emoji: '🥔', needsWashing: true, needsChopping: true, shelfLifeDays: 14 },
  { id: 'carrots', name: 'Carrots', category: 'Vegetables', storage: 'fridge', unit: 'pcs', color: '#FF9E64', accent: '#6BD490', emoji: '🥕', needsWashing: true, needsChopping: true, shelfLifeDays: 10 },
  { id: 'spinach', name: 'Spinach', category: 'Vegetables', storage: 'fridge', unit: 'bunch', color: '#6BD490', accent: '#3FA86B', emoji: '🥬', needsWashing: true, needsChopping: true, shelfLifeDays: 4 },
  { id: 'broccoli', name: 'Broccoli', category: 'Vegetables', storage: 'fridge', unit: 'head', color: '#58C482', accent: '#38965E', emoji: '🥦', needsWashing: true, needsChopping: true, shelfLifeDays: 5 },
  { id: 'capsicum', name: 'Capsicum', category: 'Vegetables', storage: 'fridge', unit: 'pcs', color: '#FFD166', accent: '#6BD490', emoji: '🫑', needsWashing: true, needsChopping: true, shelfLifeDays: 7 },

  // FRUITS (5)
  { id: 'apples', name: 'Apples', category: 'Fruits', storage: 'fridge', unit: 'pcs', color: '#FF6FAD', accent: '#FFE6F2', emoji: '🍎', needsWashing: true, needsChopping: true, shelfLifeDays: 10 },
  { id: 'bananas', name: 'Bananas', category: 'Fruits', storage: 'fridge', unit: 'pcs', color: '#FFE066', accent: '#F2B84B', emoji: '🍌', needsWashing: false, needsChopping: true, shelfLifeDays: 5 },
  { id: 'oranges', name: 'Oranges', category: 'Fruits', storage: 'fridge', unit: 'pcs', color: '#FFA94D', accent: '#FFD8A8', emoji: '🍊', needsWashing: true, needsChopping: true, shelfLifeDays: 9 },
  { id: 'strawberries', name: 'Strawberries', category: 'Fruits', storage: 'fridge', unit: 'pack', color: '#FF5D8F', accent: '#6BD490', emoji: '🍓', needsWashing: true, needsChopping: true, shelfLifeDays: 4 },
  { id: 'grapes', name: 'Grapes', category: 'Fruits', storage: 'fridge', unit: 'bunch', color: '#B392F0', accent: '#8E6DE0', emoji: '🍇', needsWashing: true, needsChopping: false, shelfLifeDays: 6 },

  // DAIRY (5)
  { id: 'milk', name: 'Milk', category: 'Dairy', storage: 'fridge', unit: 'cup', color: '#FFF8F5', accent: '#A8D8FF', emoji: '🥛', needsWashing: false, needsChopping: false, shelfLifeDays: 5 },
  { id: 'cheese', name: 'Cheese', category: 'Dairy', storage: 'fridge', unit: 'block', color: '#FFE07D', accent: '#F7B94B', emoji: '🧀', needsWashing: false, needsChopping: true, shelfLifeDays: 12 },
  { id: 'butter', name: 'Butter', category: 'Dairy', storage: 'fridge', unit: 'tbsp', color: '#FFF0A8', accent: '#FFD166', emoji: '🧈', needsWashing: false, needsChopping: false, shelfLifeDays: 15 },
  { id: 'yogurt', name: 'Yogurt', category: 'Dairy', storage: 'fridge', unit: 'cup', color: '#FFF5FA', accent: '#FF9FCB', emoji: '🥣', needsWashing: false, needsChopping: false, shelfLifeDays: 7 },
  { id: 'paneer', name: 'Paneer', category: 'Dairy', storage: 'fridge', unit: 'block', color: '#FFF9F0', accent: '#E8D9C5', emoji: '🧈', needsWashing: false, needsChopping: true, shelfLifeDays: 5 },

  // PROTEIN (4)
  { id: 'eggs', name: 'Eggs', category: 'Protein', storage: 'fridge', unit: 'pcs', color: '#FFF2DC', accent: '#FFB84D', emoji: '🥚', needsWashing: false, needsChopping: false, shelfLifeDays: 12 },
  { id: 'chicken', name: 'Chicken', category: 'Protein', storage: 'freezer', unit: 'pack', color: '#FFC2B4', accent: '#F29580', emoji: '🍗', needsWashing: true, needsChopping: true, shelfLifeDays: 14 },
  { id: 'fish', name: 'Fish', category: 'Protein', storage: 'freezer', unit: 'fillet', color: '#A8D8FF', accent: '#75BDF5', emoji: '🐟', needsWashing: true, needsChopping: true, shelfLifeDays: 10 },
  { id: 'tofu', name: 'Tofu', category: 'Protein', storage: 'fridge', unit: 'block', color: '#FFF6EB', accent: '#DFD0BE', emoji: '🧊', needsWashing: false, needsChopping: true, shelfLifeDays: 7 },

  // GRAINS & PANTRY STAPLES (8)
  { id: 'rice', name: 'Rice', category: 'Grains', storage: 'pantry', unit: 'cup', color: '#FFFDF7', accent: '#D9EEFF', emoji: '🍚', needsWashing: true, needsChopping: false, shelfLifeDays: 60 },
  { id: 'bread', name: 'Bread', category: 'Grains', storage: 'pantry', unit: 'slice', color: '#F5CBA7', accent: '#D49A6A', emoji: '🍞', needsWashing: false, needsChopping: false, shelfLifeDays: 6 },
  { id: 'pasta', name: 'Pasta', category: 'Grains', storage: 'pantry', unit: 'cup', color: '#FFE599', accent: '#F0C05A', emoji: '🍝', needsWashing: false, needsChopping: false, shelfLifeDays: 90 },
  { id: 'oats', name: 'Oats', category: 'Grains', storage: 'pantry', unit: 'cup', color: '#EFE2CE', accent: '#CBB69A', emoji: '🌾', needsWashing: false, needsChopping: false, shelfLifeDays: 90 },
  { id: 'flour', name: 'Flour', category: 'Grains', storage: 'pantry', unit: 'cup', color: '#FFF9F5', accent: '#E8D5E8', emoji: '🌾', needsWashing: false, needsChopping: false, shelfLifeDays: 90 },
  { id: 'wheat-flour', name: 'Wheat Flour', category: 'Grains', storage: 'pantry', unit: 'cup', color: '#F3DFC8', accent: '#D9B996', emoji: '🌾', needsWashing: false, needsChopping: false, shelfLifeDays: 90 },
  { id: 'lentils', name: 'Lentils (Dal)', category: 'Grains', storage: 'pantry', unit: 'cup', color: '#F5C451', accent: '#D99B26', emoji: '🫘', needsWashing: true, needsChopping: false, shelfLifeDays: 120 },
  { id: 'maggi-noodles', name: 'Maggi Noodles', category: 'Grains', storage: 'pantry', unit: 'pack', color: '#FFE066', accent: '#FF6B7A', emoji: '🍜', needsWashing: false, needsChopping: false, shelfLifeDays: 120 },

  // OTHER ESSENTIALS (7)
  { id: 'salt', name: 'Salt', category: 'Other', storage: 'pantry', unit: 'pinch', color: '#FFFFFF', accent: '#D9EEFF', emoji: '🧂', needsWashing: false, needsChopping: false, shelfLifeDays: 180 },
  { id: 'pepper', name: 'Black Pepper', category: 'Other', storage: 'pantry', unit: 'tsp', color: '#4A4E69', accent: '#9A8C98', emoji: '🫙', needsWashing: false, needsChopping: false, shelfLifeDays: 180 },
  { id: 'sugar', name: 'Sugar', category: 'Other', storage: 'pantry', unit: 'tbsp', color: '#FFEBF3', accent: '#FF9FCB', emoji: '🍬', needsWashing: false, needsChopping: false, shelfLifeDays: 180 },
  { id: 'oil', name: 'Cooking Oil', category: 'Other', storage: 'pantry', unit: 'tbsp', color: '#FFE066', accent: '#F2B84B', emoji: '🫗', needsWashing: false, needsChopping: false, shelfLifeDays: 120 },
  { id: 'spices', name: 'Spices', category: 'Other', storage: 'pantry', unit: 'tsp', color: '#FF8552', accent: '#D94F30', emoji: '🌶️', needsWashing: false, needsChopping: false, shelfLifeDays: 120 },
  { id: 'sauces', name: 'Sauces', category: 'Other', storage: 'pantry', unit: 'tbsp', color: '#FF6B7A', accent: '#C94452', emoji: '🥫', needsWashing: false, needsChopping: false, shelfLifeDays: 60 },
  { id: 'chocolate', name: 'Chocolate / Cocoa', category: 'Other', storage: 'pantry', unit: 'bar', color: '#6E473B', accent: '#FF9FCB', emoji: '🍫', needsWashing: false, needsChopping: true, shelfLifeDays: 120 },
];

export function createStarterInventory(): Record<string, InventoryEntry> {
  const map: Record<string, InventoryEntry> = {};
  for (const item of BASE_INGREDIENTS) {
    // Stock a generous realistic starter kitchen so Sriya can cook immediately!
    const starterQty =
      item.storage === 'pantry'
        ? 10
        : item.id === 'eggs'
        ? 8
        : item.category === 'Protein'
        ? 5
        : 6;
    map[item.id] = {
      ingredientId: item.id,
      quantity: starterQty,
      daysLeft: item.shelfLifeDays,
    };
  }
  return map;
}

export const BASE_RECIPES: KitchenRecipe[] = [
  // ================= BREAKFAST (6) =================
  {
    id: 'pancakes',
    name: 'Fluffy Pancakes',
    category: 'Breakfast',
    description: 'Golden pastel breakfast stack drizzled with sweet glaze and berries.',
    ingredients: [
      { ingredientId: 'flour', quantity: 1 },
      { ingredientId: 'milk', quantity: 1 },
      { ingredientId: 'eggs', quantity: 1 },
      { ingredientId: 'butter', quantity: 1 },
      { ingredientId: 'sugar', quantity: 1 },
    ],
    prepTimeMin: 6,
    cookTimeSec: 12,
    appliance: 'stove',
    idealHeat: 'medium',
    servings: 2,
    dishShape: 'pancakes',
    foodColor: '#F5C17A',
    accentColor: '#FF6FAD',
    prepSteps: ['Whisk flour, milk, egg, and sugar into smooth batter.'],
    cookSteps: ['Melt butter in pan on MEDIUM heat and flip golden pancakes.'],
  },
  {
    id: 'omelette',
    name: 'Veggie Cheese Omelette',
    category: 'Breakfast',
    description: 'Fluffy folded eggs filled with diced tomatoes, onions, and melted cheese.',
    ingredients: [
      { ingredientId: 'eggs', quantity: 2 },
      { ingredientId: 'tomatoes', quantity: 1 },
      { ingredientId: 'onions', quantity: 1 },
      { ingredientId: 'cheese', quantity: 1 },
      { ingredientId: 'butter', quantity: 1 },
    ],
    prepTimeMin: 5,
    cookTimeSec: 10,
    appliance: 'stove',
    idealHeat: 'medium',
    servings: 1,
    dishShape: 'omelette',
    foodColor: '#FFE066',
    accentColor: '#FF6B7A',
    prepSteps: ['Wash and chop tomatoes & onions, then whisk with eggs.'],
    cookSteps: ['Cook in buttered pan on MEDIUM heat until set, fold with cheese.'],
  },
  {
    id: 'french-toast',
    name: 'Berry French Toast',
    category: 'Breakfast',
    description: 'Custard-soaked brioche slices seared golden with strawberries.',
    ingredients: [
      { ingredientId: 'bread', quantity: 2 },
      { ingredientId: 'eggs', quantity: 1 },
      { ingredientId: 'milk', quantity: 1 },
      { ingredientId: 'butter', quantity: 1 },
      { ingredientId: 'strawberries', quantity: 1 },
    ],
    prepTimeMin: 5,
    cookTimeSec: 10,
    appliance: 'stove',
    idealHeat: 'medium',
    servings: 2,
    dishShape: 'toast',
    foodColor: '#E8A866',
    accentColor: '#FF5D8F',
    prepSteps: ['Wash strawberries and whisk milk-egg custard dip for bread.'],
    cookSteps: ['Pan-sear soaked bread in butter on MEDIUM heat until caramelized.'],
  },
  {
    id: 'breakfast-sandwich',
    name: 'Breakfast Egg Sandwich',
    category: 'Breakfast',
    description: 'Toasted sandwich layered with egg, cheese, and crisp veggies.',
    ingredients: [
      { ingredientId: 'bread', quantity: 2 },
      { ingredientId: 'eggs', quantity: 1 },
      { ingredientId: 'cheese', quantity: 1 },
      { ingredientId: 'tomatoes', quantity: 1 },
    ],
    prepTimeMin: 4,
    cookTimeSec: 9,
    appliance: 'toaster',
    idealHeat: 'medium',
    servings: 1,
    dishShape: 'sandwich',
    foodColor: '#F2C088',
    accentColor: '#FFE066',
    prepSteps: ['Wash & slice tomatoes, assemble bread with cheese and egg.'],
    cookSteps: ['Toast in the pastel toaster until crisp and melty.'],
  },
  {
    id: 'oatmeal',
    name: 'Berry Banana Oatmeal',
    category: 'Breakfast',
    description: 'Warm creamy milk oats topped with sliced banana and berries.',
    ingredients: [
      { ingredientId: 'oats', quantity: 1 },
      { ingredientId: 'milk', quantity: 1 },
      { ingredientId: 'bananas', quantity: 1 },
      { ingredientId: 'strawberries', quantity: 1 },
      { ingredientId: 'sugar', quantity: 1 },
    ],
    prepTimeMin: 4,
    cookTimeSec: 10,
    appliance: 'stove',
    idealHeat: 'low',
    servings: 1,
    dishShape: 'bowl',
    foodColor: '#F3DFC1',
    accentColor: '#FF5D8F',
    prepSteps: ['Wash strawberries, slice bananas, combine oats and milk.'],
    cookSteps: ['Simmer gently on LOW heat so milk does not scorch.'],
  },
  {
    id: 'smoothies',
    name: 'Pastel Fruit Smoothie',
    category: 'Breakfast',
    description: 'Chilled strawberry-banana yogurt smoothie whipped to perfection.',
    ingredients: [
      { ingredientId: 'strawberries', quantity: 1 },
      { ingredientId: 'bananas', quantity: 1 },
      { ingredientId: 'yogurt', quantity: 1 },
      { ingredientId: 'milk', quantity: 1 },
    ],
    prepTimeMin: 3,
    cookTimeSec: 8,
    appliance: 'blender',
    idealHeat: 'medium',
    servings: 2,
    dishShape: 'smoothie',
    foodColor: '#FF9FCB',
    accentColor: '#FFF8F5',
    prepSteps: ['Wash strawberries, slice fruit, add yogurt & milk to blender jar.'],
    cookSteps: ['Close blender lid securely and blend until silky smooth.'],
  },

  // ================= INDIAN FOOD (9) =================
  {
    id: 'idli',
    name: 'Soft Steamed Idli',
    category: 'Indian Food',
    description: 'Pillow-soft steamed rice cakes served with spiced chutney.',
    ingredients: [
      { ingredientId: 'rice', quantity: 2 },
      { ingredientId: 'salt', quantity: 1 },
      { ingredientId: 'oil', quantity: 1 },
      { ingredientId: 'spices', quantity: 1 },
    ],
    prepTimeMin: 8,
    cookTimeSec: 12,
    appliance: 'rice-cooker',
    idealHeat: 'medium',
    servings: 3,
    dishShape: 'idli',
    foodColor: '#FFFDF7',
    accentColor: '#6BD490',
    prepSteps: ['Wash rice, mix fermented batter with salt, grease idli moulds.'],
    cookSteps: ['Steam inside rice cooker steamer until fluffy and springy.'],
  },
  {
    id: 'dosa',
    name: 'Crispy Masala Dosa',
    category: 'Indian Food',
    description: 'Golden crisp rice crepe stuffed with spiced potato masala.',
    ingredients: [
      { ingredientId: 'rice', quantity: 1 },
      { ingredientId: 'potatoes', quantity: 2 },
      { ingredientId: 'onions', quantity: 1 },
      { ingredientId: 'oil', quantity: 1 },
      { ingredientId: 'spices', quantity: 1 },
    ],
    prepTimeMin: 10,
    cookTimeSec: 13,
    appliance: 'stove',
    idealHeat: 'medium',
    servings: 2,
    dishShape: 'dosa',
    foodColor: '#E8A855',
    accentColor: '#FFD166',
    prepSteps: ['Wash & chop potatoes and onions; prepare smooth rice batter.'],
    cookSteps: ['Spread batter thin on MEDIUM heat tawa and fold potato masala.'],
  },
  {
    id: 'upma',
    name: 'Veggie Rava Upma',
    category: 'Indian Food',
    description: 'Aromatic roasted grain breakfast tempered with carrots and spices.',
    ingredients: [
      { ingredientId: 'oats', quantity: 1 },
      { ingredientId: 'onions', quantity: 1 },
      { ingredientId: 'carrots', quantity: 1 },
      { ingredientId: 'oil', quantity: 1 },
      { ingredientId: 'spices', quantity: 1 },
    ],
    prepTimeMin: 6,
    cookTimeSec: 11,
    appliance: 'stove',
    idealHeat: 'medium',
    servings: 2,
    dishShape: 'bowl',
    foodColor: '#F5DFB0',
    accentColor: '#FF9E64',
    prepSteps: ['Wash and finely dice onions and carrots; measure spices.'],
    cookSteps: ['Saute aromatics on MEDIUM heat, stir grains & water until fluffy.'],
  },
  {
    id: 'poha',
    name: 'Kanda Batata Poha',
    category: 'Indian Food',
    description: 'Light golden flattened rice tossed with onions, potatoes, and spices.',
    ingredients: [
      { ingredientId: 'rice', quantity: 1 },
      { ingredientId: 'onions', quantity: 1 },
      { ingredientId: 'potatoes', quantity: 1 },
      { ingredientId: 'oil', quantity: 1 },
      { ingredientId: 'spices', quantity: 1 },
    ],
    prepTimeMin: 6,
    cookTimeSec: 10,
    appliance: 'stove',
    idealHeat: 'medium',
    servings: 2,
    dishShape: 'rice',
    foodColor: '#FFE066',
    accentColor: '#6BD490',
    prepSteps: ['Rinse rice flakes, wash & dice onions and potatoes.'],
    cookSteps: ['Temper spices on MEDIUM heat, toss veggies and rice gently.'],
  },
  {
    id: 'veg-pulao',
    name: 'Vegetable Pulao',
    category: 'Indian Food',
    description: 'Fragrant spiced basmati rice cooked with carrots, capsicum, and potatoes.',
    ingredients: [
      { ingredientId: 'rice', quantity: 2 },
      { ingredientId: 'carrots', quantity: 1 },
      { ingredientId: 'capsicum', quantity: 1 },
      { ingredientId: 'onions', quantity: 1 },
      { ingredientId: 'spices', quantity: 1 },
    ],
    prepTimeMin: 9,
    cookTimeSec: 14,
    appliance: 'rice-cooker',
    idealHeat: 'medium',
    servings: 3,
    dishShape: 'rice',
    foodColor: '#FFF0C2',
    accentColor: '#FF9E64',
    prepSteps: ['Wash rice & vegetables, chop carrots, capsicum, and onions.'],
    cookSteps: ['Combine rice, veggies, spices, and water in rice cooker until done.'],
  },
  {
    id: 'paneer-curry',
    name: 'Paneer Butter Masala',
    category: 'Indian Food',
    description: 'Velvety tomato-butter gravy simmered with soft paneer cubes.',
    ingredients: [
      { ingredientId: 'paneer', quantity: 1 },
      { ingredientId: 'tomatoes', quantity: 2 },
      { ingredientId: 'onions', quantity: 1 },
      { ingredientId: 'butter', quantity: 1 },
      { ingredientId: 'spices', quantity: 1 },
    ],
    prepTimeMin: 10,
    cookTimeSec: 14,
    appliance: 'stove',
    idealHeat: 'low',
    servings: 2,
    dishShape: 'curry',
    foodColor: '#FF8552',
    accentColor: '#FFF9F0',
    prepSteps: ['Wash & chop tomatoes/onions, cube paneer, blend spice base.'],
    cookSteps: ['Simmer rich gravy slowly on LOW heat with butter and paneer.'],
  },
  {
    id: 'dal',
    name: 'Homestyle Dal Rice',
    category: 'Indian Food',
    description: 'Comforting spiced lentil curry poured over fluffy steamed rice with butter tadka.',
    ingredients: [
      { ingredientId: 'lentils', quantity: 1 },
      { ingredientId: 'rice', quantity: 1 },
      { ingredientId: 'tomatoes', quantity: 1 },
      { ingredientId: 'onions', quantity: 1 },
      { ingredientId: 'butter', quantity: 1 },
      { ingredientId: 'spices', quantity: 1 },
    ],
    prepTimeMin: 7,
    cookTimeSec: 13,
    appliance: 'stove',
    idealHeat: 'low',
    servings: 2,
    dishShape: 'curry',
    foodColor: '#F5C451',
    accentColor: '#FF6B7A',
    prepSteps: ['Wash lentils, rice, onions & tomatoes; dice aromatics and season with spices.'],
    cookSteps: ['Simmer dal gently on LOW heat, finish with butter tadka, and serve with rice.'],
  },
  {
    id: 'chapati',
    name: 'Warm Soft Chapati',
    category: 'Indian Food',
    description: 'Hand-rolled whole wheat flatbread puffed warm off the tawa.',
    ingredients: [
      { ingredientId: 'wheat-flour', quantity: 2 },
      { ingredientId: 'salt', quantity: 1 },
      { ingredientId: 'butter', quantity: 1 },
    ],
    prepTimeMin: 6,
    cookTimeSec: 10,
    appliance: 'stove',
    idealHeat: 'high',
    servings: 3,
    dishShape: 'flatbread',
    foodColor: '#EBC691',
    accentColor: '#B8844A',
    prepSteps: ['Knead wheat flour and salt with water into soft dough and roll flat.'],
    cookSteps: ['Cook quickly on HIGH heat tawa until puffed, brush with butter.'],
  },
  {
    id: 'plain-dosa',
    name: 'Crispy Golden Dosa',
    category: 'Indian Food',
    description: 'Thin crisp South Indian fermented rice crepe drizzled with warm butter.',
    ingredients: [
      { ingredientId: 'rice', quantity: 1 },
      { ingredientId: 'lentils', quantity: 1 },
      { ingredientId: 'oil', quantity: 1 },
      { ingredientId: 'salt', quantity: 1 },
    ],
    prepTimeMin: 6,
    cookTimeSec: 10,
    appliance: 'stove',
    idealHeat: 'medium',
    servings: 2,
    dishShape: 'dosa',
    foodColor: '#E8B25D',
    accentColor: '#FFF8F5',
    prepSteps: ['Wash rice & lentils, whisk smooth dosa batter with a pinch of salt.'],
    cookSteps: ['Spread thin circle on MEDIUM heat tawa with oil until lacy and crisp.'],
  },
  {
    id: 'pongal',
    name: 'Ven Pongal',
    category: 'Indian Food',
    description: 'Comforting South Indian rice and lentil porridge tempered with black pepper & butter.',
    ingredients: [
      { ingredientId: 'rice', quantity: 1 },
      { ingredientId: 'lentils', quantity: 1 },
      { ingredientId: 'butter', quantity: 1 },
      { ingredientId: 'pepper', quantity: 1 },
      { ingredientId: 'salt', quantity: 1 },
    ],
    prepTimeMin: 6,
    cookTimeSec: 13,
    appliance: 'rice-cooker',
    idealHeat: 'low',
    servings: 2,
    dishShape: 'bowl',
    foodColor: '#FFF2C6',
    accentColor: '#4A4E69',
    prepSteps: ['Wash rice and lentils thoroughly; crush black pepper and measure butter.'],
    cookSteps: ['Steam rice & lentils in rice cooker until creamy, swirl with pepper-butter tadka.'],
  },
  {
    id: 'pesarattu',
    name: 'Crispy Green Pesarattu',
    category: 'Indian Food',
    description: 'Savory protein-rich Andhra lentil dosa topped with finely chopped onions.',
    ingredients: [
      { ingredientId: 'lentils', quantity: 2 },
      { ingredientId: 'onions', quantity: 1 },
      { ingredientId: 'oil', quantity: 1 },
      { ingredientId: 'spices', quantity: 1 },
      { ingredientId: 'salt', quantity: 1 },
    ],
    prepTimeMin: 7,
    cookTimeSec: 11,
    appliance: 'stove',
    idealHeat: 'medium',
    servings: 2,
    dishShape: 'dosa',
    foodColor: '#7CC68D',
    accentColor: '#E8B4D8',
    prepSteps: ['Wash lentils & onions, dice onions finely, whisk spiced lentil batter.'],
    cookSteps: ['Spread batter on MEDIUM heat tawa, scatter onions, crisp with oil.'],
  },
  {
    id: 'aloo-paratha',
    name: 'Stuffed Aloo Paratha',
    category: 'Indian Food',
    description: 'Flaky whole wheat flatbread stuffed with spiced mashed potatoes and topped with butter.',
    ingredients: [
      { ingredientId: 'wheat-flour', quantity: 2 },
      { ingredientId: 'potatoes', quantity: 2 },
      { ingredientId: 'onions', quantity: 1 },
      { ingredientId: 'butter', quantity: 1 },
      { ingredientId: 'spices', quantity: 1 },
    ],
    prepTimeMin: 9,
    cookTimeSec: 12,
    appliance: 'stove',
    idealHeat: 'medium',
    servings: 2,
    dishShape: 'flatbread',
    foodColor: '#E5B474',
    accentColor: '#FFF0A8',
    prepSteps: ['Wash & chop potatoes and onions, knead wheat dough, mix spiced potato filling.'],
    cookSteps: ['Roll stuffed paratha and roast on MEDIUM heat tawa with butter on both sides.'],
  },
  {
    id: 'curd-rice',
    name: 'South Indian Curd Rice',
    category: 'Lunch & Dinner',
    description: 'Cooling creamy yogurt rice finished with a light savory spice tempering.',
    ingredients: [
      { ingredientId: 'rice', quantity: 2 },
      { ingredientId: 'yogurt', quantity: 2 },
      { ingredientId: 'milk', quantity: 1 },
      { ingredientId: 'carrots', quantity: 1 },
      { ingredientId: 'salt', quantity: 1 },
    ],
    prepTimeMin: 5,
    cookTimeSec: 9,
    appliance: 'rice-cooker',
    idealHeat: 'low',
    servings: 2,
    dishShape: 'rice',
    foodColor: '#FFFDF7',
    accentColor: '#FF9E64',
    prepSteps: ['Wash rice & grate fresh carrot; whisk smooth yogurt with milk and salt.'],
    cookSteps: ['Cook soft rice in rice cooker, fold in creamy curd and grated carrots.'],
  },
  {
    id: 'veg-biryani',
    name: 'Royal Vegetable Biryani',
    category: 'Indian Food',
    description: 'Layered aromatic rice dum-cooked with spiced veggies and yogurt.',
    ingredients: [
      { ingredientId: 'rice', quantity: 2 },
      { ingredientId: 'potatoes', quantity: 1 },
      { ingredientId: 'carrots', quantity: 1 },
      { ingredientId: 'yogurt', quantity: 1 },
      { ingredientId: 'spices', quantity: 2 },
    ],
    prepTimeMin: 12,
    cookTimeSec: 16,
    appliance: 'rice-cooker',
    idealHeat: 'low',
    servings: 4,
    dishShape: 'rice',
    foodColor: '#F5C96B',
    accentColor: '#FF8552',
    prepSteps: ['Wash rice & veggies, chop potatoes/carrots, marinate in spiced yogurt.'],
    cookSteps: ['Layer rice and marinated vegetables in rice cooker for dum steam.'],
  },

  // ================= LUNCH & DINNER (6) =================
  {
    id: 'fried-rice',
    name: 'Wok Fried Rice',
    category: 'Lunch & Dinner',
    description: 'Smoky stir-fried rice tossed with capsicum, carrots, egg, and sauces.',
    ingredients: [
      { ingredientId: 'rice', quantity: 2 },
      { ingredientId: 'carrots', quantity: 1 },
      { ingredientId: 'capsicum', quantity: 1 },
      { ingredientId: 'eggs', quantity: 1 },
      { ingredientId: 'sauces', quantity: 1 },
    ],
    prepTimeMin: 8,
    cookTimeSec: 11,
    appliance: 'stove',
    idealHeat: 'high',
    servings: 2,
    dishShape: 'rice',
    foodColor: '#EBC888',
    accentColor: '#6BD490',
    prepSteps: ['Wash & finely dice carrots and capsicum; beat egg and measure sauce.'],
    cookSteps: ['Stir-fry rapidly on HIGH heat so rice stays fluffy and crisp.'],
  },
  {
    id: 'pasta',
    name: 'Creamy Pink Sauce Pasta',
    category: 'Lunch & Dinner',
    description: 'Al dente pasta coated in rosy tomato-cheese cream sauce.',
    ingredients: [
      { ingredientId: 'pasta', quantity: 2 },
      { ingredientId: 'tomatoes', quantity: 2 },
      { ingredientId: 'cheese', quantity: 1 },
      { ingredientId: 'milk', quantity: 1 },
      { ingredientId: 'spices', quantity: 1 },
    ],
    prepTimeMin: 8,
    cookTimeSec: 13,
    appliance: 'stove',
    idealHeat: 'medium',
    servings: 2,
    dishShape: 'pasta',
    foodColor: '#FF9E9E',
    accentColor: '#FFE07D',
    prepSteps: ['Wash & chop tomatoes, grate cheese, prep pasta & pink sauce.'],
    cookSteps: ['Boil pasta and fold into rosy sauce on MEDIUM heat.'],
  },
  {
    id: 'veg-noodles',
    name: 'Hakka Vegetable Noodles',
    category: 'Lunch & Dinner',
    description: 'Savory stir-fried noodles loaded with broccoli, carrots, and capsicum.',
    ingredients: [
      { ingredientId: 'pasta', quantity: 2 },
      { ingredientId: 'broccoli', quantity: 1 },
      { ingredientId: 'carrots', quantity: 1 },
      { ingredientId: 'capsicum', quantity: 1 },
      { ingredientId: 'sauces', quantity: 1 },
    ],
    prepTimeMin: 8,
    cookTimeSec: 11,
    appliance: 'stove',
    idealHeat: 'high',
    servings: 2,
    dishShape: 'pasta',
    foodColor: '#F5D284',
    accentColor: '#58C482',
    prepSteps: ['Wash & julienne broccoli, carrots, and capsicum.'],
    cookSteps: ['Toss noodles and crunchy vegetables on HIGH heat with sauces.'],
  },
  {
    id: 'rice-bowls',
    name: 'Teriyaki Tofu Rice Bowl',
    category: 'Lunch & Dinner',
    description: 'Steamed rice bowl topped with glazed tofu, broccoli, and spinach.',
    ingredients: [
      { ingredientId: 'rice', quantity: 2 },
      { ingredientId: 'tofu', quantity: 1 },
      { ingredientId: 'broccoli', quantity: 1 },
      { ingredientId: 'spinach', quantity: 1 },
      { ingredientId: 'sauces', quantity: 1 },
    ],
    prepTimeMin: 8,
    cookTimeSec: 12,
    appliance: 'rice-cooker',
    idealHeat: 'medium',
    servings: 2,
    dishShape: 'bowl',
    foodColor: '#FFF6EB',
    accentColor: '#58C482',
    prepSteps: ['Wash greens & rice, cube tofu, drizzle savory glaze.'],
    cookSteps: ['Steam rice and greens in rice cooker, assemble warm glaze bowl.'],
  },
  {
    id: 'soups',
    name: 'Roasted Tomato Cream Soup',
    category: 'Lunch & Dinner',
    description: 'Cozy velvety tomato-carrot soup topped with warm croutons.',
    ingredients: [
      { ingredientId: 'tomatoes', quantity: 2 },
      { ingredientId: 'carrots', quantity: 1 },
      { ingredientId: 'onions', quantity: 1 },
      { ingredientId: 'butter', quantity: 1 },
      { ingredientId: 'salt', quantity: 1 },
    ],
    prepTimeMin: 7,
    cookTimeSec: 12,
    appliance: 'stove',
    idealHeat: 'low',
    servings: 2,
    dishShape: 'bowl',
    foodColor: '#FF756B',
    accentColor: '#FFF8F5',
    prepSteps: ['Wash & chop tomatoes, carrots, and onions.'],
    cookSteps: ['Simmer slowly on LOW heat with butter until silky and rich.'],
  },
  {
    id: 'salads',
    name: 'Garden Crunch Salad',
    category: 'Lunch & Dinner',
    description: 'Fresh tossed spinach, broccoli, tomatoes, apples, and cheese cubes.',
    ingredients: [
      { ingredientId: 'spinach', quantity: 1 },
      { ingredientId: 'tomatoes', quantity: 1 },
      { ingredientId: 'carrots', quantity: 1 },
      { ingredientId: 'apples', quantity: 1 },
      { ingredientId: 'cheese', quantity: 1 },
    ],
    prepTimeMin: 6,
    cookTimeSec: 6,
    appliance: 'counter',
    idealHeat: 'low',
    servings: 2,
    dishShape: 'salad',
    foodColor: '#6BD490',
    accentColor: '#FF6B7A',
    prepSteps: ['Wash fresh produce thoroughly and chop into crisp bite pieces.'],
    cookSteps: ['Toss gently on the prep counter with cheese and light dressing.'],
  },

  // ================= SNACKS (5) =================
  {
    id: 'snack-sandwiches',
    name: 'Grilled Cheese Sandwich',
    category: 'Snacks',
    description: 'Golden toasted cafe sandwich oozing melted cheddar and capsicum.',
    ingredients: [
      { ingredientId: 'bread', quantity: 2 },
      { ingredientId: 'cheese', quantity: 2 },
      { ingredientId: 'butter', quantity: 1 },
      { ingredientId: 'capsicum', quantity: 1 },
    ],
    prepTimeMin: 4,
    cookTimeSec: 9,
    appliance: 'toaster',
    idealHeat: 'medium',
    servings: 1,
    dishShape: 'sandwich',
    foodColor: '#F2B866',
    accentColor: '#FFE066',
    prepSteps: ['Wash & dice capsicum, butter bread, and layer double cheese.'],
    cookSteps: ['Toast until golden crunch and melted center.'],
  },
  {
    id: 'french-fries',
    name: 'Crispy French Fries',
    category: 'Snacks',
    description: 'Golden hand-cut potato fries tossed in salt and cozy spices.',
    ingredients: [
      { ingredientId: 'potatoes', quantity: 2 },
      { ingredientId: 'oil', quantity: 2 },
      { ingredientId: 'salt', quantity: 1 },
      { ingredientId: 'spices', quantity: 1 },
    ],
    prepTimeMin: 6,
    cookTimeSec: 11,
    appliance: 'stove',
    idealHeat: 'high',
    servings: 2,
    dishShape: 'fries',
    foodColor: '#FFD166',
    accentColor: '#FF6B7A',
    prepSteps: ['Wash potatoes and slice into even golden batons.'],
    cookSteps: ['Crisp in hot oil on HIGH heat, drain, and season with salt.'],
  },
  {
    id: 'popcorn',
    name: 'Butter Movie Popcorn',
    category: 'Snacks',
    description: 'Warm popped kernels drizzled in melted butter and sea salt.',
    ingredients: [
      { ingredientId: 'oats', quantity: 1 },
      { ingredientId: 'butter', quantity: 1 },
      { ingredientId: 'salt', quantity: 1 },
    ],
    prepTimeMin: 2,
    cookTimeSec: 8,
    appliance: 'microwave',
    idealHeat: 'medium',
    servings: 2,
    dishShape: 'popcorn',
    foodColor: '#FFF3B0',
    accentColor: '#FF9FCB',
    prepSteps: ['Toss popping kernels with melted butter and salt in microwave bowl.'],
    cookSteps: ['Run microwave until popping finishes — do not overcook!'],
  },
  {
    id: 'veg-cutlets',
    name: 'Crispy Vegetable Cutlets',
    category: 'Snacks',
    description: 'Golden spiced potato, carrot, and capsicum patties pan-crisped for tea time.',
    ingredients: [
      { ingredientId: 'potatoes', quantity: 2 },
      { ingredientId: 'carrots', quantity: 1 },
      { ingredientId: 'capsicum', quantity: 1 },
      { ingredientId: 'oil', quantity: 1 },
      { ingredientId: 'spices', quantity: 1 },
    ],
    prepTimeMin: 8,
    cookTimeSec: 11,
    appliance: 'stove',
    idealHeat: 'medium',
    servings: 3,
    dishShape: 'cookies',
    foodColor: '#D99452',
    accentColor: '#6BD490',
    prepSteps: ['Wash & finely chop potatoes, carrots, and capsicum; shape spiced patties.'],
    cookSteps: ['Pan-fry cutlets on MEDIUM heat with oil until crisp golden on both sides.'],
  },
  {
    id: 'maggi',
    name: 'Masala Maggi Noodles',
    category: 'Snacks',
    description: 'Steaming cozy masala noodles loaded with sautéed onions, tomatoes, and spices.',
    ingredients: [
      { ingredientId: 'maggi-noodles', quantity: 1 },
      { ingredientId: 'onions', quantity: 1 },
      { ingredientId: 'tomatoes', quantity: 1 },
      { ingredientId: 'butter', quantity: 1 },
      { ingredientId: 'spices', quantity: 1 },
    ],
    prepTimeMin: 4,
    cookTimeSec: 9,
    appliance: 'stove',
    idealHeat: 'medium',
    servings: 1,
    dishShape: 'pasta',
    foodColor: '#FFD166',
    accentColor: '#FF6B7A',
    prepSteps: ['Wash & chop onions and tomatoes; open Maggi noodles and masala seasoning.'],
    cookSteps: ['Simmer noodles, veggies, spices, and butter on MEDIUM heat until glossy.'],
  },
  {
    id: 'fruit-bowls',
    name: 'Fresh Fruit Salad',
    category: 'Desserts',
    description: 'Chilled medley of apples, oranges, grapes, bananas, and strawberries.',
    ingredients: [
      { ingredientId: 'apples', quantity: 1 },
      { ingredientId: 'oranges', quantity: 1 },
      { ingredientId: 'grapes', quantity: 1 },
      { ingredientId: 'strawberries', quantity: 1 },
    ],
    prepTimeMin: 5,
    cookTimeSec: 6,
    appliance: 'counter',
    idealHeat: 'low',
    servings: 2,
    dishShape: 'salad',
    foodColor: '#FF9FCB',
    accentColor: '#FFA94D',
    prepSteps: ['Wash all fruits at the sink and slice into colorful cubes.'],
    cookSteps: ['Arrange artfully in a pastel ceramic bowl on the counter.'],
  },
  {
    id: 'milkshakes',
    name: 'Strawberry Dream Milkshake',
    category: 'Snacks',
    description: 'Thick chilled pink berry milkshake crowned with whipped cream.',
    ingredients: [
      { ingredientId: 'milk', quantity: 2 },
      { ingredientId: 'strawberries', quantity: 1 },
      { ingredientId: 'sugar', quantity: 1 },
      { ingredientId: 'yogurt', quantity: 1 },
    ],
    prepTimeMin: 3,
    cookTimeSec: 8,
    appliance: 'blender',
    idealHeat: 'medium',
    servings: 2,
    dishShape: 'smoothie',
    foodColor: '#FFB3D9',
    accentColor: '#FF5D8F',
    prepSteps: ['Wash strawberries and pour milk, sugar, and chilled yogurt into blender.'],
    cookSteps: ['Latch blender lid and blend until thick and frothy.'],
  },

  // ================= DESSERTS (5) =================
  {
    id: 'chocolate-cake',
    name: 'Velvet Chocolate Cake',
    category: 'Desserts',
    description: 'Decadent baked sponge cake frosted in pastel pink ribbon buttercream.',
    ingredients: [
      { ingredientId: 'flour', quantity: 2 },
      { ingredientId: 'sugar', quantity: 2 },
      { ingredientId: 'eggs', quantity: 2 },
      { ingredientId: 'butter', quantity: 1 },
      { ingredientId: 'milk', quantity: 1 },
    ],
    prepTimeMin: 10,
    cookTimeSec: 15,
    appliance: 'oven',
    idealHeat: 'medium',
    idealOvenTemp: 180,
    servings: 4,
    dishShape: 'cake',
    foodColor: '#7C4D3A',
    accentColor: '#FF9FCB',
    prepSteps: ['Cream butter & sugar, beat in eggs, fold flour and milk into batter.'],
    cookSteps: ['Bake inside OVEN at 180°C until springy; do not scorch!'],
  },
  {
    id: 'cupcakes',
    name: 'Pastel Swirl Cupcakes',
    category: 'Desserts',
    description: 'Cute bakery cupcakes swirled with pink and baby-blue frosting.',
    ingredients: [
      { ingredientId: 'flour', quantity: 1 },
      { ingredientId: 'sugar', quantity: 1 },
      { ingredientId: 'eggs', quantity: 1 },
      { ingredientId: 'butter', quantity: 1 },
      { ingredientId: 'strawberries', quantity: 1 },
    ],
    prepTimeMin: 8,
    cookTimeSec: 12,
    appliance: 'oven',
    idealHeat: 'medium',
    idealOvenTemp: 180,
    servings: 4,
    dishShape: 'cupcake',
    foodColor: '#FFE0B5',
    accentColor: '#FF9FCB',
    prepSteps: ['Wash berries, whisk cupcake batter, and spoon into pastel liners.'],
    cookSteps: ['Bake inside OVEN at 180°C until domed and golden.'],
  },
  {
    id: 'cookies',
    name: 'Warm Butter Cookies',
    category: 'Desserts',
    description: 'Crisp-edged, chewy-center homemade cookies fresh from the oven.',
    ingredients: [
      { ingredientId: 'flour', quantity: 1 },
      { ingredientId: 'butter', quantity: 2 },
      { ingredientId: 'sugar', quantity: 1 },
      { ingredientId: 'eggs', quantity: 1 },
    ],
    prepTimeMin: 7,
    cookTimeSec: 11,
    appliance: 'oven',
    idealHeat: 'medium',
    idealOvenTemp: 180,
    servings: 6,
    dishShape: 'cookies',
    foodColor: '#E5B27A',
    accentColor: '#6E473B',
    prepSteps: ['Cream butter and sugar, mix in egg and flour, scoop cookie dough.'],
    cookSteps: ['Bake inside OVEN at 180°C until edges turn lightly golden.'],
  },
  {
    id: 'ice-cream',
    name: 'Berry Swirl Ice Cream',
    category: 'Desserts',
    description: 'Whipped pastel strawberry-milk ice cream chilled to dreamy scoops.',
    ingredients: [
      { ingredientId: 'milk', quantity: 2 },
      { ingredientId: 'yogurt', quantity: 1 },
      { ingredientId: 'sugar', quantity: 1 },
      { ingredientId: 'strawberries', quantity: 1 },
    ],
    prepTimeMin: 5,
    cookTimeSec: 9,
    appliance: 'blender',
    idealHeat: 'low',
    servings: 3,
    dishShape: 'icecream',
    foodColor: '#FF9FCB',
    accentColor: '#A8D8FF',
    prepSteps: ['Wash strawberries and mix chilled cream base with sugar.'],
    cookSteps: ['Whip smooth in the blender until thick, creamy, and scoopable.'],
  },
  {
    id: 'brownies',
    name: 'Fudgy Choco Brownies',
    category: 'Desserts',
    description: 'Rich crackly-top chocolate squares baked warm in the pastel oven.',
    ingredients: [
      { ingredientId: 'flour', quantity: 1 },
      { ingredientId: 'butter', quantity: 2 },
      { ingredientId: 'sugar', quantity: 2 },
      { ingredientId: 'eggs', quantity: 2 },
    ],
    prepTimeMin: 8,
    cookTimeSec: 13,
    appliance: 'oven',
    idealHeat: 'medium',
    idealOvenTemp: 180,
    servings: 4,
    dishShape: 'brownie',
    foodColor: '#633B2E',
    accentColor: '#FF9FCB',
    prepSteps: ['Melt butter with sugar, whisk eggs, fold flour into glossy batter.'],
    cookSteps: ['Bake inside OVEN at 180°C until edges set and center is fudgy.'],
  },
];
