export const BLOSSOM_SUPERMARKET_STORAGE_KEY = 'sriyas-world-blossom-supermarket-v1';

export type SupermarketDeptId =
  | 'produce'
  | 'dairy-meat'
  | 'bakery-grains'
  | 'snacks-drinks'
  | 'frozen-essentials'
  | 'organic-healthy'
  | 'imported-chocolate'
  | 'coffee-tea'
  | 'gourmet-cheese'
  | 'indian-groceries'
  | 'personal-care'
  | 'household'
  | 'pet-supplies'
  | 'flowers-gifts';

export type GrocerySpriteKind =
  | 'apple' | 'banana' | 'orange' | 'strawberry' | 'grapes' | 'mango'
  | 'tomato' | 'potato' | 'onion' | 'carrot' | 'broccoli' | 'spinach'
  | 'milk' | 'yogurt' | 'butter' | 'cheese' | 'paneer' | 'eggs' | 'meat' | 'fish'
  | 'bread' | 'croissant' | 'cake' | 'rice' | 'flour' | 'chips' | 'chocolate'
  | 'drink' | 'icecream' | 'oil' | 'spices' | 'coffee' | 'toiletries' | 'household'
  | 'pet' | 'flowers' | 'juice';

export interface SupermarketDeptSpec {
  id: SupermarketDeptId;
  title: string;
  shortLabel: string;
  subtitle: string;
  accent: string;
  x: number;
  w: number;
  row: 'back' | 'island';
  displayStyle: 'wood-produce' | 'glass-fridge' | 'warm-bakery' | 'champagne-shelf' | 'floral-stand';
}

export interface SupermarketProduct {
  id: string;
  deptId: SupermarketDeptId;
  name: string;
  unitLabel: string;
  price: number;
  sprite: GrocerySpriteKind;
  colorHex: string;
  description: string;
  kitchenIngredientId: string; // Maps directly to Apartment Fridge/Pantry!
}

export interface JuiceBarDrink {
  id: string;
  name: string;
  price: number;
  colorHex: string;
  garnishHex: string;
  description: string;
}

export interface SupermarketReceipt {
  id: string;
  receiptNo: string;
  dateISO: string;
  summary: string;
  itemCount: number;
  totalCoins: number;
  balanceAfter: number;
}

export interface SupermarketPersistedState {
  coins: number;
  carrierMode: 'trolley' | 'basket';
  purchaseHistory: SupermarketReceipt[];
  drinksEnjoyed: number;
  totalItemsBought: number;
  lastDailyAllowanceDate: string | null;
}

export const EMPTY_SUPERMARKET_STATE: SupermarketPersistedState = {
  coins: 2000,
  carrierMode: 'trolley',
  purchaseHistory: [], // Strictly EMPTY on first start!
  drinksEnjoyed: 0,
  totalItemsBought: 0,
  lastDailyAllowanceDate: null,
};

// 14 Grocery Aisles & Specialty Departments + Separate Juice Bar & Marble Checkout Counter
export const SUPERMARKET_DEPARTMENTS: SupermarketDeptSpec[] = [
  // BACK WALL (8 main luxury chilled/wooden aisles, x = 350..3090)
  { id: 'produce', title: 'Fresh Fruits & Vegetables', shortLabel: 'FRESH PRODUCE', subtitle: 'Organic orchard fruits, crisp veggies & weighing scale', accent: '#58C482', x: 360, w: 300, row: 'back', displayStyle: 'wood-produce' },
  { id: 'dairy-meat', title: 'Dairy, Eggs & Fresh Meat', shortLabel: 'DAIRY & MEAT', subtitle: 'Glass-bottle milk, paneer, eggs, chicken & salmon chiller', accent: '#75BDF5', x: 690, w: 300, row: 'back', displayStyle: 'glass-fridge' },
  { id: 'bakery-grains', title: 'Bakery, Rice & Flour', shortLabel: 'ARTISAN BAKERY', subtitle: 'Warm croissants, loaves, cakes, basmati rice & oats', accent: '#E8A857', x: 1020, w: 300, row: 'back', displayStyle: 'warm-bakery' },
  { id: 'snacks-drinks', title: 'Snacks, Chocolate & Drinks', shortLabel: 'SNACKS & DRINKS', subtitle: 'Crisps, biscuits, chocolates & chilled glass beverages', accent: '#FF6FAD', x: 1350, w: 300, row: 'back', displayStyle: 'glass-fridge' },
  { id: 'frozen-essentials', title: 'Frozen & Pantry Essentials', shortLabel: 'FROZEN & PANTRY', subtitle: 'Ice cream tubs, frozen veggies, olive oil & pulses', accent: '#9B7FE6', x: 1680, w: 300, row: 'back', displayStyle: 'glass-fridge' },
  { id: 'indian-groceries', title: 'Indian Groceries & Spices', shortLabel: 'INDIAN SPICES', subtitle: 'Garam masala, Kashmiri saffron, pure ghee & dal', accent: '#DF9B52', x: 2010, w: 300, row: 'back', displayStyle: 'champagne-shelf' },
  { id: 'personal-care', title: 'Personal Care & Toiletries', shortLabel: 'PERSONAL CARE', subtitle: 'Botanical body wash, silk shampoo & hand creams', accent: '#FF9FCB', x: 2340, w: 280, row: 'back', displayStyle: 'champagne-shelf' },
  { id: 'household', title: 'Cleaning & Household', shortLabel: 'HOUSEHOLD', subtitle: 'Eco lavender cleansers, linen mist & essentials', accent: '#8CCBFF', x: 2650, w: 280, row: 'back', displayStyle: 'champagne-shelf' },

  // FOREGROUND LUXURY BOUTIQUE ISLANDS (6 specialty organic islands)
  { id: 'organic-healthy', title: 'Organic & Healthy Foods', shortLabel: 'ORGANIC HEALTH', subtitle: 'Matcha granola, quinoa, chia bowls & superfoods', accent: '#58C482', x: 430, w: 260, row: 'island', displayStyle: 'wood-produce' },
  { id: 'imported-chocolate', title: 'Imported Chocolates', shortLabel: 'CHOCOLATIER', subtitle: 'Belgian pralines & Kyoto matcha truffles', accent: '#8D5B4C', x: 760, w: 250, row: 'island', displayStyle: 'champagne-shelf' },
  { id: 'coffee-tea', title: 'Premium Coffee & Tea', shortLabel: 'COFFEE & TEA', subtitle: 'Single-origin espresso beans & Darjeeling tea', accent: '#B07D56', x: 1080, w: 250, row: 'island', displayStyle: 'warm-bakery' },
  { id: 'gourmet-cheese', title: 'Gourmet Cheese Counter', shortLabel: 'GOURMET CHEESE', subtitle: 'Artisan French brie & aged Parmigiano wedges', accent: '#DFC088', x: 1400, w: 250, row: 'island', displayStyle: 'glass-fridge' },
  { id: 'pet-supplies', title: 'Pet Food & Supplies', shortLabel: 'PET CORNER', subtitle: 'Organic salmon treats & pastel ceramic bowls', accent: '#FFB49A', x: 1720, w: 240, row: 'island', displayStyle: 'champagne-shelf' },
  { id: 'flowers-gifts', title: 'Flowers & Gift Baskets', shortLabel: 'FLOWERS & GIFTS', subtitle: 'Fresh tulip wraps & organic fruit gift hampers', accent: '#FF85B8', x: 2030, w: 250, row: 'island', displayStyle: 'floral-stand' },
];

export const SUPERMARKET_PRODUCTS: SupermarketProduct[] = [
  // 1. FRESH FRUITS & VEGETABLES (All 12 specified items!)
  { id: 'sm-apples', deptId: 'produce', name: 'Honeycrisp Apples', unitLabel: '1 kg basket', price: 45, sprite: 'apple', colorHex: '#E84A69', description: 'Crisp ruby orchard apples weighed fresh at the scale.', kitchenIngredientId: 'apples' },
  { id: 'sm-bananas', deptId: 'produce', name: 'Organic Bananas', unitLabel: '6 pcs bunch', price: 30, sprite: 'banana', colorHex: '#FFE066', description: 'Sweet golden organic bananas packed with energy.', kitchenIngredientId: 'bananas' },
  { id: 'sm-oranges', deptId: 'produce', name: 'Valencia Oranges', unitLabel: '1 kg bag', price: 40, sprite: 'orange', colorHex: '#FF9F43', description: 'Juicy sun-ripened citrus oranges for snacking & juice.', kitchenIngredientId: 'oranges' },
  { id: 'sm-strawberries', deptId: 'produce', name: 'Pastel Farm Strawberries', unitLabel: '250g punnet', price: 65, sprite: 'strawberry', colorHex: '#FF5C8A', description: 'Fragrant jewel-red strawberries picked this morning.', kitchenIngredientId: 'strawberries' },
  { id: 'sm-grapes', deptId: 'produce', name: 'Seedless Green Grapes', unitLabel: '500g pack', price: 55, sprite: 'grapes', colorHex: '#7ED957', description: 'Crisp chilled emerald grapes in breathable wrap.', kitchenIngredientId: 'apples' },
  { id: 'sm-mangoes', deptId: 'produce', name: 'Alphonso Gold Mangoes', unitLabel: '2 pcs box', price: 85, sprite: 'mango', colorHex: '#FFB703', description: 'Velvety sweet golden mangoes from sunny orchards.', kitchenIngredientId: 'oranges' },
  { id: 'sm-tomatoes', deptId: 'produce', name: 'Vine-Ripened Tomatoes', unitLabel: '500g', price: 32, sprite: 'tomato', colorHex: '#EE5253', description: 'Plump organic tomatoes still on the green vine.', kitchenIngredientId: 'tomatoes' },
  { id: 'sm-potatoes', deptId: 'produce', name: 'Golden Baby Potatoes', unitLabel: '1 kg', price: 28, sprite: 'potato', colorHex: '#D4A373', description: 'Creamy farm potatoes perfect for roasting or curries.', kitchenIngredientId: 'potatoes' },
  { id: 'sm-onions', deptId: 'produce', name: 'Sweet Pink Onions', unitLabel: '1 kg', price: 26, sprite: 'onion', colorHex: '#D883B7', description: 'Aromatic culinary onions for soups & Indian gravies.', kitchenIngredientId: 'onions' },
  { id: 'sm-carrots', deptId: 'produce', name: 'Heirloom Baby Carrots', unitLabel: '500g', price: 34, sprite: 'carrot', colorHex: '#FF7F50', description: 'Sweet crunchy orange carrots freshly washed.', kitchenIngredientId: 'carrots' },
  { id: 'sm-broccoli', deptId: 'produce', name: 'Organic Broccoli Crown', unitLabel: '1 head', price: 42, sprite: 'broccoli', colorHex: '#38A169', description: 'Tender emerald florets chilled in misted baskets.', kitchenIngredientId: 'spinach' },
  { id: 'sm-spinach', deptId: 'produce', name: 'Baby Spinach Leaves', unitLabel: '200g pack', price: 38, sprite: 'spinach', colorHex: '#2F855A', description: 'Triple-washed tender organic baby spinach greens.', kitchenIngredientId: 'spinach' },

  // 2. DAIRY, EGGS & MEAT (All 8 specified items!)
  { id: 'sm-milk', deptId: 'dairy-meat', name: 'Glass-Bottle Farm Milk', unitLabel: '1 Litre', price: 48, sprite: 'milk', colorHex: '#FFFDF9', description: 'Creamy chilled grass-fed milk in reusable glass.', kitchenIngredientId: 'milk' },
  { id: 'sm-yogurt', deptId: 'dairy-meat', name: 'Greek Honey Yogurt', unitLabel: '400g tub', price: 54, sprite: 'yogurt', colorHex: '#FFEAF4', description: 'Thick probiotic yogurt chilled at 4°C.', kitchenIngredientId: 'milk' },
  { id: 'sm-butter', deptId: 'dairy-meat', name: 'Cultured French Butter', unitLabel: '250g block', price: 62, sprite: 'butter', colorHex: '#FFE885', description: 'Rich golden sea-salt butter for baking & toast.', kitchenIngredientId: 'butter' },
  { id: 'sm-cheese', deptId: 'dairy-meat', name: 'Aged Cheddar Slices', unitLabel: '200g pack', price: 68, sprite: 'cheese', colorHex: '#FFCA3A', description: 'Creamy melting cheddar for sandwiches & pasta.', kitchenIngredientId: 'cheese' },
  { id: 'sm-paneer', deptId: 'dairy-meat', name: 'Fresh Malai Paneer', unitLabel: '250g block', price: 64, sprite: 'paneer', colorHex: '#FFF6E8', description: 'Soft artisan cottage cheese for curries & tikka.', kitchenIngredientId: 'paneer' },
  { id: 'sm-eggs', deptId: 'dairy-meat', name: 'Free-Range Egg Carton', unitLabel: '12 eggs', price: 58, sprite: 'eggs', colorHex: '#F3DFC1', description: 'Pasture-raised golden-yolk eggs in pastel carton.', kitchenIngredientId: 'eggs' },
  { id: 'sm-chicken', deptId: 'dairy-meat', name: 'Fresh Chicken Breast', unitLabel: '500g chilled', price: 115, sprite: 'meat', colorHex: '#F4A6A6', description: 'Hygienically sealed lean poultry from chilled case.', kitchenIngredientId: 'chicken' },
  { id: 'sm-fish', deptId: 'dairy-meat', name: 'Atlantic Salmon Fillet', unitLabel: '350g chilled', price: 145, sprite: 'fish', colorHex: '#FF8C7A', description: 'Fresh omega-rich fillet kept on crushed ice.', kitchenIngredientId: 'chicken' },

  // 3. BAKERY, RICE & FLOUR (All 9 specified items!)
  { id: 'sm-bread', deptId: 'bakery-grains', name: 'Warm Sourdough Loaf', unitLabel: '1 loaf', price: 52, sprite: 'bread', colorHex: '#D49A6A', description: 'Crisp golden crust baked fresh in our stone oven.', kitchenIngredientId: 'bread' },
  { id: 'sm-croissants', deptId: 'bakery-grains', name: 'Parisian Butter Croissants', unitLabel: '4 pcs box', price: 78, sprite: 'croissant', colorHex: '#E8B16D', description: 'Flaky 27-layer pastry straight from warm display.', kitchenIngredientId: 'bread' },
  { id: 'sm-muffins', deptId: 'bakery-grains', name: 'Blueberry Crumble Muffins', unitLabel: '2 pcs', price: 58, sprite: 'cake', colorHex: '#9B8CE8', description: 'Soft bakery muffins bursting with sweet berries.', kitchenIngredientId: 'bread' },
  { id: 'sm-cake', deptId: 'bakery-grains', name: 'Strawberry Cream Cake', unitLabel: '2 slices', price: 95, sprite: 'cake', colorHex: '#FF9FCB', description: 'Pastel sponge cake layered with chantilly cream.', kitchenIngredientId: 'sugar' },
  { id: 'sm-cookies', deptId: 'bakery-grains', name: 'Belgian Choco Cookies', unitLabel: '6 pcs tin', price: 66, sprite: 'chips', colorHex: '#B97A56', description: 'Chewy warm cookies studded with dark chunks.', kitchenIngredientId: 'chocolate' },
  { id: 'sm-rice', deptId: 'bakery-grains', name: 'Aged Royal Basmati Rice', unitLabel: '2 kg sack', price: 98, sprite: 'rice', colorHex: '#FFF8EB', description: 'Extra-long fragrant Himalayan basmati grains.', kitchenIngredientId: 'rice' },
  { id: 'sm-flour', deptId: 'bakery-grains', name: 'Organic Stone-Ground Flour', unitLabel: '2 kg bag', price: 64, sprite: 'flour', colorHex: '#F4E8D6', description: 'Fine unbleached flour for rotis, cakes & pasta.', kitchenIngredientId: 'flour' },
  { id: 'sm-oats', deptId: 'bakery-grains', name: 'Rolled Organic Oats', unitLabel: '1 kg', price: 56, sprite: 'flour', colorHex: '#E8D5B7', description: 'Whole-grain hearty oats for overnight jars.', kitchenIngredientId: 'flour' },
  { id: 'sm-cereals', deptId: 'bakery-grains', name: 'Honey Almond Crunch Cereal', unitLabel: '500g box', price: 72, sprite: 'rice', colorHex: '#F3C969', description: 'Toasted crispy clusters glazed with wild honey.', kitchenIngredientId: 'rice' },

  // 4. SNACKS, CHOCOLATE & DRINKS
  { id: 'sm-chips', deptId: 'snacks-drinks', name: 'Sea-Salt Kettle Chips', unitLabel: '180g bag', price: 44, sprite: 'chips', colorHex: '#FFD166', description: 'Thick-cut golden crisps cooked in olive oil.', kitchenIngredientId: 'potatoes' },
  { id: 'sm-biscuits', deptId: 'snacks-drinks', name: 'Shortbread Butter Biscuits', unitLabel: '250g tin', price: 54, sprite: 'chips', colorHex: '#F4D4A4', description: 'Melt-in-mouth Scottish butter biscuits for tea.', kitchenIngredientId: 'flour' },
  { id: 'sm-choc', deptId: 'snacks-drinks', name: 'Hazelnut Silk Chocolate', unitLabel: '100g bar', price: 68, sprite: 'chocolate', colorHex: '#7A4A3A', description: 'Velvety Swiss-style milk chocolate with hazelnuts.', kitchenIngredientId: 'chocolate' },
  { id: 'sm-candy', deptId: 'snacks-drinks', name: 'Sakura Peach Gummy Candy', unitLabel: '150g jar', price: 48, sprite: 'chocolate', colorHex: '#FF9FCB', description: 'Japanese fruit-juice pastel gummy sweets.', kitchenIngredientId: 'sugar' },
  { id: 'sm-juice-pack', deptId: 'snacks-drinks', name: 'Cold-Pressed Berry Juice', unitLabel: '500ml bottle', price: 62, sprite: 'drink', colorHex: '#FF6FAD', description: 'Chilled antioxidant berry juice in glass chiller.', kitchenIngredientId: 'strawberries' },
  { id: 'sm-water', deptId: 'snacks-drinks', name: 'Sparkling Alpine Water', unitLabel: '4-pack glass', price: 52, sprite: 'drink', colorHex: '#A8D8FF', description: 'Crisp mineral sparkling water chilled to perfection.', kitchenIngredientId: 'milk' },

  // 5. FROZEN & ESSENTIALS
  { id: 'sm-frozen-veg', deptId: 'frozen-essentials', name: 'Frozen Sweet Peas & Corn', unitLabel: '500g', price: 46, sprite: 'broccoli', colorHex: '#58C482', description: 'Flash-frozen organic garden medley for quick cooking.', kitchenIngredientId: 'spinach' },
  { id: 'sm-icecream-tub', deptId: 'frozen-essentials', name: 'Vanilla Bean Gelato Tub', unitLabel: '750ml', price: 96, sprite: 'icecream', colorHex: '#FFF2CC', description: 'Creamy Madagascar vanilla bean frozen dessert.', kitchenIngredientId: 'milk' },
  { id: 'sm-oil', deptId: 'frozen-essentials', name: 'Extra Virgin Olive Oil', unitLabel: '750ml', price: 118, sprite: 'oil', colorHex: '#C5B358', description: 'Cold-pressed Mediterranean oil in dark glass.', kitchenIngredientId: 'oil' },
  { id: 'sm-salt-sugar', deptId: 'frozen-essentials', name: 'Pink Salt & Organic Sugar Duo', unitLabel: '2 jars', price: 48, sprite: 'spices', colorHex: '#FFD4E7', description: 'Essential pantry crystal salt & unrefined cane sugar.', kitchenIngredientId: 'sugar' },
  { id: 'sm-pulses', deptId: 'frozen-essentials', name: 'Organic Lentils & Pulses', unitLabel: '1 kg', price: 62, sprite: 'rice', colorHex: '#E07A5F', description: 'Protein-rich red & yellow lentils for comforting dal.', kitchenIngredientId: 'rice' },

  // 6–14. PREMIUM SPECIALTY DEPARTMENTS
  { id: 'sm-org-1', deptId: 'organic-healthy', name: 'Matcha Almond Superfood Granola', unitLabel: '400g', price: 92, sprite: 'flour', colorHex: '#78C7A5', description: 'Baked organic oats dusted with Kyoto matcha.', kitchenIngredientId: 'flour' },
  { id: 'sm-org-2', deptId: 'organic-healthy', name: 'Tri-Color Organic Quinoa', unitLabel: '500g', price: 86, sprite: 'rice', colorHex: '#E5CFA8', description: 'Protein-packed supergrain for fresh salad bowls.', kitchenIngredientId: 'rice' },
  { id: 'sm-imp-1', deptId: 'imported-chocolate', name: 'Belgian Champagne Praline Box', unitLabel: '12 pcs', price: 165, sprite: 'chocolate', colorHex: '#8D5B4C', description: 'Imported luxury truffle box tied with gold ribbon.', kitchenIngredientId: 'chocolate' },
  { id: 'sm-imp-2', deptId: 'imported-chocolate', name: 'Kyoto Nama Matcha Chocolates', unitLabel: '16 cubes', price: 150, sprite: 'chocolate', colorHex: '#58A872', description: 'Silky melt-away Japanese ganache chocolate squares.', kitchenIngredientId: 'chocolate' },
  { id: 'sm-cof-1', deptId: 'coffee-tea', name: 'Ethiopian Single-Origin Beans', unitLabel: '250g', price: 125, sprite: 'coffee', colorHex: '#6F4E37', description: 'Floral jasmine & berry notes for Sriya’s espresso bar.', kitchenIngredientId: 'coffee' },
  { id: 'sm-cof-2', deptId: 'coffee-tea', name: 'Darjeeling First Flush Tea Tin', unitLabel: '100g tin', price: 110, sprite: 'coffee', colorHex: '#DFC088', description: 'Delicate golden muscatel loose-leaf tea.', kitchenIngredientId: 'coffee' },
  { id: 'sm-chz-1', deptId: 'gourmet-cheese', name: 'French Triple-Cream Brie', unitLabel: '200g wheel', price: 135, sprite: 'cheese', colorHex: '#FFF3C4', description: 'Velvety soft-ripened brie from Normandy.', kitchenIngredientId: 'cheese' },
  { id: 'sm-chz-2', deptId: 'gourmet-cheese', name: '24-Month Parmigiano Wedge', unitLabel: '200g', price: 145, sprite: 'cheese', colorHex: '#F3D282', description: 'Crystalline nutty Italian cheese for fresh pasta.', kitchenIngredientId: 'cheese' },
  { id: 'sm-ind-1', deptId: 'indian-groceries', name: 'Royal Garam Masala & Saffron Set', unitLabel: 'Spice box', price: 128, sprite: 'spices', colorHex: '#E07A5F', description: 'Freshly roasted whole spices & Kashmiri saffron strands.', kitchenIngredientId: 'spices' },
  { id: 'sm-ind-2', deptId: 'indian-groceries', name: 'A2 Cultured Bilona Ghee', unitLabel: '500ml jar', price: 140, sprite: 'oil', colorHex: '#FFD166', description: 'Fragrant golden clarified butter in glass jar.', kitchenIngredientId: 'butter' },
  { id: 'sm-per-1', deptId: 'personal-care', name: 'Sakura Silk Botanical Body Wash', unitLabel: '400ml', price: 95, sprite: 'toiletries', colorHex: '#FFB3D9', description: 'Gentle cherry-blossom & oat milk luxury cleanser.', kitchenIngredientId: 'sugar' },
  { id: 'sm-per-2', deptId: 'personal-care', name: 'Camellia Glow Hair Serum', unitLabel: '100ml', price: 115, sprite: 'toiletries', colorHex: '#DFC088', description: 'Lightweight Japanese camellia oil for mirror shine.', kitchenIngredientId: 'oil' },
  { id: 'sm-hou-1', deptId: 'household', name: 'Lavender Eco Dish & Surface Mist', unitLabel: '500ml', price: 68, sprite: 'household', colorHex: '#CDBBFF', description: 'Plant-based sparkling kitchen cleanser with lavender.', kitchenIngredientId: 'sugar' },
  { id: 'sm-pet-1', deptId: 'pet-supplies', name: 'Organic Salmon & Pumpkin Pet Treats', unitLabel: '200g jar', price: 78, sprite: 'pet', colorHex: '#FFB49A', description: 'Wholesome crunchy bites for happy apartment pets.', kitchenIngredientId: 'chicken' },
  { id: 'sm-flw-1', deptId: 'flowers-gifts', name: 'Organic Fruit & Tulip Gift Hamper', unitLabel: 'Gift basket', price: 185, sprite: 'flowers', colorHex: '#FF85B8', description: 'Wicker basket brimming with fresh fruit & blush tulips.', kitchenIngredientId: 'strawberries' },
];

// All 6 Organic Fresh Juice Bar Drinks
export const ORGANIC_JUICE_BAR_MENU: JuiceBarDrink[] = [
  { id: 'jb-orange', name: 'Fresh Orange Juice', price: 48, colorHex: '#FFA94D', garnishHex: '#FFE066', description: '100% cold-pressed Valencia oranges served over crystal ice.' },
  { id: 'jb-watermelon', name: 'Chilled Watermelon Juice', price: 45, colorHex: '#FF6B8B', garnishHex: '#58C482', description: 'Hydrating ruby watermelon pressed with fresh mint leaf.' },
  { id: 'jb-mango', name: 'Alphonso Mango Smoothie', price: 65, colorHex: '#FFC43D', garnishHex: '#FFF6EB', description: 'Thick golden mango blended with chilled oat yogurt.' },
  { id: 'jb-strawberry', name: 'Strawberry Cream Milkshake', price: 72, colorHex: '#FF9FCB', garnishHex: '#FF5C8A', description: 'Pastel farm strawberries spun with vanilla gelato.' },
  { id: 'jb-banana', name: 'Honey Banana Smoothie', price: 58, colorHex: '#FFF0B3', garnishHex: '#DFC088', description: 'Creamy banana smoothie kissed with raw wildflower honey.' },
  { id: 'jb-mixed', name: 'Tropical Mixed Fruit Juice', price: 60, colorHex: '#FF8A65', garnishHex: '#7ED957', description: 'Vibrant blend of mango, orange, berry & golden apple.' },
];

export function getSupermarketTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function loadSupermarketState(): SupermarketPersistedState {
  try {
    const raw = window.localStorage.getItem(BLOSSOM_SUPERMARKET_STORAGE_KEY);
    if (!raw) return EMPTY_SUPERMARKET_STATE;
    const parsed = JSON.parse(raw) as Partial<SupermarketPersistedState>;
    return {
      ...EMPTY_SUPERMARKET_STATE,
      ...parsed,
      coins: typeof parsed.coins === 'number' && Number.isFinite(parsed.coins) ? Math.max(0, parsed.coins) : 2000,
      purchaseHistory: Array.isArray(parsed.purchaseHistory) ? parsed.purchaseHistory : [],
    };
  } catch {
    return EMPTY_SUPERMARKET_STATE;
  }
}

export function saveSupermarketState(state: SupermarketPersistedState): void {
  try {
    window.localStorage.setItem(BLOSSOM_SUPERMARKET_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}
