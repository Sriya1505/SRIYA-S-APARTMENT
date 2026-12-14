export interface SavedFlowerBouquet {
  id: string;
  name: string;
  flowerIds: string[];
  vaseStyle: 'crystal' | 'pink-ceramic' | 'wicker-basket' | 'pastel-wrap';
  ribbonColor: string;
  createdAt: string;
}

export const VASE_STYLE_OPTIONS: {
  id: SavedFlowerBouquet['vaseStyle'];
  label: string;
  emoji: string;
}[] = [
  { id: 'crystal', label: 'Crystal Glass Vase', emoji: '🏺' },
  { id: 'pink-ceramic', label: 'Blush Ceramic Vase', emoji: '🌷' },
  { id: 'wicker-basket', label: 'Wicker Flower Basket', emoji: '🧺' },
  { id: 'pastel-wrap', label: 'Bouquet Gift Wrap', emoji: '💐' },
];

export const RIBBON_COLOR_OPTIONS = [
  { id: '#FF6FAD', label: 'Sakura Pink' },
  { id: '#A8D8FF', label: 'Baby Blue' },
  { id: '#CDBBFF', label: 'Soft Lavender' },
  { id: '#E8C58E', label: 'Champagne Gold' },
  { id: '#7CE0B8', label: 'Mint Ribbon' },
];
