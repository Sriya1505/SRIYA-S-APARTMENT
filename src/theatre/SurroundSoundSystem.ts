/**
 * Surround Sound & Audio Controller metadata for Sriya's Luxury Home Theatre.
 * Controls real YouTube IFrame player volume & mute state directly.
 * Transparently reports standard browser stereo/device output rather than claiming fake hardware DSP.
 */

export type SoundModeId = 'cinema' | 'music' | 'gaming' | 'night';

export interface SoundModeDef {
  id: SoundModeId;
  label: string;
  emoji: string;
  recommendedVolume: number;
  bassLevel: number;
  description: string;
}

export const SOUND_MODES: SoundModeDef[] = [
  {
    id: 'cinema',
    label: 'Cinema Mode',
    emoji: '🎬',
    recommendedVolume: 78,
    bassLevel: 75,
    description: 'Balanced theater listening volume for films, trailers & vlogs.',
  },
  {
    id: 'music',
    label: 'Music Lounge',
    emoji: '🎵',
    recommendedVolume: 68,
    bassLevel: 65,
    description: 'Smooth playback level for lo-fi beats, acoustic concerts & ambience.',
  },
  {
    id: 'gaming',
    label: 'Gaming Mode',
    emoji: '🎮',
    recommendedVolume: 72,
    bassLevel: 80,
    description: 'Crisp alert volume for arcade mini-games & gameplay streams.',
  },
  {
    id: 'night',
    label: 'Late-Night Whisper',
    emoji: '🌙',
    recommendedVolume: 35,
    bassLevel: 35,
    description: 'Gentle low-volume listening for cozy midnight watching.',
  },
];

export interface SurroundAudioState {
  speakersOn: boolean;
  volume: number; // 0..100 — synced directly to real YouTube IFrame Player!
  muted: boolean; // synced directly to real YouTube IFrame Player!
  soundMode: SoundModeId;
  bassLevel: number; // 0..100 visual/receiver preference
  wirelessHeadphonesOn: boolean;
}

export const DEFAULT_AUDIO_STATE: SurroundAudioState = {
  speakersOn: true,
  volume: 75,
  muted: false,
  soundMode: 'cinema',
  bassLevel: 70,
  wirelessHeadphonesOn: false,
};

/**
 * Returns the effective 0..100 volume sent to the official YouTube IFrame Player.
 * When speakers are OFF (and wireless headphones aren't active) or muted, returns 0.
 */
export function getEffectivePlayerVolume(audio: SurroundAudioState): number {
  if (audio.muted) return 0;
  if (!audio.speakersOn && !audio.wirelessHeadphonesOn) return 0;
  return Math.max(0, Math.min(100, Math.round(audio.volume)));
}

export function getBrowserAudioCapabilityNote(): string {
  return 'Volume & Mute control the official YouTube video player directly using your device’s real audio output (standard browser stereo/OS output).';
}
