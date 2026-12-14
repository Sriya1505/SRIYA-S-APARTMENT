import { CharacterAnimState } from '../character/characterTypes';
import { CharacterPose, InteractionPanelType } from '../types/apartment';

export type StudioActivityId =
  | 'study-session'
  | 'coding-session'
  | 'reading-session'
  | 'drawing-session'
  | 'painting-session'
  | 'journaling'
  | 'scrapbooking'
  | 'daily-planning'
  | 'goal-setting'
  | 'brainstorming'
  | 'note-taking'
  | 'relax-music';

export interface StudioActivitySpec {
  id: StudioActivityId;
  label: string;
  emoji: string;
  stationX: number;
  stationY: number;
  pose: CharacterPose;
  anim: CharacterAnimState;
  statusText: string;
  openPanel?: InteractionPanelType;
  logLabel: string;
}

/**
 * 12 real interactive Creative Studio activities — each moves Sriya to the matching
 * walkable station, plays her real animation, updates status, and opens the real tool.
 */
export const STUDIO_ACTIVITIES: StudioActivitySpec[] = [
  {
    id: 'study-session',
    label: 'Study Session',
    emoji: '🎓',
    stationX: 970,
    stationY: 672,
    pose: 'reading',
    anim: 'READING',
    statusText: 'Deep focus study session at Creative Desk 🎓',
    openPanel: 'study-hub',
    logLabel: 'Started a Study Session in Creative Studio',
  },
  {
    id: 'coding-session',
    label: 'Coding Session',
    emoji: '💻',
    stationX: 970,
    stationY: 672,
    pose: 'coding',
    anim: 'TYPING',
    statusText: 'Coding on DreamOS at the Creative Studio desk 💻',
    openPanel: 'computer',
    logLabel: 'Started a Coding Session in Creative Studio',
  },
  {
    id: 'reading-session',
    label: 'Reading Session',
    emoji: '📖',
    stationX: 626,
    stationY: 674,
    pose: 'reading',
    anim: 'READING',
    statusText: 'Curled up reading by the sunlit window 📖',
    openPanel: 'books',
    logLabel: 'Read by the Creative Studio window',
  },
  {
    id: 'drawing-session',
    label: 'Drawing Session',
    emoji: '✏️',
    stationX: 1218,
    stationY: 678,
    pose: 'sitting',
    anim: 'INTERACTING',
    statusText: 'Sketching on the pastel drawing desk ✏️',
    openPanel: 'studio-art',
    logLabel: 'Sketched at the Art Studio corner',
  },
  {
    id: 'painting-session',
    label: 'Painting Session',
    emoji: '🎨',
    stationX: 1236,
    stationY: 682,
    pose: 'idle',
    anim: 'INTERACTING',
    statusText: 'Painting pastel art on the canvas easel 🎨',
    openPanel: 'studio-art',
    logLabel: 'Painted on the Studio Easel',
  },
  {
    id: 'journaling',
    label: 'Journaling',
    emoji: '📔',
    stationX: 344,
    stationY: 722,
    pose: 'sitting',
    anim: 'READING',
    statusText: 'Writing in Sriya’s pink studio journal 📔',
    openPanel: 'studio-journal',
    logLabel: 'Wrote a Journal Entry in Creative Studio',
  },
  {
    id: 'scrapbooking',
    label: 'Scrapbooking',
    emoji: '✂️',
    stationX: 344,
    stationY: 722,
    pose: 'sitting',
    anim: 'INTERACTING',
    statusText: 'Decorating memories with washi tape & stickers ✂️',
    openPanel: 'studio-journal',
    logLabel: 'Scrapbooked memories in Creative Studio',
  },
  {
    id: 'daily-planning',
    label: 'Daily Planning',
    emoji: '🗓️',
    stationX: 970,
    stationY: 672,
    pose: 'sitting',
    anim: 'READING',
    statusText: 'Planning today’s schedule & reminders 🗓️',
    openPanel: 'studio-journal',
    logLabel: 'Planned the day in Creative Studio',
  },
  {
    id: 'goal-setting',
    label: 'Goal Setting',
    emoji: '⭐',
    stationX: 970,
    stationY: 672,
    pose: 'sitting',
    anim: 'INTERACTING',
    statusText: 'Setting study & reading goals on Productivity Board ⭐',
    openPanel: 'study-hub',
    logLabel: 'Updated study goals in Creative Studio',
  },
  {
    id: 'brainstorming',
    label: 'Brainstorming',
    emoji: '📌',
    stationX: 950,
    stationY: 668,
    pose: 'idle',
    anim: 'INTERACTING',
    statusText: 'Pinning fresh ideas onto the Inspiration Wall 📌',
    openPanel: 'studio-inspiration',
    logLabel: 'Brainstormed on the Inspiration Wall',
  },
  {
    id: 'note-taking',
    label: 'Note Taking',
    emoji: '📝',
    stationX: 970,
    stationY: 672,
    pose: 'coding',
    anim: 'TYPING',
    statusText: 'Taking aesthetic study notes at the desk 📝',
    openPanel: 'study-hub',
    logLabel: 'Took notes in Creative Studio',
  },
  {
    id: 'relax-music',
    label: 'Relax w/ Music',
    emoji: '🎧',
    stationX: 626,
    stationY: 674,
    pose: 'relaxing',
    anim: 'RESTING',
    statusText: 'Relaxing by the window with cozy lo-fi music 🎧',
    openPanel: 'music',
    logLabel: 'Relaxed with music in Creative Studio',
  },
];
