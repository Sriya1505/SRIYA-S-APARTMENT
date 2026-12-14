export type CafeCategory = 'coffee' | 'drinks' | 'food';

export type CafePrepStyle = 'espresso' | 'blender' | 'pour' | 'pastry-tray';

export interface CafeMenuItem {
  id: string;
  name: string;
  category: CafeCategory;
  emoji: string;
  description: string;
  liquidColor: string;
  foamColor: string;
  accentColor: string;
  prepStyle: CafePrepStyle;
  defaultIced?: boolean;
  isDrink: boolean;
}

export type CupSizeOption = 'Small' | 'Regular' | 'Tall';
export type MilkOption = 'Whole Milk' | 'Oat Milk' | 'Almond Milk' | 'Coconut Milk' | 'No Milk';
export type SyrupOption = 'None' | 'Vanilla' | 'Caramel' | 'Hazelnut' | 'Sakura Rose';
export type ToppingOption = 'None' | 'Whipped Cream' | 'Cocoa Dust' | 'Cinnamon' | 'Pastel Sprinkles' | 'Caramel Drizzle';

export interface CafeOrderCustomization {
  cupSize: CupSizeOption;
  milk: MilkOption;
  syrup: SyrupOption;
  iced: boolean;
  topping: ToppingOption;
  takeaway: boolean;
}

export interface ActiveCafeOrder {
  id: string;
  item: CafeMenuItem;
  customization: CafeOrderCustomization;
  prepared: boolean;
  bitesLeft: number; // 4 sips/bites to enjoy!
  maxBites: number;
}

export const DEFAULT_CUSTOMIZATION: CafeOrderCustomization = {
  cupSize: 'Regular',
  milk: 'Oat Milk',
  syrup: 'Vanilla',
  iced: false,
  topping: 'Whipped Cream',
  takeaway: false,
};

export const CAFE_FULL_MENU: CafeMenuItem[] = [
  // ==================== COFFEE (8) ====================
  {
    id: 'espresso',
    name: 'Espresso',
    category: 'coffee',
    emoji: '☕',
    description: 'Rich double-shot espresso with golden velvet crema.',
    liquidColor: '#4A2511',
    foamColor: '#C98A54',
    accentColor: '#E8C58E',
    prepStyle: 'espresso',
    isDrink: true,
  },
  {
    id: 'americano',
    name: 'Americano',
    category: 'coffee',
    emoji: '☕',
    description: 'Smooth roasted espresso diluted with pure hot water.',
    liquidColor: '#5C3118',
    foamColor: '#B57B4A',
    accentColor: '#FFE8D6',
    prepStyle: 'espresso',
    isDrink: true,
  },
  {
    id: 'cappuccino',
    name: 'Cappuccino',
    category: 'coffee',
    emoji: '🫧',
    description: 'Balanced espresso topped with thick silky microfoam.',
    liquidColor: '#7A4928',
    foamColor: '#FFF7EE',
    accentColor: '#E8B894',
    prepStyle: 'espresso',
    isDrink: true,
  },
  {
    id: 'latte',
    name: 'Latte',
    category: 'coffee',
    emoji: '🤍',
    description: 'Creamy steamed milk poured over fresh espresso with latte art.',
    liquidColor: '#A66E44',
    foamColor: '#FFFDF8',
    accentColor: '#FF9FCB',
    prepStyle: 'espresso',
    isDrink: true,
  },
  {
    id: 'iced-latte',
    name: 'Iced Latte',
    category: 'coffee',
    emoji: '🧊',
    description: 'Chilled milk, crystal ice cubes and swirling espresso shots.',
    liquidColor: '#B8835A',
    foamColor: '#FFF8F0',
    accentColor: '#A8D8FF',
    prepStyle: 'espresso',
    defaultIced: true,
    isDrink: true,
  },
  {
    id: 'mocha',
    name: 'Mocha',
    category: 'coffee',
    emoji: '🍫',
    description: 'Velvety Belgian cocoa melted into fresh espresso and milk.',
    liquidColor: '#5B3220',
    foamColor: '#F3D9C6',
    accentColor: '#D99B72',
    prepStyle: 'espresso',
    isDrink: true,
  },
  {
    id: 'caramel-coffee',
    name: 'Caramel Coffee',
    category: 'coffee',
    emoji: '🍯',
    description: 'Sweet buttery caramel swirled through aromatic house roast.',
    liquidColor: '#9C5E2D',
    foamColor: '#FFE8C7',
    accentColor: '#F4A261',
    prepStyle: 'espresso',
    isDrink: true,
  },
  {
    id: 'cold-coffee',
    name: 'Cold Coffee',
    category: 'coffee',
    emoji: '🥤',
    description: 'Frothy café-style blended cold coffee topped with cocoa.',
    liquidColor: '#8B5A3C',
    foamColor: '#FFF3E4',
    accentColor: '#CDBBFF',
    prepStyle: 'blender',
    defaultIced: true,
    isDrink: true,
  },

  // ==================== OTHER DRINKS (7) ====================
  {
    id: 'matcha-latte',
    name: 'Matcha Latte',
    category: 'drinks',
    emoji: '🍵',
    description: 'Ceremonial Kyoto matcha whisked into sweet creamy milk.',
    liquidColor: '#88D498',
    foamColor: '#E9FCEB',
    accentColor: '#58C482',
    prepStyle: 'espresso',
    isDrink: true,
  },
  {
    id: 'hot-chocolate',
    name: 'Hot Chocolate',
    category: 'drinks',
    emoji: '🍫',
    description: 'Cozy thick hot cocoa topped with mini pastel marshmallows.',
    liquidColor: '#6B3A26',
    foamColor: '#FFF2E6',
    accentColor: '#FF9FCB',
    prepStyle: 'espresso',
    isDrink: true,
  },
  {
    id: 'strawberry-milkshake',
    name: 'Strawberry Milkshake',
    category: 'drinks',
    emoji: '🍓',
    description: 'Fresh blended strawberries, vanilla gelato and whipped cream.',
    liquidColor: '#FFA6C9',
    foamColor: '#FFF5F9',
    accentColor: '#FF6FAD',
    prepStyle: 'blender',
    defaultIced: true,
    isDrink: true,
  },
  {
    id: 'vanilla-milkshake',
    name: 'Vanilla Milkshake',
    category: 'drinks',
    emoji: '🍦',
    description: 'Madagascar vanilla bean milkshake blended silky and cold.',
    liquidColor: '#FFF1D0',
    foamColor: '#FFFFFF',
    accentColor: '#E8C58E',
    prepStyle: 'blender',
    defaultIced: true,
    isDrink: true,
  },
  {
    id: 'fresh-orange-juice',
    name: 'Fresh Orange Juice',
    category: 'drinks',
    emoji: '🍊',
    description: 'Cold-pressed sweet sunlit oranges served over crystal ice.',
    liquidColor: '#FFA94D',
    foamColor: '#FFE5B4',
    accentColor: '#FF922B',
    prepStyle: 'pour',
    defaultIced: true,
    isDrink: true,
  },
  {
    id: 'lemonade',
    name: 'Lemonade',
    category: 'drinks',
    emoji: '🍋',
    description: 'Sparkling pastel honey lemonade with fresh mint leaves.',
    liquidColor: '#FFF08A',
    foamColor: '#FFFDF0',
    accentColor: '#7CE0B8',
    prepStyle: 'pour',
    defaultIced: true,
    isDrink: true,
  },
  {
    id: 'iced-tea',
    name: 'Iced Tea',
    category: 'drinks',
    emoji: '🍑',
    description: 'Chilled peach-blossom brewed iced tea with lemon slices.',
    liquidColor: '#E59A5C',
    foamColor: '#FFF4E0',
    accentColor: '#FF9FCB',
    prepStyle: 'pour',
    defaultIced: true,
    isDrink: true,
  },

  // ==================== FOOD & PASTRIES (13) ====================
  {
    id: 'croissant',
    name: 'Croissant',
    category: 'food',
    emoji: '🥐',
    description: 'Warm flaky French butter croissant baked golden every morning.',
    liquidColor: '#E3A857',
    foamColor: '#FFF4DE',
    accentColor: '#C68236',
    prepStyle: 'pastry-tray',
    isDrink: false,
  },
  {
    id: 'chocolate-muffin',
    name: 'Chocolate Muffin',
    category: 'food',
    emoji: '🧁',
    description: 'Double-fudge chocolate chip bakery muffin served warm.',
    liquidColor: '#5C3322',
    foamColor: '#8B5A3C',
    accentColor: '#FF9FCB',
    prepStyle: 'pastry-tray',
    isDrink: false,
  },
  {
    id: 'blueberry-muffin',
    name: 'Blueberry Muffin',
    category: 'food',
    emoji: '🫐',
    description: 'Soft vanilla crumb muffin bursting with sweet blueberries.',
    liquidColor: '#F3D6A4',
    foamColor: '#6C5CE7',
    accentColor: '#A8D8FF',
    prepStyle: 'pastry-tray',
    isDrink: false,
  },
  {
    id: 'donut',
    name: 'Pastel Donut',
    category: 'food',
    emoji: '🍩',
    description: 'Glazed strawberry-pink donut dusted with rainbow sprinkles.',
    liquidColor: '#FF9FCB',
    foamColor: '#F4C98E',
    accentColor: '#FFD166',
    prepStyle: 'pastry-tray',
    isDrink: false,
  },
  {
    id: 'cupcake',
    name: 'Sakura Cupcake',
    category: 'food',
    emoji: '🧁',
    description: 'Fluffy vanilla sponge crowned with swirled blush buttercream.',
    liquidColor: '#FFB3D9',
    foamColor: '#FFF8F5',
    accentColor: '#FF6FAD',
    prepStyle: 'pastry-tray',
    isDrink: false,
  },
  {
    id: 'cheesecake',
    name: 'Strawberry Cheesecake',
    category: 'food',
    emoji: '🍰',
    description: 'Creamy baked cheesecake topped with glossy strawberry coulis.',
    liquidColor: '#FFF3E0',
    foamColor: '#FF6FAD',
    accentColor: '#E8B87D',
    prepStyle: 'pastry-tray',
    isDrink: false,
  },
  {
    id: 'brownie',
    name: 'Fudge Brownie',
    category: 'food',
    emoji: '🟫',
    description: 'Warm gooey dark chocolate brownie with a crisp crackle top.',
    liquidColor: '#4E2A1E',
    foamColor: '#7C4832',
    accentColor: '#FFF8F5',
    prepStyle: 'pastry-tray',
    isDrink: false,
  },
  {
    id: 'sandwich',
    name: 'Club Sandwich',
    category: 'food',
    emoji: '🥪',
    description: 'Toasted artisan sourdough layered with fresh veggies & melted cheese.',
    liquidColor: '#E8C39E',
    foamColor: '#7CE0B8',
    accentColor: '#FF758F',
    prepStyle: 'pastry-tray',
    isDrink: false,
  },
  {
    id: 'garlic-bread',
    name: 'Cheesy Garlic Bread',
    category: 'food',
    emoji: '🥖',
    description: 'Oven-toasted herb butter baguette slices with golden mozzarella.',
    liquidColor: '#F2C572',
    foamColor: '#FFF7D6',
    accentColor: '#58C482',
    prepStyle: 'pastry-tray',
    isDrink: false,
  },
  {
    id: 'pasta',
    name: 'Pink Sauce Pasta',
    category: 'food',
    emoji: '🍝',
    description: 'Creamy tomato-basil pastel penne finished with parmesan.',
    liquidColor: '#FF9E80',
    foamColor: '#FFF3E0',
    accentColor: '#58C482',
    prepStyle: 'pastry-tray',
    isDrink: false,
  },
  {
    id: 'pizza-slice',
    name: 'Margherita Pizza Slice',
    category: 'food',
    emoji: '🍕',
    description: 'Crisp wood-fired crust with tomato sauce, fresh basil & cheese.',
    liquidColor: '#F4A261',
    foamColor: '#FFE082',
    accentColor: '#E76F51',
    prepStyle: 'pastry-tray',
    isDrink: false,
  },
  {
    id: 'pancakes',
    name: 'Fluffy Berry Pancakes',
    category: 'food',
    emoji: '🥞',
    description: 'Triple stack of soufflé pancakes with maple syrup & berries.',
    liquidColor: '#E6AF65',
    foamColor: '#FFF8F5',
    accentColor: '#FF6FAD',
    prepStyle: 'pastry-tray',
    isDrink: false,
  },
  {
    id: 'waffles',
    name: 'Belgian Waffles',
    category: 'food',
    emoji: '🧇',
    description: 'Crisp golden waffles topped with cream, chocolate drizzle & fruit.',
    liquidColor: '#DDA15E',
    foamColor: '#FFF8F5',
    accentColor: '#FF9FCB',
    prepStyle: 'pastry-tray',
    isDrink: false,
  },
];

export const CUP_SIZE_OPTIONS: CupSizeOption[] = ['Small', 'Regular', 'Tall'];
export const MILK_OPTIONS: MilkOption[] = [
  'Whole Milk',
  'Oat Milk',
  'Almond Milk',
  'Coconut Milk',
  'No Milk',
];
export const SYRUP_OPTIONS: SyrupOption[] = [
  'None',
  'Vanilla',
  'Caramel',
  'Hazelnut',
  'Sakura Rose',
];
export const TOPPING_OPTIONS: ToppingOption[] = [
  'None',
  'Whipped Cream',
  'Cocoa Dust',
  'Cinnamon',
  'Pastel Sprinkles',
  'Caramel Drizzle',
];
