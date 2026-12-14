export const FOOD_STREET_STORAGE_KEY = 'sriyas-world-food-street-v1';

export type FoodStallId =
  | 'south-indian'
  | 'indian'
  | 'pizza-pasta'
  | 'burger-club'
  | 'waffles-cake'
  | 'juice-bar'
  | 'ice-cream'
  | 'street-snacks';

export type CookingAnimType =
  | 'dosa-tawa'
  | 'idli-steam'
  | 'curry-simmer'
  | 'pizza-oven'
  | 'burger-assemble'
  | 'fries-fryer'
  | 'waffle-iron'
  | 'juice-blender'
  | 'icecream-scoop'
  | 'wok-toss';

export type FoodSpriteKey =
  | 'idli'
  | 'dosa'
  | 'vada'
  | 'uttapam'
  | 'pongal'
  | 'sambar'
  | 'filter-coffee'
  | 'paneer-curry'
  | 'biryani'
  | 'fried-rice'
  | 'naan'
  | 'pizza'
  | 'garlic-bread'
  | 'pasta'
  | 'lasagna'
  | 'burger'
  | 'fries'
  | 'sandwich'
  | 'wrap'
  | 'waffle'
  | 'pancake'
  | 'brownie'
  | 'cupcake'
  | 'pastry'
  | 'juice'
  | 'smoothie'
  | 'fruit-bowl'
  | 'ice-cream'
  | 'sundae'
  | 'pani-puri'
  | 'pav-bhaji'
  | 'momos'
  | 'samosa'
  | 'noodles'
  | 'spring-roll';

export interface FoodStallSpec {
  id: FoodStallId;
  name: string;
  tagline: string;
  description: string;
  vendorName: string;
  vendorRole: string;
  vendorHair: string;
  vendorOutfit: string;
  accentColor: string;
  awningA: string;
  awningB: string;
  x: number;
  w: number;
  cookingAnim: CookingAnimType;
}

export interface FoodMenuItem {
  id: string;
  stallId: FoodStallId;
  name: string;
  category: string;
  spriteKey: FoodSpriteKey;
  cookingAnim: CookingAnimType;
  ingredients: string;
  isVeg: boolean;
  isDrink?: boolean;
  price: number; // Blossom Market virtual coins
  prepSeconds: number;
  linkedKitchenIngredient: string;
  festivalSpecial?: boolean;
}

export interface CartEntry {
  item: FoodMenuItem;
  qty: number;
}

export interface FoodInventoryItem {
  id: string;
  dishId: string;
  stallId: FoodStallId;
  name: string;
  spriteKey: FoodSpriteKey;
  isDrink: boolean;
  isVeg: boolean;
  qty: number;
  bitesLeft: number;
  orderMode: 'dine-in' | 'takeaway';
  linkedKitchenIngredient: string;
  purchasedAt: string;
}

export interface FoodTransactionRecord {
  id: string;
  dateISO: string;
  stallId: FoodStallId;
  stallName: string;
  orderMode: 'dine-in' | 'takeaway';
  itemsSummary: string;
  itemCount: number;
  totalCoins: number;
  balanceAfter: number;
}

export type FoodStreetEventMode =
  | 'night-market'
  | 'food-festival'
  | 'weekend-bazaar'
  | 'birthday-setup'
  | 'romantic-dinner'
  | 'friends-party';

export interface FoodAchievementDef {
  id: string;
  title: string;
  description: string;
  rewardCoins: number;
  unlocksText: string;
}

export interface FoodStreetPersistedState {
  coins: number;
  inventory: FoodInventoryItem[];
  transactions: FoodTransactionRecord[];
  eatenDishIds: string[];
  orderedStallIds: FoodStallId[];
  unlockedAchievementIds: string[];
  photosTaken: number;
  dinedWithFriendCount: number;
  activeEventMode: FoodStreetEventMode;
  lastDailyAllowanceDate: string | null;
}

export const STARTING_MARKET_COINS = 1200;

export const EMPTY_FOOD_STREET_STATE: FoodStreetPersistedState = {
  coins: STARTING_MARKET_COINS,
  inventory: [],
  transactions: [], // Strictly EMPTY on first start — only real purchases add records!
  eatenDishIds: [],
  orderedStallIds: [],
  unlockedAchievementIds: [],
  photosTaken: 0,
  dinedWithFriendCount: 0,
  activeEventMode: 'night-market',
  lastDailyAllowanceDate: null,
};

export const FOOD_ACHIEVEMENTS: FoodAchievementDef[] = [
  {
    id: 'first-feast',
    title: 'First Night Market Bite',
    description: 'Order and finish your first dish at Blossom Food Street.',
    rewardCoins: 150,
    unlocksText: 'Unlocks Birthday Dining Setup',
  },
  {
    id: 'cuisine-explorer',
    title: 'Cuisine Explorer',
    description: 'Order from at least 4 different food stalls.',
    rewardCoins: 250,
    unlocksText: 'Unlocks Blossom Food Festival Mode',
  },
  {
    id: 'all-eight-stalls',
    title: 'Grand Gourmet Queen',
    description: 'Taste dishes from all 8 Blossom Food Street stalls.',
    rewardCoins: 500,
    unlocksText: 'Unlocks Limited-Time Festival Tasting Specials',
  },
  {
    id: 'social-diner',
    title: 'Lantern Table Host',
    description: 'Invite a friend to share a dining table and enjoy a meal together.',
    rewardCoins: 200,
    unlocksText: 'Unlocks Friends Dinner Party Decor',
  },
  {
    id: 'food-photographer',
    title: 'Night Market Photographer',
    description: 'Capture 2 aesthetic foodie photos in Food Photography Mode.',
    rewardCoins: 180,
    unlocksText: 'Unlocks Romantic Candlelight Setup',
  },
];

export const FOOD_STALLS: FoodStallSpec[] = [
  {
    id: 'south-indian',
    name: 'South Indian Kitchen',
    tagline: 'Crispy Dosa · Steaming Idli · Filter Coffee',
    description: 'Sizzling cast-iron tawa dosas, pillow-soft idlis, sambar, coconut chutney & brass filter coffee.',
    vendorName: 'Chef Lakshmi',
    vendorRole: 'South Indian Tawa Master',
    vendorHair: '#2B1F24',
    vendorOutfit: '#F4A261',
    accentColor: '#F4A261',
    awningA: '#FF9FCB',
    awningB: '#FFF5E6',
    x: 86,
    w: 320,
    cookingAnim: 'dosa-tawa',
  },
  {
    id: 'indian',
    name: 'Indian Kitchen',
    tagline: 'Biryani · Paneer Curry · Tandoori Naan',
    description: 'Fragrant saffron biryanis, velvety paneer & chicken curries, wok fried rice, and hot tandoor naan.',
    vendorName: 'Chef Aarav',
    vendorRole: 'Royal Spice & Tandoor Chef',
    vendorHair: '#1E254D',
    vendorOutfit: '#FF6FAD',
    accentColor: '#FF6FAD',
    awningA: '#FF7FB5',
    awningB: '#FFE8F2',
    x: 454,
    w: 320,
    cookingAnim: 'curry-simmer',
  },
  {
    id: 'pizza-pasta',
    name: 'Pizza & Pasta',
    tagline: 'Stone Oven Pizza · Silky Pasta · Lasagna',
    description: 'Blistered stone-baked pizzas with bubbling mozzarella, garlic bread, creamy pasta & layered lasagna.',
    vendorName: 'Chef Marco',
    vendorRole: 'Wood-Fired Pizzaiolo',
    vendorHair: '#4E3228',
    vendorOutfit: '#E76F51',
    accentColor: '#E76F51',
    awningA: '#FFAD9B',
    awningB: '#FFF8F2',
    x: 822,
    w: 320,
    cookingAnim: 'pizza-oven',
  },
  {
    id: 'burger-club',
    name: 'Burger Club',
    tagline: 'Gourmet Burgers · Crispy Fries · Wraps',
    description: 'Toasted brioche veg & chicken burgers, golden seasoned fries, grilled club sandwiches & fresh wraps.',
    vendorName: 'Chef Zara',
    vendorRole: 'Grill & Burger Craft Chef',
    vendorHair: '#3A232D',
    vendorOutfit: '#E8A857',
    accentColor: '#E8A857',
    awningA: '#FFD18A',
    awningB: '#FFFDF5',
    x: 1190,
    w: 320,
    cookingAnim: 'burger-assemble',
  },
  {
    id: 'waffles-cake',
    name: 'Waffles & Cake',
    tagline: 'Belgian Waffles · Pancakes · Sakura Cakes',
    description: 'Warm chocolate & strawberry waffles, fluffy stacks of pancakes, fudgy brownies, cupcakes & pastel pastries.',
    vendorName: 'Chef Hana',
    vendorRole: 'Pastel Patisserie Baker',
    vendorHair: '#6A4058',
    vendorOutfit: '#FF9FCB',
    accentColor: '#FF85B8',
    awningA: '#FFB8D9',
    awningB: '#FFF6FA',
    x: 1680,
    w: 320,
    cookingAnim: 'waffle-iron',
  },
  {
    id: 'juice-bar',
    name: 'Fresh Juice Bar',
    tagline: 'Cold-Pressed Juices · Smoothies · Fruit Bowls',
    description: 'Freshly blended orange & watermelon juices, Alphonso mango shakes, strawberry smoothies & rainbow fruit bowls.',
    vendorName: 'Chef Kabir',
    vendorRole: 'Fresh Juice Mixologist',
    vendorHair: '#252B3B',
    vendorOutfit: '#58C482',
    accentColor: '#58C482',
    awningA: '#9BE5C2',
    awningB: '#F2FFF9',
    x: 2048,
    w: 320,
    cookingAnim: 'juice-blender',
  },
  {
    id: 'ice-cream',
    name: 'Ice Cream Parlour',
    tagline: 'Artisan Gelato · Sundaes · Sweet Toppings',
    description: 'Creamy vanilla, chocolate, strawberry, mango & butterscotch scoops plus royal sundaes with colorful toppings.',
    vendorName: 'Chef Mei',
    vendorRole: 'Pastel Gelato Artisan',
    vendorHair: '#3B2D4F',
    vendorOutfit: '#75BDF5',
    accentColor: '#5BA4E6',
    awningA: '#A8D8FF',
    awningB: '#F3FAFF',
    x: 2416,
    w: 320,
    cookingAnim: 'icecream-scoop',
  },
  {
    id: 'street-snacks',
    name: 'Street Snacks',
    tagline: 'Pani Puri · Pav Bhaji · Momos · Wok Noodles',
    description: 'Tangy crispy pani puri, buttered pav bhaji, steaming momos, golden samosas, wok noodles, spring rolls & fries.',
    vendorName: 'Chef Raju',
    vendorRole: 'Night Market Chaat & Wok Master',
    vendorHair: '#242038',
    vendorOutfit: '#8E6DE0',
    accentColor: '#8E6DE0',
    awningA: '#CDBBFF',
    awningB: '#F7F3FF',
    x: 2784,
    w: 320,
    cookingAnim: 'wok-toss',
  },
];

export const FOOD_STREET_MENU: FoodMenuItem[] = [
  // 1. SOUTH INDIAN KITCHEN
  { id: 'si-idli', stallId: 'south-indian', name: 'Steamed Idli Plate', category: 'Tiffin', spriteKey: 'idli', cookingAnim: 'idli-steam', ingredients: 'Fermented rice-lentil batter, hot sambar & coconut chutney', isVeg: true, price: 65, prepSeconds: 4, linkedKitchenIngredient: 'rice' },
  { id: 'si-dosa', stallId: 'south-indian', name: 'Golden Plain Dosa', category: 'Dosa', spriteKey: 'dosa', cookingAnim: 'dosa-tawa', ingredients: 'Crisp rice-urad crepe roasted with ghee, sambar & chutney', isVeg: true, price: 75, prepSeconds: 4, linkedKitchenIngredient: 'rice' },
  { id: 'si-masala-dosa', stallId: 'south-indian', name: 'Crispy Masala Dosa', category: 'Dosa', spriteKey: 'dosa', cookingAnim: 'dosa-tawa', ingredients: 'Golden dosa stuffed with spiced potato-onion masala, sambar & chutney', isVeg: true, price: 95, prepSeconds: 5, linkedKitchenIngredient: 'rice' },
  { id: 'si-vada', stallId: 'south-indian', name: 'Medu Vada (2 pcs)', category: 'Tiffin', spriteKey: 'vada', cookingAnim: 'fries-fryer', ingredients: 'Crunchy urad dal donuts with peppercorn, curry leaves & chutney', isVeg: true, price: 60, prepSeconds: 4, linkedKitchenIngredient: 'lentils' },
  { id: 'si-uttapam', stallId: 'south-indian', name: 'Onion Tomato Uttapam', category: 'Dosa', spriteKey: 'uttapam', cookingAnim: 'dosa-tawa', ingredients: 'Fluffy savory pancake topped with onions, tomatoes & cilantro', isVeg: true, price: 85, prepSeconds: 5, linkedKitchenIngredient: 'rice' },
  { id: 'si-pongal', stallId: 'south-indian', name: 'Ghee Ven Pongal', category: 'Tiffin', spriteKey: 'pongal', cookingAnim: 'curry-simmer', ingredients: 'Warm rice & moong dal tempered with ghee, cashews & cumin', isVeg: true, price: 80, prepSeconds: 4, linkedKitchenIngredient: 'rice' },
  { id: 'si-upma', stallId: 'south-indian', name: 'Roasted Rava Upma', category: 'Tiffin', spriteKey: 'pongal', cookingAnim: 'curry-simmer', ingredients: 'Fluffy semolina with mustard seeds, curry leaves & veggies', isVeg: true, price: 65, prepSeconds: 4, linkedKitchenIngredient: 'oats' },
  { id: 'si-sambar-chutney', stallId: 'south-indian', name: 'Sambar & Coconut Chutney Trio', category: 'Sides', spriteKey: 'sambar', cookingAnim: 'curry-simmer', ingredients: 'Aromatic lentil vegetable sambar with fresh coconut & tomato chutneys', isVeg: true, price: 45, prepSeconds: 3, linkedKitchenIngredient: 'lentils' },
  { id: 'si-filter-coffee', stallId: 'south-indian', name: 'Madras Filter Coffee', category: 'Beverages', spriteKey: 'filter-coffee', cookingAnim: 'idli-steam', ingredients: 'Frothed chicory-coffee decoction & hot milk in brass tumbler', isVeg: true, isDrink: true, price: 50, prepSeconds: 3, linkedKitchenIngredient: 'milk' },

  // 2. INDIAN KITCHEN
  { id: 'in-paneer', stallId: 'indian', name: 'Paneer Butter Masala', category: 'Curries', spriteKey: 'paneer-curry', cookingAnim: 'curry-simmer', ingredients: 'Soft paneer cubes in velvety tomato-cashew butter gravy', isVeg: true, price: 155, prepSeconds: 5, linkedKitchenIngredient: 'paneer' },
  { id: 'in-veg-biryani', stallId: 'indian', name: 'Royal Veg Dum Biryani', category: 'Rice & Biryani', spriteKey: 'biryani', cookingAnim: 'curry-simmer', ingredients: 'Saffron basmati rice layered with spiced veggies, mint & raita', isVeg: true, price: 150, prepSeconds: 5, linkedKitchenIngredient: 'rice' },
  { id: 'in-chicken-biryani', stallId: 'indian', name: 'Hyderabadi Chicken Biryani', category: 'Rice & Biryani', spriteKey: 'biryani', cookingAnim: 'curry-simmer', ingredients: 'Slow-cooked saffron basmati rice with marinated chicken & raita', isVeg: false, price: 185, prepSeconds: 5, linkedKitchenIngredient: 'rice' },
  { id: 'in-butter-chicken', stallId: 'indian', name: 'Creamy Butter Chicken', category: 'Curries', spriteKey: 'paneer-curry', cookingAnim: 'curry-simmer', ingredients: 'Char-grilled chicken simmered in rich spiced tomato cream sauce', isVeg: false, price: 190, prepSeconds: 5, linkedKitchenIngredient: 'butter' },
  { id: 'in-fried-rice', stallId: 'indian', name: 'Aromatic Street Fried Rice', category: 'Rice & Biryani', spriteKey: 'fried-rice', cookingAnim: 'wok-toss', ingredients: 'Wok-tossed basmati rice with carrots, spring onion & soy spices', isVeg: true, price: 120, prepSeconds: 4, linkedKitchenIngredient: 'rice' },
  { id: 'in-naan', stallId: 'indian', name: 'Garlic Butter Naan', category: 'Breads', spriteKey: 'naan', cookingAnim: 'pizza-oven', ingredients: 'Fluffy clay-tandoor flatbread brushed with roasted garlic butter', isVeg: true, price: 55, prepSeconds: 3, linkedKitchenIngredient: 'wheat-flour' },
  { id: 'in-roti', stallId: 'indian', name: 'Tandoori Whole-Wheat Roti', category: 'Breads', spriteKey: 'naan', cookingAnim: 'pizza-oven', ingredients: 'Crisp whole-wheat tandoor flatbread with light ghee', isVeg: true, price: 40, prepSeconds: 3, linkedKitchenIngredient: 'wheat-flour' },
  { id: 'in-dal', stallId: 'indian', name: 'Smoky Dal Tadka', category: 'Curries', spriteKey: 'sambar', cookingAnim: 'curry-simmer', ingredients: 'Yellow lentils tempered with cumin, garlic & red chili', isVeg: true, price: 110, prepSeconds: 4, linkedKitchenIngredient: 'lentils' },

  // 3. PIZZA & PASTA
  { id: 'pp-margherita', stallId: 'pizza-pasta', name: 'Margherita Pizza', category: 'Pizza', spriteKey: 'pizza', cookingAnim: 'pizza-oven', ingredients: 'San Marzano tomato sauce, melted mozzarella & fresh basil leaves', isVeg: true, price: 145, prepSeconds: 5, linkedKitchenIngredient: 'cheese' },
  { id: 'pp-farmfresh', stallId: 'pizza-pasta', name: 'Farm-Fresh Veggie Pizza', category: 'Pizza', spriteKey: 'pizza', cookingAnim: 'pizza-oven', ingredients: 'Bell peppers, sweet corn, mushrooms, olives & bubbling cheese', isVeg: true, price: 170, prepSeconds: 5, linkedKitchenIngredient: 'cheese' },
  { id: 'pp-pepperoni', stallId: 'pizza-pasta', name: 'Smoky Chicken Pepperoni Pizza', category: 'Pizza', spriteKey: 'pizza', cookingAnim: 'pizza-oven', ingredients: 'Blistered crust with spiced chicken pepperoni & stretched mozzarella', isVeg: false, price: 195, prepSeconds: 5, linkedKitchenIngredient: 'cheese' },
  { id: 'pp-garlic-bread', stallId: 'pizza-pasta', name: 'Cheesy Garlic Bread', category: 'Sides', spriteKey: 'garlic-bread', cookingAnim: 'pizza-oven', ingredients: 'Toasted artisan baguette with herb garlic butter & melted cheese', isVeg: true, price: 85, prepSeconds: 4, linkedKitchenIngredient: 'bread' },
  { id: 'pp-pasta', stallId: 'pizza-pasta', name: 'Creamy Pink Sauce Pasta', category: 'Pasta', spriteKey: 'pasta', cookingAnim: 'curry-simmer', ingredients: 'Al-dente penne in velvety blush tomato-parmesan herb sauce', isVeg: true, price: 140, prepSeconds: 5, linkedKitchenIngredient: 'pasta' },
  { id: 'pp-lasagna', stallId: 'pizza-pasta', name: 'Oven-Baked Veggie Lasagna', category: 'Pasta', spriteKey: 'lasagna', cookingAnim: 'pizza-oven', ingredients: 'Layered pasta sheets, ricotta, roasted veggies & golden cheese top', isVeg: true, price: 175, prepSeconds: 5, linkedKitchenIngredient: 'pasta' },

  // 4. BURGER CLUB
  { id: 'bc-veg-burger', stallId: 'burger-club', name: 'Crispy Veg Club Burger', category: 'Burgers', spriteKey: 'burger', cookingAnim: 'burger-assemble', ingredients: 'Toasted brioche bun, crispy herb veggie patty, cheddar & lettuce', isVeg: true, price: 115, prepSeconds: 4, linkedKitchenIngredient: 'bread' },
  { id: 'bc-chicken-burger', stallId: 'burger-club', name: 'Classic Chicken Burger', category: 'Burgers', spriteKey: 'burger', cookingAnim: 'burger-assemble', ingredients: 'Juicy grilled chicken fillet, melted cheese, pickles & pastel mayo', isVeg: false, price: 145, prepSeconds: 5, linkedKitchenIngredient: 'bread' },
  { id: 'bc-fries', stallId: 'burger-club', name: 'Golden Peri-Peri Fries', category: 'Sides', spriteKey: 'fries', cookingAnim: 'fries-fryer', ingredients: 'Double-fried crispy potatoes dusted with zesty seasoning', isVeg: true, price: 75, prepSeconds: 4, linkedKitchenIngredient: 'potatoes' },
  { id: 'bc-sandwich', stallId: 'burger-club', name: 'Triple-Decker Club Sandwich', category: 'Sandwiches', spriteKey: 'sandwich', cookingAnim: 'burger-assemble', ingredients: 'Toasted layers of melted cheddar, tomato, cucumber & mint spread', isVeg: true, price: 105, prepSeconds: 4, linkedKitchenIngredient: 'bread' },
  { id: 'bc-wrap', stallId: 'burger-club', name: 'Paneer Crunch Wrap', category: 'Wraps', spriteKey: 'wrap', cookingAnim: 'burger-assemble', ingredients: 'Warm tortilla filled with grilled paneer, crisp slaw & smoky dip', isVeg: true, price: 115, prepSeconds: 4, linkedKitchenIngredient: 'paneer' },
  { id: 'bc-chicken-wrap', stallId: 'burger-club', name: 'Smoky Chicken Wrap', category: 'Wraps', spriteKey: 'wrap', cookingAnim: 'burger-assemble', ingredients: 'Grilled spiced chicken strips, lettuce & garlic sauce in soft wrap', isVeg: false, price: 135, prepSeconds: 4, linkedKitchenIngredient: 'bread' },

  // 5. WAFFLES & CAKE
  { id: 'wc-choco-waffle', stallId: 'waffles-cake', name: 'Belgian Chocolate Waffle', category: 'Waffles', spriteKey: 'waffle', cookingAnim: 'waffle-iron', ingredients: 'Crisp warm waffle drenched in melted dark & milk chocolate', isVeg: true, price: 115, prepSeconds: 4, linkedKitchenIngredient: 'chocolate' },
  { id: 'wc-berry-waffle', stallId: 'waffles-cake', name: 'Strawberry Cream Waffle', category: 'Waffles', spriteKey: 'waffle', cookingAnim: 'waffle-iron', ingredients: 'Golden waffle topped with fresh strawberries, whipped cream & syrup', isVeg: true, price: 125, prepSeconds: 4, linkedKitchenIngredient: 'strawberries' },
  { id: 'wc-pancakes', stallId: 'waffles-cake', name: 'Fluffy Maple Pancakes', category: 'Pancakes', spriteKey: 'pancake', cookingAnim: 'waffle-iron', ingredients: 'Three cloud-soft buttermilk pancakes with butter pat & maple drizzle', isVeg: true, price: 110, prepSeconds: 4, linkedKitchenIngredient: 'flour' },
  { id: 'wc-brownie', stallId: 'waffles-cake', name: 'Warm Fudge Brownie', category: 'Cakes & Bakes', spriteKey: 'brownie', cookingAnim: 'pizza-oven', ingredients: 'Gooey Belgian cocoa brownie with roasted walnuts & fudge swirl', isVeg: true, price: 90, prepSeconds: 3, linkedKitchenIngredient: 'chocolate' },
  { id: 'wc-cupcake', stallId: 'waffles-cake', name: 'Sakura Frosting Cupcake', category: 'Cakes & Bakes', spriteKey: 'cupcake', cookingAnim: 'waffle-iron', ingredients: 'Vanilla bean sponge swirled with blush strawberry buttercream', isVeg: true, price: 70, prepSeconds: 3, linkedKitchenIngredient: 'flour' },
  { id: 'wc-pastry', stallId: 'waffles-cake', name: 'Pastel Berry Cream Pastry', category: 'Cakes & Bakes', spriteKey: 'pastry', cookingAnim: 'waffle-iron', ingredients: 'Layered chiffon sponge with berries, cream & pastel sugar pearls', isVeg: true, price: 95, prepSeconds: 3, linkedKitchenIngredient: 'strawberries', festivalSpecial: true },

  // 6. FRESH JUICE BAR
  { id: 'jb-orange', stallId: 'juice-bar', name: 'Fresh Orange Juice', category: 'Juices', spriteKey: 'juice', cookingAnim: 'juice-blender', ingredients: '100% freshly pressed Valencia oranges served chilled', isVeg: true, isDrink: true, price: 70, prepSeconds: 3, linkedKitchenIngredient: 'oranges' },
  { id: 'jb-watermelon', stallId: 'juice-bar', name: 'Chilled Watermelon Juice', category: 'Juices', spriteKey: 'juice', cookingAnim: 'juice-blender', ingredients: 'Sweet ruby watermelon blended fresh with mint leaves', isVeg: true, isDrink: true, price: 65, prepSeconds: 3, linkedKitchenIngredient: 'strawberries' },
  { id: 'jb-mango-shake', stallId: 'juice-bar', name: 'Alphonso Mango Shake', category: 'Shakes', spriteKey: 'smoothie', cookingAnim: 'juice-blender', ingredients: 'Ripe Alphonso mangoes whipped with chilled milk & cream', isVeg: true, isDrink: true, price: 95, prepSeconds: 4, linkedKitchenIngredient: 'milk' },
  { id: 'jb-berry-smoothie', stallId: 'juice-bar', name: 'Strawberry Berry Smoothie', category: 'Smoothies', spriteKey: 'smoothie', cookingAnim: 'juice-blender', ingredients: 'Thick blended strawberries, yogurt & honey drizzle', isVeg: true, isDrink: true, price: 100, prepSeconds: 4, linkedKitchenIngredient: 'strawberries' },
  { id: 'jb-milkshake', stallId: 'juice-bar', name: 'Belgian Choco Milkshake', category: 'Shakes', spriteKey: 'smoothie', cookingAnim: 'juice-blender', ingredients: 'Rich cocoa ice cream spun thick with whipped cream crown', isVeg: true, isDrink: true, price: 105, prepSeconds: 4, linkedKitchenIngredient: 'chocolate' },
  { id: 'jb-fruit-bowl', stallId: 'juice-bar', name: 'Rainbow Fresh Fruit Bowl', category: 'Fruit Bowls', spriteKey: 'fruit-bowl', cookingAnim: 'juice-blender', ingredients: 'Seasonal strawberries, mango, kiwi, melon & mint leaf garnish', isVeg: true, price: 90, prepSeconds: 3, linkedKitchenIngredient: 'strawberries' },

  // 7. ICE CREAM PARLOUR
  { id: 'ic-vanilla', stallId: 'ice-cream', name: 'Madagascar Vanilla Scoop', category: 'Scoops', spriteKey: 'ice-cream', cookingAnim: 'icecream-scoop', ingredients: 'Velvety vanilla bean gelato in a crisp waffle cone', isVeg: true, price: 65, prepSeconds: 3, linkedKitchenIngredient: 'milk' },
  { id: 'ic-chocolate', stallId: 'ice-cream', name: 'Belgian Chocolate Scoop', category: 'Scoops', spriteKey: 'ice-cream', cookingAnim: 'icecream-scoop', ingredients: 'Double-dark Dutch cocoa gelato topped with choco curls', isVeg: true, price: 75, prepSeconds: 3, linkedKitchenIngredient: 'chocolate' },
  { id: 'ic-strawberry', stallId: 'ice-cream', name: 'Pink Strawberry Scoop', category: 'Scoops', spriteKey: 'ice-cream', cookingAnim: 'icecream-scoop', ingredients: 'Real crushed strawberries churned into blush cream', isVeg: true, price: 75, prepSeconds: 3, linkedKitchenIngredient: 'strawberries' },
  { id: 'ic-mango', stallId: 'ice-cream', name: 'Alphonso Mango Scoop', category: 'Scoops', spriteKey: 'ice-cream', cookingAnim: 'icecream-scoop', ingredients: 'Silky tropical mango sorbet-gelato blend', isVeg: true, price: 75, prepSeconds: 3, linkedKitchenIngredient: 'milk' },
  { id: 'ic-butterscotch', stallId: 'ice-cream', name: 'Crunchy Butterscotch Scoop', category: 'Scoops', spriteKey: 'ice-cream', cookingAnim: 'icecream-scoop', ingredients: 'Caramelized praline bits folded into creamy butterscotch', isVeg: true, price: 75, prepSeconds: 3, linkedKitchenIngredient: 'milk' },
  { id: 'ic-sundae', stallId: 'ice-cream', name: 'Sakura Royal Sundae + Toppings', category: 'Sundaes', spriteKey: 'sundae', cookingAnim: 'icecream-scoop', ingredients: 'Triple pastel scoops with fudge, rainbow sprinkles, waffle wafer & cherry', isVeg: true, price: 125, prepSeconds: 4, linkedKitchenIngredient: 'milk', festivalSpecial: true },

  // 8. STREET SNACKS
  { id: 'ss-panipuri', stallId: 'street-snacks', name: 'Crispy Pani Puri (6 pcs)', category: 'Chaat', spriteKey: 'pani-puri', cookingAnim: 'burger-assemble', ingredients: 'Hollow semolina crisps stuffed with spiced potato & tangy mint water', isVeg: true, price: 55, prepSeconds: 3, linkedKitchenIngredient: 'potatoes' },
  { id: 'ss-pavbhaji', stallId: 'street-snacks', name: 'Mumbai Butter Pav Bhaji', category: 'Chaat', spriteKey: 'pav-bhaji', cookingAnim: 'dosa-tawa', ingredients: 'Spiced mashed veggie bhaji topped with butter & toasted soft pav', isVeg: true, price: 95, prepSeconds: 4, linkedKitchenIngredient: 'butter' },
  { id: 'ss-momos', stallId: 'street-snacks', name: 'Steamed Veg Momos (6 pcs)', category: 'Street Bites', spriteKey: 'momos', cookingAnim: 'idli-steam', ingredients: 'Delicate hand-folded dumplings served with spicy sesame-chili dip', isVeg: true, price: 85, prepSeconds: 4, linkedKitchenIngredient: 'flour' },
  { id: 'ss-samosa', stallId: 'street-snacks', name: 'Crispy Punjabi Samosa (2 pcs)', category: 'Street Bites', spriteKey: 'samosa', cookingAnim: 'fries-fryer', ingredients: 'Flaky golden pastry stuffed with spiced peas, potato & tamarind chutney', isVeg: true, price: 50, prepSeconds: 3, linkedKitchenIngredient: 'potatoes' },
  { id: 'ss-noodles', stallId: 'street-snacks', name: 'Sizzling Street Hakka Noodles', category: 'Wok', spriteKey: 'noodles', cookingAnim: 'wok-toss', ingredients: 'High-flame wok noodles tossed with crisp veggies & aromatic soy glaze', isVeg: true, price: 110, prepSeconds: 4, linkedKitchenIngredient: 'maggi-noodles' },
  { id: 'ss-springrolls', stallId: 'street-snacks', name: 'Crunchy Veg Spring Rolls', category: 'Street Bites', spriteKey: 'spring-roll', cookingAnim: 'fries-fryer', ingredients: 'Golden crispy rolls filled with julienned veggies & sweet chili dip', isVeg: true, price: 85, prepSeconds: 4, linkedKitchenIngredient: 'flour' },
  { id: 'ss-fries', stallId: 'street-snacks', name: 'Salted Street French Fries', category: 'Street Bites', spriteKey: 'fries', cookingAnim: 'fries-fryer', ingredients: 'Hot crispy salted fries with ketchup & herb mayo dip', isVeg: true, price: 65, prepSeconds: 3, linkedKitchenIngredient: 'potatoes' },
];

export function getTodayDateString(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * Deterministic daily special dish per stall (rotates daily, 15% discount in virtual coins).
 */
export function getDailySpecialIds(): Set<string> {
  const dayNum = Math.floor(Date.now() / 86400000);
  const specials = new Set<string>();
  for (const stall of FOOD_STALLS) {
    const dishes = FOOD_STREET_MENU.filter((m) => m.stallId === stall.id);
    if (dishes.length > 0) {
      specials.add(dishes[dayNum % dishes.length].id);
    }
  }
  return specials;
}

export function getEffectiveDishPrice(item: FoodMenuItem, dailySpecials: Set<string>): number {
  return dailySpecials.has(item.id) ? Math.max(20, Math.round(item.price * 0.85)) : item.price;
}

export function loadFoodStreetState(): FoodStreetPersistedState {
  try {
    const raw = window.localStorage.getItem(FOOD_STREET_STORAGE_KEY);
    if (!raw) return EMPTY_FOOD_STREET_STATE;
    const parsed = JSON.parse(raw) as Partial<FoodStreetPersistedState>;
    return {
      ...EMPTY_FOOD_STREET_STATE,
      ...parsed,
      coins: typeof parsed.coins === 'number' && Number.isFinite(parsed.coins) ? Math.max(0, parsed.coins) : STARTING_MARKET_COINS,
      inventory: Array.isArray(parsed.inventory) ? parsed.inventory : [],
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      eatenDishIds: Array.isArray(parsed.eatenDishIds) ? parsed.eatenDishIds : [],
      orderedStallIds: Array.isArray(parsed.orderedStallIds) ? parsed.orderedStallIds : [],
      unlockedAchievementIds: Array.isArray(parsed.unlockedAchievementIds) ? parsed.unlockedAchievementIds : [],
    };
  } catch {
    return EMPTY_FOOD_STREET_STATE;
  }
}

export function saveFoodStreetState(state: FoodStreetPersistedState): void {
  try {
    window.localStorage.setItem(FOOD_STREET_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function evaluateFoodAchievements(
  state: FoodStreetPersistedState
): { nextState: FoodStreetPersistedState; newlyUnlocked: FoodAchievementDef[] } {
  const owned = new Set(state.unlockedAchievementIds);
  const newlyUnlocked: FoodAchievementDef[] = [];

  const check = (id: string, cond: boolean) => {
    if (cond && !owned.has(id)) {
      const def = FOOD_ACHIEVEMENTS.find((a) => a.id === id);
      if (def) {
        owned.add(id);
        newlyUnlocked.push(def);
      }
    }
  };

  check('first-feast', state.eatenDishIds.length >= 1);
  check('cuisine-explorer', state.orderedStallIds.length >= 4);
  check('all-eight-stalls', state.orderedStallIds.length >= 8);
  check('social-diner', state.dinedWithFriendCount >= 1);
  check('food-photographer', state.photosTaken >= 2);

  if (newlyUnlocked.length === 0) return { nextState: state, newlyUnlocked: [] };

  const bonus = newlyUnlocked.reduce((sum, a) => sum + a.rewardCoins, 0);
  return {
    nextState: {
      ...state,
      coins: state.coins + bonus,
      unlockedAchievementIds: Array.from(owned),
    },
    newlyUnlocked,
  };
}
