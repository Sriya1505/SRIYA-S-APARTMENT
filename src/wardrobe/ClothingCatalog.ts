export type WardrobeCategory =
  | 'Tops'
  | 'Bottoms'
  | 'Dresses'
  | 'Outerwear'
  | 'Activewear'
  | 'Nightwear'
  | 'Formalwear'
  | 'Ethnicwear'
  | 'Shoes'
  | 'Bags'
  | 'Watches'
  | 'Necklaces'
  | 'Earrings'
  | 'Rings'
  | 'Bracelets'
  | 'Cooking Outfits'
  | 'Accessories';

export const WARDROBE_CATEGORIES: WardrobeCategory[] = [
  'Tops',
  'Bottoms',
  'Dresses',
  'Outerwear',
  'Activewear',
  'Nightwear',
  'Formalwear',
  'Ethnicwear',
  'Shoes',
  'Bags',
  'Watches',
  'Necklaces',
  'Earrings',
  'Rings',
  'Bracelets',
  'Cooking Outfits',
  'Accessories',
];

export type WardrobeSlot =
  | 'top'
  | 'bottom'
  | 'dress'
  | 'outerwear'
  | 'shoe'
  | 'bag'
  | 'watch'
  | 'necklace'
  | 'earrings'
  | 'ring'
  | 'bracelet'
  | 'accessory';

export type WardrobeOccasion =
  | 'Casual'
  | 'Outdoor'
  | 'Gym'
  | 'Nightwear'
  | 'Formal'
  | 'Party'
  | 'Traditional';

export type GarmentVisualStyle =
  // Tops
  | 'tee-oversized'
  | 'tee-fitted'
  | 'tee-graphic'
  | 'crop-top'
  | 'tank-top'
  | 'hoodie'
  | 'sweatshirt'
  | 'casual-shirt'
  | 'formal-shirt'
  | 'waistcoat'
  | 'sports-bra'
  | 'kurti'
  // Bottoms
  | 'jeans'
  | 'wide-pants'
  | 'cargo'
  | 'joggers'
  | 'shorts'
  | 'mini-skirt'
  | 'long-skirt'
  | 'pencil-skirt'
  | 'leggings'
  | 'flared-leggings'
  | 'palazzo'
  // Full Dresses / Sets / Ethnic
  | 'casual-dress'
  | 'summer-floral'
  | 'party-mini'
  | 'evening-gown'
  | 'sequin-dress'
  | 'off-shoulder'
  | 'jumpsuit'
  | 'coord-set'
  | 'formal-suit'
  | 'active-set'
  | 'pajama-set'
  | 'pajama-shorts'
  | 'nightgown'
  | 'saree'
  | 'lehenga'
  | 'anarkali'
  | 'salwar-suit'
  | 'sharara-set'
  // Outerwear
  | 'cardigan'
  | 'denim-jacket'
  | 'blazer'
  | 'sports-jacket'
  | 'winter-coat'
  | 'robe'
  | 'dupatta'
  // Shoes
  | 'sneaker-classic'
  | 'sneaker-nike'
  | 'running-shoe'
  | 'ballet-flat'
  | 'loafer'
  | 'sandal'
  | 'flip-flop'
  | 'slides'
  | 'heel'
  | 'stiletto'
  | 'boot-tall'
  | 'ankle-boot'
  | 'ethnic-jutti'
  | 'bunny-slipper'
  // Bags
  | 'tote'
  | 'shoulder-bag'
  | 'crossbody'
  | 'mini-bag'
  | 'backpack'
  | 'laptop-bag'
  | 'travel-bag'
  | 'clutch'
  | 'luxury-bag'
  // Watches
  | 'analog-watch'
  | 'metal-watch'
  | 'smart-watch'
  | 'sport-watch'
  // Jewelry
  | 'chain-thin'
  | 'pendant-heart'
  | 'pearl-necklace'
  | 'layered-necklace'
  | 'statement-necklace'
  | 'stud-earrings'
  | 'hoop-earrings'
  | 'drop-earrings'
  | 'jhumka-earrings'
  | 'ring-band'
  | 'ring-heart'
  | 'ring-gem'
  | 'bracelet-chain'
  | 'bracelet-pearl'
  | 'bangles'
  // Accessories
  | 'sunglasses'
  | 'hair-clip'
  | 'hair-bow'
  | 'scrunchie'
  | 'headband'
  | 'belt'
  | 'scarf'
  | 'cap'
  | 'sun-hat'
  | 'anklet';

export type GarmentPattern = 'solid' | 'hearts' | 'stars' | 'floral' | 'sequin' | 'zari' | 'plaid' | 'clouds';

export interface ClothingItem {
  id: string;
  name: string;
  category: WardrobeCategory;
  slot: WardrobeSlot;
  occasions: WardrobeOccasion[];
  style: GarmentVisualStyle;
  pattern?: GarmentPattern;
  defaultColor: string;
  secondaryColor?: string;
  availableColors: string[];
  starterOwned: boolean;
  isNewArrival?: boolean;
  description: string;
}

export const FASHION_COLORS = [
  { name: 'Pastel Pink', hex: '#FF9FCB' },
  { name: 'Rose Pink', hex: '#FF6FAD' },
  { name: 'Baby Blue', hex: '#A8D8FF' },
  { name: 'Soft Lavender', hex: '#CDBBFF' },
  { name: 'Cream White', hex: '#FFF8F5' },
  { name: 'Warm Beige', hex: '#E8D2BE' },
  { name: 'Soft Grey', hex: '#C6CCD8' },
  { name: 'Midnight Navy', hex: '#2D3A64' },
  { name: 'Jet Black', hex: '#232634' },
  { name: 'Crimson Red', hex: '#D93B5E' },
  { name: 'Emerald Mint', hex: '#4DBE98' },
  { name: 'Royal Gold', hex: '#F2C14E' },
  { name: 'Silver Pearl', hex: '#DCE3F0' },
  { name: 'Rose Gold', hex: '#E69F9C' },
  { name: 'Cocoa Brown', hex: '#8C5B44' },
];

const PASTEL_COLS = ['#FF9FCB', '#FFF8F5', '#A8D8FF', '#CDBBFF', '#232634', '#E8D2BE'];
const DENIM_COLS = ['#6CA6E8', '#A8D8FF', '#232634', '#FFF8F5', '#E8D2BE', '#C6CCD8'];
const FORMAL_COLS = ['#232634', '#2D3A64', '#FFF8F5', '#E8D2BE', '#C6CCD8', '#FF9FCB'];
const PARTY_COLS = ['#FF6FAD', '#232634', '#D93B5E', '#CDBBFF', '#A8D8FF', '#F2C14E'];
const ETHNIC_COLS = ['#FF6FAD', '#D93B5E', '#FF9FCB', '#A8D8FF', '#4DBE98', '#F2C14E'];
const BAG_COLS = ['#FF9FCB', '#232634', '#FFF8F5', '#E8D2BE', '#8C5B44', '#D93B5E', '#A8D8FF'];
const METAL_COLS = ['#F2C14E', '#DCE3F0', '#E69F9C', '#FF9FCB', '#FFF8F5', '#232634'];

export const CLOTHING_CATALOG: ClothingItem[] = [
  // ==================== 1. TOPS (Casual & Outdoor) ====================
  { id: 'top-oversized-tee', name: 'Oversized Pastel Tee', category: 'Tops', slot: 'top', occasions: ['Casual', 'Outdoor'], style: 'tee-oversized', defaultColor: '#FF9FCB', availableColors: PASTEL_COLS, starterOwned: true, description: 'Relaxed drop-shoulder everyday cotton T-shirt.' },
  { id: 'top-fitted-tee', name: 'Basic Fitted Tee', category: 'Tops', slot: 'top', occasions: ['Casual', 'Outdoor'], style: 'tee-fitted', defaultColor: '#FFF8F5', availableColors: PASTEL_COLS, starterOwned: true, description: 'Clean everyday fitted knit T-shirt.' },
  { id: 'top-graphic-tee', name: 'Dream Graphic Tee', category: 'Tops', slot: 'top', occasions: ['Casual', 'Outdoor'], style: 'tee-graphic', pattern: 'stars', defaultColor: '#CDBBFF', secondaryColor: '#FF6FAD', availableColors: PASTEL_COLS, starterOwned: true, description: 'Cute starry heart print graphic tee.' },
  { id: 'top-crop', name: 'Ribbon Crop Top', category: 'Tops', slot: 'top', occasions: ['Casual', 'Outdoor', 'Party'], style: 'crop-top', defaultColor: '#FF6FAD', availableColors: PASTEL_COLS, starterOwned: true, description: 'Trendy ribbed crop top for café & city days.' },
  { id: 'top-tank', name: 'Summer Knit Tank', category: 'Tops', slot: 'top', occasions: ['Casual', 'Outdoor'], style: 'tank-top', defaultColor: '#A8D8FF', availableColors: PASTEL_COLS, starterOwned: true, description: 'Lightweight pastel ribbed tank top.' },
  { id: 'top-hoodie', name: 'Cloud Cozy Hoodie', category: 'Tops', slot: 'top', occasions: ['Casual', 'Outdoor', 'Gym'], style: 'hoodie', defaultColor: '#A8D8FF', secondaryColor: '#FFF8F5', availableColors: PASTEL_COLS, starterOwned: true, description: 'Plush fleece pastel hoodie with front pocket.' },
  { id: 'top-sweatshirt', name: 'College Crew Sweatshirt', category: 'Tops', slot: 'top', occasions: ['Casual', 'Outdoor'], style: 'sweatshirt', defaultColor: '#E8D2BE', availableColors: PASTEL_COLS, starterOwned: true, description: 'Soft vintage-washed campus sweatshirt.' },
  { id: 'top-casual-shirt', name: 'Pastel Striped Shirt', category: 'Tops', slot: 'top', occasions: ['Casual', 'Outdoor', 'Formal'], style: 'casual-shirt', defaultColor: '#A8D8FF', secondaryColor: '#FFF8F5', availableColors: PASTEL_COLS, starterOwned: false, isNewArrival: true, description: 'Relaxed button-down shirt for brunch & college.' },

  // ==================== 2. BOTTOMS (Casual & Outdoor) ====================
  { id: 'bot-straight-jeans', name: 'Straight-Fit Denim Jeans', category: 'Bottoms', slot: 'bottom', occasions: ['Casual', 'Outdoor'], style: 'jeans', defaultColor: '#6CA6E8', availableColors: DENIM_COLS, starterOwned: true, description: 'Classic high-waisted straight-fit jeans.' },
  { id: 'bot-wide-jeans', name: 'Wide-Leg Aesthetic Jeans', category: 'Bottoms', slot: 'bottom', occasions: ['Casual', 'Outdoor'], style: 'wide-pants', defaultColor: '#A8D8FF', availableColors: DENIM_COLS, starterOwned: true, description: 'Relaxed light-wash wide-leg denim.' },
  { id: 'bot-cargo', name: 'Streetwear Cargo Pants', category: 'Bottoms', slot: 'bottom', occasions: ['Casual', 'Outdoor'], style: 'cargo', defaultColor: '#E8D2BE', availableColors: DENIM_COLS, starterOwned: false, isNewArrival: true, description: 'Trendy utility-pocket relaxed cargo trousers.' },
  { id: 'bot-joggers', name: 'Soft Cloud Joggers', category: 'Bottoms', slot: 'bottom', occasions: ['Casual', 'Gym'], style: 'joggers', defaultColor: '#C6CCD8', availableColors: PASTEL_COLS, starterOwned: true, description: 'Cozy cuffed airport & lounge joggers.' },
  { id: 'bot-shorts', name: 'Pastel Denim Shorts', category: 'Bottoms', slot: 'bottom', occasions: ['Casual', 'Outdoor'], style: 'shorts', defaultColor: '#A8D8FF', availableColors: DENIM_COLS, starterOwned: true, description: 'Breezy cuffed high-waist summer shorts.' },
  { id: 'bot-mini-skirt', name: 'Pleated Mini Skirt', category: 'Bottoms', slot: 'bottom', occasions: ['Casual', 'Outdoor', 'Party'], style: 'mini-skirt', defaultColor: '#FF9FCB', availableColors: PASTEL_COLS, starterOwned: true, description: 'Signature crisp pastel pleated mini skirt.' },
  { id: 'bot-long-skirt', name: 'Flowy Midi Skirt', category: 'Bottoms', slot: 'bottom', occasions: ['Casual', 'Outdoor'], style: 'long-skirt', pattern: 'floral', defaultColor: '#FFF8F5', secondaryColor: '#FF9FCB', availableColors: PASTEL_COLS, starterOwned: false, description: 'Dreamy pastel A-line midi skirt.' },

  // ==================== 3. DRESSES (Casual, Outdoor & Party) ====================
  { id: 'drs-casual-pastel', name: 'Pastel Ribbed Day Dress', category: 'Dresses', slot: 'dress', occasions: ['Casual', 'Outdoor'], style: 'casual-dress', defaultColor: '#FF9FCB', secondaryColor: '#FFF8F5', availableColors: PASTEL_COLS, starterOwned: true, description: 'Sweet everyday A-line dress with ribbon waist.' },
  { id: 'drs-summer-floral', name: 'Blossom Floral Sundress', category: 'Dresses', slot: 'dress', occasions: ['Outdoor', 'Casual'], style: 'summer-floral', pattern: 'floral', defaultColor: '#FFF8F5', secondaryColor: '#FF6FAD', availableColors: PASTEL_COLS, starterOwned: true, description: 'Breezy floral summer dress perfect for café dates.' },
  { id: 'drs-coord-set', name: 'Chic Pastel Co-ord Set', category: 'Dresses', slot: 'dress', occasions: ['Outdoor', 'Casual'], style: 'coord-set', defaultColor: '#CDBBFF', secondaryColor: '#FFF8F5', availableColors: PASTEL_COLS, starterOwned: true, description: 'Matching cropped top and tailored skirt co-ord.' },
  { id: 'drs-jumpsuit', name: 'Tailored Chic Jumpsuit', category: 'Dresses', slot: 'dress', occasions: ['Outdoor', 'Party', 'Formal'], style: 'jumpsuit', defaultColor: '#2D3A64', secondaryColor: '#F2C14E', availableColors: PARTY_COLS, starterOwned: false, description: 'Belted sleek full-length evening & brunch jumpsuit.' },
  { id: 'drs-cocktail', name: 'Velvet Cocktail Dress', category: 'Dresses', slot: 'dress', occasions: ['Party'], style: 'party-mini', defaultColor: '#D93B5E', secondaryColor: '#F2C14E', availableColors: PARTY_COLS, starterOwned: true, description: 'Glamorous fitted cocktail dress for dinner dates.' },
  { id: 'drs-satin-long', name: 'Champagne Satin Gown', category: 'Dresses', slot: 'dress', occasions: ['Party'], style: 'evening-gown', defaultColor: '#FF9FCB', secondaryColor: '#FFF8F5', availableColors: PARTY_COLS, starterOwned: false, isNewArrival: true, description: 'Silky floor-length satin dress for galas & celebrations.' },
  { id: 'drs-sequin-bday', name: 'Starlight Sequin Mini Dress', category: 'Dresses', slot: 'dress', occasions: ['Party'], style: 'sequin-dress', pattern: 'sequin', defaultColor: '#FF6FAD', secondaryColor: '#FFF8F5', availableColors: PARTY_COLS, starterOwned: false, isNewArrival: true, description: 'Sparkling birthday-party sequin mini dress.' },
  { id: 'drs-off-shoulder', name: 'Off-Shoulder Bodycon Dress', category: 'Dresses', slot: 'dress', occasions: ['Party'], style: 'off-shoulder', defaultColor: '#232634', secondaryColor: '#FF9FCB', availableColors: PARTY_COLS, starterOwned: false, description: 'Sleek off-shoulder silhouette for nights out.' },

  // ==================== 4. OUTERWEAR ====================
  { id: 'out-cardigan', name: 'Chunky Pastel Cardigan', category: 'Outerwear', slot: 'outerwear', occasions: ['Casual', 'Outdoor'], style: 'cardigan', defaultColor: '#FF9FCB', availableColors: PASTEL_COLS, starterOwned: true, description: 'Soft button-up knit cardigan with pearl buttons.' },
  { id: 'out-denim-jacket', name: 'Cropped Denim Jacket', category: 'Outerwear', slot: 'outerwear', occasions: ['Casual', 'Outdoor'], style: 'denim-jacket', defaultColor: '#6CA6E8', availableColors: DENIM_COLS, starterOwned: true, description: 'Classic washed denim jacket for city walks.' },
  { id: 'out-blazer', name: 'Tailored Chic Blazer', category: 'Outerwear', slot: 'outerwear', occasions: ['Formal', 'Outdoor'], style: 'blazer', defaultColor: '#232634', availableColors: FORMAL_COLS, starterOwned: true, description: 'Structured lapel blazer for office or smart-casual jeans.' },
  { id: 'out-winter-coat', name: 'Plush Winter Trench Coat', category: 'Outerwear', slot: 'outerwear', occasions: ['Outdoor'], style: 'winter-coat', defaultColor: '#E8D2BE', availableColors: FORMAL_COLS, starterOwned: false, description: 'Warm double-breasted winter coat with cozy trim.' },
  { id: 'out-sports-jacket', name: 'Zip-Up Sports Jacket', category: 'Outerwear', slot: 'outerwear', occasions: ['Gym', 'Outdoor'], style: 'sports-jacket', defaultColor: '#A8D8FF', availableColors: PASTEL_COLS, starterOwned: true, description: 'Breathable athletic zip jacket for morning runs.' },
  { id: 'out-satin-robe', name: 'Silky Lounge Robe', category: 'Outerwear', slot: 'outerwear', occasions: ['Nightwear'], style: 'robe', defaultColor: '#FF9FCB', availableColors: PASTEL_COLS, starterOwned: false, description: 'Cozy belted satin morning & night robe.' },
  { id: 'out-dupatta', name: 'Zari Embroidered Dupatta', category: 'Outerwear', slot: 'outerwear', occasions: ['Traditional'], style: 'dupatta', pattern: 'zari', defaultColor: '#FF6FAD', secondaryColor: '#F2C14E', availableColors: ETHNIC_COLS, starterOwned: true, description: 'Flowing festive dupatta scarf with golden border.' },

  // ==================== 5. ACTIVEWEAR (Gym & Sportswear) ====================
  { id: 'act-sports-bra', name: 'Pastel Sculpt Sports Bra', category: 'Activewear', slot: 'top', occasions: ['Gym'], style: 'sports-bra', defaultColor: '#FF9FCB', availableColors: PASTEL_COLS, starterOwned: true, description: 'Supportive pastel gym crop top / sports bra.' },
  { id: 'act-gym-crop', name: 'Seamless Workout Crop', category: 'Activewear', slot: 'top', occasions: ['Gym'], style: 'crop-top', defaultColor: '#A8D8FF', availableColors: PASTEL_COLS, starterOwned: true, description: 'Moisture-wicking fitted gym crop top.' },
  { id: 'act-oversized-gym', name: 'Oversized Pump Gym Tee', category: 'Activewear', slot: 'top', occasions: ['Gym'], style: 'tee-oversized', defaultColor: '#FFF8F5', availableColors: PASTEL_COLS, starterOwned: false, description: 'Breezy oversized cotton workout T-shirt.' },
  { id: 'act-leggings', name: 'High-Waist Gym Leggings', category: 'Activewear', slot: 'bottom', occasions: ['Gym'], style: 'leggings', defaultColor: '#232634', availableColors: PASTEL_COLS, starterOwned: true, description: 'Sculpting stretch gym & running leggings.' },
  { id: 'act-flared-yoga', name: 'Flared Yoga Pants', category: 'Activewear', slot: 'bottom', occasions: ['Gym'], style: 'flared-leggings', defaultColor: '#CDBBFF', availableColors: PASTEL_COLS, starterOwned: true, description: 'Buttery-soft flared yoga studio trousers.' },
  { id: 'act-cycling-shorts', name: 'Pastel Cycling Shorts', category: 'Activewear', slot: 'bottom', occasions: ['Gym'], style: 'shorts', defaultColor: '#FF6FAD', availableColors: PASTEL_COLS, starterOwned: true, description: 'High-rise fitted biker & running shorts.' },
  { id: 'act-matching-set', name: 'Matching Activewear Co-ord', category: 'Activewear', slot: 'dress', occasions: ['Gym'], style: 'active-set', defaultColor: '#FF9FCB', secondaryColor: '#FFF8F5', availableColors: PASTEL_COLS, starterOwned: true, description: 'Coordinated pastel studio top & leggings set.' },

  // ==================== 6. NIGHTWEAR (Pajamas & Sleepwear) ====================
  { id: 'nght-pink-satin', name: 'Pink Satin Pajama Set', category: 'Nightwear', slot: 'dress', occasions: ['Nightwear'], style: 'pajama-set', pattern: 'hearts', defaultColor: '#FF9FCB', secondaryColor: '#FFF8F5', availableColors: PASTEL_COLS, starterOwned: true, description: 'Luxe piped pink satin button-down pajama set.' },
  { id: 'nght-blue-clouds', name: 'Baby-Blue Cloud Pajamas', category: 'Nightwear', slot: 'dress', occasions: ['Nightwear'], style: 'pajama-set', pattern: 'clouds', defaultColor: '#A8D8FF', secondaryColor: '#FFF8F5', availableColors: PASTEL_COLS, starterOwned: true, description: 'Dreamy baby-blue cotton cloud-print pajama set.' },
  { id: 'nght-shorts-set', name: 'Starry Shorts Sleep Set', category: 'Nightwear', slot: 'dress', occasions: ['Nightwear'], style: 'pajama-shorts', pattern: 'stars', defaultColor: '#CDBBFF', secondaryColor: '#FFD166', availableColors: PASTEL_COLS, starterOwned: true, description: 'Cute tee & shorts sleepwear with pastel stars.' },
  { id: 'nght-sleep-dress', name: 'Ribbon Satin Nightgown', category: 'Nightwear', slot: 'dress', occasions: ['Nightwear'], style: 'nightgown', pattern: 'hearts', defaultColor: '#FFF8F5', secondaryColor: '#FF9FCB', availableColors: PASTEL_COLS, starterOwned: false, description: 'Soft lace-trimmed pastel sleep dress.' },
  { id: 'nght-winter-fleece', name: 'Winter Plush Pajama Set', category: 'Nightwear', slot: 'dress', occasions: ['Nightwear'], style: 'pajama-set', pattern: 'stars', defaultColor: '#FF6FAD', secondaryColor: '#FFEBF4', availableColors: PASTEL_COLS, starterOwned: false, description: 'Ultra-fluffy warm winter sleep set.' },

  // ==================== 7. FORMALWEAR (Office & Interview) ====================
  { id: 'frm-white-shirt', name: 'Crisp Formal White Shirt', category: 'Formalwear', slot: 'top', occasions: ['Formal'], style: 'formal-shirt', defaultColor: '#FFF8F5', availableColors: FORMAL_COLS, starterOwned: true, description: 'Tailored collared button-down office shirt.' },
  { id: 'frm-black-shirt', name: 'Executive Satin Shirt', category: 'Formalwear', slot: 'top', occasions: ['Formal', 'Party'], style: 'formal-shirt', defaultColor: '#232634', availableColors: FORMAL_COLS, starterOwned: true, description: 'Sleek collared blouse for work & presentations.' },
  { id: 'frm-waistcoat', name: 'Tailored Chic Waistcoat', category: 'Formalwear', slot: 'top', occasions: ['Formal'], style: 'waistcoat', defaultColor: '#E8D2BE', availableColors: FORMAL_COLS, starterOwned: false, isNewArrival: true, description: 'Structured button vest for smart business casual.' },
  { id: 'frm-trousers', name: 'Wide-Leg Formal Trousers', category: 'Formalwear', slot: 'bottom', occasions: ['Formal'], style: 'wide-pants', defaultColor: '#232634', availableColors: FORMAL_COLS, starterOwned: true, description: 'Pleated high-waist tailored office pants.' },
  { id: 'frm-pencil-skirt', name: 'Classic Pencil Skirt', category: 'Formalwear', slot: 'bottom', occasions: ['Formal'], style: 'pencil-skirt', defaultColor: '#2D3A64', availableColors: FORMAL_COLS, starterOwned: true, description: 'Sharp knee-length formal pencil skirt.' },
  { id: 'frm-power-suit', name: 'Pastel Blazer & Trouser Suit', category: 'Formalwear', slot: 'dress', occasions: ['Formal'], style: 'formal-suit', defaultColor: '#E8D2BE', secondaryColor: '#FFF8F5', availableColors: FORMAL_COLS, starterOwned: true, description: 'Complete matching blazer and tailored trouser power set.' },
  { id: 'frm-office-dress', name: 'Structured Sheath Office Dress', category: 'Formalwear', slot: 'dress', occasions: ['Formal'], style: 'casual-dress', defaultColor: '#2D3A64', secondaryColor: '#FFF8F5', availableColors: FORMAL_COLS, starterOwned: false, description: 'Polished belted interview & boardroom dress.' },

  // ==================== 8. ETHNICWEAR (Traditional Indian Collection) ====================
  { id: 'eth-pastel-saree', name: 'Pastel Organza Saree', category: 'Ethnicwear', slot: 'dress', occasions: ['Traditional', 'Party'], style: 'saree', pattern: 'zari', defaultColor: '#FF9FCB', secondaryColor: '#F2C14E', availableColors: ETHNIC_COLS, starterOwned: true, description: 'Graceful draped pastel saree with shimmering zari border.' },
  { id: 'eth-lehenga', name: 'Bridal Festive Lehenga Choli', category: 'Ethnicwear', slot: 'dress', occasions: ['Traditional', 'Party'], style: 'lehenga', pattern: 'zari', defaultColor: '#D93B5E', secondaryColor: '#F2C14E', availableColors: ETHNIC_COLS, starterOwned: true, description: 'Embroidered flared lehenga skirt, choli & golden trim.' },
  { id: 'eth-anarkali', name: 'Royal Pastel Anarkali Suit', category: 'Ethnicwear', slot: 'dress', occasions: ['Traditional', 'Party'], style: 'anarkali', pattern: 'zari', defaultColor: '#A8D8FF', secondaryColor: '#F2C14E', availableColors: ETHNIC_COLS, starterOwned: true, description: 'Twirl-worthy floor-length embroidered Anarkali gown.' },
  { id: 'eth-kurti-top', name: 'Chikankari Pastel Kurti', category: 'Ethnicwear', slot: 'top', occasions: ['Traditional', 'Casual'], style: 'kurti', pattern: 'floral', defaultColor: '#FFF8F5', secondaryColor: '#FF9FCB', availableColors: ETHNIC_COLS, starterOwned: true, description: 'Delicate embroidered Indian kurti pairable with jeans or palazzos.' },
  { id: 'eth-palazzo', name: 'Flowing Festive Palazzo Pants', category: 'Ethnicwear', slot: 'bottom', occasions: ['Traditional'], style: 'palazzo', defaultColor: '#FFF8F5', availableColors: ETHNIC_COLS, starterOwned: true, description: 'Wide flared ethnic palazzo bottoms with gold hem.' },
  { id: 'eth-salwar-suit', name: 'Classic Salwar Kameez Set', category: 'Ethnicwear', slot: 'dress', occasions: ['Traditional'], style: 'salwar-suit', pattern: 'zari', defaultColor: '#4DBE98', secondaryColor: '#F2C14E', availableColors: ETHNIC_COLS, starterOwned: false, description: 'Graceful embroidered kurta & salwar set with dupatta.' },
  { id: 'eth-sharara', name: 'Festive Mirrorwork Sharara Set', category: 'Ethnicwear', slot: 'dress', occasions: ['Traditional', 'Party'], style: 'sharara-set', pattern: 'zari', defaultColor: '#FF6FAD', secondaryColor: '#F2C14E', availableColors: ETHNIC_COLS, starterOwned: false, isNewArrival: true, description: 'Flared celebratory sharara suit for weddings & Diwali.' },

  // ==================== 9. SHOES (18 Independent Footwear Styles) ====================
  { id: 'sh-white-sneakers', name: 'Classic White Sneakers', category: 'Shoes', slot: 'shoe', occasions: ['Casual', 'Outdoor'], style: 'sneaker-classic', defaultColor: '#FFF8F5', availableColors: PASTEL_COLS, starterOwned: true, description: 'Crisp everyday low-top white sneakers.' },
  { id: 'sh-pink-sneakers', name: 'Pastel Pink Sneakers', category: 'Shoes', slot: 'shoe', occasions: ['Casual', 'Outdoor'], style: 'sneaker-classic', defaultColor: '#FF9FCB', availableColors: PASTEL_COLS, starterOwned: true, description: 'Signature soft pastel pink lace-up sneakers.' },
  { id: 'sh-nike-low', name: 'Pro Swoosh Sneakers', category: 'Shoes', slot: 'shoe', occasions: ['Casual', 'Outdoor', 'Gym'], style: 'sneaker-nike', defaultColor: '#232634', secondaryColor: '#FFF8F5', availableColors: ['#232634', '#FFF8F5', '#FF9FCB', '#A8D8FF'], starterOwned: true, description: 'Sporty swoosh-accent streetwear sneakers.' },
  { id: 'sh-running', name: 'Cloud Running Shoes', category: 'Shoes', slot: 'shoe', occasions: ['Gym'], style: 'running-shoe', defaultColor: '#A8D8FF', secondaryColor: '#FF6FAD', availableColors: PASTEL_COLS, starterOwned: true, description: 'Cushioned athletic trainers for treadmill & park jogs.' },
  { id: 'sh-ballet-flats', name: 'Ribbon Ballet Flats', category: 'Shoes', slot: 'shoe', occasions: ['Casual', 'Formal', 'Outdoor'], style: 'ballet-flat', defaultColor: '#FF9FCB', availableColors: FORMAL_COLS, starterOwned: true, description: 'Dainty bow-accent ballet flats.' },
  { id: 'sh-loafers', name: 'Gold-Bit Loafers', category: 'Shoes', slot: 'shoe', occasions: ['Formal', 'Outdoor'], style: 'loafer', defaultColor: '#232634', secondaryColor: '#F2C14E', availableColors: FORMAL_COLS, starterOwned: true, description: 'Polished smart-casual and office loafers.' },
  { id: 'sh-sandals', name: 'Strappy Summer Sandals', category: 'Shoes', slot: 'shoe', occasions: ['Casual', 'Outdoor'], style: 'sandal', defaultColor: '#E8D2BE', availableColors: BAG_COLS, starterOwned: true, description: 'Comfortable open-toe everyday sandals.' },
  { id: 'sh-flip-flops', name: 'Pastel Beach Flip-Flops', category: 'Shoes', slot: 'shoe', occasions: ['Casual', 'Nightwear'], style: 'flip-flop', defaultColor: '#A8D8FF', availableColors: PASTEL_COLS, starterOwned: true, description: 'Easy slip-on poolside & home flip-flops.' },
  { id: 'sh-slides', name: 'Cloud Pillow Slides', category: 'Shoes', slot: 'shoe', occasions: ['Casual', 'Nightwear', 'Gym'], style: 'slides', defaultColor: '#CDBBFF', availableColors: PASTEL_COLS, starterOwned: false, description: 'Cushioned pastel comfort slides.' },
  { id: 'sh-block-heels', name: 'Pastel Block Heels', category: 'Shoes', slot: 'shoe', occasions: ['Formal', 'Party', 'Outdoor'], style: 'heel', defaultColor: '#E8D2BE', availableColors: PARTY_COLS, starterOwned: true, description: 'Elegant sturdy block heels for work & brunch.' },
  { id: 'sh-stilettos', name: 'Glam Evening Stilettos', category: 'Shoes', slot: 'shoe', occasions: ['Party', 'Formal'], style: 'stiletto', defaultColor: '#D93B5E', availableColors: PARTY_COLS, starterOwned: false, isNewArrival: true, description: 'Sleek pointed-toe party stilettos.' },
  { id: 'sh-ankle-boots', name: 'Chic Ankle Boots', category: 'Shoes', slot: 'shoe', occasions: ['Outdoor', 'Casual'], style: 'ankle-boot', defaultColor: '#8C5B44', availableColors: ['#8C5B44', '#232634', '#E8D2BE', '#FFF8F5'], starterOwned: true, description: 'Stylish autumn & winter ankle boots.' },
  { id: 'sh-tall-boots', name: 'Knee-High Suede Boots', category: 'Shoes', slot: 'shoe', occasions: ['Outdoor', 'Party'], style: 'boot-tall', defaultColor: '#232634', availableColors: ['#232634', '#8C5B44', '#E8D2BE'], starterOwned: false, description: 'Statement tall boots for winter outfits.' },
  { id: 'sh-juttis', name: 'Embroidered Punjabi Juttis', category: 'Shoes', slot: 'shoe', occasions: ['Traditional'], style: 'ethnic-jutti', defaultColor: '#F2C14E', secondaryColor: '#FF6FAD', availableColors: ETHNIC_COLS, starterOwned: true, description: 'Hand-beaded golden ethnic sandals & juttis.' },
  { id: 'sh-bunny-slippers', name: 'Fluffy Bunny Slippers', category: 'Shoes', slot: 'shoe', occasions: ['Nightwear'], style: 'bunny-slipper', defaultColor: '#FF9FCB', availableColors: PASTEL_COLS, starterOwned: true, description: 'Adorable plush bedroom bunny slippers.' },

  // ==================== 10. BAGS (Handbags & Purses Carried Live!) ====================
  { id: 'bag-tote', name: 'Pastel Everyday Tote Bag', category: 'Bags', slot: 'bag', occasions: ['Casual', 'Outdoor', 'Formal'], style: 'tote', defaultColor: '#E8D2BE', availableColors: BAG_COLS, starterOwned: true, description: 'Roomy chic tote for shopping, café & books.' },
  { id: 'bag-shoulder', name: 'Parisian Shoulder Bag', category: 'Bags', slot: 'bag', occasions: ['Outdoor', 'Party'], style: 'shoulder-bag', defaultColor: '#FF9FCB', availableColors: BAG_COLS, starterOwned: true, description: 'Trendy baguette shoulder purse with gold clasp.' },
  { id: 'bag-crossbody', name: 'Quilted Crossbody Bag', category: 'Bags', slot: 'bag', occasions: ['Casual', 'Outdoor'], style: 'crossbody', defaultColor: '#232634', availableColors: BAG_COLS, starterOwned: true, description: 'Hands-free chain-strap quilted crossbody.' },
  { id: 'bag-mini', name: 'Cute Mini Handbag', category: 'Bags', slot: 'bag', occasions: ['Outdoor', 'Party'], style: 'mini-bag', defaultColor: '#A8D8FF', availableColors: BAG_COLS, starterOwned: true, description: 'Adorable structured top-handle mini purse.' },
  { id: 'bag-backpack', name: 'Aesthetic College Backpack', category: 'Bags', slot: 'bag', occasions: ['Casual', 'Outdoor', 'Gym'], style: 'backpack', defaultColor: '#FF9FCB', availableColors: BAG_COLS, starterOwned: true, description: 'Spacious pastel campus & city backpack.' },
  { id: 'bag-laptop', name: 'Executive Laptop Satchel', category: 'Bags', slot: 'bag', occasions: ['Formal'], style: 'laptop-bag', defaultColor: '#232634', availableColors: FORMAL_COLS, starterOwned: false, description: 'Sleek structured work & interview laptop bag.' },
  { id: 'bag-travel', name: 'Weekender Travel Duffel', category: 'Bags', slot: 'bag', occasions: ['Outdoor', 'Gym'], style: 'travel-bag', defaultColor: '#E8D2BE', availableColors: BAG_COLS, starterOwned: false, description: 'Airport-ready chic cabin weekender bag.' },
  { id: 'bag-clutch', name: 'Shimmer Evening Clutch', category: 'Bags', slot: 'bag', occasions: ['Party', 'Traditional'], style: 'clutch', defaultColor: '#F2C14E', availableColors: PARTY_COLS, starterOwned: true, description: 'Sparkling envelope clutch for parties & weddings.' },
  { id: 'bag-luxury', name: 'Atelier Luxury Top-Handle', category: 'Bags', slot: 'bag', occasions: ['Party', 'Formal', 'Outdoor'], style: 'luxury-bag', defaultColor: '#D93B5E', secondaryColor: '#F2C14E', availableColors: BAG_COLS, starterOwned: false, isNewArrival: true, description: 'Boutique designer-inspired gold-lock handbag.' },

  // ==================== 11. WATCHES (Visible on Sriya's Wrist!) ====================
  { id: 'wtc-gold-analog', name: 'Classic Gold Analog Watch', category: 'Watches', slot: 'watch', occasions: ['Formal', 'Party', 'Traditional'], style: 'metal-watch', defaultColor: '#F2C14E', availableColors: METAL_COLS, starterOwned: true, description: 'Elegant gold-link dress watch with pearl dial.' },
  { id: 'wtc-silver-min', name: 'Minimalist Silver Watch', category: 'Watches', slot: 'watch', occasions: ['Formal', 'Casual'], style: 'analog-watch', defaultColor: '#DCE3F0', availableColors: METAL_COLS, starterOwned: true, description: 'Sleek minimalist silver bezel wristwatch.' },
  { id: 'wtc-rosegold', name: 'Rose-Gold Mesh Watch', category: 'Watches', slot: 'watch', occasions: ['Outdoor', 'Party', 'Formal'], style: 'metal-watch', defaultColor: '#E69F9C', availableColors: METAL_COLS, starterOwned: true, description: 'Romantic rose-gold Milanese strap watch.' },
  { id: 'wtc-smartwatch', name: 'Pastel Smart Watch', category: 'Watches', slot: 'watch', occasions: ['Casual', 'Gym', 'Outdoor'], style: 'smart-watch', defaultColor: '#FF9FCB', availableColors: PASTEL_COLS, starterOwned: true, description: 'Glowing pastel fitness & notification smartwatch.' },
  { id: 'wtc-sport', name: 'Digital Sport Chrono', category: 'Watches', slot: 'watch', occasions: ['Gym'], style: 'sport-watch', defaultColor: '#232634', availableColors: ['#232634', '#A8D8FF', '#FF6FAD', '#FFF8F5'], starterOwned: false, description: 'Lightweight stopwatch & heart-rate tracker.' },

  // ==================== 12. NECKLACES & CHAINS ====================
  { id: 'nck-gold-chain', name: 'Dainty Thin Gold Chain', category: 'Necklaces', slot: 'necklace', occasions: ['Casual', 'Outdoor', 'Formal'], style: 'chain-thin', defaultColor: '#F2C14E', availableColors: METAL_COLS, starterOwned: true, description: 'Delicate everyday 18k gold-tone chain.' },
  { id: 'nck-silver-chain', name: 'Sleek Silver Chain', category: 'Necklaces', slot: 'necklace', occasions: ['Casual', 'Outdoor'], style: 'chain-thin', defaultColor: '#DCE3F0', availableColors: METAL_COLS, starterOwned: true, description: 'Minimalist sterling-look fine chain.' },
  { id: 'nck-heart-pendant', name: 'Rose Heart Pendant', category: 'Necklaces', slot: 'necklace', occasions: ['Casual', 'Outdoor', 'Party'], style: 'pendant-heart', defaultColor: '#FF6FAD', secondaryColor: '#F2C14E', availableColors: METAL_COLS, starterOwned: true, description: 'Cute crystal heart pendant on fine chain.' },
  { id: 'nck-pearls', name: 'Classic Pearl Necklace', category: 'Necklaces', slot: 'necklace', occasions: ['Formal', 'Party', 'Traditional'], style: 'pearl-necklace', defaultColor: '#FFF8F5', availableColors: ['#FFF8F5', '#FF9FCB', '#F2C14E'], starterOwned: true, description: 'Lustrous ivory pearl strand choker.' },
  { id: 'nck-layered', name: 'Layered Boho Gold Chains', category: 'Necklaces', slot: 'necklace', occasions: ['Outdoor', 'Party'], style: 'layered-necklace', defaultColor: '#F2C14E', availableColors: METAL_COLS, starterOwned: false, description: 'Double-tiered sparkling charm necklace.' },
  { id: 'nck-diamond', name: 'Diamond-Inspired Statement', category: 'Necklaces', slot: 'necklace', occasions: ['Party', 'Traditional'], style: 'statement-necklace', defaultColor: '#DCE3F0', secondaryColor: '#A8D8FF', availableColors: METAL_COLS, starterOwned: false, isNewArrival: true, description: 'Radiant bridal & gala crystal necklace.' },

  // ==================== 13. EARRINGS ====================
  { id: 'ear-studs', name: 'Sparkle Crystal Studs', category: 'Earrings', slot: 'earrings', occasions: ['Casual', 'Formal'], style: 'stud-earrings', defaultColor: '#FFF8F5', availableColors: METAL_COLS, starterOwned: true, description: 'Everyday twinkling solitaire studs.' },
  { id: 'ear-gold-hoops', name: 'Chic Gold Hoops', category: 'Earrings', slot: 'earrings', occasions: ['Casual', 'Outdoor', 'Party'], style: 'hoop-earrings', defaultColor: '#F2C14E', availableColors: METAL_COLS, starterOwned: true, description: 'Timeless polished medium gold hoops.' },
  { id: 'ear-pearl-drops', name: 'Pearl Drop Earrings', category: 'Earrings', slot: 'earrings', occasions: ['Formal', 'Party'], style: 'drop-earrings', defaultColor: '#FFF8F5', availableColors: METAL_COLS, starterOwned: true, description: 'Graceful dangling freshwater pearl drops.' },
  { id: 'ear-jhumkas', name: 'Traditional Gold Jhumkas', category: 'Earrings', slot: 'earrings', occasions: ['Traditional', 'Party'], style: 'jhumka-earrings', defaultColor: '#F2C14E', secondaryColor: '#FF6FAD', availableColors: ['#F2C14E', '#DCE3F0', '#FF6FAD', '#E69F9C'], starterOwned: true, description: 'Intricate bell-shaped Indian festive jhumkas.' },
  { id: 'ear-heart', name: 'Pastel Heart Drops', category: 'Earrings', slot: 'earrings', occasions: ['Casual', 'Outdoor', 'Party'], style: 'drop-earrings', defaultColor: '#FF9FCB', availableColors: PASTEL_COLS, starterOwned: false, description: 'Playful pink enamel heart earrings.' },

  // ==================== 14. RINGS ====================
  { id: 'rng-gold-min', name: 'Minimalist Gold Band', category: 'Rings', slot: 'ring', occasions: ['Casual', 'Formal'], style: 'ring-band', defaultColor: '#F2C14E', availableColors: METAL_COLS, starterOwned: true, description: 'Dainty polished everyday gold ring.' },
  { id: 'rng-heart', name: 'Pink Crystal Heart Ring', category: 'Rings', slot: 'ring', occasions: ['Casual', 'Outdoor', 'Party'], style: 'ring-heart', defaultColor: '#FF6FAD', availableColors: METAL_COLS, starterOwned: true, description: 'Romantic pink-stone heart solitaire ring.' },
  { id: 'rng-pearl-stack', name: 'Pearl Stackable Set', category: 'Rings', slot: 'ring', occasions: ['Formal', 'Party', 'Traditional'], style: 'ring-gem', defaultColor: '#FFF8F5', availableColors: METAL_COLS, starterOwned: false, description: 'Trio of pearl and crystal stack rings.' },

  // ==================== 15. BRACELETS & BANGLES ====================
  { id: 'brc-gold-charm', name: 'Gold Charm Bracelet', category: 'Bracelets', slot: 'bracelet', occasions: ['Casual', 'Outdoor', 'Party'], style: 'bracelet-chain', defaultColor: '#F2C14E', availableColors: METAL_COLS, starterOwned: true, description: 'Delicate link bracelet with tiny heart charms.' },
  { id: 'brc-pearl', name: 'Ivory Pearl Bracelet', category: 'Bracelets', slot: 'bracelet', occasions: ['Formal', 'Party'], style: 'bracelet-pearl', defaultColor: '#FFF8F5', availableColors: METAL_COLS, starterOwned: true, description: 'Classic dainty pearl wrist bracelet.' },
  { id: 'brc-tennis', name: 'Sparkling Tennis Bracelet', category: 'Bracelets', slot: 'bracelet', occasions: ['Party', 'Formal'], style: 'bracelet-chain', defaultColor: '#DCE3F0', availableColors: METAL_COLS, starterOwned: false, isNewArrival: true, description: 'Dazzling crystal-line luxury bracelet.' },
  { id: 'brc-bangles', name: 'Festive Indian Bangles', category: 'Bracelets', slot: 'bracelet', occasions: ['Traditional', 'Party'], style: 'bangles', defaultColor: '#F2C14E', secondaryColor: '#FF6FAD', availableColors: ETHNIC_COLS, starterOwned: true, description: 'Stacked golden & pastel traditional bangles.' },

  // ==================== 16. OTHER ACCESSORIES ====================
  { id: 'acc-sunglasses', name: 'Chic Cat-Eye Sunglasses', category: 'Accessories', slot: 'accessory', occasions: ['Outdoor', 'Casual'], style: 'sunglasses', defaultColor: '#232634', availableColors: ['#232634', '#FF6FAD', '#FFF8F5', '#8C5B44'], starterOwned: true, description: 'Trendy sunny-day café & city sunglasses.' },
  { id: 'acc-hair-bow', name: 'Satin Ribbon Hair Bow', category: 'Accessories', slot: 'accessory', occasions: ['Casual', 'Outdoor', 'Party'], style: 'hair-bow', defaultColor: '#FF6FAD', availableColors: PASTEL_COLS, starterOwned: true, description: 'Oversized coquette pastel satin bow.' },
  { id: 'acc-hair-clip', name: 'Pearl Heart Hair Clips', category: 'Accessories', slot: 'accessory', occasions: ['Casual', 'Outdoor'], style: 'hair-clip', defaultColor: '#FF9FCB', availableColors: PASTEL_COLS, starterOwned: true, description: 'Cute sparkly side temple hair clip.' },
  { id: 'acc-headband', name: 'Plush Velvet Headband', category: 'Accessories', slot: 'accessory', occasions: ['Casual', 'Gym', 'Nightwear'], style: 'headband', defaultColor: '#CDBBFF', availableColors: PASTEL_COLS, starterOwned: true, description: 'Padded pastel headband for styling & workouts.' },
  { id: 'acc-scarf', name: 'Cozy Cashmere Scarf', category: 'Accessories', slot: 'accessory', occasions: ['Outdoor'], style: 'scarf', defaultColor: '#FF9FCB', availableColors: PASTEL_COLS, starterOwned: true, description: 'Soft draped knit winter scarf.' },
  { id: 'acc-cap', name: 'Pastel Baseball Cap', category: 'Accessories', slot: 'accessory', occasions: ['Casual', 'Outdoor', 'Gym'], style: 'cap', defaultColor: '#A8D8FF', availableColors: PASTEL_COLS, starterOwned: true, description: 'Sporty curved-brim casual & airport cap.' },
  { id: 'acc-sunhat', name: 'Ribbon Straw Sun Hat', category: 'Accessories', slot: 'accessory', occasions: ['Outdoor'], style: 'sun-hat', defaultColor: '#E8D2BE', secondaryColor: '#FF9FCB', availableColors: ['#E8D2BE', '#FFF8F5', '#FF9FCB'], starterOwned: false, description: 'Breezy wide-brim summer brunch hat.' },
  { id: 'acc-belt', name: 'Gold-Buckle Waist Belt', category: 'Accessories', slot: 'accessory', occasions: ['Formal', 'Outdoor', 'Casual'], style: 'belt', defaultColor: '#232634', secondaryColor: '#F2C14E', availableColors: BAG_COLS, starterOwned: true, description: 'Classic slim waist belt with gold buckle.' },
  { id: 'acc-anklet', name: 'Dainty Charm Anklet', category: 'Accessories', slot: 'accessory', occasions: ['Outdoor', 'Traditional', 'Casual'], style: 'anklet', defaultColor: '#F2C14E', availableColors: METAL_COLS, starterOwned: false, description: 'Delicate twinkling golden anklet.' },
];

export function getClothingItem(id: string | null | undefined): ClothingItem | undefined {
  if (!id) return undefined;
  return CLOTHING_CATALOG.find((c) => c.id === id);
}
