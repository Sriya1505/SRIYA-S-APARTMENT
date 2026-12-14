export type BathExperienceId = 'rose-petal' | 'lavender-relax' | 'milk-bath' | 'bubble-bath' | 'refreshing';
export type SpaLightingPresetId = 'morning-fresh' | 'bright' | 'relaxing-spa' | 'lavender-evening' | 'candlelight' | 'night-mode';
export type BathroomRoutineId = 'quick-morning' | 'full-shower' | 'relaxing-evening' | 'luxury-spa' | 'skincare';
export type BathtubStyleId = 'cream-marble' | 'blush-marble' | 'champagne-gold';

export const BATH_EXPERIENCES: {
  id: BathExperienceId;
  label: string;
  emoji: string;
  waterColor: string;
  foamColor: string;
  description: string;
}[] = [
  { id: 'rose-petal', label: 'Rose Petal Bath', emoji: '🌹', waterColor: '#FFD6E8', foamColor: '#FFF5F9', description: 'Warm floral water scattered with floating pink rose petals.' },
  { id: 'lavender-relax', label: 'Lavender Relaxing Bath', emoji: '🪻', waterColor: '#E5DAFF', foamColor: '#F5F0FF', description: 'Soothing lavender essential oil & aromatic bath salts.' },
  { id: 'milk-bath', label: 'Velvet Milk Bath', emoji: '🥛', waterColor: '#FFF8F0', foamColor: '#FFFFFF', description: 'Silky nourishing cream-white spa soak with chamomile.' },
  { id: 'bubble-bath', label: 'Cloud Bubble Bath', emoji: '🫧', waterColor: '#BAE6FD', foamColor: '#FFFFFF', description: 'Mountain of fluffy pastel bubbles & sweet peach foam.' },
  { id: 'refreshing', label: 'Eucalyptus Refresh', emoji: '🌿', waterColor: '#B8F0D2', foamColor: '#ECFDF5', description: 'Crisp mint & eucalyptus steam soak to recharge energy.' },
];

export const SPA_LIGHTING_PRESETS: {
  id: SpaLightingPresetId;
  label: string;
  emoji: string;
  dim: boolean;
  tint: string;
  candlesLit: boolean;
}[] = [
  { id: 'morning-fresh', label: 'Morning Fresh', emoji: '🌅', dim: false, tint: 'rgba(255, 250, 235, 0.1)', candlesLit: false },
  { id: 'bright', label: 'Bright Bathroom', emoji: '☀️', dim: false, tint: 'transparent', candlesLit: false },
  { id: 'relaxing-spa', label: 'Relaxing Spa', emoji: '🕯️', dim: true, tint: 'rgba(255, 214, 170, 0.16)', candlesLit: true },
  { id: 'lavender-evening', label: 'Lavender Evening', emoji: '🪻', dim: true, tint: 'rgba(181, 152, 247, 0.2)', candlesLit: true },
  { id: 'candlelight', label: 'Candlelight Bath', emoji: '✨', dim: true, tint: 'rgba(255, 175, 130, 0.22)', candlesLit: true },
  { id: 'night-mode', label: 'Night Spa', emoji: '🌙', dim: true, tint: 'rgba(22, 28, 66, 0.34)', candlesLit: true },
];

export interface SpaProductDef {
  id: string;
  brand: string;
  name: string;
  group: 'skincare' | 'bodycare' | 'haircare';
  color: string;
  emoji: string;
  effectText: string;
}

export const SPA_PRODUCTS: SpaProductDef[] = [
  // Recognizable Real Skincare
  { id: 'cetaphil-clean', brand: 'Cetaphil', name: 'Gentle Skin Cleanser', group: 'skincare', color: '#3B82F6', emoji: '🫧', effectText: 'Washed face gently with Cetaphil Cleanser!' },
  { id: 'cerave-moist', brand: 'CeraVe', name: 'Daily Moisturizing Lotion', group: 'skincare', color: '#0EA5E9', emoji: '💧', effectText: 'Applied CeraVe ceramide moisturizer!' },
  { id: 'neutrogena-gel', brand: 'Neutrogena', name: 'Hydro Boost Water Gel', group: 'skincare', color: '#38BDF8', emoji: '💦', effectText: 'Hydrated skin with Neutrogena Hydro Boost!' },
  { id: 'minimalist-serum', brand: 'Minimalist', name: 'Niacinamide 10% Serum', group: 'skincare', color: '#CBD5E1', emoji: '🧴', effectText: 'Applied Minimalist clarifying serum!' },
  { id: 'plum-vitc', brand: 'Plum', name: '15% Vitamin C Glow Serum', group: 'skincare', color: '#FDBA74', emoji: '🍊', effectText: 'Brightened skin with Plum Vitamin C Serum!' },
  { id: 'ordinary-ha', brand: 'The Ordinary', name: 'Hyaluronic Acid 2% + B5', group: 'skincare', color: '#E2E8F0', emoji: '✨', effectText: 'Layered The Ordinary Hyaluronic Acid!' },
  { id: 'sunscreen-spf', brand: 'Glow SPF 50', name: 'Invisible Gel Sunscreen', group: 'skincare', color: '#FDE047', emoji: '☀️', effectText: 'Protected skin with silky SPF 50 sunscreen!' },
  { id: 'sheet-mask', brand: 'Rose Spa', name: 'Pastel Rose Sheet Mask', group: 'skincare', color: '#FF9FCB', emoji: '🌸', effectText: 'Relaxed with a hydrating rose sheet mask!' },
  // Bodycare
  { id: 'dove-wash', brand: 'Dove', name: 'Deep Moisture Body Wash', group: 'bodycare', color: '#A8D8FF', emoji: '🕊️', effectText: 'Lathered with creamy Dove Body Wash!' },
  { id: 'nivea-lotion', brand: 'Nivea', name: 'Soft Nourishing Body Lotion', group: 'bodycare', color: '#2563EB', emoji: '💙', effectText: 'Moisturized with Nivea Body Lotion!' },
  { id: 'bbw-mist', brand: 'Bath & Body Works', name: 'Japanese Cherry Blossom Mist', group: 'bodycare', color: '#FF6FAD', emoji: '🌺', effectText: 'Spritzed Bath & Body Works Cherry Blossom Mist!' },
  { id: 'sugar-scrub', brand: 'Spa Luxe', name: 'Rose & Vanilla Body Scrub', group: 'bodycare', color: '#FFB8DC', emoji: '🍓', effectText: 'Exfoliated silky smooth with Rose Body Scrub!' },
  { id: 'bath-salts', brand: 'Himalayan Pink', name: 'Aromatic Pink Bath Salts', group: 'bodycare', color: '#FDA4AF', emoji: '🧂', effectText: 'Poured soothing pink salts into the tub!' },
  // Haircare
  { id: 'luxe-shampoo', brand: 'Keratin Silk', name: 'Botanical Gloss Shampoo', group: 'haircare', color: '#CDBBFF', emoji: '🫧', effectText: 'Washed hair with Botanical Gloss Shampoo!' },
  { id: 'luxe-cond', brand: 'Keratin Silk', name: 'Silk Repair Conditioner', group: 'haircare', color: '#FF9FCB', emoji: '🎀', effectText: 'Conditioned hair silky soft — ready for Dyson styling!' },
  { id: 'hair-mask', brand: 'Argan Luxe', name: 'Deep Moisture Hair Mask', group: 'haircare', color: '#FDE68A', emoji: '✨', effectText: 'Treated hair with Argan Deep Repair Mask!' },
  { id: 'hair-serum', brand: 'Silk Drops', name: 'Glossy Anti-Frizz Serum', group: 'haircare', color: '#FFE6F2', emoji: '💫', effectText: 'Smoothed hair with anti-frizz gloss serum!' },
];

export const BATHROOM_ROUTINES: {
  id: BathroomRoutineId;
  label: string;
  emoji: string;
  steps: string[];
}[] = [
  { id: 'quick-morning', label: 'Quick Morning Fresh', emoji: '🌅', steps: ['Brush Teeth', 'Wash Face (Cetaphil)', 'Moisturize (CeraVe)', 'Sunscreen SPF 50'] },
  { id: 'full-shower', label: 'Full Rainfall Shower', emoji: '🚿', steps: ['Turn On Warm Shower', 'Wash Hair & Condition', 'Dove Body Wash', 'Towel Dry & Bathrobe'] },
  { id: 'relaxing-evening', label: 'Relaxing Evening Wind-Down', emoji: '🪻', steps: ['Candlelight Spa Lights', 'Fill Lavender Tub', 'Soak in Warm Bubbles', 'Nivea Body Lotion'] },
  { id: 'luxury-spa', label: 'Five-Star Luxury Spa', emoji: '👑', steps: ['Rose Petal Bath + Salts', 'Rose Sheet Mask', 'Argan Hair Mask', 'Bath & Body Works Mist'] },
  { id: 'skincare', label: 'Glass-Skin Skincare', emoji: '✨', steps: ['Cetaphil Cleanser', 'Minimalist Serum', 'Plum Vitamin C', 'Neutrogena Hydro Boost'] },
];
