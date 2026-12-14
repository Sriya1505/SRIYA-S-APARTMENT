import { CharacterAppearance, LayeredWardrobeOutfit } from '../character/characterTypes';
import { ClothingItem, GarmentPattern, getClothingItem } from './ClothingCatalog';

export type PixelDrawFn = (x: number, y: number, w: number, h: number, color: string) => void;

/** Lighten or darken a hex color by delta (-255..255) for crisp pixel shading */
export function shadeHex(hex: string, delta: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = Math.max(0, Math.min(255, parseInt(clean.slice(0, 2), 16) + delta));
  const g = Math.max(0, Math.min(255, parseInt(clean.slice(2, 4), 16) + delta));
  const b = Math.max(0, Math.min(255, parseInt(clean.slice(4, 6), 16) + delta));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b
    .toString(16)
    .padStart(2, '0')}`;
}

export interface ResolvedLayeredBody {
  hasCustomGarment: boolean;
  top: string;
  topLight: string;
  topDark: string;
  bottom: string;
  bottomDark: string;
  trim: string;
  isPants: boolean;
  isDress: boolean;
  isLongDress: boolean;
  isShorts: boolean;
  isCrop: boolean;
  isSleeveless: boolean;
  pattern?: GarmentPattern;
  dressItem?: ClothingItem;
  topItem?: ClothingItem;
  bottomItem?: ClothingItem;
  outerwearItem?: ClothingItem;
  outerwearColor?: string;
}

export interface ResolvedLayeredShoe {
  hasCustomShoe: boolean;
  main: string;
  sole: string;
  swoosh?: string;
  tall?: boolean;
  ankleBoot?: boolean;
  heel?: boolean;
  stiletto?: boolean;
  openToe?: boolean;
  flipFlop?: boolean;
  bunnySlipper?: boolean;
  ethnicJutti?: boolean;
  loafer?: boolean;
  balletBow?: boolean;
  accent?: string;
}

export function resolveLayeredOutfitColors(
  appearance: CharacterAppearance
): ResolvedLayeredBody | null {
  const l: LayeredWardrobeOutfit | undefined = appearance.layered;
  if (!l) return null;

  const dressItem = getClothingItem(l.dressId);
  const topItem = getClothingItem(l.topId);
  const bottomItem = getClothingItem(l.bottomId);
  const outerwearItem = getClothingItem(l.outerwearId);

  if (!dressItem && !topItem && !bottomItem && !outerwearItem) return null;

  if (dressItem) {
    const main = l.dressColor || dressItem.defaultColor;
    const sec = dressItem.secondaryColor || shadeHex(main, 32);
    const isPants =
      dressItem.style === 'jumpsuit' ||
      dressItem.style === 'formal-suit' ||
      dressItem.style === 'active-set' ||
      dressItem.style === 'pajama-set' ||
      dressItem.style === 'pajama-shorts' ||
      dressItem.style === 'salwar-suit' ||
      dressItem.style === 'sharara-set';
    const isLongDress =
      dressItem.style === 'evening-gown' ||
      dressItem.style === 'saree' ||
      dressItem.style === 'lehenga' ||
      dressItem.style === 'anarkali';
    const isShorts = dressItem.style === 'pajama-shorts';
    const isSleeveless =
      dressItem.style === 'evening-gown' ||
      dressItem.style === 'party-mini' ||
      dressItem.style === 'sequin-dress' ||
      dressItem.style === 'summer-floral';

    return {
      hasCustomGarment: true,
      top: main,
      topLight: shadeHex(main, 28),
      topDark: shadeHex(main, -26),
      bottom: dressItem.style === 'coord-set' ? shadeHex(main, -10) : main,
      bottomDark: shadeHex(main, -32),
      trim: sec,
      isPants,
      isDress: !isPants,
      isLongDress,
      isShorts,
      isCrop: false,
      isSleeveless,
      pattern: dressItem.pattern,
      dressItem,
      outerwearItem,
      outerwearColor: outerwearItem ? l.outerwearColor || outerwearItem.defaultColor : undefined,
    };
  }

  const topColor = l.topColor || topItem?.defaultColor || '#FF9FCB';
  const botColor = l.bottomColor || bottomItem?.defaultColor || '#6CA6E8';
  const botStyle = bottomItem?.style ?? 'jeans';
  const isPants =
    botStyle === 'jeans' ||
    botStyle === 'wide-pants' ||
    botStyle === 'cargo' ||
    botStyle === 'joggers' ||
    botStyle === 'leggings' ||
    botStyle === 'flared-leggings' ||
    botStyle === 'palazzo';
  const isShorts = botStyle === 'shorts';
  const isLongSkirt = botStyle === 'long-skirt' || botStyle === 'pencil-skirt';
  const isCrop = topItem?.style === 'crop-top' || topItem?.style === 'sports-bra';
  const isSleeveless = topItem?.style === 'tank-top' || topItem?.style === 'sports-bra';

  return {
    hasCustomGarment: true,
    top: topColor,
    topLight: shadeHex(topColor, 26),
    topDark: shadeHex(topColor, -26),
    bottom: botColor,
    bottomDark: shadeHex(botColor, -30),
    trim: topItem?.secondaryColor || '#FFF8F5',
    isPants,
    isDress: false,
    isLongDress: isLongSkirt,
    isShorts,
    isCrop,
    isSleeveless,
    pattern: topItem?.pattern ?? bottomItem?.pattern,
    topItem,
    bottomItem,
    outerwearItem,
    outerwearColor: outerwearItem ? l.outerwearColor || outerwearItem.defaultColor : undefined,
  };
}

export function resolveLayeredShoeSpec(
  appearance: CharacterAppearance
): ResolvedLayeredShoe | null {
  const l = appearance.layered;
  if (!l?.shoeId) return null;
  const item = getClothingItem(l.shoeId);
  if (!item) return null;
  const col = l.shoeColor || item.defaultColor;
  const sec = item.secondaryColor || shadeHex(col, -35);

  switch (item.style) {
    case 'sneaker-nike':
      return { hasCustomShoe: true, main: col, sole: '#FFFFFF', swoosh: col === '#FFF8F5' ? '#FF6FAD' : '#FFFFFF' };
    case 'running-shoe':
      return { hasCustomShoe: true, main: col, sole: '#FFFFFF', accent: sec };
    case 'ballet-flat':
      return { hasCustomShoe: true, main: col, sole: shadeHex(col, -25), balletBow: true };
    case 'loafer':
      return { hasCustomShoe: true, main: col, sole: '#1E2438', loafer: true, accent: '#F2C14E' };
    case 'sandal':
      return { hasCustomShoe: true, main: col, sole: shadeHex(col, -30), openToe: true };
    case 'flip-flop':
    case 'slides':
      return { hasCustomShoe: true, main: col, sole: shadeHex(col, -24), flipFlop: true };
    case 'heel':
      return { hasCustomShoe: true, main: col, sole: shadeHex(col, -35), heel: true };
    case 'stiletto':
      return { hasCustomShoe: true, main: col, sole: '#1E2438', stiletto: true };
    case 'boot-tall':
      return { hasCustomShoe: true, main: col, sole: '#232634', tall: true };
    case 'ankle-boot':
      return { hasCustomShoe: true, main: col, sole: '#232634', ankleBoot: true };
    case 'ethnic-jutti':
      return { hasCustomShoe: true, main: col, sole: '#C28A2A', ethnicJutti: true, accent: '#FF6FAD' };
    case 'bunny-slipper':
      return { hasCustomShoe: true, main: col, sole: shadeHex(col, -20), bunnySlipper: true };
    case 'sneaker-classic':
    default:
      return { hasCustomShoe: true, main: col, sole: '#FFFFFF' };
  }
}

/**
 * Draws garment patterns, ethnic saree/lehenga zari borders, outerwear coats/blazers/dupattas,
 * belts, scarves, necklaces, watches, bracelets, rings, earrings, handbags, hats & sunglasses
 * directly onto Sriya's 48×64 pixel sprite frame!
 */
export function drawLayeredTorsoOverlays(
  px: PixelDrawFn,
  appearance: CharacterAppearance,
  resolved: ResolvedLayeredBody | null,
  topX: number,
  bodyY: number,
  topW: number,
  leanX: number,
  isBack: boolean,
  isSide: boolean,
  frame: number
) {
  const O = '#30202A';
  const l = appearance.layered;
  if (!l) return;

  // 1. Long Dress / Saree / Lehenga / Anarkali / Maxi Skirt extension
  if (resolved?.isLongDress) {
    const extW = isSide ? 14 : 18;
    const extX = isSide ? 17 + leanX : 15 + leanX;
    px(extX - 1, bodyY + 21, extW + 2, 6, O);
    px(extX, bodyY + 21, extW, 5, resolved.bottom);
    px(extX, bodyY + 24, extW, 2, resolved.pattern === 'zari' ? '#F2C14E' : resolved.bottomDark);
  }

  // 2. Ethnic Saree Diagonal Pallu Drape & Zari Embroidery
  if (resolved?.dressItem?.style === 'saree' && !isBack) {
    for (let i = 0; i < 10; i++) {
      px(topX + 2 + Math.floor(i * 1.1), bodyY + 2 + i, 4, 2, resolved.trim);
    }
    px(topX, bodyY + 13, topW, 2, '#F2C14E');
  } else if (
    (resolved?.dressItem?.style === 'lehenga' || resolved?.dressItem?.style === 'anarkali') &&
    !isBack
  ) {
    px(topX, bodyY + 12, topW, 2, '#F2C14E');
    px(topX + 3, bodyY + 18, 2, 2, '#F2C14E');
    px(topX + topW - 5, bodyY + 18, 2, 2, '#F2C14E');
  }

  // 3. Cute Patterns (Hearts, Stars, Clouds, Sequin Sparkles, Floral)
  if (resolved?.pattern && !isBack) {
    const patCol = resolved.trim || '#FFFFFF';
    if (resolved.pattern === 'hearts' || resolved.pattern === 'floral') {
      px(topX + 4, bodyY + 5, 2, 2, patCol);
      px(topX + topW - 6, bodyY + 7, 2, 2, patCol);
      px(topX + Math.floor(topW / 2), bodyY + 16, 2, 2, patCol);
    } else if (resolved.pattern === 'stars' || resolved.pattern === 'sequin') {
      const tw = frame % 2 === 0 ? '#FFFFFF' : '#FFD166';
      px(topX + 4, bodyY + 4, 2, 2, tw);
      px(topX + topW - 5, bodyY + 8, 2, 2, patCol);
      px(topX + 6, bodyY + 17, 2, 2, tw);
    } else if (resolved.pattern === 'clouds') {
      px(topX + 3, bodyY + 5, 4, 2, '#FFFFFF');
      px(topX + topW - 7, bodyY + 9, 4, 2, '#FFFFFF');
    }
  }

  // 4. Formal Suit Lapels / Waistcoat Buttons
  if (resolved?.dressItem?.style === 'formal-suit' && !isBack) {
    px(topX + Math.floor(topW / 2) - 2, bodyY + 1, 4, 9, '#FFF8F5');
    px(topX + Math.floor(topW / 2) - 1, bodyY + 9, 2, 2, '#F2C14E');
  }

  // 5. Outerwear Overlay (Blazer, Cardigan, Denim Jacket, Winter Coat, Sports Jacket, Robe, Dupatta)
  if (resolved?.outerwearItem && resolved.outerwearColor) {
    const oc = resolved.outerwearColor;
    const ocDark = shadeHex(oc, -28);
    if (resolved.outerwearItem.style === 'dupatta') {
      // Draped ethnic dupatta over both shoulders
      px(topX, bodyY + 1, 4, 15, oc);
      px(topX + topW - 4, bodyY + 1, 4, 15, oc);
      px(topX, bodyY + 14, 4, 2, '#F2C14E');
      px(topX + topW - 4, bodyY + 14, 4, 2, '#F2C14E');
    } else {
      const coatH =
        resolved.outerwearItem.style === 'winter-coat' || resolved.outerwearItem.style === 'robe'
          ? 20
          : 14;
      if (isBack) {
        px(topX, bodyY + 1, topW, coatH, oc);
        px(topX, bodyY + coatH - 1, topW, 2, ocDark);
      } else if (isSide) {
        px(topX, bodyY + 1, topW - 3, coatH, oc);
        px(topX, bodyY + coatH - 1, topW - 3, 2, ocDark);
      } else {
        // Open front panels showing inner top/shirt!
        px(topX, bodyY + 1, 5, coatH, oc);
        px(topX + topW - 5, bodyY + 1, 5, coatH, oc);
        px(topX + 4, bodyY + 2, 1, coatH - 2, ocDark);
        px(topX + topW - 5, bodyY + 2, 1, coatH - 2, ocDark);
        if (resolved.outerwearItem.style === 'blazer' || resolved.outerwearItem.style === 'denim-jacket') {
          px(topX + 2, bodyY + 6, 1, 1, '#F2C14E');
          px(topX + topW - 3, bodyY + 6, 1, 1, '#F2C14E');
        }
      }
    }
  }

  // 6. Waist Belt Accessory
  const accItem = getClothingItem(l.accessoryId);
  const accCol = l.accessoryColor || accItem?.defaultColor || '#232634';
  if (accItem?.style === 'belt') {
    px(topX, bodyY + 13, topW, 2, accCol);
    if (!isBack) px(topX + Math.floor(topW / 2) - 1, bodyY + 13, 3, 2, '#F2C14E');
  }

  // 7. Cozy Scarf Accessory
  if (accItem?.style === 'scarf') {
    px(topX, bodyY, topW, 4, accCol);
    if (!isBack) px(topX + topW - 5, bodyY + 3, 4, 7, shadeHex(accCol, -18));
  }

  // 8. Necklaces & Chains (Visible at neckline!)
  const neckItem = getClothingItem(l.necklaceId);
  if (neckItem && !isBack) {
    const nc = l.necklaceColor || neckItem.defaultColor;
    const cx = topX + Math.floor(topW / 2);
    if (neckItem.style === 'pearl-necklace') {
      px(cx - 3, bodyY + 1, 1, 1, nc);
      px(cx - 1, bodyY + 2, 2, 1, nc);
      px(cx + 2, bodyY + 1, 1, 1, nc);
    } else if (neckItem.style === 'pendant-heart') {
      px(cx - 3, bodyY + 1, 6, 1, '#F2C14E');
      px(cx - 1, bodyY + 2, 2, 2, nc);
    } else if (neckItem.style === 'layered-necklace' || neckItem.style === 'statement-necklace') {
      px(cx - 4, bodyY + 1, 8, 1, nc);
      px(cx - 3, bodyY + 3, 6, 1, nc);
      px(cx - 1, bodyY + 4, 2, 1, '#FFFFFF');
    } else {
      px(cx - 3, bodyY + 1, 6, 1, nc);
      px(cx - 1, bodyY + 2, 2, 1, nc);
    }
  }

  // 9. Crossbody Bag Diagonal Strap across chest
  const bagItem = getClothingItem(l.bagId);
  if (bagItem?.style === 'crossbody' && !isSide) {
    const bc = l.bagColor || bagItem.defaultColor;
    for (let i = 0; i < 11; i++) {
      px(topX + 2 + i, bodyY + 2 + i, 1, 2, shadeHex(bc, -30));
    }
  }
}

export function drawLayeredWristHandAndBag(
  px: PixelDrawFn,
  appearance: CharacterAppearance,
  bodyY: number,
  leanX: number,
  leftArmY: number,
  rightArmY: number,
  isBack: boolean,
  isSide: boolean
) {
  const O = '#30202A';
  const l = appearance.layered;
  if (!l) return;

  const leftWristX = isSide ? 21 + leanX : 11 + leanX;
  const leftWristY = bodyY + 9 + (isSide ? rightArmY : leftArmY);
  const rightWristX = isSide ? 21 + leanX : 33 + leanX;
  const rightWristY = bodyY + 9 + rightArmY;

  // 1. Watch on Left Wrist!
  const watchItem = getClothingItem(l.watchId);
  if (watchItem) {
    const wc = l.watchColor || watchItem.defaultColor;
    px(leftWristX, leftWristY, 4, 2, wc);
    px(
      leftWristX + 1,
      leftWristY,
      2,
      2,
      watchItem.style === 'smart-watch' ? '#A8D8FF' : '#FFF8F5'
    );
  }

  // 2. Bracelet / Bangles on Right Wrist!
  const brcItem = getClothingItem(l.braceletId);
  if (brcItem) {
    const bc = l.braceletColor || brcItem.defaultColor;
    if (brcItem.style === 'bangles') {
      px(rightWristX, rightWristY - 1, 4, 1, bc);
      px(rightWristX, rightWristY, 4, 1, brcItem.secondaryColor || '#FF6FAD');
      px(rightWristX, rightWristY + 1, 4, 1, bc);
    } else {
      px(rightWristX, rightWristY, 4, 1, bc);
      if (brcItem.style === 'bracelet-pearl') {
        px(rightWristX + 1, rightWristY, 1, 1, '#FFFFFF');
      }
    }
  }

  // 3. Ring Glint on Hand!
  const ringItem = getClothingItem(l.ringId);
  if (ringItem) {
    const rc = l.ringColor || ringItem.defaultColor;
    px(rightWristX + 1, rightWristY + 2, 2, 1, rc);
  }

  // 4. Handbag / Backpack / Clutch Carried Live During Gameplay!
  const bagItem = getClothingItem(l.bagId);
  if (bagItem) {
    const bc = l.bagColor || bagItem.defaultColor;
    const bcDark = shadeHex(bc, -30);
    if (bagItem.style === 'backpack') {
      if (isBack) {
        px(16 + leanX, bodyY + 3, 16, 13, O);
        px(17 + leanX, bodyY + 4, 14, 11, bc);
        px(19 + leanX, bodyY + 9, 10, 5, bcDark);
        px(22 + leanX, bodyY + 8, 4, 1, '#F2C14E');
      } else if (isSide) {
        px(12 + leanX, bodyY + 3, 7, 13, O);
        px(13 + leanX, bodyY + 4, 5, 11, bc);
      } else {
        // Shoulder backpack straps visible from front
        px(16 + leanX, bodyY + 2, 2, 11, bcDark);
        px(30 + leanX, bodyY + 2, 2, 11, bcDark);
      }
    } else if (bagItem.style === 'clutch') {
      const bx = isSide ? 23 + leanX : 32 + leanX;
      const by = bodyY + 11 + rightArmY;
      px(bx, by, 7, 5, O);
      px(bx + 1, by + 1, 5, 3, bc);
      px(bx + 3, by + 2, 1, 1, '#FFFFFF');
    } else {
      const bx = isSide ? 23 + leanX : 32 + leanX;
      const by = bodyY + 11 + rightArmY;
      const bw = bagItem.style === 'tote' || bagItem.style === 'laptop-bag' || bagItem.style === 'travel-bag' ? 9 : 7;
      const bh = bagItem.style === 'tote' || bagItem.style === 'travel-bag' ? 8 : 7;
      // Top handle
      px(bx + 2, by - 2, bw - 4, 2, bcDark);
      // Bag body
      px(bx, by, bw, bh, O);
      px(bx + 1, by + 1, bw - 2, bh - 2, bc);
      // Gold clasp / flap detail
      px(bx + Math.floor(bw / 2), by + 2, 2, 2, '#F2C14E');
    }
  }
}

export function drawLayeredHeadAndAnkleOverlays(
  px: PixelDrawFn,
  appearance: CharacterAppearance,
  headY: number,
  leanX: number,
  isBack: boolean,
  isSide: boolean
) {
  const l = appearance.layered;
  if (!l) return;

  // 1. Earrings / Hoops / Jhumkas at Ears!
  const earItem = getClothingItem(l.earringsId);
  if (earItem && !isBack) {
    const ec = l.earringsColor || earItem.defaultColor;
    const drawSingleEar = (ex: number) => {
      if (earItem.style === 'jhumka-earrings') {
        px(ex, headY + 16, 2, 1, ec);
        px(ex - 1, headY + 17, 3, 2, ec);
        px(ex - 1, headY + 19, 3, 1, '#FFF8F5');
      } else if (earItem.style === 'hoop-earrings') {
        px(ex, headY + 16, 2, 3, ec);
        px(ex, headY + 17, 1, 1, '#FFD6C5');
      } else if (earItem.style === 'drop-earrings') {
        px(ex, headY + 16, 2, 3, ec);
      } else {
        px(ex, headY + 16, 2, 2, ec);
      }
    };
    if (isSide) {
      drawSingleEar(20 + leanX);
    } else {
      drawSingleEar(13 + leanX);
      drawSingleEar(33 + leanX);
    }
  }

  // 2. Head & Face Accessories (Sunglasses, Bow, Clip, Headband, Cap, Sun Hat)
  const accItem = getClothingItem(l.accessoryId);
  if (accItem) {
    const ac = l.accessoryColor || accItem.defaultColor;
    if (accItem.style === 'sunglasses' && !isBack) {
      if (isSide) {
        px(25 + leanX, headY + 13, 7, 5, ac);
        px(26 + leanX, headY + 14, 5, 3, '#1A1F36');
        px(27 + leanX, headY + 14, 2, 1, '#A8D8FF');
      } else {
        px(15 + leanX, headY + 13, 7, 5, ac);
        px(16 + leanX, headY + 14, 5, 3, '#1A1F36');
        px(17 + leanX, headY + 14, 2, 1, '#A8D8FF');
        px(22 + leanX, headY + 14, 4, 1, ac);
        px(26 + leanX, headY + 13, 7, 5, ac);
        px(27 + leanX, headY + 14, 5, 3, '#1A1F36');
        px(28 + leanX, headY + 14, 2, 1, '#A8D8FF');
      }
    } else if (accItem.style === 'hair-bow') {
      px(18 + leanX, headY, 5, 4, ac);
      px(25 + leanX, headY, 5, 4, ac);
      px(23 + leanX, headY + 1, 2, 2, '#FFF8F5');
    } else if (accItem.style === 'hair-clip' && !isBack) {
      const cx = isSide ? 24 + leanX : 28 + leanX;
      px(cx, headY + 8, 5, 2, ac);
      px(cx + 1, headY + 10, 3, 1, ac);
      px(cx + 1, headY + 8, 1, 1, '#FFFFFF');
    } else if (accItem.style === 'headband') {
      px(14 + leanX, headY + 4, 20, 3, ac);
      px(16 + leanX, headY + 3, 16, 2, shadeHex(ac, 24));
    } else if (accItem.style === 'cap') {
      px(14 + leanX, headY + 1, 20, 6, ac);
      px(15 + leanX, headY + 2, 18, 2, shadeHex(ac, 22));
      px(isSide ? 24 + leanX : 13 + leanX, headY + 6, isSide ? 12 : 22, 2, shadeHex(ac, -25));
    } else if (accItem.style === 'sun-hat') {
      px(10 + leanX, headY + 5, 28, 3, ac);
      px(15 + leanX, headY, 18, 6, ac);
      px(15 + leanX, headY + 4, 18, 2, accItem.secondaryColor || '#FF9FCB');
    } else if (accItem.style === 'anklet') {
      px(18 + leanX, 57, 5, 1, ac);
      px(25 + leanX, 57, 5, 1, ac);
    }
  }
}

export function serializeLayeredKey(l?: LayeredWardrobeOutfit): string {
  if (!l) return '';
  return [
    l.topId,
    l.topColor,
    l.bottomId,
    l.bottomColor,
    l.dressId,
    l.dressColor,
    l.outerwearId,
    l.outerwearColor,
    l.shoeId,
    l.shoeColor,
    l.bagId,
    l.bagColor,
    l.watchId,
    l.watchColor,
    l.necklaceId,
    l.necklaceColor,
    l.earringsId,
    l.earringsColor,
    l.ringId,
    l.ringColor,
    l.braceletId,
    l.braceletColor,
    l.accessoryId,
    l.accessoryColor,
  ]
    .map((v) => v ?? '')
    .join(',');
}
