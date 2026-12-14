export type CharacterDirection = 'front' | 'back' | 'left' | 'right';

export type CharacterAnimState =
  | 'IDLE'
  | 'WALKING'
  | 'RUNNING'
  | 'SITTING'
  | 'TYPING'
  | 'SLEEPING'
  | 'READING'
  | 'COOKING'
  | 'DRINKING'
  | 'WATERING'
  | 'DOOR_OPENING'
  | 'CELEBRATING'
  | 'INTERACTING'
  // Dedicated Home Gym & City Gym fitness animations
  | 'TREADMILL_WALK'
  | 'TREADMILL_RUN'
  | 'CYCLING'
  | 'ROWING'
  | 'LIFTING'
  | 'SHOULDER_PRESS'
  | 'BENCH_PRESS'
  | 'LAT_PULLDOWN'
  | 'CABLE_EXERCISE'
  | 'SQUATTING'
  | 'LUNGING'
  | 'YOGA'
  | 'STRETCHING'
  | 'SKIPPING_ROPE'
  | 'PLANKING'
  | 'RESTING'
  | 'HYDRATING'
  | 'CHECKING_STATS'
  // Dedicated Kitchen & Cooking animations
  | 'CHOPPING'
  | 'WASHING'
  | 'MIXING'
  | 'SERVING'
  | 'EATING'
  | 'CLEANING'
  // Dedicated Entrance, Shoe Rack & Personal iPhone animations
  | 'CHANGING_SHOES'
  | 'USING_PHONE'
  // Dedicated Kitchen Step-Stool, Cupboard & Cooking animations
  | 'BENDING_PICKUP'
  | 'CARRYING_STOOL'
  | 'CLIMBING_STOOL'
  | 'REACHING_CUPBOARD'
  | 'FRYING'
  | 'BAKING'
  // Dedicated Luxury Beauty Studio animations
  | 'APPLYING_MAKEUP'
  | 'APPLYING_SKINCARE'
  | 'DYSON_STYLING'
  | 'BRUSHING_HAIR'
  | 'SPRAYING_PERFUME'
  | 'MANICURE'
  // Dedicated Luxury Laundry & Fabric-Care animations
  | 'FOLDING_LAUNDRY'
  | 'IRONING'
  | 'SEWING'
  // Dedicated Luxury Home Cinema animations
  | 'RECLINING'
  | 'EATING_POPCORN'
  | 'USING_REMOTE'
  // Dedicated Pastel Café & Shopping Mall animations
  | 'HOLDING_COFFEE'
  | 'CARRYING_BAGS'
  | 'BROWSING_SHOP'
  | 'TAKING_PHOTO';

export type HairstyleId =
  | 'long-straight'
  | 'short-bob'
  | 'high-ponytail'
  | 'twin-tails'
  | 'wavy-hair'
  | 'messy-bun'
  // Dyson Airwrap & Salon Blowout Hairstyles
  | 'soft-curls'
  | 'voluminous-blowout'
  | 'curled-ends'
  | 'smooth-sleek';

export type HairColorId =
  | 'chocolate-brown'
  | 'black'
  | 'dark-brown'
  | 'pastel-pink'
  | 'lavender';

export type CharacterOutfitId =
  | 'pink-sweater-blue-skirt'
  | 'blue-hoodie'
  | 'pink-dress'
  | 'white-pink-casual'
  | 'developer-outfit'
  | 'cute-pajamas'
  | 'winter-outfit'
  // Dedicated Fitness Outfit Category
  | 'gym-pink-set'
  | 'gym-blue-set'
  | 'gym-lavender-set'
  | 'gym-oversized-tee'
  | 'gym-cycling'
  | 'gym-yoga'
  // Dedicated Cooking Outfits
  | 'cook-pink-apron'
  | 'cook-blue-apron'
  | 'cook-chef-outfit';

export type CharacterAccessoryId =
  | 'heart-clip'
  | 'pink-bow'
  | 'headphones'
  | 'glasses'
  | 'hairband'
  | 'gym-headband'
  | 'handbag'
  | 'none';

export type CharacterShoeId =
  | 'nike-sneakers'
  | 'nike-white'
  | 'nike-pink'
  | 'casual-sandals'
  | 'cute-slippers'
  | 'flip-flops'
  | 'barefoot'
  | 'pink-sneakers'
  | 'blue-sneakers'
  | 'white-shoes'
  | 'pink-slippers'
  | 'boots';

export interface LayeredWardrobeOutfit {
  topId?: string | null;
  topColor?: string;
  bottomId?: string | null;
  bottomColor?: string;
  dressId?: string | null;
  dressColor?: string;
  outerwearId?: string | null;
  outerwearColor?: string;
  shoeId?: string | null;
  shoeColor?: string;
  bagId?: string | null;
  bagColor?: string;
  watchId?: string | null;
  watchColor?: string;
  necklaceId?: string | null;
  necklaceColor?: string;
  earringsId?: string | null;
  earringsColor?: string;
  ringId?: string | null;
  ringColor?: string;
  braceletId?: string | null;
  braceletColor?: string;
  accessoryId?: string | null;
  accessoryColor?: string;
}

export type CharacterGlassesId =
  | 'dark-brown-rect'
  | 'soft-black-rect'
  | 'tortoise-warm'
  | 'rose-gold-thin'
  | 'none';

export type CharacterApronId =
  | 'none'
  | 'pink-heart'
  | 'baby-blue'
  | 'lavender'
  | 'cream'
  | 'floral'
  | 'heart-pattern';

export interface CharacterMakeupState {
  foundationGlow?: boolean;
  concealer?: boolean;
  blushColor?: string | null;
  highlighterColor?: string | null;
  eyeshadowColor?: string | null;
  eyelinerStyle?: 'none' | 'classic' | 'winged';
  mascara?: boolean;
  lipColor?: string | null;
  lipGloss?: boolean;
  nailColor?: string | null;
}

export interface CharacterAppearance {
  hairstyle: HairstyleId;
  hairColor: HairColorId;
  outfit: CharacterOutfitId;
  accessory: CharacterAccessoryId;
  shoes: CharacterShoeId;
  glasses?: CharacterGlassesId;
  apron?: CharacterApronId;
  layered?: LayeredWardrobeOutfit;
  makeup?: CharacterMakeupState;
}

export interface SavedCharacterLook {
  id: string;
  name: string;
  appearance: CharacterAppearance;
}

export const PROTAGONIST_PALETTE = {
  hairMain: '#49302F',
  hairHighlight: '#79504B',
  hairShadow: '#30202A',
  skinBase: '#FFD6C5',
  skinShadow: '#EFAE9F',
  skinHighlight: '#FFE8DB',
  eyeColor: '#49344A',
  eyeHighlight: '#FFFFFF',
  blush: '#FF91BD',
  blushSoft: '#FFC1DA',
  sweater: '#FF91BD',
  sweaterShadow: '#D96399',
  sweaterHighlight: '#FFC1DA',
  skirt: '#9BD5FF',
  skirtShadow: '#65A9E8',
  socks: '#FFF8F8',
  shoes: '#FF8FBA',
  outline: '#30202A',
} as const;

export const DEFAULT_APPEARANCE: CharacterAppearance = {
  hairstyle: 'long-straight',
  hairColor: 'chocolate-brown',
  outfit: 'pink-sweater-blue-skirt',
  accessory: 'heart-clip',
  shoes: 'nike-pink',
  glasses: 'dark-brown-rect',
  apron: 'none',
};

export const APRON_OPTIONS: {
  id: CharacterApronId;
  label: string;
  baseColor: string;
  trimColor: string;
  pocketColor: string;
  ribbonColor: string;
  pattern: 'none' | 'center-heart' | 'floral' | 'hearts';
  description: string;
}[] = [
  {
    id: 'pink-heart',
    label: 'Pastel Pink Heart Apron',
    baseColor: '#FF9FCB',
    trimColor: '#FFF8F5',
    pocketColor: '#FFC4E0',
    ribbonColor: '#FF6FAD',
    pattern: 'center-heart',
    description: 'Cute pastel pink cooking apron with a crisp white heart & twin pockets.',
  },
  {
    id: 'baby-blue',
    label: 'Baby-Blue Kitchen Apron',
    baseColor: '#9BD5FF',
    trimColor: '#FFF8F5',
    pocketColor: '#CBE8FF',
    ribbonColor: '#65A9E8',
    pattern: 'center-heart',
    description: 'Dreamy baby-blue cotton apron with soft white trim & ribbon ties.',
  },
  {
    id: 'lavender',
    label: 'Lavender Ribbon Apron',
    baseColor: '#CDBBFF',
    trimColor: '#FFF8F5',
    pocketColor: '#E5DCFF',
    ribbonColor: '#9C83F0',
    pattern: 'center-heart',
    description: 'Sweet pastel lavender apron with ruffled pockets & delicate bow.',
  },
  {
    id: 'cream',
    label: 'Cozy Cream Baker Apron',
    baseColor: '#FFF6EB',
    trimColor: '#FF9FCB',
    pocketColor: '#FFE8F2',
    ribbonColor: '#FF9FCB',
    pattern: 'center-heart',
    description: 'Warm bakery cream apron trimmed with pastel pink stitching.',
  },
  {
    id: 'floral',
    label: 'Pastel Floral Apron',
    baseColor: '#FFE8F4',
    trimColor: '#7CE0B8',
    pocketColor: '#FFF8F5',
    ribbonColor: '#FF6FAD',
    pattern: 'floral',
    description: 'Delicate botanical pastel floral cooking apron with mint trim.',
  },
  {
    id: 'heart-pattern',
    label: 'Heart-Pattern Apron',
    baseColor: '#FFC1DA',
    trimColor: '#FFF8F5',
    pocketColor: '#FF9FCB',
    ribbonColor: '#FF5D9E',
    pattern: 'hearts',
    description: 'Adorable pink apron scattered with tiny pixel hearts & bow.',
  },
  {
    id: 'none',
    label: 'No Apron (Remove)',
    baseColor: 'transparent',
    trimColor: 'transparent',
    pocketColor: 'transparent',
    ribbonColor: 'transparent',
    pattern: 'none',
    description: 'Take off cooking apron to show your full outfit.',
  },
];

export const GLASSES_OPTIONS: {
  id: CharacterGlassesId;
  label: string;
  frameColor: string;
  description: string;
}[] = [
  {
    id: 'dark-brown-rect',
    label: 'Soft Dark-Brown Spectacles',
    frameColor: '#3F2A24',
    description: 'Sriya’s signature thin rounded-rectangle dark-brown frames.',
  },
  {
    id: 'soft-black-rect',
    label: 'Soft Black Spectacles',
    frameColor: '#252430',
    description: 'Minimalist thin soft-black rectangular spectacles.',
  },
  {
    id: 'tortoise-warm',
    label: 'Warm Espresso Spectacles',
    frameColor: '#5E3B2B',
    description: 'Cozy warm tortoise-brown thin rectangular frames.',
  },
  {
    id: 'rose-gold-thin',
    label: 'Rose-Gold Thin Spectacles',
    frameColor: '#B57078',
    description: 'Delicate pastel rose-gold wire-rim spectacles.',
  },
  {
    id: 'none',
    label: 'No Glasses',
    frameColor: 'transparent',
    description: 'Remove spectacles for a glasses-free look.',
  },
];

export const DEFAULT_GYM_APPEARANCE_PATCH: Partial<CharacterAppearance> = {
  outfit: 'gym-pink-set',
  hairstyle: 'high-ponytail',
  accessory: 'gym-headband',
  shoes: 'pink-sneakers',
};

export const HAIR_COLOR_PALETTES: Record<
  HairColorId,
  { label: string; main: string; highlight: string; shadow: string }
> = {
  'chocolate-brown': {
    label: 'Chocolate Brown',
    main: '#49302F',
    highlight: '#79504B',
    shadow: '#30202A',
  },
  black: {
    label: 'Midnight Black',
    main: '#25232E',
    highlight: '#4D4961',
    shadow: '#14121A',
  },
  'dark-brown': {
    label: 'Dark Espresso',
    main: '#3A231E',
    highlight: '#633F37',
    shadow: '#241512',
  },
  'pastel-pink': {
    label: 'Pastel Pink',
    main: '#FF91BD',
    highlight: '#FFC1DA',
    shadow: '#D96399',
  },
  lavender: {
    label: 'Dream Lavender',
    main: '#B79DF7',
    highlight: '#E0D4FF',
    shadow: '#856BC9',
  },
};

export const HAIRSTYLE_OPTIONS: { id: HairstyleId; label: string }[] = [
  { id: 'long-straight', label: 'Long Straight' },
  { id: 'wavy-hair', label: 'Loose Waves' },
  { id: 'soft-curls', label: 'Soft Curls' },
  { id: 'voluminous-blowout', label: 'Voluminous Blowout' },
  { id: 'curled-ends', label: 'Curled Ends' },
  { id: 'smooth-sleek', label: 'Smooth Sleek' },
  { id: 'short-bob', label: 'Short Bob' },
  { id: 'high-ponytail', label: 'High Ponytail' },
  { id: 'twin-tails', label: 'Twin Tails' },
  { id: 'messy-bun', label: 'Messy Bun' },
];

export const OUTFIT_OPTIONS: {
  id: CharacterOutfitId;
  label: string;
  category: 'Regular' | 'Fitness' | 'Cooking';
  topSwatch: string;
  bottomSwatch: string;
  description: string;
}[] = [
  {
    id: 'pink-sweater-blue-skirt',
    label: 'Pink Sweater + Blue Skirt',
    category: 'Regular',
    topSwatch: '#FF91BD',
    bottomSwatch: '#9BD5FF',
    description: 'Signature oversized pastel pink sweater & baby-blue pleated skirt.',
  },
  {
    id: 'blue-hoodie',
    label: 'Oversized Blue Hoodie',
    category: 'Regular',
    topSwatch: '#9BD5FF',
    bottomSwatch: '#49344A',
    description: 'Cozy baby-blue oversized hoodie with cream drawstrings.',
  },
  {
    id: 'pink-dress',
    label: 'Pink Casual Dress',
    category: 'Regular',
    topSwatch: '#FF91BD',
    bottomSwatch: '#FFC1DA',
    description: 'Sweet pastel pink dress with white collar & waist ribbon.',
  },
  {
    id: 'white-pink-casual',
    label: 'White & Pink Casual',
    category: 'Regular',
    topSwatch: '#FFF8F8',
    bottomSwatch: '#FF8FBA',
    description: 'Crisp cream blouse with rose-pink pleated skirt.',
  },
  {
    id: 'developer-outfit',
    label: 'Developer Outfit',
    category: 'Regular',
    topSwatch: '#303B60',
    bottomSwatch: '#9BD5FF',
    description: 'Dark navy {code} hoodie with pastel pink & blue trim.',
  },
  {
    id: 'cute-pajamas',
    label: 'Cute Pajamas',
    category: 'Regular',
    topSwatch: '#CDBBFF',
    bottomSwatch: '#FFC1DA',
    description: 'Soft lavender-pink loungewear set with pastel stars.',
  },
  {
    id: 'winter-outfit',
    label: 'Winter Outfit',
    category: 'Regular',
    topSwatch: '#FF91BD',
    bottomSwatch: '#65A9E8',
    description: 'Warm pastel coat layered with a baby-blue knit scarf.',
  },
  // Fitness Category Outfits
  {
    id: 'gym-pink-set',
    label: 'Pink Sports Top & Leggings',
    category: 'Fitness',
    topSwatch: '#FF91BD',
    bottomSwatch: '#A8D8FF',
    description: 'Pastel pink sports top paired with baby-blue athletic leggings.',
  },
  {
    id: 'gym-blue-set',
    label: 'Baby-Blue Workout Set',
    category: 'Fitness',
    topSwatch: '#A8D8FF',
    bottomSwatch: '#65A9E8',
    description: 'Matching sky-blue sports crop top and sculpt leggings.',
  },
  {
    id: 'gym-lavender-set',
    label: 'Lavender Gym Outfit',
    category: 'Fitness',
    topSwatch: '#CDBBFF',
    bottomSwatch: '#856BC9',
    description: 'Dreamy lavender activewear set for strength & cardio.',
  },
  {
    id: 'gym-oversized-tee',
    label: 'Oversized Gym T-Shirt',
    category: 'Fitness',
    topSwatch: '#FFFFFF',
    bottomSwatch: '#FF91BD',
    description: 'Relaxed white athletic tee with pastel pink biker shorts.',
  },
  {
    id: 'gym-cycling',
    label: 'Cycling Outfit',
    category: 'Fitness',
    topSwatch: '#FF91BD',
    bottomSwatch: '#303B60',
    description: 'Pastel pink aero jersey with dark navy cycling shorts.',
  },
  {
    id: 'gym-yoga',
    label: 'Yoga Outfit',
    category: 'Fitness',
    topSwatch: '#FFC1DA',
    bottomSwatch: '#CDBBFF',
    description: 'Soft blush wrap top and lavender flared yoga pants.',
  },
  // Cooking Outfits
  {
    id: 'cook-pink-apron',
    label: 'Pastel Pink Apron',
    category: 'Cooking',
    topSwatch: '#FFF8F8',
    bottomSwatch: '#FF91BD',
    description: 'Cream blouse layered with a ruffled pastel pink cooking apron.',
  },
  {
    id: 'cook-blue-apron',
    label: 'Baby-Blue Apron',
    category: 'Cooking',
    topSwatch: '#FFF8F8',
    bottomSwatch: '#A8D8FF',
    description: 'Fresh white tee with a cute baby-blue baker apron.',
  },
  {
    id: 'cook-chef-outfit',
    label: 'Cute Chef Outfit',
    category: 'Cooking',
    topSwatch: '#FFFFFF',
    bottomSwatch: '#303B60',
    description: 'Double-breasted pastel chef jacket with pink buttons & navy pants.',
  },
];

export const ACCESSORY_OPTIONS: { id: CharacterAccessoryId; label: string }[] = [
  { id: 'heart-clip', label: 'Heart Hair Clip' },
  { id: 'pink-bow', label: 'Pink Bow' },
  { id: 'headphones', label: 'Headphones' },
  { id: 'glasses', label: 'Glasses' },
  { id: 'hairband', label: 'Hairband' },
  { id: 'gym-headband', label: 'Gym Headband' },
  { id: 'handbag', label: 'Small Handbag' },
  { id: 'none', label: 'None' },
];

export const SHOE_OPTIONS: { id: CharacterShoeId; label: string; swatch: string }[] = [
  { id: 'nike-sneakers', label: 'Nike Sneakers', swatch: '#222634' },
  { id: 'nike-white', label: 'White Nike Sneakers', swatch: '#FFFFFF' },
  { id: 'nike-pink', label: 'Pink Nike Sneakers', swatch: '#FF8FBA' },
  { id: 'casual-sandals', label: 'Casual Sandals', swatch: '#E8C5A0' },
  { id: 'cute-slippers', label: 'Cute Slippers', swatch: '#FFC1DA' },
  { id: 'flip-flops', label: 'Flip-Flops', swatch: '#A8D8FF' },
  { id: 'barefoot', label: 'Barefoot (Indoor)', swatch: '#FFD6C5' },
  { id: 'pink-sneakers', label: 'Pink Sneakers', swatch: '#FF8FBA' },
  { id: 'blue-sneakers', label: 'Blue Sneakers', swatch: '#9BD5FF' },
  { id: 'white-shoes', label: 'White Shoes', swatch: '#FFF8F8' },
  { id: 'pink-slippers', label: 'Pink Slippers', swatch: '#FFC1DA' },
  { id: 'boots', label: 'Cozy Boots', swatch: '#79504B' },
];
