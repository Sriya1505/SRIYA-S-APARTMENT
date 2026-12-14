import { CatalogItem } from '../editor/catalog';

/**
 * Dedicated Home Gym equipment & accessory items for Gym Inventory,
 * Gym Customization drag-and-drop Edit Mode, and the Furniture Shop.
 */
export const GYM_CATALOG_ITEMS: CatalogItem[] = [
  {
    id: 'gym-treadmill-item',
    name: 'Extra Pastel Treadmill',
    category: 'Electronics',
    defaultColor: '#FF91BD',
    w: 120,
    h: 96,
    layer: 'floor',
    description: 'Compact studio treadmill with pink-blue LED belt.',
  },
  {
    id: 'gym-bike-item',
    name: 'Studio Spin Bike',
    category: 'Furniture',
    defaultColor: '#A8D8FF',
    w: 96,
    h: 96,
    layer: 'floor',
    description: 'Quiet pastel indoor cycling trainer.',
  },
  {
    id: 'gym-dumbbell-item',
    name: 'Mini Dumbbell Rack',
    category: 'Furniture',
    defaultColor: '#FF91BD',
    w: 100,
    h: 72,
    layer: 'floor',
    description: 'Two-tier pastel free-weight dumbbell stand.',
  },
  {
    id: 'gym-yogamat-item',
    name: 'Pastel Yoga Mat',
    category: 'Rugs',
    defaultColor: '#FF91BD',
    w: 180,
    h: 64,
    layer: 'rug',
    description: 'Cushioned non-slip yoga and stretching mat.',
  },
  {
    id: 'gym-kettlebell-item',
    name: 'Kettlebell & Ball Set',
    category: 'Furniture',
    defaultColor: '#CDBBFF',
    w: 84,
    h: 68,
    layer: 'floor',
    description: 'Pastel exercise stability ball & kettlebells.',
  },
  {
    id: 'gym-poster-item',
    name: 'Motivational Gym Poster',
    category: 'Wall decorations',
    defaultColor: '#FF91BD',
    w: 88,
    h: 108,
    layer: 'wall',
    description: 'Frameless aesthetic fitness motivation art.',
  },
];
