import { HairstyleId } from '../character/characterTypes';

export type DysonDeviceId = 'airwrap' | 'supersonic' | 'airstrait';

export type DysonAttachmentId =
  | 'curling-barrel-30'
  | 'curling-barrel-40'
  | 'smoothing-brush'
  | 'round-volumizing'
  | 'flyaway-smoother';

export type HairSectionId = 'left-front' | 'right-front' | 'back-lengths' | 'crown-ends';

export type DysonHeatLevel = 'cool' | 'medium' | 'high';
export type DysonAirflowSpeed = 1 | 2 | 3;

export interface DysonAttachmentSpec {
  id: DysonAttachmentId;
  name: string;
  shortName: string;
  description: string;
  recommendedHairstyle: HairstyleId;
  color: string;
}

export const DYSON_ATTACHMENTS: DysonAttachmentSpec[] = [
  {
    id: 'curling-barrel-30',
    name: '30mm Airwrap Curling Barrel',
    shortName: '30mm Curl',
    description: 'Creates defined bouncy soft curls using Coanda airflow.',
    recommendedHairstyle: 'soft-curls',
    color: '#EC4899',
  },
  {
    id: 'curling-barrel-40',
    name: '40mm Loose Wave Barrel',
    shortName: '40mm Waves',
    description: 'Shapes effortless romantic loose waves with soft movement.',
    recommendedHairstyle: 'wavy-hair',
    color: '#F472B6',
  },
  {
    id: 'round-volumizing',
    name: 'Round Volumizing Brush',
    shortName: 'Volumizing',
    description: 'Directs air into hair for a lush salon blowout & curved ends.',
    recommendedHairstyle: 'voluminous-blowout',
    color: '#A855F7',
  },
  {
    id: 'smoothing-brush',
    name: 'Firm Smoothing Brush',
    shortName: 'Smoothing',
    description: 'Smooths and aligns long hair into natural straight silkiness.',
    recommendedHairstyle: 'long-straight',
    color: '#38BDF8',
  },
  {
    id: 'flyaway-smoother',
    name: 'Coanda Flyaway Attachment',
    shortName: 'Flyaway',
    description: 'Hides flyaways in a single pass for a sleek glass-hair finish.',
    recommendedHairstyle: 'smooth-sleek',
    color: '#94A3B8',
  },
];

export interface DysonHairstyleGoal {
  id: HairstyleId;
  label: string;
  emoji: string;
  bestAttachment: DysonAttachmentId;
  bestDevice: DysonDeviceId;
  description: string;
}

export const DYSON_HAIRSTYLE_GOALS: DysonHairstyleGoal[] = [
  {
    id: 'long-straight',
    label: 'Natural Straight',
    emoji: '✨',
    bestAttachment: 'smoothing-brush',
    bestDevice: 'airwrap',
    description: 'Soft, natural long straight hair with healthy movement.',
  },
  {
    id: 'soft-curls',
    label: 'Soft Curls',
    emoji: '🎀',
    bestAttachment: 'curling-barrel-30',
    bestDevice: 'airwrap',
    description: 'Bouncy Coanda-wrapped romantic curls framing Sriya’s face.',
  },
  {
    id: 'wavy-hair',
    label: 'Loose Waves',
    emoji: '🌊',
    bestAttachment: 'curling-barrel-40',
    bestDevice: 'airwrap',
    description: 'Effortless airy waves with soft Pinterest-studio volume.',
  },
  {
    id: 'voluminous-blowout',
    label: 'Voluminous Blowout',
    emoji: '💨',
    bestAttachment: 'round-volumizing',
    bestDevice: 'airwrap',
    description: 'Lifted crown & feathered salon blowout bounce.',
  },
  {
    id: 'curled-ends',
    label: 'Curled Ends',
    emoji: '🌸',
    bestAttachment: 'round-volumizing',
    bestDevice: 'airwrap',
    description: 'Smooth silky length finished with cute C-curled tips.',
  },
  {
    id: 'smooth-sleek',
    label: 'Smooth Sleek',
    emoji: '💎',
    bestAttachment: 'flyaway-smoother',
    bestDevice: 'airstrait',
    description: 'Ultra-glossy glass-hair sleek straight finish with zero flyaways.',
  },
];

export const HAIR_SECTIONS: { id: HairSectionId; label: string }[] = [
  { id: 'left-front', label: 'Left Front Section' },
  { id: 'right-front', label: 'Right Front Section' },
  { id: 'back-lengths', label: 'Back Lengths' },
  { id: 'crown-ends', label: 'Crown & Ends' },
];

export interface DysonStationState {
  inCase: boolean;
  activeDevice: DysonDeviceId;
  attachment: DysonAttachmentId;
  powerOn: boolean;
  airflow: DysonAirflowSpeed;
  heat: DysonHeatLevel;
  targetHairstyle: HairstyleId;
  styledSections: HairSectionId[];
  heatProtectantApplied: boolean;
  hairWashedInBathroom: boolean;
  hairConditioned: boolean;
  hairBrushed: boolean;
  rollersIn: boolean;
}

export const DEFAULT_DYSON_STATE: DysonStationState = {
  inCase: true,
  activeDevice: 'airwrap',
  attachment: 'curling-barrel-30',
  powerOn: false,
  airflow: 2,
  heat: 'medium',
  targetHairstyle: 'soft-curls',
  styledSections: [],
  heatProtectantApplied: false,
  hairWashedInBathroom: false,
  hairConditioned: false,
  hairBrushed: false,
  rollersIn: false,
};
