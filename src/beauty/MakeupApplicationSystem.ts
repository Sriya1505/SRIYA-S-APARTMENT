import { CharacterMakeupState } from '../character/characterTypes';
import { BeautyProductDef } from './MakeupInventory';

export interface MakeupLookPreset {
  id: string;
  name: string;
  emoji: string;
  vibe: string;
  steps: { productId: string; shadeId?: string; label: string }[];
  makeup: CharacterMakeupState;
}

export interface SavedCustomMakeupLook {
  id: string;
  name: string;
  createdAt: string;
  makeup: CharacterMakeupState;
}

export const EMPTY_MAKEUP_STATE: CharacterMakeupState = {
  foundationGlow: false,
  concealer: false,
  blushColor: null,
  highlighterColor: null,
  eyeshadowColor: null,
  eyelinerStyle: 'none',
  mascara: false,
  lipColor: null,
  lipGloss: false,
  nailColor: null,
};

export const MAKEUP_LOOK_GUIDES: MakeupLookPreset[] = [
  {
    id: 'natural-everyday',
    name: 'Natural Everyday',
    emoji: '🌸',
    vibe: 'Fresh radiant skin, soft mauve blush & Pillow Talk lips',
    steps: [
      { productId: 'maybelline-fitme-foundation', label: 'Apply Fit Me Foundation' },
      { productId: 'nars-concealer', label: 'Brighten with NARS Concealer' },
      { productId: 'rare-beauty-blush', shadeId: 'hope', label: 'Blend Rare Beauty Blush (Hope)' },
      { productId: 'maybelline-mascara', label: 'Coat lashes with Sky High Mascara' },
      { productId: 'charlotte-tilbury-lip', shadeId: 'pillow-talk', label: 'Finish with Pillow Talk Lipstick' },
    ],
    makeup: {
      foundationGlow: true,
      concealer: true,
      blushColor: '#D9858E',
      highlighterColor: null,
      eyeshadowColor: '#C69A8E',
      eyelinerStyle: 'none',
      mascara: true,
      lipColor: '#C97D84',
      lipGloss: false,
    },
  },
  {
    id: 'soft-pink',
    name: 'Soft Pink Coquette',
    emoji: '🎀',
    vibe: 'Dior baby-pink blush, pastel rose shimmer & glass lip gloss',
    steps: [
      { productId: 'loreal-truematch-foundation', label: "Glow base with L'Oréal True Match" },
      { productId: 'dior-blush', shadeId: 'pink-001', label: 'Sweep Dior Rosy Glow (001 Pink)' },
      { productId: 'fenty-highlighter', shadeId: 'rose-quartz', label: 'Tap Pink Quartz Highlighter' },
      { productId: 'huda-palette', shadeId: 'pastel-rose', label: 'Press Huda Pastel Rose Eyeshadow' },
      { productId: 'maybelline-lifter-gloss', shadeId: 'petal', label: 'Gloss with Maybelline Lifter Gloss' },
    ],
    makeup: {
      foundationGlow: true,
      concealer: true,
      blushColor: '#FF8FBA',
      highlighterColor: '#FFD6EA',
      eyeshadowColor: '#F39EC0',
      eyelinerStyle: 'classic',
      mascara: true,
      lipColor: '#E38BA6',
      lipGloss: true,
    },
  },
  {
    id: 'glam-makeup',
    name: 'Evening Glam',
    emoji: '✨',
    vibe: 'Winged liner, champagne shimmer, Fenty glow & Ruby Woo red',
    steps: [
      { productId: 'fenty-foundation', label: "Smooth Fenty Pro Filt'r Foundation" },
      { productId: 'fenty-highlighter', shadeId: 'hustla-baby', label: 'Glow with Fenty Hu$tla Baby' },
      { productId: 'huda-palette', shadeId: 'champagne-gold', label: 'Blend Champagne Shimmer Lid' },
      { productId: 'precision-eyeliner', shadeId: 'winged', label: 'Draw Winged Cat-Eye Liner' },
      { productId: 'mac-lipstick', shadeId: 'ruby-woo', label: 'Swipe MAC Ruby Woo' },
    ],
    makeup: {
      foundationGlow: true,
      concealer: true,
      blushColor: '#D8718C',
      highlighterColor: '#FFE4B8',
      eyeshadowColor: '#F2C98A',
      eyelinerStyle: 'winged',
      mascara: true,
      lipColor: '#C62845',
      lipGloss: true,
    },
  },
  {
    id: 'party-makeup',
    name: 'Party Night',
    emoji: '🪩',
    vibe: 'Smoky plum shimmer, winged liner, dewy pink cheeks & Fenty Gloss Bomb',
    steps: [
      { productId: 'fenty-foundation', label: 'Apply Fenty Foundation' },
      { productId: 'rare-beauty-blush', shadeId: 'happy', label: 'Tap Rare Beauty Happy Pink' },
      { productId: 'urban-decay-palette', shadeId: 'smoky-plum', label: 'Blend Smoky Plum Eyeshadow' },
      { productId: 'precision-eyeliner', shadeId: 'winged', label: 'Add Winged Liner + Mascara' },
      { productId: 'fenty-gloss-bomb', shadeId: 'fussy', label: 'Top with Fenty Gloss Bomb Fu$$y' },
    ],
    makeup: {
      foundationGlow: true,
      concealer: true,
      blushColor: '#F27EA5',
      highlighterColor: '#FFF7E0',
      eyeshadowColor: '#7A5678',
      eyelinerStyle: 'winged',
      mascara: true,
      lipColor: '#E88DA8',
      lipGloss: true,
    },
  },
  {
    id: 'office-formal',
    name: 'Office / Formal Chic',
    emoji: '💼',
    vibe: 'Polished satin base, MAC Peaches blush, classic liner & Velvet Teddy',
    steps: [
      { productId: 'loreal-truematch-foundation', label: "Apply L'Oréal True Match" },
      { productId: 'mac-blush', shadeId: 'peaches', label: 'Sweep MAC Peaches Blush' },
      { productId: 'urban-decay-palette', shadeId: 'soft-taupe', label: 'Blend Neutral Taupe Lid' },
      { productId: 'precision-eyeliner', shadeId: 'classic', label: 'Trace Classic Eyeliner' },
      { productId: 'mac-lipstick', shadeId: 'velvet-teddy', label: 'Apply MAC Velvet Teddy' },
    ],
    makeup: {
      foundationGlow: true,
      concealer: true,
      blushColor: '#F2A082',
      highlighterColor: null,
      eyeshadowColor: '#C69A8E',
      eyelinerStyle: 'classic',
      mascara: true,
      lipColor: '#B87668',
      lipGloss: false,
    },
  },
  {
    id: 'no-makeup',
    name: 'No-Makeup Glow',
    emoji: '☁️',
    vibe: 'Concealer, sheer cheek tint & NYX Butter Gloss Éclair',
    steps: [
      { productId: 'makeup-primer', label: 'Press Illuminating Primer' },
      { productId: 'maybelline-fitme-concealer', label: 'Spot brighten with Fit Me Concealer' },
      { productId: 'rare-beauty-blush', shadeId: 'bliss', label: 'Soft tap of Rare Beauty Bliss' },
      { productId: 'nyx-butter-gloss', shadeId: 'eclair', label: 'Swipe NYX Butter Gloss Éclair' },
    ],
    makeup: {
      foundationGlow: false,
      concealer: true,
      blushColor: '#F3A1B4',
      highlighterColor: '#FFF7E0',
      eyeshadowColor: null,
      eyelinerStyle: 'none',
      mascara: false,
      lipColor: '#EC9CB4',
      lipGloss: true,
    },
  },
];

/**
 * Applies a single individual product (+ selected shade) onto Sriya's current makeup state.
 */
export function applyProductToMakeup(
  current: CharacterMakeupState,
  product: BeautyProductDef,
  shadeId?: string
): { next: CharacterMakeupState; feedback: string } {
  const shade = product.shades?.find((s) => s.id === shadeId) ?? product.shades?.[0];
  const next: CharacterMakeupState = { ...current };

  switch (product.makeupSlot) {
    case 'primer':
    case 'foundation':
      next.foundationGlow = true;
      return { next, feedback: `Blended ${product.name} for a smooth, luminous complexion ✨` };
    case 'concealer':
      next.concealer = true;
      return { next, feedback: `Brightened under eyes with ${product.name} 💫` };
    case 'blush':
      next.blushColor = shade?.hex ?? '#FF8FBA';
      return { next, feedback: `Swept ${product.name}${shade ? ` (${shade.name})` : ''} onto cheeks 🌸` };
    case 'highlighter':
      next.highlighterColor = shade?.hex ?? '#FFF7E0';
      return { next, feedback: `Tapped ${product.name}${shade ? ` (${shade.name})` : ''} onto cheekbones ✨` };
    case 'eyeshadow':
      next.eyeshadowColor = shade?.hex ?? '#F39EC0';
      return { next, feedback: `Blended ${product.name}${shade ? ` (${shade.name})` : ''} on lids 🎨` };
    case 'eyeliner':
      next.eyelinerStyle = shade?.id === 'winged' ? 'winged' : 'classic';
      return { next, feedback: `Traced ${shade?.name ?? 'Precision Eyeliner'} cleanly 🖤` };
    case 'mascara':
      next.mascara = true;
      return { next, feedback: `Lifted lashes with ${product.name} 👁️` };
    case 'lipstick':
      next.lipColor = shade?.hex ?? '#C97D84';
      return { next, feedback: `Applied ${product.name}${shade ? ` in ${shade.name}` : ''} 💄` };
    case 'lipgloss':
      if (shade?.hex) next.lipColor = shade.hex;
      next.lipGloss = true;
      return { next, feedback: `Glided ${product.name}${shade ? ` (${shade.name})` : ''} for glass lip shine ✨` };
    case 'powder':
      next.foundationGlow = true;
      return { next, feedback: `Set complexion softly with ${product.name} ☁️` };
    case 'setting-spray':
      return { next, feedback: `Locked in your look with ${product.name} 🌹` };
    default:
      return { next, feedback: `Used ${product.name} neatly at the vanity ✨` };
  }
}

export function countActiveMakeupSteps(makeup: CharacterMakeupState): number {
  let n = 0;
  if (makeup.foundationGlow) n++;
  if (makeup.concealer) n++;
  if (makeup.blushColor) n++;
  if (makeup.highlighterColor) n++;
  if (makeup.eyeshadowColor) n++;
  if (makeup.eyelinerStyle && makeup.eyelinerStyle !== 'none') n++;
  if (makeup.mascara) n++;
  if (makeup.lipColor) n++;
  if (makeup.lipGloss) n++;
  return n;
}
