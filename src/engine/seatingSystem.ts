import { getCatalogItem } from '../editor/catalog';
import { PlacedFurnitureItem } from '../editor/CustomizationContext';
import { CharacterFacing, RoomId } from '../types/apartment';
import { RoomInteractiveAnchor } from './collisionSystem';

export interface SeatAnchor {
  id: string;
  label: string;
  roomId: RoomId;
  /** Exact sitting coordinate where Sriya sits ON the cushion */
  seatX: number;
  seatY: number;
  /** Safe standing coordinate right in front of the seat when standing up */
  standX: number;
  standY: number;
  facing: CharacterFacing;
  statusText: string;
  recline?: boolean;
  /** Proximity detection radius for Press E */
  radius: number;
}

const SEATING_CATALOG_IDS = new Set([
  'cat-sofa',
  'cat-chair',
  'cat-cushions',
  'cat-gamingchair',
  'cat-ottoman',
  'cat-diningset',
  'cat-swingchair',
  'cat-velvetchaise',
  'cat-cinemasofa',
]);

/**
 * Built-in room seating anchors across Sriya's Apartment.
 * Used uniformly by Press E, Click-to-Sit, and Press SPACE/E to Stand Up.
 */
export const ROOM_SEAT_ANCHORS: Partial<Record<RoomId, SeatAnchor[]>> = {
  exterior: [
    {
      id: 'exterior-shoe-bench',
      label: 'Velvet Shoe-Changing Bench',
      roomId: 'exterior',
      seatX: 1126,
      seatY: 656,
      standX: 1126,
      standY: 716,
      facing: 'front',
      statusText: 'Seated on the plush velvet shoe-changing bench 👟',
      radius: 120,
    },
  ],
  living: [
    {
      id: 'living-sofa-left',
      label: 'L-Shaped Sofa · Left Seat',
      roomId: 'living',
      seatX: 824,
      seatY: 636,
      standX: 824,
      standY: 706,
      facing: 'front',
      statusText: 'Relaxing on the left sofa seat 🛋️',
      radius: 175,
    },
    {
      id: 'living-sofa-middle',
      label: 'L-Shaped Sofa · Middle Seat',
      roomId: 'living',
      seatX: 912,
      seatY: 636,
      standX: 912,
      standY: 706,
      facing: 'front',
      statusText: 'Watching YouTube Smart TV from the middle sofa seat 📺',
      radius: 185,
    },
    {
      id: 'living-sofa-right',
      label: 'L-Shaped Sofa · Cozy Chaise',
      roomId: 'living',
      seatX: 1004,
      seatY: 642,
      standX: 1004,
      standY: 710,
      facing: 'front',
      statusText: 'Lounging on the pastel L-shaped sofa chaise 🛋️',
      recline: true,
      radius: 175,
    },
  ],
  dining: [
    {
      id: 'dining-main-chair',
      label: 'Luxury Dining Chair',
      roomId: 'dining',
      seatX: 720,
      seatY: 752,
      standX: 720,
      standY: 794,
      facing: 'back',
      statusText: 'Seated at Sriya’s luxury dining table 🍽️',
      radius: 155,
    },
  ],
  study: [
    {
      id: 'study-reading-chair',
      label: 'Plush Reading Armchair',
      roomId: 'study',
      seatX: 620,
      seatY: 642,
      standX: 620,
      standY: 702,
      facing: 'front',
      statusText: 'Curled up in the cozy reading armchair 📖',
      radius: 135,
    },
  ],
  balcony: [
    {
      id: 'balcony-lounge-chair',
      label: 'Balcony Lounge Chair',
      roomId: 'balcony',
      seatX: 500,
      seatY: 652,
      standX: 500,
      standY: 712,
      facing: 'front',
      statusText: 'Admiring the pastel skyline from the balcony 🌅',
      radius: 145,
    },
  ],
  garden: [
    {
      id: 'garden-swing-seat',
      label: 'White Garden Swing',
      roomId: 'garden',
      seatX: 256,
      seatY: 654,
      standX: 256,
      standY: 712,
      facing: 'front',
      statusText: 'Gently swaying on the white garden swing 🌸',
      radius: 145,
    },
    {
      id: 'garden-sofa-seat',
      label: 'Pink Garden Sofa',
      roomId: 'garden',
      seatX: 1126,
      seatY: 656,
      standX: 1126,
      standY: 714,
      facing: 'front',
      statusText: 'Relaxing on the pink botanical garden sofa 🌿',
      radius: 145,
    },
  ],
  theatre: [
    {
      id: 'theatre-cinema-sofa',
      label: 'Luxury Cinema Recliner Sofa',
      roomId: 'theatre',
      seatX: 720,
      seatY: 740,
      standX: 720,
      standY: 806,
      facing: 'back',
      statusText: 'Reclining in Sriya’s Luxury Private Cinema 🎬',
      recline: true,
      radius: 160,
    },
  ],
  'guest-bedroom': [
    {
      id: 'guest-reading-chair',
      label: 'Boutique Guest Reading Chair',
      roomId: 'guest-bedroom',
      seatX: 1230,
      seatY: 644,
      standX: 1230,
      standY: 702,
      facing: 'front',
      statusText: 'Relaxing in the boutique guest reading chair 📖',
      radius: 115,
    },
    {
      id: 'guest-vanity-stool',
      label: 'Guest Vanity Stool',
      roomId: 'guest-bedroom',
      seatX: 374,
      seatY: 646,
      standX: 374,
      standY: 702,
      facing: 'back',
      statusText: 'Seated at the boutique guest vanity mirror ✨',
      radius: 95,
    },
    {
      id: 'guest-bed-edge',
      label: 'King Guest Bed Edge',
      roomId: 'guest-bedroom',
      seatX: 720,
      seatY: 642,
      standX: 720,
      standY: 704,
      facing: 'front',
      statusText: 'Sitting on the plush king-size guest bed 🛏️',
      radius: 135,
    },
  ],
  lounge: [
    {
      id: 'lounge-cloud-daybed',
      label: 'Pastel Cloud Daybed',
      roomId: 'lounge',
      seatX: 704,
      seatY: 646,
      standX: 704,
      standY: 708,
      facing: 'front',
      statusText: 'Unwinding on the pastel cloud daybed ☁️',
      recline: true,
      radius: 155,
    },
  ],
  rooftop: [
    {
      id: 'rooftop-cabana-sofa',
      label: 'Luxury Rooftop Cabana Sofa',
      roomId: 'rooftop',
      seatX: 332,
      seatY: 654,
      standX: 332,
      standY: 716,
      facing: 'front',
      statusText: 'Lounging in the private rooftop cabana ✨',
      recline: true,
      radius: 150,
    },
  ],
  pool: [
    {
      id: 'pool-sunbed-seat',
      label: 'Poolside Reclining Sunbed',
      roomId: 'pool',
      seatX: 280,
      seatY: 656,
      standX: 280,
      standY: 718,
      facing: 'front',
      statusText: 'Sunbathing on the pastel poolside lounger ☀️',
      recline: true,
      radius: 145,
    },
  ],
};

/**
 * Dynamically derives SeatAnchors for any seating furniture placed or moved via Edit Room mode.
 */
export function buildPlacedSeatAnchors(
  roomId: RoomId,
  placed: PlacedFurnitureItem[] | undefined
): SeatAnchor[] {
  if (!placed || placed.length === 0) return [];
  const anchors: SeatAnchor[] = [];
  for (const item of placed) {
    if (!SEATING_CATALOG_IDS.has(item.catalogId)) continue;
    const meta = getCatalogItem(item.catalogId);
    if (!meta) continue;
    const centerX = Math.round(item.x + meta.w / 2);
    const seatY = Math.round(item.y + meta.h * 0.52);
    const standY = Math.round(Math.min(834, item.y + meta.h + 26));
    anchors.push({
      id: `placed-seat-${item.uid}`,
      label: meta.name,
      roomId,
      seatX: centerX,
      seatY,
      standX: centerX,
      standY,
      facing: 'front',
      statusText: `Relaxing on ${meta.name} 🛋️`,
      recline: item.catalogId === 'cat-velvetchaise' || item.catalogId === 'cat-cinemasofa',
      radius: Math.max(125, Math.round(meta.w * 0.85)),
    });
  }
  return anchors;
}

/**
 * Converts dynamically placed Edit-Mode seating into RoomInteractiveAnchors for Press E proximity prompts.
 */
export function buildPlacedSeatInteractiveAnchors(
  roomId: RoomId,
  placed: PlacedFurnitureItem[] | undefined
): RoomInteractiveAnchor[] {
  return buildPlacedSeatAnchors(roomId, placed).map((seat) => ({
    id: `act-${seat.id}`,
    x: seat.seatX,
    y: seat.standY - 12,
    radius: seat.radius,
    prompt: `Click to sit on ${seat.label}`,
    actionId: `seat:${seat.id}`,
  }));
}
