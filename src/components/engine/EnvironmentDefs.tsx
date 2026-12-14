import React from 'react';
import { TimeOfDay } from '../../types/apartment';

export interface RoomThemeTokens {
  isNight: boolean;
  isEvening: boolean;
  wallTop: string;
  wallBottom: string;
  wainscot: string;
  trim: string;
  floorTop: string;
  floorBottom: string;
  floorLine: string;
  ceiling: string;
  shadow: string;
  furnitureBase: string;
  furnitureDark: string;
  textPrimary: string;
}

export function getRoomPalette(timeOfDay: TimeOfDay): RoomThemeTokens {
  if (timeOfDay === 'night') {
    return {
      isNight: true,
      isEvening: false,
      wallTop: '#24294A',
      wallBottom: '#1C2240',
      wainscot: '#2A3057',
      trim: '#4A5587',
      floorTop: '#1A203B',
      floorBottom: '#131830',
      floorLine: '#2B345E',
      ceiling: '#2D3561',
      shadow: '#0E1226',
      furnitureBase: '#3A4470',
      furnitureDark: '#2A3257',
      textPrimary: '#FFF8F5',
    };
  }
  if (timeOfDay === 'evening') {
    return {
      isNight: false,
      isEvening: true,
      wallTop: '#FFE1EE',
      wallBottom: '#E7D8FF',
      wainscot: '#F6E4FF',
      trim: '#FFF8F5',
      floorTop: '#EAD8FA',
      floorBottom: '#D8E3FF',
      floorLine: '#CDBBFF',
      ceiling: '#FFD6EB',
      shadow: '#B9A3DE',
      furnitureBase: '#FFF4F8',
      furnitureDark: '#F2C6DF',
      textPrimary: '#303B60',
    };
  }
  // Morning — bright warm cream, pastel pink & powder blue
  return {
    isNight: false,
    isEvening: false,
    wallTop: '#FFF8F5',
    wallBottom: '#EFF7FF',
    wainscot: '#FFEAF3',
    trim: '#FFFFFF',
    floorTop: '#F5EBFD',
    floorBottom: '#D9EEFF',
    floorLine: '#D9C7F2',
    ceiling: '#FFEBF4',
    shadow: '#C8B8E6',
    furnitureBase: '#FFF8F5',
    furnitureDark: '#FFD8EA',
    textPrimary: '#303B60',
  };
}

export const EnvironmentDefs: React.FC<{ timeOfDay: TimeOfDay }> = ({ timeOfDay }) => {
  const pal = getRoomPalette(timeOfDay);
  return (
    <defs>
      <linearGradient id="aptWallGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor={pal.wallTop} />
        <stop offset="100%" stopColor={pal.wallBottom} />
      </linearGradient>
      <linearGradient id="aptFloorGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={pal.floorTop} />
        <stop offset="100%" stopColor={pal.floorBottom} />
      </linearGradient>

      {/* 3 Sky Mode Gradients */}
      <linearGradient id="skyMorningGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#86CAFF" />
        <stop offset="55%" stopColor="#D9EEFF" />
        <stop offset="100%" stopColor="#FFD6EB" />
      </linearGradient>
      <linearGradient id="skyEveningGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#7C6AC4" />
        <stop offset="48%" stopColor="#FF9FCB" />
        <stop offset="100%" stopColor="#FFD8B8" />
      </linearGradient>
      <linearGradient id="skyNightGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#161C38" />
        <stop offset="55%" stopColor="#303B60" />
        <stop offset="100%" stopColor="#6B4785" />
      </linearGradient>

      {/* RGB Pink-Blue Accent Strip */}
      <linearGradient id="rgbStripGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#FF6FAD" />
        <stop offset="38%" stopColor="#FF9FCB" />
        <stop offset="68%" stopColor="#CDBBFF" />
        <stop offset="100%" stopColor="#A8D8FF" />
      </linearGradient>

      {/* Warm Lamp Halo */}
      <radialGradient id="lampGlowGrad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FFF4D9" stopOpacity="0.85" />
        <stop offset="45%" stopColor="#FF9FCB" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#A8D8FF" stopOpacity="0" />
      </radialGradient>

      {/* Ceiling Light Cones */}
      <linearGradient id="ceilingConeDay" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFF8F5" stopOpacity="0.65" />
        <stop offset="60%" stopColor="#FF9FCB" stopOpacity="0.18" />
        <stop offset="100%" stopColor="#A8D8FF" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="ceilingConeNight" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FF9FCB" stopOpacity="0.55" />
        <stop offset="55%" stopColor="#CDBBFF" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#A8D8FF" stopOpacity="0" />
      </linearGradient>

      {/* Preview & Poster Gradients (also used by Developer Room) */}
      <linearGradient id="posterSynthGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#303B60" />
        <stop offset="55%" stopColor="#9B6AC2" />
        <stop offset="100%" stopColor="#FF9FCB" />
      </linearGradient>
      <linearGradient id="previewHero1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FF9FCB" />
        <stop offset="100%" stopColor="#A8D8FF" />
      </linearGradient>
      <linearGradient id="previewHero2" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#A8D8FF" />
        <stop offset="100%" stopColor="#CDBBFF" />
      </linearGradient>
      <linearGradient id="previewHero3" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#CDBBFF" />
        <stop offset="100%" stopColor="#FF6FAD" />
      </linearGradient>

      <clipPath id="windowViewportClip">
        <rect x="466" y="110" width="508" height="228" />
      </clipPath>

      {/* Subtle Pixel Wallpaper Dots */}
      <pattern id="aptWallDots" width="32" height="32" patternUnits="userSpaceOnUse">
        <rect
          x="14"
          y="14"
          width="4"
          height="4"
          fill={pal.isNight ? '#CDBBFF' : '#FF9FCB'}
          opacity={pal.isNight ? 0.08 : 0.16}
        />
      </pattern>

      {/* Pastel Bathroom/Kitchen Tile Pattern */}
      <pattern id="pastelTiles" width="36" height="36" patternUnits="userSpaceOnUse">
        <rect
          x="0"
          y="0"
          width="36"
          height="36"
          fill={pal.isNight ? '#262E52' : '#FFF8F5'}
        />
        <rect
          x="0"
          y="0"
          width="18"
          height="18"
          fill={pal.isNight ? '#2F3963' : '#D9EEFF'}
          opacity={pal.isNight ? 0.55 : 0.5}
        />
        <rect
          x="18"
          y="18"
          width="18"
          height="18"
          fill={pal.isNight ? '#362D5E' : '#FFE4F0'}
          opacity={pal.isNight ? 0.55 : 0.5}
        />
      </pattern>
    </defs>
  );
};
