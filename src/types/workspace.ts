export type ThemeMode = 'day' | 'night';

export type ModalType =
  | null
  | 'code'
  | 'dashboard'
  | 'projects'
  | 'books'
  | 'notes'
  | 'calendar'
  | 'music'
  | 'github';

export type CodeLanguage = 'python' | 'javascript' | 'react' | 'html';

export interface TooltipInfo {
  title: string;
  hint: string;
  accent?: 'pink' | 'blue' | 'lavender';
}

export interface CodeSnippet {
  id: CodeLanguage;
  label: string;
  filename: string;
  badgeColor: string;
  code: string;
  output: string[];
}

export interface LearningBook {
  id: string;
  title: string;
  author: string;
  category: 'Frontend' | 'Backend' | 'Design' | 'CS Core';
  spineColor: string;
  progress: number;
  summary: string;
  keyTakeaways: string[];
  url: string;
}

export interface StickyNoteItem {
  id: string;
  quote: string;
  author: string;
  color: 'pink' | 'blue' | 'lavender' | 'cream';
  liked: boolean;
}

export interface DevEvent {
  id: string;
  title: string;
  dayOffset: number;
  time: string;
  category: 'Sprint' | 'Hackathon' | 'Release' | 'Learning';
  accent: 'pink' | 'blue' | 'lavender';
}

export interface FeaturedProject {
  id: string;
  name: string;
  tagline: string;
  status: 'Live' | 'In Progress' | 'Beta';
  progress: number;
  stack: string[];
  description: string;
  highlights: string[];
  previewTheme: 'cotton-candy' | 'sky-dream' | 'lavender-glow';
  stars: number;
}

export interface AmbientTrack {
  id: 'lofi' | 'chimes' | 'rain';
  title: string;
  subtitle: string;
  bpm: string;
  color: string;
}

export interface ToastMessage {
  id: number;
  text: string;
  emoji: string;
}
