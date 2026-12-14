export type CityLocationId =
  | 'apartment-gate'
  | 'cafe'
  | 'mall'
  | 'bookstore'
  | 'grocery'
  | 'salon'
  | 'park'
  | 'city-gym'
  | 'cinema'
  | 'flower-shop'
  | 'tea-house'
  | 'food-street'
  | 'bus-west'
  | 'bus-east';

export type TransportMode = 'walk' | 'bicycle' | 'scooter';

export interface CityRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface CityLocationDef {
  id: CityLocationId;
  name: string;
  shortName: string;
  icon: string;
  category: 'home' | 'food' | 'shop' | 'leisure' | 'service' | 'transit';
  description: string;
  /** Building footprint in 2880x1260 city world */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Walkable entrance doorway point right outside building */
  doorX: number;
  doorY: number;
  accentColor: string;
  roofColor: string;
  wallColor: string;
  isOpenArea?: boolean;
}

export interface CityNpcDef {
  id: string;
  name: string;
  role: string;
  locationId: CityLocationId;
  hairColor: string;
  topColor: string;
  bottomColor: string;
  startX: number;
  startY: number;
  patrolDx: number;
  patrolDy: number;
  greeting: string;
  dialogueOptions: {
    label: string;
    reply: string;
    friendlyReward?: string;
    questTrigger?: string;
  }[];
}

export interface CityQuestDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  targetCount: number;
  badgeLabel: string;
}

export interface CityCollectionRecord {
  id: string;
  itemName: string;
  storeName: string;
  collectedAt: string;
}
