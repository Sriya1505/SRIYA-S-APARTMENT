import {
  APRON_OPTIONS,
  CharacterAnimState,
  CharacterAppearance,
  CharacterDirection,
  CharacterOutfitId,
  CharacterShoeId,
  GLASSES_OPTIONS,
  HAIR_COLOR_PALETTES,
  PROTAGONIST_PALETTE as P,
} from './characterTypes';
import { ANIMATION_SPECS } from './CharacterAnimationController';
import { getClothingItem } from '../wardrobe/ClothingCatalog';
import {
  drawLayeredHeadAndAnkleOverlays,
  drawLayeredTorsoOverlays,
  drawLayeredWristHandAndBag,
  resolveLayeredOutfitColors,
  resolveLayeredShoeSpec,
  serializeLayeredKey,
} from '../wardrobe/CharacterLayerRenderer';

export const SPRITE_WIDTH = 48;
export const SPRITE_HEIGHT = 64;

interface OutfitPalette {
  top: string;
  topLight: string;
  topDark: string;
  bottom: string;
  bottomDark: string;
  trim: string;
  isDress?: boolean;
  isPants?: boolean;
  hasScarf?: boolean;
  hasCodeEmblem?: boolean;
}

function getOutfitPalette(outfit: CharacterOutfitId): OutfitPalette {
  switch (outfit) {
    case 'blue-hoodie':
      return {
        top: '#9BD5FF',
        topLight: '#CBE8FF',
        topDark: '#65A9E8',
        bottom: '#49344A',
        bottomDark: '#30202A',
        trim: '#FFF8F8',
      };
    case 'pink-dress':
      return {
        top: '#FF91BD',
        topLight: '#FFC1DA',
        topDark: '#D96399',
        bottom: '#FF91BD',
        bottomDark: '#D96399',
        trim: '#FFF8F8',
        isDress: true,
      };
    case 'white-pink-casual':
      return {
        top: '#FFF8F8',
        topLight: '#FFFFFF',
        topDark: '#E6D6DE',
        bottom: '#FF8FBA',
        bottomDark: '#D96399',
        trim: '#FF91BD',
      };
    case 'developer-outfit':
      return {
        top: '#303B60',
        topLight: '#49588A',
        topDark: '#202742',
        bottom: '#9BD5FF',
        bottomDark: '#65A9E8',
        trim: '#FF91BD',
        hasCodeEmblem: true,
      };
    case 'cute-pajamas':
      return {
        top: '#CDBBFF',
        topLight: '#E5DCFF',
        topDark: '#9D85E6',
        bottom: '#FFC1DA',
        bottomDark: '#D96399',
        trim: '#FFF8F8',
        isPants: true,
      };
    case 'winter-outfit':
      return {
        top: '#FF91BD',
        topLight: '#FFC1DA',
        topDark: '#D96399',
        bottom: '#65A9E8',
        bottomDark: '#417BB8',
        trim: '#9BD5FF',
        hasScarf: true,
        isPants: true,
      };
    case 'gym-pink-set':
      return {
        top: '#FF91BD',
        topLight: '#FFC1DA',
        topDark: '#D96399',
        bottom: '#A8D8FF',
        bottomDark: '#65A9E8',
        trim: '#FFFFFF',
        isPants: true,
      };
    case 'gym-blue-set':
      return {
        top: '#A8D8FF',
        topLight: '#D9EEFF',
        topDark: '#65A9E8',
        bottom: '#65A9E8',
        bottomDark: '#417BB8',
        trim: '#FFFFFF',
        isPants: true,
      };
    case 'gym-lavender-set':
      return {
        top: '#CDBBFF',
        topLight: '#E5DCFF',
        topDark: '#9D85E6',
        bottom: '#856BC9',
        bottomDark: '#634BA8',
        trim: '#FF91BD',
        isPants: true,
      };
    case 'gym-oversized-tee':
      return {
        top: '#FFFFFF',
        topLight: '#FFF8F8',
        topDark: '#E8EAF2',
        bottom: '#FF91BD',
        bottomDark: '#D96399',
        trim: '#A8D8FF',
        isPants: true,
      };
    case 'gym-cycling':
      return {
        top: '#FF91BD',
        topLight: '#FFC1DA',
        topDark: '#D96399',
        bottom: '#303B60',
        bottomDark: '#1E2540',
        trim: '#A8D8FF',
        isPants: true,
      };
    case 'gym-yoga':
      return {
        top: '#FFC1DA',
        topLight: '#FFE4F0',
        topDark: '#FF91BD',
        bottom: '#CDBBFF',
        bottomDark: '#9D85E6',
        trim: '#FFFFFF',
        isPants: true,
      };
    case 'cook-pink-apron':
      return {
        top: '#FF91BD',
        topLight: '#FFF8F8',
        topDark: '#D96399',
        bottom: '#FF91BD',
        bottomDark: '#D96399',
        trim: '#FFF8F8',
        isDress: true,
      };
    case 'cook-blue-apron':
      return {
        top: '#A8D8FF',
        topLight: '#FFF8F8',
        topDark: '#65A9E8',
        bottom: '#A8D8FF',
        bottomDark: '#65A9E8',
        trim: '#FFF8F8',
        isDress: true,
      };
    case 'cook-chef-outfit':
      return {
        top: '#FFFFFF',
        topLight: '#FFF8F8',
        topDark: '#E8EAF2',
        bottom: '#303B60',
        bottomDark: '#202742',
        trim: '#FF91BD',
        isPants: true,
      };
    case 'pink-sweater-blue-skirt':
    default:
      return {
        top: P.sweater,
        topLight: P.sweaterHighlight,
        topDark: P.sweaterShadow,
        bottom: P.skirt,
        bottomDark: P.skirtShadow,
        trim: P.socks,
      };
  }
}

interface ShoeVisualSpec {
  main: string;
  sole: string;
  swoosh?: string;
  tall?: boolean;
  openToe?: boolean;
  barefoot?: boolean;
  bunnySlipper?: boolean;
  flipFlop?: boolean;
}

function getShoeColors(shoes: CharacterShoeId): ShoeVisualSpec {
  switch (shoes) {
    case 'nike-sneakers':
      return { main: '#252936', sole: '#FFFFFF', swoosh: '#FFFFFF' };
    case 'nike-white':
      return { main: '#FFFFFF', sole: '#E2E8F0', swoosh: '#75BDF5' };
    case 'nike-pink':
      return { main: '#FFF5FA', sole: '#FFFFFF', swoosh: '#FF6FAD' };
    case 'casual-sandals':
      return { main: '#E8B894', sole: '#C89268', openToe: true };
    case 'cute-slippers':
      return { main: '#FFC1DA', sole: '#FF8FBA', bunnySlipper: true };
    case 'flip-flops':
      return { main: '#A8D8FF', sole: '#75BDF5', flipFlop: true };
    case 'barefoot':
      return { main: P.skinBase, sole: P.skinShadow, barefoot: true };
    case 'blue-sneakers':
      return { main: '#9BD5FF', sole: '#FFF8F8' };
    case 'white-shoes':
      return { main: '#FFF8F8', sole: '#E6D6DE' };
    case 'pink-slippers':
      return { main: '#FFC1DA', sole: '#FF91BD' };
    case 'boots':
      return { main: '#79504B', sole: '#30202A', tall: true };
    case 'pink-sneakers':
    default:
      return { main: P.shoes, sole: P.socks };
  }
}

type ExpressionMode = 'normal' | 'blink' | 'happy' | 'sleepy' | 'focused';

/**
 * Renders a single 48x64 pixel-art frame onto a Canvas2D context at integer (ox, oy).
 * Pure crisp pixel rectangles — zero anti-aliasing, zero blurry gradients.
 */
function drawFrameToContext(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  appearance: CharacterAppearance,
  animState: CharacterAnimState,
  direction: CharacterDirection,
  frame: number,
  forceBlink: boolean
) {
  const hair = HAIR_COLOR_PALETTES[appearance.hairColor] ?? HAIR_COLOR_PALETTES['chocolate-brown'];
  const layeredBody = resolveLayeredOutfitColors(appearance);
  const baseOutfit = getOutfitPalette(appearance.outfit);
  const outfit: OutfitPalette = layeredBody
    ? {
        top: layeredBody.top,
        topLight: layeredBody.topLight,
        topDark: layeredBody.topDark,
        bottom: layeredBody.bottom,
        bottomDark: layeredBody.bottomDark,
        trim: layeredBody.trim,
        isDress: layeredBody.isDress,
        isPants: layeredBody.isPants,
      }
    : baseOutfit;
  const layeredShoe = resolveLayeredShoeSpec(appearance);
  const shoe: ShoeVisualSpec = layeredShoe
    ? {
        main: layeredShoe.main,
        sole: layeredShoe.sole,
        swoosh: layeredShoe.swoosh,
        tall: layeredShoe.tall,
        openToe: layeredShoe.openToe,
        flipFlop: layeredShoe.flipFlop,
        bunnySlipper: layeredShoe.bunnySlipper,
      }
    : getShoeColors(appearance.shoes);
  const O = P.outline;

  const px = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(ox + Math.round(x), oy + Math.round(y), Math.round(w), Math.round(h));
  };

  // Resolve Sriya's cute thin-framed spectacles (default: soft dark-brown rounded-rect)
  const layeredAccItem = getClothingItem(appearance.layered?.accessoryId);
  const wearingOpaqueSunglasses = layeredAccItem?.style === 'sunglasses';
  const effectiveGlassesId =
    appearance.glasses !== undefined
      ? appearance.glasses
      : appearance.accessory === 'glasses'
      ? 'dark-brown-rect'
      : 'dark-brown-rect';
  const glassesFrameColor =
    wearingOpaqueSunglasses || effectiveGlassesId === 'none'
      ? null
      : (GLASSES_OPTIONS.find((g) => g.id === effectiveGlassesId)?.frameColor ?? '#3F2A24');

  // Draws delicate 1px thin-framed slightly rounded rectangular pixel spectacles
  // with transparent crystal lens tint and tiny highlights — never covers eyes!
  const drawFrontSpectacles = (lx: number, ly: number, frame: string) => {
    const lensTint = 'rgba(220, 244, 255, 0.22)';
    const glintBright = 'rgba(255, 255, 255, 0.85)';
    const glintSoft = 'rgba(255, 255, 255, 0.45)';
    // Left lens (x: 15..22, y: ly..ly+6 -> inner eye 17..20, ly+1..ly+5 stays 100% clear)
    px(16 + lx, ly + 1, 6, 5, lensTint);
    px(16 + lx, ly, 6, 1, frame);
    px(16 + lx, ly + 6, 6, 1, frame);
    px(15 + lx, ly + 1, 1, 5, frame);
    px(22 + lx, ly + 1, 1, 5, frame);
    px(16 + lx, ly + 1, 1, 1, glintBright);
    px(21 + lx, ly + 5, 1, 1, glintSoft);
    // Delicate nose bridge
    px(23 + lx, ly + 2, 2, 1, frame);
    // Right lens (x: 25..32, y: ly..ly+6 -> inner eye 27..30, ly+1..ly+5 stays 100% clear)
    px(26 + lx, ly + 1, 6, 5, lensTint);
    px(26 + lx, ly, 6, 1, frame);
    px(26 + lx, ly + 6, 6, 1, frame);
    px(25 + lx, ly + 1, 1, 5, frame);
    px(32 + lx, ly + 1, 1, 5, frame);
    px(26 + lx, ly + 1, 1, 1, glintBright);
    px(31 + lx, ly + 5, 1, 1, glintSoft);
    // Tiny outer temple hinges tucked into side hair
    px(14 + lx, ly + 2, 1, 1, frame);
    px(33 + lx, ly + 2, 1, 1, frame);
  };

  const drawSideSpectacles = (lx: number, ly: number, frame: string) => {
    const lensTint = 'rgba(220, 244, 255, 0.22)';
    const glintBright = 'rgba(255, 255, 255, 0.85)';
    // Side-profile lens framing right eye (x: 26..29, ly+1..ly+5)
    px(25 + lx, ly + 1, 6, 5, lensTint);
    px(25 + lx, ly, 6, 1, frame);
    px(25 + lx, ly + 6, 6, 1, frame);
    px(24 + lx, ly + 1, 1, 5, frame);
    px(31 + lx, ly + 1, 1, 5, frame);
    px(26 + lx, ly + 1, 1, 1, glintBright);
    // Slim temple arm back to ear
    px(19 + lx, ly + 2, 5, 1, frame);
    px(18 + lx, ly + 3, 1, 2, frame);
  };

  // Special horizontal cozy SLEEPING pose (4 frames)
  if (animState === 'SLEEPING') {
    const breath = frame % 2 === 0 ? 0 : -1;
    // Pillow underneath
    px(6, 36, 36, 16, '#FFF8F8');
    px(7, 37, 34, 14, '#FFE8F2');
    // Flowing back hair resting on pillow
    px(11, 20 + breath, 26, 22, hair.shadow);
    px(12, 21 + breath, 24, 20, hair.main);
    px(15, 22 + breath, 8, 2, hair.highlight);
    // Cozy peach face
    px(15, 25 + breath, 18, 15, P.skinBase);
    px(16, 26 + breath, 16, 2, P.skinHighlight);
    // Peaceful closed sleeping eyes
    px(17, 32 + breath, 4, 1, P.eyeColor);
    px(18, 33 + breath, 2, 1, P.eyeColor);
    px(27, 32 + breath, 4, 1, P.eyeColor);
    px(28, 33 + breath, 2, 1, P.eyeColor);
    // Soft rosy blush & serene tiny smile
    px(16, 34 + breath, 3, 2, P.blushSoft);
    px(29, 34 + breath, 3, 2, P.blushSoft);
    px(23, 36 + breath, 2, 1, P.skinShadow);
    // Wispy bangs
    px(14, 21 + breath, 20, 6, hair.main);
    px(16, 22 + breath, 6, 2, hair.highlight);
    px(26, 22 + breath, 4, 2, hair.highlight);
    // Keep Sriya's cute spectacles properly positioned while sleeping too
    if (glassesFrameColor) {
      drawFrontSpectacles(0, 29 + breath, glassesFrameColor);
    }
    // Cozy tucked sweater & blanket fold
    px(12, 40 + breath, 24, 16, outfit.topDark);
    px(13, 41 + breath, 22, 14, outfit.top);
    px(14, 42 + breath, 20, 3, outfit.topLight);
    px(10, 48, 28, 12, '#9BD5FF');
    px(11, 49, 26, 4, '#CBE8FF');
    // Pixel Zzz animation across 4 frames
    const zLift = frame * 2;
    px(34, 14 - zLift, 5, 1, '#9BD5FF');
    px(37, 15 - zLift, 1, 1, '#9BD5FF');
    px(36, 16 - zLift, 1, 1, '#9BD5FF');
    px(34, 17 - zLift, 5, 1, '#9BD5FF');
    if (frame >= 1) {
      px(39, 9 - Math.floor(zLift / 2), 4, 1, '#FF91BD');
      px(41, 10 - Math.floor(zLift / 2), 1, 1, '#FF91BD');
      px(39, 11 - Math.floor(zLift / 2), 4, 1, '#FF91BD');
    }
    return;
  }

  // Horizontal PLANKING pose on yoga mat (4 frames)
  if (animState === 'PLANKING') {
    const tremor = frame % 2 === 0 ? 0 : 1;
    // Yoga mat underneath
    px(4, 52, 40, 6, '#FF91BD');
    px(5, 53, 38, 4, '#FFC1DA');
    // Head looking forward with determined cute expression
    px(6, 33 + tremor, 14, 13, O);
    px(7, 34 + tremor, 12, 11, hair.main);
    px(8, 35 + tremor, 4, 2, hair.highlight);
    px(7, 38 + tremor, 8, 6, P.skinBase);
    px(8, 40 + tremor, 2, 2, P.eyeColor);
    px(8, 40 + tremor, 1, 1, P.eyeHighlight);
    px(10, 42 + tremor, 2, 1, P.blush);
    if (glassesFrameColor) {
      px(7, 39 + tremor, 4, 1, glassesFrameColor);
      px(7, 42 + tremor, 4, 1, glassesFrameColor);
      px(6, 40 + tremor, 1, 2, glassesFrameColor);
      px(11, 40 + tremor, 1, 2, glassesFrameColor);
      px(12, 40 + tremor, 3, 1, glassesFrameColor);
      px(7, 40 + tremor, 4, 2, 'rgba(220, 244, 255, 0.22)');
    }
    // Horizontal torso & legs
    px(19, 39 + tremor, 15, 7, outfit.top);
    px(20, 40 + tremor, 13, 2, outfit.topLight);
    px(33, 41 + tremor, 10, 5, outfit.bottom);
    // Forearms & toes braced on mat
    px(15, 45, 5, 8, P.skinBase);
    px(41, 46, 4, 6, shoe.main);
    // Tiny sweat/effort sparkle
    if (frame === 1 || frame === 3) {
      px(10, 29, 2, 3, '#A8D8FF');
    }
    return;
  }

  // Horizontal BENCH_PRESS pose lying supine on pastel gym bench pressing barbell (6 frames)
  if (animState === 'BENCH_PRESS') {
    const pressOffset = [0, -3, -6, -6, -3, 0][frame % 6];
    // Bench frame & pastel cushion underneath
    px(5, 48, 36, 5, '#303B60');
    px(6, 46, 34, 4, '#A8D8FF');
    px(9, 53, 3, 7, '#303B60');
    px(34, 53, 3, 7, '#303B60');
    // Head resting on left end of bench
    px(6, 34, 13, 12, O);
    px(7, 35, 11, 10, hair.main);
    px(8, 36, 4, 2, hair.highlight);
    px(9, 36, 7, 7, P.skinBase);
    px(11, 38, 2, 2, P.eyeColor);
    px(13, 40, 2, 1, P.blush);
    if (glassesFrameColor) {
      px(10, 37, 4, 1, glassesFrameColor);
      px(10, 40, 4, 1, glassesFrameColor);
      px(10, 38, 4, 2, 'rgba(220, 244, 255, 0.22)');
    }
    // Torso lying flat & bent knees with feet planted
    px(18, 40, 14, 6, outfit.top);
    px(19, 41, 12, 2, outfit.topLight);
    px(31, 41, 9, 5, outfit.bottom);
    px(38, 45, 4, 9, outfit.bottom);
    px(38, 54, 5, 4, shoe.main);
    // Arms pressing barbell straight up & down
    const barY = 30 + pressOffset;
    px(22, barY + 2, 3, Math.max(4, 40 - barY), P.skinBase);
    px(27, barY + 2, 3, Math.max(4, 40 - barY), P.skinBase);
    // Olympic barbell & pastel weight plates
    px(14, barY, 22, 2, '#303B60');
    px(12, barY - 3, 3, 8, '#FF6FAD');
    px(35, barY - 3, 3, 8, '#FF6FAD');
    px(10, barY - 2, 2, 6, '#A8D8FF');
    px(38, barY - 2, 2, 6, '#A8D8FF');
    return;
  }

  // Flip horizontal helper for left vs right side view
  const isSide = direction === 'left' || direction === 'right';
  const isBack = direction === 'back';
  const flipLeft = direction === 'left';

  ctx.save();
  if (flipLeft) {
    ctx.translate(ox + SPRITE_WIDTH, oy);
    ctx.scale(-1, 1);
    ox = 0;
    oy = 0;
  }

  // Motion & cycle parameters per animation state
  let bobY = 0;
  let hairSway = 0;
  let leftLegLift = 0;
  let rightLegLift = 0;
  let leftLegX = 0;
  let rightLegX = 0;
  let leftArmY = 0;
  let rightArmY = 0;
  let leanX = 0;
  let seated = false;

  if (animState === 'IDLE') {
    bobY = frame === 1 || frame === 2 ? -1 : 0;
    hairSway = frame === 2 || frame === 3 ? 1 : 0;
  } else if (animState === 'WALKING') {
    // Smooth 6-frame alternating stride cycle
    const stride = [0, -1, 0, 0, -1, 0];
    bobY = stride[frame % 6];
    hairSway = frame % 3 === 1 ? 1 : frame % 3 === 2 ? -1 : 0;
    const lLift = [0, 2, 1, 0, 0, 0];
    const rLift = [0, 0, 0, 0, 2, 1];
    const lSwing = [-2, -1, 0, 2, 1, 0];
    const rSwing = [2, 1, 0, -2, -1, 0];
    leftLegLift = lLift[frame % 6];
    rightLegLift = rLift[frame % 6];
    leftLegX = isSide ? lSwing[frame % 6] : 0;
    rightLegX = isSide ? rSwing[frame % 6] : 0;
    leftArmY = frame < 3 ? 1 : -1;
    rightArmY = frame < 3 ? -1 : 1;
  } else if (animState === 'RUNNING') {
    const stride = [-1, -2, 0, -1, -2, 0];
    bobY = stride[frame % 6];
    hairSway = frame % 2 === 0 ? -2 : 1;
    leanX = isSide ? 1 : 0;
    const lLift = [0, 3, 2, 0, 0, 1];
    const rLift = [0, 0, 1, 0, 3, 2];
    const lSwing = [-3, -2, 0, 3, 2, 0];
    const rSwing = [3, 2, 0, -3, -2, 0];
    leftLegLift = lLift[frame % 6];
    rightLegLift = rLift[frame % 6];
    leftLegX = isSide ? lSwing[frame % 6] : 0;
    rightLegX = isSide ? rSwing[frame % 6] : 0;
    leftArmY = frame < 3 ? 2 : -2;
    rightArmY = frame < 3 ? -2 : 2;
  } else if (animState === 'SITTING') {
    seated = true;
    bobY = frame === 2 || frame === 3 ? -1 : 0;
    leftLegLift = frame === 1 || frame === 2 ? 1 : 0;
    rightLegLift = frame === 4 || frame === 5 ? 1 : 0;
  } else if (animState === 'TYPING') {
    seated = true;
    bobY = frame % 2 === 0 ? 0 : -1;
    leftArmY = frame % 2 === 0 ? -2 : 0;
    rightArmY = frame % 2 === 1 ? -2 : 0;
  } else if (animState === 'CELEBRATING') {
    bobY = frame % 2 === 0 ? -3 : 0;
    leftArmY = -6;
    rightArmY = -6;
    hairSway = frame % 2 === 0 ? 1 : -1;
  } else if (animState === 'TREADMILL_WALK') {
    const stride = [0, -1, 0, 0, -1, 0];
    bobY = stride[frame % 6];
    hairSway = frame % 2 === 0 ? -1 : 0;
    leftLegLift = [0, 2, 1, 0, 0, 0][frame % 6];
    rightLegLift = [0, 0, 0, 0, 2, 1][frame % 6];
    leftLegX = isSide ? [-2, -1, 0, 2, 1, 0][frame % 6] : 0;
    rightLegX = isSide ? [2, 1, 0, -2, -1, 0][frame % 6] : 0;
    leftArmY = frame < 3 ? 1 : -1;
    rightArmY = frame < 3 ? -1 : 1;
  } else if (animState === 'TREADMILL_RUN') {
    const stride = [-2, -3, -1, -2, -3, -1];
    bobY = stride[frame % 6];
    hairSway = frame % 2 === 0 ? -2 : 1;
    const lLift = [0, 3, 2, 0, 0, 1];
    const rLift = [0, 0, 1, 0, 3, 2];
    leftLegLift = lLift[frame % 6];
    rightLegLift = rLift[frame % 6];
    leftLegX = isSide ? [-3, -1, 1, 3, 1, -1][frame % 6] : 0;
    rightLegX = isSide ? [3, 1, -1, -3, -1, 1][frame % 6] : 0;
    leftArmY = frame < 3 ? 2 : -3;
    rightArmY = frame < 3 ? -3 : 2;
  } else if (animState === 'CYCLING') {
    seated = true;
    bobY = frame % 2 === 0 ? -1 : 0;
    leftLegLift = [0, 2, 3, 2, 0, 0][frame % 6];
    rightLegLift = [2, 0, 0, 0, 2, 3][frame % 6];
    leftArmY = -2;
    rightArmY = -2;
  } else if (animState === 'ROWING') {
    seated = true;
    leanX = [-2, -1, 1, 2, 1, -1][frame % 6];
    bobY = frame === 2 || frame === 3 ? -1 : 0;
    leftArmY = [-1, -2, -3, -3, -2, -1][frame % 6];
    rightArmY = [-1, -2, -3, -3, -2, -1][frame % 6];
  } else if (animState === 'LIFTING') {
    const liftWave = [0, -3, -6, -6, -3, 0];
    leftArmY = liftWave[frame % 6];
    rightArmY = liftWave[frame % 6];
    bobY = frame === 2 || frame === 3 ? -1 : 0;
  } else if (animState === 'SHOULDER_PRESS') {
    const pressWave = [-4, -7, -10, -10, -7, -4];
    leftArmY = pressWave[frame % 6];
    rightArmY = pressWave[frame % 6];
    bobY = frame === 2 || frame === 3 ? -1 : 0;
  } else if (animState === 'LAT_PULLDOWN') {
    seated = true;
    const pullWave = [-10, -7, -3, -3, -7, -10];
    leftArmY = pullWave[frame % 6];
    rightArmY = pullWave[frame % 6];
    bobY = frame === 2 || frame === 3 ? 1 : 0;
  } else if (animState === 'CABLE_EXERCISE') {
    const flyWave = [-2, -4, -5, -4, -2, -1];
    leftArmY = flyWave[frame % 6];
    rightArmY = flyWave[frame % 6];
    leanX = frame === 2 || frame === 3 ? 1 : 0;
  } else if (animState === 'HYDRATING') {
    bobY = frame % 2 === 0 ? 0 : -1;
    rightArmY = frame % 4 < 2 ? -6 : -2;
    hairSway = frame % 2 === 0 ? 0 : 1;
  } else if (animState === 'SQUATTING') {
    const dip = [0, 2, 5, 5, 2, 0];
    bobY = dip[frame % 6];
    leftArmY = -3;
    rightArmY = -3;
  } else if (animState === 'LUNGING') {
    const dip = [0, 2, 4, 2, 0, 2];
    bobY = dip[frame % 6];
    leftLegX = frame < 3 ? -3 : 3;
    rightLegX = frame < 3 ? 3 : -3;
  } else if (animState === 'YOGA') {
    bobY = frame === 2 || frame === 3 ? -1 : 0;
    leftArmY = -7;
    rightArmY = -7;
    rightLegLift = 4;
  } else if (animState === 'STRETCHING') {
    const sway = [-1, 0, 1, 1, 0, -1][frame % 6];
    leanX = sway;
    leftArmY = frame < 3 ? -7 : -1;
    rightArmY = frame < 3 ? -1 : -7;
  } else if (animState === 'SKIPPING_ROPE') {
    const hop = [0, -3, -5, -3, 0, 0][frame % 6];
    bobY = hop;
    leftLegLift = hop < -1 ? 2 : 0;
    rightLegLift = hop < -1 ? 2 : 0;
    leftArmY = -1;
    rightArmY = -1;
  } else if (animState === 'RESTING' || animState === 'CHECKING_STATS') {
    bobY = frame % 2 === 0 ? 0 : -1;
    rightArmY = animState === 'RESTING' ? -3 : -2;
  } else if (animState === 'CHOPPING' || animState === 'MIXING' || animState === 'WASHING' || animState === 'CLEANING') {
    bobY = frame % 2 === 0 ? 0 : -1;
    rightArmY = frame % 2 === 0 ? -4 : 1;
    leftArmY = animState === 'WASHING' || animState === 'CLEANING' ? (frame % 2 === 1 ? -3 : 0) : -1;
  } else if (animState === 'SERVING') {
    leftArmY = -3;
    rightArmY = -3;
  } else if (animState === 'EATING') {
    seated = true;
    bobY = frame % 3 === 1 ? -1 : 0;
    rightArmY = frame % 3 === 1 ? -5 : -2;
  } else if (animState === 'CHANGING_SHOES') {
    bobY = frame === 2 || frame === 3 ? 4 : 1;
    leftLegLift = frame < 3 ? 2 : 0;
    rightLegLift = frame >= 3 ? 2 : 0;
    leftArmY = 2;
    rightArmY = 2;
  } else if (animState === 'USING_PHONE') {
    bobY = frame === 1 || frame === 2 ? -1 : 0;
    leftArmY = -3;
    rightArmY = -3;
  } else if (animState === 'BENDING_PICKUP') {
    bobY = frame === 1 || frame === 2 ? 5 : 2;
    leftArmY = 4;
    rightArmY = 4;
  } else if (animState === 'CARRYING_STOOL') {
    const stride = [0, -1, 0, 0, -1, 0];
    bobY = stride[frame % 6];
    leftLegLift = [0, 2, 1, 0, 0, 0][frame % 6];
    rightLegLift = [0, 0, 0, 0, 2, 1][frame % 6];
    leftArmY = -2;
    rightArmY = -2;
  } else if (animState === 'HOLDING_COFFEE' || animState === 'CARRYING_BAGS') {
    const stride = [0, -1, 0, 0, -1, 0];
    bobY = stride[frame % 6];
    leftLegLift = [0, 2, 1, 0, 0, 0][frame % 6];
    rightLegLift = [0, 0, 0, 0, 2, 1][frame % 6];
    leftArmY = animState === 'CARRYING_BAGS' ? 1 : 0;
    rightArmY = animState === 'HOLDING_COFFEE' ? -3 : 1;
  } else if (animState === 'BROWSING_SHOP') {
    bobY = frame % 2 === 0 ? 0 : -1;
    rightArmY = -3;
    leftArmY = -1;
  } else if (animState === 'TAKING_PHOTO') {
    bobY = frame % 2 === 0 ? -1 : 0;
    leftArmY = -4;
    rightArmY = -5;
  } else if (animState === 'CLIMBING_STOOL') {
    bobY = frame % 2 === 0 ? -2 : 0;
    leftLegLift = frame % 2 === 0 ? 4 : 1;
    rightLegLift = frame % 2 === 1 ? 4 : 1;
    leftArmY = -2;
    rightArmY = -2;
  } else if (animState === 'REACHING_CUPBOARD') {
    bobY = frame % 2 === 0 ? -2 : -1;
    leftArmY = -4;
    rightArmY = -8;
  } else if (animState === 'FRYING' || animState === 'BAKING') {
    bobY = frame % 2 === 0 ? 0 : -1;
    rightArmY = frame % 2 === 0 ? -4 : -1;
    leftArmY = -2;
  } else if (
    animState === 'APPLYING_MAKEUP' ||
    animState === 'APPLYING_SKINCARE' ||
    animState === 'MANICURE'
  ) {
    seated = animState !== 'APPLYING_SKINCARE';
    bobY = frame % 2 === 0 ? 0 : -1;
    rightArmY = frame % 3 === 1 ? -6 : -4;
    leftArmY = -2;
  } else if (animState === 'DYSON_STYLING' || animState === 'BRUSHING_HAIR') {
    bobY = frame % 2 === 0 ? 0 : -1;
    rightArmY = frame % 2 === 0 ? -7 : -4;
    leftArmY = -2;
    hairSway = frame % 2 === 0 ? -1 : 1;
  } else if (animState === 'SPRAYING_PERFUME') {
    bobY = frame % 2 === 0 ? -1 : 0;
    rightArmY = -5;
    leftArmY = -1;
  } else if (animState === 'FOLDING_LAUNDRY' || animState === 'IRONING' || animState === 'SEWING') {
    bobY = frame % 2 === 0 ? 0 : -1;
    leftArmY = frame % 2 === 0 ? -3 : -1;
    rightArmY = frame % 2 === 0 ? -1 : -4;
  } else if (animState === 'RECLINING' || animState === 'EATING_POPCORN') {
    bobY = frame % 2 === 0 ? 1 : 2;
    leftArmY = -2;
    rightArmY = animState === 'EATING_POPCORN' ? (frame % 2 === 0 ? -5 : -2) : -1;
  } else if (animState === 'USING_REMOTE') {
    rightArmY = -4;
    bobY = 0;
  } else if (animState === 'READING' || animState === 'DRINKING' || animState === 'COOKING' || animState === 'WATERING' || animState === 'DOOR_OPENING' || animState === 'INTERACTING') {
    bobY = frame % 2 === 0 ? 0 : -1;
    rightArmY = frame % 2 === 0 ? -3 : -1;
    hairSway = frame % 2 === 0 ? 0 : 1;
  }

  // Facial expression determination (pure pixel art states!)
  let expression: ExpressionMode = 'normal';
  if (forceBlink || (animState === 'IDLE' && frame === 2)) {
    expression = 'blink';
  } else if (
    animState === 'CELEBRATING' ||
    animState === 'DRINKING' ||
    animState === 'HYDRATING' ||
    animState === 'WATERING' ||
    animState === 'COOKING' ||
    animState === 'YOGA' ||
    animState === 'STRETCHING' ||
    animState === 'SKIPPING_ROPE' ||
    animState === 'EATING' ||
    animState === 'SERVING'
  ) {
    expression = 'happy';
  } else if (
    animState === 'TYPING' ||
    animState === 'READING' ||
    animState === 'LIFTING' ||
    animState === 'SHOULDER_PRESS' ||
    animState === 'LAT_PULLDOWN' ||
    animState === 'CABLE_EXERCISE' ||
    animState === 'ROWING' ||
    animState === 'TREADMILL_RUN' ||
    animState === 'TREADMILL_WALK' ||
    animState === 'CHECKING_STATS' ||
    animState === 'CHOPPING' ||
    animState === 'MIXING'
  ) {
    expression = 'focused';
  }

  const headY = 7 + bobY;
  const bodyY = 31 + bobY;

  // ==================== 1. BACK HAIR LAYER (BEHIND BODY) ====================
  const drawBackHair = () => {
    const hs = appearance.hairstyle;
    const sw = hairSway;
    if (hs === 'long-straight') {
      if (isSide) {
        px(12 + sw, headY + 6, 14, 34, hair.shadow);
        px(13 + sw, headY + 6, 12, 32, hair.main);
        px(15 + sw, headY + 12, 3, 20, hair.highlight);
      } else {
        px(11 + sw, headY + 8, 26, 33, hair.shadow);
        px(12 + sw, headY + 8, 24, 31, hair.main);
        px(14 + sw, headY + 14, 4, 20, hair.highlight);
        px(30 + sw, headY + 14, 4, 20, hair.highlight);
      }
    } else if (hs === 'wavy-hair') {
      px(10 + sw, headY + 9, 28, 32, hair.shadow);
      px(11 + sw, headY + 9, 26, 30, hair.main);
      px(9 + sw, headY + 22, 4, 10, hair.main);
      px(35 + sw, headY + 24, 4, 10, hair.main);
      px(14 + sw, headY + 15, 4, 18, hair.highlight);
      px(30 + sw, headY + 17, 4, 16, hair.highlight);
    } else if (hs === 'soft-curls') {
      // Romantic bouncy Dyson Airwrap barrel curls framing both sides
      px(9 + sw, headY + 8, 30, 33, hair.shadow);
      px(10 + sw, headY + 8, 28, 31, hair.main);
      px(8 + sw, headY + 18, 5, 8, hair.main);
      px(35 + sw, headY + 18, 5, 8, hair.main);
      px(7 + sw, headY + 28, 6, 9, hair.main);
      px(35 + sw, headY + 28, 6, 9, hair.main);
      px(12 + sw, headY + 15, 4, 6, hair.highlight);
      px(32 + sw, headY + 15, 4, 6, hair.highlight);
      px(10 + sw, headY + 29, 4, 5, hair.highlight);
      px(34 + sw, headY + 29, 4, 5, hair.highlight);
    } else if (hs === 'voluminous-blowout') {
      // Lush salon blowout with lifted crown & feathered volume waves
      px(11, headY + 1, 26, 8, hair.main);
      px(8 + sw, headY + 8, 32, 32, hair.shadow);
      px(9 + sw, headY + 8, 30, 30, hair.main);
      px(7 + sw, headY + 16, 4, 14, hair.main);
      px(37 + sw, headY + 16, 4, 14, hair.main);
      px(12 + sw, headY + 13, 5, 20, hair.highlight);
      px(31 + sw, headY + 13, 5, 20, hair.highlight);
    } else if (hs === 'curled-ends') {
      // Smooth length with flicked C-curled tips at the bottom
      px(11 + sw, headY + 8, 26, 28, hair.shadow);
      px(12 + sw, headY + 8, 24, 26, hair.main);
      px(8 + sw, headY + 32, 7, 7, hair.shadow);
      px(9 + sw, headY + 32, 6, 5, hair.main);
      px(33 + sw, headY + 32, 7, 7, hair.shadow);
      px(33 + sw, headY + 32, 6, 5, hair.main);
      px(14 + sw, headY + 14, 4, 16, hair.highlight);
      px(30 + sw, headY + 14, 4, 16, hair.highlight);
    } else if (hs === 'smooth-sleek') {
      // Glass-hair sleek straight silk finish with extra glossy highlight ribbon
      px(11 + sw, headY + 8, 26, 34, hair.shadow);
      px(12 + sw, headY + 8, 24, 32, hair.main);
      px(14 + sw, headY + 12, 4, 24, hair.highlight);
      px(30 + sw, headY + 12, 4, 24, hair.highlight);
      px(15 + sw, headY + 18, 2, 10, '#FFFFFF');
      px(31 + sw, headY + 18, 2, 10, '#FFFFFF');
    } else if (hs === 'short-bob') {
      px(12, headY + 8, 24, 18, hair.shadow);
      px(13, headY + 8, 22, 16, hair.main);
      px(15, headY + 12, 4, 9, hair.highlight);
    } else if (hs === 'high-ponytail') {
      // High bouncy ponytail at top/back
      const pxPos = isSide ? 9 + sw : 19 + sw;
      px(pxPos, headY - 3, 10, 26, hair.shadow);
      px(pxPos + 1, headY - 2, 8, 24, hair.main);
      px(pxPos + 3, headY + 2, 3, 14, hair.highlight);
      // Pink hair tie
      px(pxPos + 2, headY + 2, 6, 3, '#FF91BD');
    } else if (hs === 'twin-tails') {
      // Left & Right adorable bouncing twin tails
      px(7 + sw, headY + 11, 7, 26, hair.shadow);
      px(8 + sw, headY + 11, 5, 24, hair.main);
      px(9 + sw, headY + 14, 2, 12, hair.highlight);
      px(34 - sw, headY + 11, 7, 26, hair.shadow);
      px(35 - sw, headY + 11, 5, 24, hair.main);
      px(37 - sw, headY + 14, 2, 12, hair.highlight);
      // Pastel ribbons
      px(11, headY + 11, 3, 3, '#FF91BD');
      px(34, headY + 11, 3, 3, '#FF91BD');
    } else if (hs === 'messy-bun') {
      // Cute puffy top bun
      px(18, headY - 5, 12, 9, hair.shadow);
      px(19, headY - 4, 10, 7, hair.main);
      px(21, headY - 3, 4, 3, hair.highlight);
      px(19, headY + 2, 10, 2, '#FF91BD');
    }
  };

  if (!isBack) drawBackHair();

  // ==================== 2. LEGS, SOCKS & SHOES (y = 51..62) ====================
  const isSeatedVisual =
    seated || animState === 'RECLINING' || animState === 'EATING_POPCORN';
  const legBaseY = isSeatedVisual ? 49 : 52;
  const drawLeg = (lx: number, lift: number) => {
    const y = legBaseY - lift;
    if (isSeatedVisual) {
      // Natural seated bent-knee silhouette with feet resting comfortably forward!
      if (outfit.isPants) {
        px(lx, y, 5, 5, outfit.bottom);
        px(lx, y, 1, 5, outfit.bottomDark);
      } else {
        px(lx, y, 5, 3, P.skinBase);
        px(lx, y + 2, 5, 3, !shoe.barefoot && !shoe.openToe && !shoe.flipFlop ? P.socks : P.skinBase);
      }
      const sy = y + 4;
      if (shoe.barefoot) {
        px(lx, sy, 5, 3, P.skinBase);
      } else {
        px(lx - 1, sy, 7, 4, O);
        px(lx, sy, 5, 3, shoe.main);
        px(lx, sy + 3, 5, 1, shoe.sole);
      }
      return;
    }
    if (outfit.isPants) {
      px(lx, y - 1, 5, 7, outfit.bottom);
      px(lx, y - 1, 1, 7, outfit.bottomDark);
    } else {
      // Warm peach leg
      px(lx, y, 5, 4, P.skinBase);
      px(lx, y, 5, 1, P.skinShadow);
      // Crisp white sock (skip socks when barefoot, wearing sandals, or flip-flops)
      if (!shoe.barefoot && !shoe.openToe && !shoe.flipFlop) {
        px(lx, y + 3, 5, 4, P.socks);
      } else {
        px(lx, y + 3, 5, 4, P.skinBase);
      }
    }
    // Detailed footwear rendering (Nike Swoosh sneakers, sandals, bunny slippers, flip-flops, barefoot)
    const sy = y + 6;
    if (shoe.barefoot) {
      px(lx, sy, 5, 3, P.skinBase);
      px(lx, sy + 2, 5, 1, P.skinShadow);
    } else if (shoe.openToe) {
      // Strappy casual sandals with visible peach toes
      px(lx - 1, sy + 2, 7, 2, O);
      px(lx, sy + 2, 5, 1, shoe.sole);
      px(lx, sy, 5, 2, P.skinBase);
      px(lx, sy, 5, 1, shoe.main);
    } else if (shoe.flipFlop) {
      // Pastel blue flip-flops with cute V-strap
      px(lx - 1, sy + 2, 7, 2, O);
      px(lx, sy + 2, 5, 1, shoe.sole);
      px(lx, sy, 5, 2, P.skinBase);
      px(lx + 1, sy + 1, 3, 1, '#FF6FAD');
    } else if (shoe.bunnySlipper) {
      // Fluffy pastel pink bunny house slippers
      px(lx - 1, sy, 7, 4, O);
      px(lx, sy, 5, 3, shoe.main);
      px(lx + 1, sy - 1, 1, 1, '#FFFFFF');
      px(lx + 3, sy - 1, 1, 1, '#FFFFFF');
      px(lx, sy + 3, 5, 1, shoe.sole);
    } else if (layeredShoe?.stiletto || layeredShoe?.heel) {
      // Pointed Heels / Stilettos / Block Heels
      px(lx - 1, sy + 1, 7, 3, O);
      px(lx, sy + 1, 5, 2, shoe.main);
      px(lx, sy + 3, layeredShoe.stiletto ? 2 : 3, 2, shoe.sole);
      px(lx + 3, sy + 3, 2, 1, shoe.sole);
    } else if (layeredShoe?.ankleBoot) {
      px(lx - 1, sy - 1, 7, 5, O);
      px(lx, sy - 1, 5, 4, shoe.main);
      px(lx, sy + 3, 5, 1, shoe.sole);
    } else if (shoe.tall) {
      px(lx - 1, sy - 2, 7, 6, O);
      px(lx, sy - 1, 5, 4, shoe.main);
      px(lx, sy + 3, 5, 1, shoe.sole);
    } else {
      px(lx - 1, sy, 7, 4, O);
      px(lx, sy, 5, 3, shoe.main);
      // Recognizable Nike Swoosh pixel check on Nike sneakers!
      if (shoe.swoosh) {
        px(lx + 1, sy + 1, 1, 1, shoe.swoosh);
        px(lx + 2, sy + 2, 2, 1, shoe.swoosh);
        px(lx + 4, sy + 1, 1, 1, shoe.swoosh);
      } else if (layeredShoe?.loafer || layeredShoe?.ethnicJutti) {
        px(lx + 1, sy + 1, 3, 1, layeredShoe.accent || '#F2C14E');
      } else if (layeredShoe?.balletBow) {
        px(lx + 2, sy, 2, 1, '#FFF8F5');
      } else {
        px(lx + 3, sy + 1, 2, 2, shoe.sole);
      }
      px(lx, sy + 3, 5, 1, shoe.sole);
    }
  };

  if (isSide) {
    drawLeg(21 + rightLegX, rightLegLift);
    drawLeg(21 + leftLegX, leftLegLift);
  } else {
    drawLeg(18 + leftLegX, leftLegLift);
    drawLeg(25 + rightLegX, rightLegLift);
  }

  // ==================== 3. TORSO, OVERSIZED SWEATER & PLEATED SKIRT ====================
  const bx = 15 + leanX;
  // Neck
  px(22 + leanX, bodyY - 2, 4, 4, P.skinShadow);
  px(22 + leanX, bodyY - 1, 4, 2, P.skinBase);

  // Skirt / Bottom (y = 44..52)
  if (!outfit.isPants) {
    const skirtW = isSide ? 14 : 18;
    const skirtX = isSide ? 17 + leanX : 15 + leanX;
    px(skirtX - 1, bodyY + 13, skirtW + 2, 10, O);
    px(skirtX, bodyY + 14, skirtW, 8, outfit.bottom);
    // Crisp pleated skirt shadows
    for (let sx = skirtX + 2; sx < skirtX + skirtW - 1; sx += 4) {
      px(sx, bodyY + 14, 2, 8, outfit.bottomDark);
    }
  } else {
    px(bx + 1, bodyY + 14, 16, 8, outfit.bottom);
    px(bx + 8, bodyY + 15, 2, 7, outfit.bottomDark);
  }

  // Oversized Pastel Sweater / Top (y = 32..46)
  const topW = isSide ? 14 : 18;
  const topX = isSide ? 17 + leanX : 15 + leanX;
  px(topX - 1, bodyY, topW + 2, 16, O);
  px(topX, bodyY + 1, topW, 14, outfit.top);
  // Top highlight (shoulders) & bottom ribbed shadow
  px(topX + 1, bodyY + 1, topW - 2, 3, outfit.topLight);
  px(topX, bodyY + 12, topW, 3, outfit.topDark);
  // Cute collar / trim
  if (!isBack) {
    px(topX + Math.floor(topW / 2) - 3, bodyY + 1, 6, 2, outfit.trim);
  }
  if (outfit.hasScarf) {
    px(topX, bodyY + 1, topW, 4, outfit.trim);
    px(topX + topW - 5, bodyY + 4, 4, 6, outfit.trim);
  }
  if (outfit.hasCodeEmblem && !isSide) {
    px(topX + 5, bodyY + 6, 8, 3, '#FF91BD');
    px(topX + 7, bodyY + 7, 4, 1, '#9BD5FF');
  }
  if (outfit.isDress) {
    px(topX, bodyY + 12, topW, 2, outfit.trim);
  }

  // Layered Luxury Wardrobe Torso Overlays (Patterns, Saree/Lehenga Zari, Outerwear, Belts, Necklaces, Scarves)
  drawLayeredTorsoOverlays(px, appearance, layeredBody, topX, bodyY, topW, leanX, isBack, isSide, frame);

  // Cute Layered Cooking Apron (Worn OVER Sriya's existing clothes — preserves outfit underneath!)
  const apronSpec =
    appearance.apron && appearance.apron !== 'none'
      ? APRON_OPTIONS.find((a) => a.id === appearance.apron)
      : undefined;
  if (apronSpec) {
    if (isBack) {
      // Adorable tied apron waist ribbon & bow on back view
      px(topX, bodyY + 11, topW, 2, apronSpec.ribbonColor);
      px(topX + Math.floor(topW / 2) - 4, bodyY + 10, 3, 3, apronSpec.ribbonColor);
      px(topX + Math.floor(topW / 2) + 1, bodyY + 10, 3, 3, apronSpec.ribbonColor);
      px(topX + Math.floor(topW / 2) - 1, bodyY + 11, 2, 2, apronSpec.trimColor);
      px(topX + Math.floor(topW / 2) - 2, bodyY + 13, 1, 4, apronSpec.ribbonColor);
      px(topX + Math.floor(topW / 2) + 1, bodyY + 13, 1, 4, apronSpec.ribbonColor);
    } else if (isSide) {
      // Side profile apron bib, skirt panel & waist tie
      px(topX + 4, bodyY + 1, 2, 3, apronSpec.ribbonColor);
      px(topX + 4, bodyY + 3, topW - 4, 10, apronSpec.baseColor);
      px(topX + 3, bodyY + 12, topW - 3, 8, apronSpec.baseColor);
      px(topX + 3, bodyY + 19, topW - 3, 1, apronSpec.trimColor);
      px(topX, bodyY + 11, topW, 2, apronSpec.ribbonColor);
      px(topX + 7, bodyY + 14, 4, 3, apronSpec.pocketColor);
    } else {
      // Front view: neck loop straps, central bib, waist ribbon, ruffled skirt, tiny pockets & heart/floral motif!
      const ax = topX + 3;
      const aw = topW - 6; // 12px centered over sweater so sleeves & sweater shoulders remain visible!
      // Neck straps
      px(ax + 1, bodyY + 1, 2, 3, apronSpec.ribbonColor);
      px(ax + aw - 3, bodyY + 1, 2, 3, apronSpec.ribbonColor);
      // Apron bib
      px(ax - 1, bodyY + 3, aw + 2, 10, O);
      px(ax, bodyY + 4, aw, 8, apronSpec.baseColor);
      px(ax, bodyY + 4, aw, 1, apronSpec.trimColor);
      // Waistband & bow tails
      px(topX, bodyY + 12, topW, 2, apronSpec.ribbonColor);
      // Lower apron skirt panel over Sriya's skirt/pants (sides of her skirt stay visible!)
      px(ax - 2, bodyY + 13, aw + 4, 8, O);
      px(ax - 1, bodyY + 14, aw + 2, 6, apronSpec.baseColor);
      px(ax - 1, bodyY + 19, aw + 2, 1, apronSpec.trimColor);
      // Twin cute side pockets
      px(ax, bodyY + 15, 4, 3, apronSpec.pocketColor);
      px(ax + aw - 4, bodyY + 15, 4, 3, apronSpec.pocketColor);
      px(ax, bodyY + 15, 4, 1, apronSpec.trimColor);
      px(ax + aw - 4, bodyY + 15, 4, 1, apronSpec.trimColor);
      // Center motif (Crisp White Heart / Floral / Scattered Hearts)
      if (apronSpec.pattern === 'center-heart') {
        const hx = ax + Math.floor(aw / 2) - 2;
        px(hx, bodyY + 6, 2, 1, apronSpec.trimColor);
        px(hx + 3, bodyY + 6, 2, 1, apronSpec.trimColor);
        px(hx, bodyY + 7, 5, 2, apronSpec.trimColor);
        px(hx + 1, bodyY + 9, 3, 1, apronSpec.trimColor);
        px(hx + 2, bodyY + 10, 1, 1, apronSpec.trimColor);
      } else if (apronSpec.pattern === 'floral') {
        px(ax + 2, bodyY + 6, 2, 2, '#FF6FAD');
        px(ax + 3, bodyY + 8, 1, 2, '#6BD490');
        px(ax + aw - 4, bodyY + 7, 2, 2, '#75BDF5');
        px(ax + 5, bodyY + 16, 2, 2, '#FF6FAD');
        px(ax + 4, bodyY + 17, 1, 1, '#6BD490');
      } else if (apronSpec.pattern === 'hearts') {
        px(ax + 1, bodyY + 6, 2, 2, '#FFF8F5');
        px(ax + aw - 3, bodyY + 6, 2, 2, '#FF5D9E');
        px(ax + 5, bodyY + 8, 2, 2, '#FFF8F5');
        px(ax + 5, bodyY + 16, 2, 2, '#FF5D9E');
      }
    }
  }

  // Sleeves & Peach Hands (respects sleeveless/outerwear colors!)
  const sleeveColor = layeredBody?.outerwearColor ?? outfit.top;
  const drawArm = (ax: number, ay: number) => {
    px(ax - 1, ay, 6, 11, O);
    if (layeredBody?.isSleeveless && !layeredBody?.outerwearColor) {
      px(ax, ay + 1, 4, 3, outfit.top);
      px(ax, ay + 4, 4, 8, P.skinBase);
    } else {
      px(ax, ay + 1, 4, 8, sleeveColor);
      px(ax, ay + 1, 4, 2, outfit.topLight);
      px(ax, ay + 7, 4, 2, outfit.topDark);
      // Cute peach hand + optional manicured nail polish tips!
      px(ax, ay + 9, 4, 3, P.skinBase);
      if (appearance.makeup?.nailColor) {
        px(ax, ay + 11, 2, 1, appearance.makeup.nailColor);
        px(ax + 2, ay + 11, 2, 1, appearance.makeup.nailColor);
      }
    }
  };

  if (isSide) {
    drawArm(21 + leanX, bodyY + 2 + rightArmY);
  } else {
    drawArm(11 + leanX, bodyY + 2 + leftArmY);
    drawArm(33 + leanX, bodyY + 2 + rightArmY);
  }

  // Layered Watches, Bracelets/Bangles, Rings & Carried Handbags/Backpacks
  drawLayeredWristHandAndBag(px, appearance, bodyY, leanX, leftArmY, rightArmY, isBack, isSide);

  // ==================== 4. HEAD, FACE, EYES & HAIR (y = 7..30) ====================
  // Head outline & base
  px(13 + leanX, headY + 4, 22, 20, O);
  px(15 + leanX, headY + 2, 18, 22, O);

  if (isBack) {
    // Full Back View of Hair
    drawBackHair();
    px(14 + leanX, headY + 4, 20, 20, hair.main);
    px(16 + leanX, headY + 3, 16, 4, hair.main);
    // Curved crown specular pixel highlight
    px(17 + leanX, headY + 7, 5, 2, hair.highlight);
    px(26 + leanX, headY + 7, 5, 2, hair.highlight);
    px(14 + leanX, headY + 20, 20, 4, hair.shadow);
  } else {
    // Warm Light Peach Face (with optional luminous foundation glow & under-eye concealer)
    const mk = appearance.makeup;
    px(15 + leanX, headY + 6, 18, 17, mk?.foundationGlow ? '#FFDEC9' : P.skinBase);
    px(16 + leanX, headY + 7, 16, 3, mk?.foundationGlow ? '#FFF0E6' : P.skinHighlight);
    px(16 + leanX, headY + 21, 16, 2, P.skinShadow);
    if (mk?.concealer && !isSide) {
      px(17 + leanX, headY + 18, 3, 1, '#FFF3EA');
      px(28 + leanX, headY + 18, 3, 1, '#FFF3EA');
    }

    // Side Hair Locks Framing Face
    px(13 + leanX, headY + 6, 3, 19, hair.main);
    px(32 + leanX, headY + 6, 3, 19, hair.main);
    px(13 + leanX, headY + 21, 2, 4, hair.shadow);
    px(33 + leanX, headY + 21, 2, 4, hair.shadow);

    // Crown & Layered Wispy Bangs
    px(14 + leanX, headY + 3, 20, 9, hair.main);
    px(16 + leanX, headY + 2, 16, 4, hair.main);
    // Signature glossy hair highlights (#79504B on chocolate brown)
    px(17 + leanX, headY + 5, 5, 2, hair.highlight);
    px(26 + leanX, headY + 5, 5, 2, hair.highlight);
    // Wispy bangs teeth over forehead
    px(16 + leanX, headY + 11, 4, 3, hair.main);
    px(22 + leanX, headY + 11, 5, 2, hair.main);
    px(28 + leanX, headY + 11, 4, 3, hair.main);
    // Hairline subtle shadow on forehead
    px(16 + leanX, headY + 13, 16, 1, P.skinShadow);

    // LARGE EXPRESSIVE ANIME EYES, MAKEUP, BLUSH, NOSE & LIPS
    const drawEye = (ex: number, ey: number, sideFlag: 'left' | 'right' | 'side') => {
      // Optional Eyeshadow tint directly above upper eyelid
      if (mk?.eyeshadowColor) {
        px(ex, ey - 1, 4, 1, mk.eyeshadowColor);
      }
      if (expression === 'blink') {
        px(ex, ey + 3, 4, 1, O);
        px(ex + 1, ey + 4, 2, 1, P.eyeColor);
      } else if (expression === 'happy') {
        // Joyful ^ ^ anime eyes
        px(ex, ey + 2, 1, 2, O);
        px(ex + 1, ey + 1, 2, 1, O);
        px(ex + 3, ey + 2, 1, 2, O);
      } else {
        const drop = expression === 'focused' ? 1 : 0;
        // Dark upper eyelash (thicker with mascara!)
        px(ex, ey + drop, 4, 1, O);
        if (mk?.mascara) {
          px(ex - (sideFlag === 'left' ? 1 : 0), ey + drop, 5, 1, '#1E1520');
        }
        // Optional Classic / Winged Eyeliner flick on outer corner
        if (mk?.eyelinerStyle === 'winged') {
          if (sideFlag === 'left') px(ex - 1, ey + drop - 1, 1, 2, '#1E1520');
          else px(ex + 4, ey + drop - 1, 1, 2, '#1E1520');
        } else if (mk?.eyelinerStyle === 'classic') {
          if (sideFlag === 'left') px(ex - 1, ey + drop, 1, 1, '#1E1520');
          else px(ex + 4, ey + drop, 1, 1, '#1E1520');
        }
        // Large dark brown iris (#49344A)
        px(ex, ey + 1 + drop, 4, 4 - drop, P.eyeColor);
        // Crisp white anime eye sparkle highlights (#FFFFFF)
        px(ex, ey + 1 + drop, 2, 2, P.eyeHighlight);
        px(ex + 3, ey + 3, 1, 1, P.eyeHighlight);
        // Warm lower iris tint
        px(ex + 1, ey + 4, 2, 1, hair.highlight);
      }
    };

    const activeBlush = mk?.blushColor ?? P.blush;
    const activeLip = mk?.lipColor ?? '#D96399';

    if (isSide) {
      // Side profile facing right (auto-flipped for left)
      drawEye(26 + leanX, headY + 13, 'side');
      // Soft cheek blush + optional highlighter shimmer
      px(23 + leanX, headY + 18, 3, 2, mk?.blushColor ? activeBlush : P.blushSoft);
      px(24 + leanX, headY + 18, 2, 1, activeBlush);
      if (mk?.highlighterColor) {
        px(24 + leanX, headY + 17, 2, 1, mk.highlighterColor);
      }
      // Small nose & lip shade / gloss
      px(32 + leanX, headY + 17, 1, 1, P.skinShadow);
      px(29 + leanX, headY + 20, 3, 1, activeLip);
      if (mk?.lipGloss) px(30 + leanX, headY + 20, 1, 1, '#FFF8FB');
    } else {
      // Front view: symmetrical large dark-brown anime eyes
      drawEye(17 + leanX, headY + 13, 'left');
      drawEye(27 + leanX, headY + 13, 'right');
      // Cheek blush (custom Rare Beauty / Dior / MAC shade or natural soft blush)
      px(16 + leanX, headY + 18, 3, 2, mk?.blushColor ? activeBlush : P.blushSoft);
      px(17 + leanX, headY + 18, 2, 1, activeBlush);
      px(29 + leanX, headY + 18, 3, 2, mk?.blushColor ? activeBlush : P.blushSoft);
      px(29 + leanX, headY + 18, 2, 1, activeBlush);
      // Optional Cheekbone & Nose-Bridge Highlighter shimmer
      if (mk?.highlighterColor) {
        px(16 + leanX, headY + 17, 2, 1, mk.highlighterColor);
        px(30 + leanX, headY + 17, 2, 1, mk.highlighterColor);
        px(23 + leanX, headY + 17, 1, 1, mk.highlighterColor);
      }
      // Tiny pixel nose
      px(23 + leanX, headY + 18, 2, 1, P.skinShadow);
      // Cute smiling mouth with optional lipstick & lip gloss shine
      if (expression === 'happy') {
        px(22 + leanX, headY + 20, 4, 2, activeLip);
        px(23 + leanX, headY + 21, 2, 1, mk?.lipGloss ? '#FFF8FB' : '#FFC1DA');
      } else {
        px(22 + leanX, headY + 20, 4, mk?.lipColor ? 2 : 1, activeLip);
        if (mk?.lipGloss) px(23 + leanX, headY + 20, 2, 1, '#FFF8FB');
      }
    }

    // Sriya's cute thin-framed spectacles aligned cleanly around her eyes
    if (glassesFrameColor) {
      if (isSide) {
        drawSideSpectacles(leanX, headY + 12, glassesFrameColor);
      } else {
        drawFrontSpectacles(leanX, headY + 12, glassesFrameColor);
      }
    }
  }

  // ==================== 5. ACCESSORIES (ALL 6 REAL SPRITE ITEMS) ====================
  if (appearance.accessory === 'heart-clip' && !isBack) {
    // Small pixel heart-shaped hair clip positioned neatly on right temple above spectacles
    const cx = isSide ? 24 + leanX : 28 + leanX;
    px(cx, headY + 7, 2, 2, '#FF6FAD');
    px(cx + 3, headY + 7, 2, 2, '#FF6FAD');
    px(cx, headY + 8, 5, 2, '#FF91BD');
    px(cx + 1, headY + 10, 3, 1, '#FF6FAD');
    px(cx + 2, headY + 11, 1, 1, '#FF6FAD');
    px(cx + 1, headY + 8, 1, 1, '#FFFFFF');
  } else if (appearance.accessory === 'pink-bow') {
    px(19 + leanX, headY + 1, 4, 4, '#FF6FAD');
    px(25 + leanX, headY + 1, 4, 4, '#FF6FAD');
    px(23 + leanX, headY + 2, 2, 2, '#FFF8F8');
  } else if (appearance.accessory === 'headphones') {
    px(13 + leanX, headY + 2, 22, 3, '#FF91BD');
    px(11 + leanX, headY + 11, 3, 7, '#9BD5FF');
    px(34 + leanX, headY + 11, 3, 7, '#9BD5FF');
  } else if (appearance.accessory === 'glasses' && !isBack) {
    // Legacy glasses slot falls back cleanly to thin-framed spectacles if not already drawn above
    if (!glassesFrameColor && !wearingOpaqueSunglasses) {
      if (isSide) {
        drawSideSpectacles(leanX, headY + 12, '#3F2A24');
      } else {
        drawFrontSpectacles(leanX, headY + 12, '#3F2A24');
      }
    }
  } else if (appearance.accessory === 'hairband') {
    px(14 + leanX, headY + 4, 20, 3, '#FFC1DA');
    px(16 + leanX, headY + 3, 16, 2, '#FF91BD');
  } else if (appearance.accessory === 'gym-headband') {
    px(14 + leanX, headY + 6, 20, 3, '#FFFFFF');
    px(15 + leanX, headY + 7, 18, 1, '#FF91BD');
  } else if (appearance.accessory === 'handbag') {
    px(30 + leanX, bodyY + 11, 7, 7, O);
    px(31 + leanX, bodyY + 12, 5, 5, '#FF91BD');
    px(32 + leanX, bodyY + 10, 3, 2, '#FFF8F8');
  }

  // Layered Luxury Wardrobe Earrings/Jhumkas, Sunglasses, Hats, Caps, Bows & Anklets
  drawLayeredHeadAndAnkleOverlays(px, appearance, headY, leanX, isBack, isSide);

  // ==================== 6. SPECIAL ANIMATION PROPS ====================
  if (animState === 'READING') {
    // Open pastel book held cleanly in front
    px(17, bodyY + 7, 14, 9, O);
    px(18, bodyY + 8, 6, 7, '#FFF8F8');
    px(24, bodyY + 8, 6, 7, '#D9EEFF');
    px(19, bodyY + 10, 4, 1, '#FF91BD');
    px(25, bodyY + 10 + (frame % 2), 4, 1, '#65A9E8');
  } else if (animState === 'DRINKING') {
    // Steaming pastel coffee cup raised toward mouth
    const lift = frame % 4 < 2 ? -2 : 0;
    px(26, bodyY + 3 + lift, 7, 7, O);
    px(27, bodyY + 4 + lift, 5, 5, '#FFF8F8');
    px(28, bodyY + 5 + lift, 3, 2, '#FF91BD');
    // Rising pixel steam
    px(29, bodyY - 1 + lift - (frame % 3), 1, 3, '#FFFFFF');
  } else if (animState === 'COOKING') {
    // Wooden cooking spoon stirring with floating pixel sparkles
    const stirX = frame % 2 === 0 ? 34 : 36;
    px(stirX, bodyY - 2, 2, 14, '#79504B');
    px(stirX - 1, bodyY - 4, 4, 3, '#EFAE9F');
    px(34, bodyY - 8 - (frame % 3), 2, 2, '#FFC1DA');
  } else if (animState === 'WATERING') {
    // Cute baby-blue watering can with falling water droplets
    px(32, bodyY + 5, 9, 6, '#9BD5FF');
    px(41, bodyY + 3, 4, 2, '#65A9E8');
    const dropY = bodyY + 8 + (frame % 3) * 3;
    px(44, dropY, 2, 3, '#9BD5FF');
    px(42, dropY + 4, 2, 2, '#FFF8F8');
  } else if (animState === 'CELEBRATING') {
    // Twinkling pixel celebration stars around protagonist
    const s = frame % 2 === 0 ? 0 : -2;
    px(8, headY + 4 + s, 3, 3, '#FF91BD');
    px(37, headY + 2 - s, 3, 3, '#9BD5FF');
    px(22, headY - 5 + s, 3, 3, '#FFFFFF');
  } else if (animState === 'HYDRATING') {
    // Pastel insulated sports water bottle raised for hydration sip
    const lift = frame % 4 < 2 ? -3 : 0;
    px(28, bodyY + 1 + lift, 6, 10, O);
    px(29, bodyY + 2 + lift, 4, 8, '#A8D8FF');
    px(29, bodyY + 5 + lift, 4, 3, '#FF9FCB');
    px(30, bodyY - 1 + lift, 2, 2, '#303B60');
    if (frame % 2 === 0) {
      px(35, bodyY + lift, 2, 2, '#75BDF5');
      px(26, bodyY - 2 + lift, 2, 2, '#FFFFFF');
    }
  } else if (animState === 'SHOULDER_PRESS') {
    // Overhead dual pastel dumbbells pressing high above head
    const dy = bodyY + 10 + leftArmY;
    px(5, dy - 1, 3, 5, '#FF6FAD');
    px(8, dy + 1, 7, 1, '#303B60');
    px(15, dy - 1, 3, 5, '#CDBBFF');
    px(30, dy - 1, 3, 5, '#CDBBFF');
    px(33, dy + 1, 7, 1, '#303B60');
    px(40, dy - 1, 3, 5, '#FF6FAD');
  } else if (animState === 'LAT_PULLDOWN') {
    // Wide overhead lat bar & vertical pulley cable pulling down
    const barY = Math.max(2, bodyY + 10 + leftArmY);
    px(23, 0, 2, barY, '#A8D8FF');
    px(9, barY, 30, 2, '#303B60');
    px(8, barY + 1, 3, 2, '#FF6FAD');
    px(37, barY + 1, 3, 2, '#FF6FAD');
  } else if (animState === 'CABLE_EXERCISE') {
    // Dual tension cables from both sides pulling in toward chest
    const pullIn = [0, 3, 6, 6, 3, 0][frame % 6];
    const cy = bodyY + 6 + leftArmY;
    px(2, cy - 4, 10 + pullIn, 1, '#A8D8FF');
    px(36 - pullIn, cy - 4, 10 + pullIn, 1, '#A8D8FF');
    px(11 + pullIn, cy - 5, 3, 4, '#FF6FAD');
    px(34 - pullIn, cy - 5, 3, 4, '#FF6FAD');
  } else if (animState === 'ROWING') {
    // Seated rowing handle & taut horizontal cable strap
    const pullX = [0, -2, -5, -5, -2, 0][frame % 6];
    px(30 + pullX, bodyY + 7, 14 - pullX, 1, '#A8D8FF');
    px(27 + pullX, bodyY + 5, 3, 5, '#FF6FAD');
  } else if (animState === 'LIFTING') {
    // Pastel pink & baby-blue pixel dumbbells in both hands!
    const dy = bodyY + 11 + leftArmY;
    // Left dumbbell
    px(6, dy - 1, 3, 5, '#FF91BD');
    px(9, dy + 1, 6, 1, '#303B60');
    px(15, dy - 1, 3, 5, '#A8D8FF');
    // Right dumbbell
    px(30, dy - 1, 3, 5, '#A8D8FF');
    px(33, dy + 1, 6, 1, '#303B60');
    px(39, dy - 1, 3, 5, '#FF91BD');
  } else if (animState === 'SKIPPING_ROPE') {
    // Animated pastel skipping rope arc passing over & under character
    const arcTop = frame < 3;
    if (arcTop) {
      px(10, headY - 2, 28, 1, '#A8D8FF');
      px(8, headY, 2, 26, '#A8D8FF');
      px(38, headY, 2, 26, '#A8D8FF');
    } else {
      px(10, 61, 28, 1, '#FF91BD');
      px(9, bodyY + 12, 2, 18, '#FF91BD');
      px(37, bodyY + 12, 2, 18, '#FF91BD');
    }
  } else if (animState === 'RESTING') {
    // Pastel gym towel on shoulder & calm water sip sparkle
    px(13, bodyY, 5, 11, '#A8D8FF');
    px(14, bodyY + 1, 3, 9, '#FFFFFF');
    if (frame % 2 === 0) px(34, headY + 12, 2, 3, '#A8D8FF');
  } else if (animState === 'CHOPPING') {
    // Pixel chef knife chopping veggies on cutting board
    const chopY = bodyY + 5 + (frame % 2 === 0 ? -3 : 1);
    px(31, chopY, 8, 3, '#E8EAF2');
    px(37, chopY + 1, 4, 2, '#FF91BD');
    px(32, bodyY + 10, 4, 3, '#FF6FAD');
  } else if (animState === 'MIXING') {
    // Mixing bowl + swirling whisk
    px(16, bodyY + 7, 16, 7, '#A8D8FF');
    px(18, bodyY + 6, 12, 3, '#FFE8B8');
    px(22 + (frame % 3), bodyY + 1, 2, 7, '#79504B');
  } else if (animState === 'WASHING' || animState === 'CLEANING') {
    // Water droplets & pastel soap bubbles
    px(32, bodyY + 2 - (frame % 3), 3, 3, '#A8D8FF');
    px(37, bodyY + 6 - (frame % 2), 3, 3, '#FFFFFF');
    px(10, bodyY + 4 - (frame % 2), 3, 3, '#FFC1DA');
  } else if (animState === 'SERVING') {
    // Carrying a plated pastel dish with rising sparkles
    px(15, bodyY + 6, 18, 4, '#FFFFFF');
    px(18, bodyY + 2, 12, 4, '#FF91BD');
    px(22, bodyY - 2 - (frame % 2), 2, 2, '#FFE8DB');
  } else if (animState === 'EATING') {
    // Cute pastel spoon raised happily to mouth
    const lift = frame % 3 === 1 ? -4 : 0;
    px(27, bodyY + 4 + lift, 5, 2, '#E8EAF2');
    px(25, bodyY + 3 + lift, 3, 3, '#FF91BD');
    if (frame % 2 === 0) px(35, headY + 6, 3, 3, '#FFC1DA');
  } else if (animState === 'CHANGING_SHOES') {
    // Sparkling shoe-change glow near Sriya's feet
    px(12, 54 - (frame % 2), 3, 3, '#FF91BD');
    px(33, 55 - ((frame + 1) % 2), 3, 3, '#A8D8FF');
    px(22, 57, 4, 2, '#FFFFFF');
  } else if (animState === 'USING_PHONE') {
    // Sriya holding her personal Blue iPhone 15 with soft pastel screen glow!
    const phoneX = isSide ? 26 : 20;
    const phoneY = bodyY + 5;
    // Blue aluminium frame + rounded pixel silhouette
    px(phoneX, phoneY, 7, 11, '#303B60');
    px(phoneX + 1, phoneY + 1, 5, 9, '#93C5FD');
    // Pastel glowing screen / dual camera highlight depending on angle
    if (isBack) {
      px(phoneX + 2, phoneY + 2, 2, 2, '#3B82F6');
      px(phoneX + 4, phoneY + 4, 2, 2, '#3B82F6');
    } else {
      px(phoneX + 2, phoneY + 2, 3, 1, '#1E293B'); // Dynamic Island
      px(phoneX + 1, phoneY + 3, 5, 5, frame % 2 === 0 ? '#FFE6F2' : '#D9EEFF');
    }
    // Soft notification twinkle above screen
    if (frame % 2 === 0) {
      px(phoneX + 3, phoneY - 3, 2, 2, '#A8D8FF');
    }
  } else if (animState === 'CARRYING_STOOL') {
    // Mini pastel pink-and-white wooden two-step stool carried neatly in Sriya's hands
    const sx = isSide ? 26 : 16;
    const sy = bodyY + 6;
    px(sx, sy, 16, 10, O);
    px(sx + 1, sy + 1, 14, 3, '#FFF8F5');
    px(sx + 2, sy + 2, 12, 1, '#FF9FCB');
    px(sx + 1, sy + 4, 14, 5, '#FF9FCB');
    px(sx + 4, sy + 6, 8, 3, '#FFE6F2');
  } else if (animState === 'REACHING_CUPBOARD') {
    // Reaching sparkle above raised hand into upper cupboard
    if (frame % 2 === 0) {
      px(33, headY - 2, 3, 3, '#FFE082');
      px(34, headY - 1, 1, 1, '#FFFFFF');
    }
  } else if (animState === 'FRYING') {
    // Frying pan with sizzling butter & omelette sparkle
    px(31, bodyY + 4, 12, 4, '#303B60');
    px(26, bodyY + 5, 6, 2, '#FF6FAD');
    px(33, bodyY + 2 - (frame % 2), 8, 3, '#FFE066');
    if (frame % 2 === 0) px(36, bodyY - 2, 2, 2, '#FFF8F5');
  } else if (animState === 'BAKING') {
    // Pastel oven mitt & warm baking glow
    px(32, bodyY + 3, 6, 6, '#FF9FCB');
    px(33, bodyY + 4, 4, 4, '#FFF8F5');
    if (frame % 2 === 0) px(35, bodyY - 2, 3, 3, '#FFD166');
  } else if (animState === 'APPLYING_MAKEUP') {
    // Holding luxury lipstick / plush makeup brush near face with pastel sparkles
    const lift = frame % 2 === 0 ? -2 : 0;
    px(31, bodyY + 1 + lift, 3, 6, '#2A2232');
    px(31, bodyY - 2 + lift, 3, 3, appearance.makeup?.lipColor ?? '#FF6FAD');
    px(10, headY + 10 + (frame % 2), 2, 2, '#FF9FCB');
    px(36, headY + 8 - (frame % 2), 2, 2, '#FFE082');
  } else if (animState === 'APPLYING_SKINCARE') {
    // Hydrating serum glow droplets & dewy skin bubbles
    px(11, headY + 12 - (frame % 3), 3, 3, '#A8D8FF');
    px(35, headY + 14 - ((frame + 1) % 3), 3, 3, '#FFF8F5');
    px(22, headY + 2 - (frame % 2), 3, 2, '#B8F0D2');
  } else if (animState === 'DYSON_STYLING') {
    // Recognizable Dyson Airwrap metallic-nickel & fuchsia barrel + Coanda airflow swirl!
    const dy = headY + 13 + (frame % 2 === 0 ? -1 : 1);
    px(34, dy + 3, 4, 11, '#94A3B8'); // Nickel handle
    px(34, dy + 6, 4, 2, '#EC4899'); // Iconic Dyson fuchsia ring
    px(33, dy - 3, 6, 6, '#EC4899'); // Curling barrel / styling attachment
    px(34, dy - 2, 4, 4, '#CBD5E1');
    // Swirling pastel Coanda airflow ribbons around hair!
    px(29 + (frame % 2), dy - 4, 3, 1, '#A8D8FF');
    px(30, dy, 3, 1, '#FFF8F5');
    px(29, dy + 4 - (frame % 2), 3, 1, '#FF9FCB');
  } else if (animState === 'BRUSHING_HAIR') {
    // Pastel paddle brush gliding smoothly down Sriya's hair with glossy sparkles
    const by = headY + 14 + (frame % 3) * 3;
    px(34, by, 5, 6, '#FF9FCB');
    px(35, by + 1, 3, 4, '#FFF8F5');
    px(36, by + 6, 2, 5, '#CDBBFF');
    if (frame % 2 === 0) px(11, headY + 18, 2, 2, '#FFE082');
  } else if (animState === 'SPRAYING_PERFUME') {
    // Crystal perfume flacon spritzing golden-pink fragrance mist!
    px(32, bodyY + 1, 6, 7, '#FFC1DA');
    px(34, bodyY - 2, 2, 3, '#FFD166');
    px(25 - (frame % 2), bodyY - 2, 2, 2, '#FFE082');
    px(27, bodyY - 5, 2, 2, '#FF9FCB');
    px(23, bodyY + 1, 2, 2, '#FFF8F5');
  } else if (animState === 'MANICURE') {
    // Tiny nail polish bottle & sparkle stars over hands
    px(20, bodyY + 8, 5, 6, appearance.makeup?.nailColor ?? '#FF9FCB');
    px(21, bodyY + 5, 3, 3, '#303B60');
    if (frame % 2 === 0) {
      px(13, bodyY + 9, 2, 2, '#FFE082');
      px(33, bodyY + 9, 2, 2, '#FF9FCB');
    }
  } else if (animState === 'FOLDING_LAUNDRY') {
    // Holding a neatly folded pastel garment stack with fresh sparkles
    px(16, bodyY + 6, 16, 5, '#FF9FCB');
    px(18, bodyY + 4, 12, 3, '#A8D8FF');
    if (frame % 2 === 0) px(34, bodyY + 1, 2, 2, '#FFE082');
  } else if (animState === 'IRONING') {
    // Gliding pastel steam iron back and forth with gentle steam puffs
    const ix = 26 + (frame % 3) * 3;
    px(ix, bodyY + 5, 9, 4, '#A8D8FF');
    px(ix + 1, bodyY + 3, 6, 2, '#FF9FCB');
    px(ix + 4, bodyY - 1 - (frame % 2), 2, 2, '#FFFFFF');
  } else if (animState === 'SEWING') {
    // Sewing pastel patch & thread sparkles
    px(18, bodyY + 6, 12, 6, '#FFE6F2');
    px(23, bodyY + 4 + (frame % 2), 2, 5, '#E8C58E');
    if (frame % 2 === 0) px(32, bodyY + 3, 2, 2, '#FF6FAD');
  } else if (animState === 'RECLINING') {
    // Cozy pastel movie blanket over lap with peaceful star sparkle
    px(14, bodyY + 11, 20, 7, '#FFE6F2');
    px(16, bodyY + 13, 16, 2, '#FF9FCB');
    if (frame % 2 === 0) px(35, headY + 4, 2, 2, '#A8D8FF');
  } else if (animState === 'EATING_POPCORN') {
    // Striped pastel popcorn bucket + warm golden popcorn kernels
    px(17, bodyY + 6, 10, 9, '#FF6FAD');
    px(19, bodyY + 6, 2, 9, '#FFF8F5');
    px(23, bodyY + 6, 2, 9, '#FFF8F5');
    px(18, bodyY + 3, 8, 3, '#FFF3B0');
    if (frame % 2 === 0) px(30, bodyY + 1, 2, 2, '#FFF3B0');
  } else if (animState === 'USING_REMOTE') {
    // Sleek cinema remote + tiny glowing pink IR pulse
    px(33, bodyY + 3, 4, 8, '#303B60');
    px(34, bodyY + 4, 2, 2, '#FF6FAD');
    if (frame % 2 === 0) px(38, bodyY + 2, 2, 2, '#A8D8FF');
  } else if (animState === 'HOLDING_COFFEE') {
    // Pastel takeaway coffee cup with sleeve, straw & rising warm steam
    const cupY = bodyY + 4 + (frame % 2 === 0 ? 0 : 1);
    px(32, cupY, 6, 8, '#FFF8F5');
    px(32, cupY + 2, 6, 3, '#FF9FCB');
    px(31, cupY - 1, 8, 2, '#E8C58E');
    px(34, cupY - 4, 2, 3, '#A8D8FF');
    if (frame % 2 === 0) px(34, cupY - 6, 2, 2, '#FFFFFF');
  } else if (animState === 'CARRYING_BAGS') {
    // Cute pastel pink & baby-blue shopping bags with handles in both hands!
    const swing = frame % 2 === 0 ? 0 : 1;
    // Left pink boutique bag
    px(7, bodyY + 8 + swing, 8, 9, '#FF6FAD');
    px(8, bodyY + 9 + swing, 6, 7, '#FF9FCB');
    px(9, bodyY + 6 + swing, 4, 2, '#FFF8F5');
    // Right baby-blue mall bag
    px(33, bodyY + 9 - swing, 8, 9, '#5BA4E6');
    px(34, bodyY + 10 - swing, 6, 7, '#A8D8FF');
    px(35, bodyY + 7 - swing, 4, 2, '#FFF8F5');
  } else if (animState === 'BROWSING_SHOP') {
    // Inspecting display item with tiny pastel sparkle
    px(33, bodyY + 2, 6, 6, '#FFE6F2');
    px(34, bodyY + 3, 4, 4, '#CDBBFF');
    if (frame % 2 === 0) px(36, bodyY - 2, 2, 2, '#FFD166');
  } else if (animState === 'TAKING_PHOTO') {
    // Holding Sriya's Blue iPhone 15 up with twinkling camera flash!
    px(29, bodyY - 1, 5, 8, '#3B82F6');
    px(30, bodyY, 3, 5, '#DBEAFE');
    px(30, bodyY, 2, 2, '#1E293B');
    if (frame % 2 === 0) {
      px(35, bodyY - 3, 4, 4, '#FFF8DC');
      px(36, bodyY - 2, 2, 2, '#FFFFFF');
    }
  } else if (animState === 'DOOR_OPENING' || animState === 'INTERACTING') {
    // Crisp interaction sparkle near extended hand
    px(36, bodyY + 3 - (frame % 2), 3, 3, '#FFC1DA');
    px(37, bodyY + 4 - (frame % 2), 1, 1, '#FFFFFF');
  }

  ctx.restore();
}

// Memoized PNG data-URL sprite frame cache for blazing 60fps rendering
const frameCache = new Map<string, string>();
const sheetCache = new Map<string, string>();

export function getAppearanceKey(a: CharacterAppearance): string {
  const mk = a.makeup
    ? `${a.makeup.foundationGlow ? 1 : 0},${a.makeup.concealer ? 1 : 0},${a.makeup.blushColor ?? ''},${a.makeup.highlighterColor ?? ''},${a.makeup.eyeshadowColor ?? ''},${a.makeup.eyelinerStyle ?? 'none'},${a.makeup.mascara ? 1 : 0},${a.makeup.lipColor ?? ''},${a.makeup.lipGloss ? 1 : 0},${a.makeup.nailColor ?? ''}`
    : '';
  return `${a.hairstyle}|${a.hairColor}|${a.outfit}|${a.accessory}|${a.shoes}|${a.glasses ?? 'dark-brown-rect'}|${a.apron ?? 'none'}|${serializeLayeredKey(a.layered)}|${mk}`;
}

/**
 * Generates (and caches) a crisp 48x64 transparent PNG Data URL for any
 * exact animation state, direction, frame index, and customization combination.
 */
export function getSpriteFramePng(
  appearance: CharacterAppearance,
  animState: CharacterAnimState,
  direction: CharacterDirection,
  frame: number,
  blinking: boolean
): string {
  const spec = ANIMATION_SPECS[animState];
  const clampedFrame = Math.max(0, frame % spec.frames);
  const key = `${getAppearanceKey(appearance)}:${animState}:${direction}:${clampedFrame}:${blinking ? 1 : 0}`;
  const cached = frameCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = SPRITE_WIDTH;
  canvas.height = SPRITE_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, SPRITE_WIDTH, SPRITE_HEIGHT);

  drawFrameToContext(ctx, 0, 0, appearance, animState, direction, clampedFrame, blinking);

  const url = canvas.toDataURL('image/png');
  // Cap cache cleanly so custom wardrobe browsing never leaks memory
  if (frameCache.size > 600) {
    const firstKey = frameCache.keys().next().value;
    if (firstKey) frameCache.delete(firstKey);
  }
  frameCache.set(key, url);
  return url;
}

/**
 * Exports a complete horizontal transparent PNG sprite sheet (frameCount * 48 x 64)
 * for any animation state & direction (e.g. IDLE 4 frames, WALKING 6 frames, RUNNING 6 frames).
 */
export function getSpriteSheetPng(
  appearance: CharacterAppearance,
  animState: CharacterAnimState,
  direction: CharacterDirection
): string {
  const key = `${getAppearanceKey(appearance)}:${animState}:${direction}`;
  const cached = sheetCache.get(key);
  if (cached) return cached;

  const spec = ANIMATION_SPECS[animState];
  const canvas = document.createElement('canvas');
  canvas.width = SPRITE_WIDTH * spec.frames;
  canvas.height = SPRITE_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.imageSmoothingEnabled = false;

  for (let f = 0; f < spec.frames; f++) {
    drawFrameToContext(ctx, f * SPRITE_WIDTH, 0, appearance, animState, direction, f, false);
  }

  const url = canvas.toDataURL('image/png');
  if (sheetCache.size > 120) {
    const firstKey = sheetCache.keys().next().value;
    if (firstKey) sheetCache.delete(firstKey);
  }
  sheetCache.set(key, url);
  return url;
}
