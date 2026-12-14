export const CREATIVE_STUDIO_STORAGE_KEY = 'sriyas-world-creative-studio-v2';
export const LEGACY_CREATIVE_STUDIO_STORAGE_KEY = 'sriyas-world-creative-studio-v1';

export type InspirationCategory =
  | 'Photo'
  | 'Polaroid'
  | 'Poster'
  | 'Palette'
  | 'Quote'
  | 'Travel'
  | 'Fashion'
  | 'Art'
  | 'Architecture'
  | 'Sticky Note'
  | 'Goal'
  | string;

export type BoardSurfaceStyle = 'corkboard' | 'pastel-magnetic' | 'cream-linen';

export interface MoodboardBoard {
  id: string;
  name: string;
  theme: BoardSurfaceStyle;
  coverImageId?: string;
  coverImageUrl?: string;
  createdAt: string;
}

export interface InspirationCard {
  id: string;
  boardId?: string;
  category: InspirationCategory;
  title: string;
  content: string;
  accentColor: string;
  secondaryColor?: string;
  paletteColors?: string[];
  imageId?: string;
  imageDataUrl?: string;
  thumbnailUrl?: string;
  sourceUrl?: string;
  tags?: string[];
  favorite?: boolean;
  pinned?: boolean;
  sourceType?: 'manual' | 'pinterest';
  createdAt?: string;
}

export type ArtMedium =
  | 'Watercolor'
  | 'Acrylic'
  | 'Pencil Sketch'
  | 'Pastel Marker'
  | 'Crayon'
  | 'Digital Tablet';

export interface StudioArtwork {
  id: string;
  title: string;
  medium: ArtMedium;
  imageDataUrl: string;
  createdAt: string;
  displayOnWall: boolean;
  savedToPhone: boolean;
}

export interface JournalEntry {
  id: string;
  dateStr: string;
  title: string;
  body: string;
  moodEmoji: string;
  washiColor: string;
  stickers: string[];
  updatedAt: string;
}

export interface MemoryBoxItem {
  id: string;
  title: string;
  note: string;
  tag: string;
  color: string;
  dateStr: string;
}

export interface WeeklyPlanItem {
  id: string;
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
  text: string;
  done: boolean;
}

export type TaskPriority = 'Low' | 'Medium' | 'High';

export interface StudioTask {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  dueTime: string;
  priority: TaskPriority;
  category: string;
  done: boolean;
  createdAt: string;
}

export interface StudySessionRecord {
  id: string;
  dateISO: string;
  minutes: number;
}

export interface StudySubject {
  id: string;
  name: string;
  color: string;
  notes: string;
  totalMinutes: number;
  sessions: StudySessionRecord[];
}

export type ProjectStatus = 'Not Started' | 'In Progress' | 'Completed';

export interface CreativeProject {
  id: string;
  title: string;
  description: string;
  category: 'Coding' | 'Art' | 'Writing' | 'Design' | 'Study' | 'Personal' | 'Other';
  deadline: string;
  priority: TaskPriority;
  status: ProjectStatus;
  progress: number;
  notes: string;
}

export interface CreativeIdea {
  id: string;
  text: string;
  tag: string;
  color: string;
  createdAt: string;
}

export interface StudioNote {
  id: string;
  title: string;
  body: string;
  category: string;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export type StudioReadingStatus = 'Want to Read' | 'Currently Reading' | 'Completed';

export interface StudioReadingBook {
  id: string;
  title: string;
  author: string;
  totalPages: number;
  pagesRead: number;
  status: StudioReadingStatus;
  updatedAt: string;
}

export interface StudioReadingGoals {
  dailyPagesGoal: number;
  weeklyBooksGoal: number;
  books: StudioReadingBook[];
}

export interface CreativeStudioState {
  boardStyle: BoardSurfaceStyle;
  boards: MoodboardBoard[];
  inspirationCards: InspirationCard[];
  artworks: StudioArtwork[];
  journalEntries: JournalEntry[];
  memoryBox: MemoryBoxItem[];
  weeklyPlan: WeeklyPlanItem[];
  tasks: StudioTask[];
  subjects: StudySubject[];
  projects: CreativeProject[];
  ideas: CreativeIdea[];
  personalNotes: StudioNote[];
  readingGoals: StudioReadingGoals;
  stationeryOrganizedAt: string | null;
  windowPlantsWateredCount: number;
}

// 100% Empty Starter Moodboard & Productivity — Zero Preloaded Demo Cards!
export const STARTER_INSPIRATION_CARDS: InspirationCard[] = [];

export const LEGACY_STARTER_PIN_IDS = new Set([
  'insp-palette',
  'insp-quote',
  'insp-travel',
  'insp-fashion',
  'insp-arch',
  'insp-sticky',
]);

export const DEFAULT_CREATIVE_STUDIO_STATE: CreativeStudioState = {
  boardStyle: 'corkboard',
  boards: [],
  inspirationCards: [],
  artworks: [],
  journalEntries: [],
  memoryBox: [],
  weeklyPlan: [],
  tasks: [],
  subjects: [],
  projects: [],
  ideas: [],
  personalNotes: [],
  readingGoals: {
    dailyPagesGoal: 0,
    weeklyBooksGoal: 0,
    books: [],
  },
  stationeryOrganizedAt: null,
  windowPlantsWateredCount: 0,
};

function normalizeProjectStatus(raw: string | undefined): ProjectStatus {
  if (raw === 'In Progress' || raw === 'Completed' || raw === 'Not Started') return raw;
  return 'Not Started';
}

function normalizeCreativeStudioState(parsed: Partial<CreativeStudioState>): CreativeStudioState {
  const rawCards = Array.isArray(parsed.inspirationCards) ? parsed.inspirationCards : [];
  // Strip ONLY the 6 old hardcoded demo cards while keeping all genuine user pins
  const cleanedCards = rawCards
    .filter((c) => c && typeof c.id === 'string' && !LEGACY_STARTER_PIN_IDS.has(c.id))
    .map((c) => ({
      ...c,
      tags: Array.isArray(c.tags) ? c.tags : [],
      favorite: Boolean(c.favorite),
      pinned: Boolean(c.pinned),
      sourceType: c.sourceType ?? 'manual',
      createdAt: c.createdAt ?? new Date().toISOString(),
    }));

  const rawSubjects = Array.isArray(parsed.subjects) ? parsed.subjects : [];
  const normalizedSubjects: StudySubject[] = rawSubjects.map((s) => ({
    id: s.id,
    name: s.name,
    color: s.color || '#FF9FCB',
    notes: s.notes || '',
    totalMinutes: typeof s.totalMinutes === 'number' ? s.totalMinutes : 0,
    sessions: Array.isArray(s.sessions) ? s.sessions : [],
  }));

  const rawProjects = Array.isArray(parsed.projects) ? parsed.projects : [];
  const normalizedProjects: CreativeProject[] = rawProjects.map((p) => {
    const legacy = p as Partial<CreativeProject> & { status?: string };
    const status = normalizeProjectStatus(legacy.status);
    return {
      id: legacy.id || `proj-${Date.now()}`,
      title: legacy.title || 'Untitled Project',
      description: legacy.description || '',
      category: legacy.category || 'Coding',
      deadline: legacy.deadline || '',
      priority: legacy.priority || 'Medium',
      status,
      progress:
        typeof legacy.progress === 'number'
          ? Math.max(0, Math.min(100, legacy.progress))
          : status === 'Completed'
          ? 100
          : status === 'In Progress'
          ? 50
          : 0,
      notes: legacy.notes || '',
    };
  });

  const rawIdeas = Array.isArray(parsed.ideas) ? parsed.ideas : [];
  const normalizedIdeas: CreativeIdea[] = rawIdeas.map((i) => ({
    id: i.id,
    text: i.text,
    tag: i.tag || 'Creative',
    color: i.color || '#FF9FCB',
    createdAt: i.createdAt || new Date().toISOString(),
  }));

  return {
    ...DEFAULT_CREATIVE_STUDIO_STATE,
    ...parsed,
    boardStyle: parsed.boardStyle ?? 'corkboard',
    boards: Array.isArray(parsed.boards) ? parsed.boards : [],
    inspirationCards: cleanedCards,
    artworks: Array.isArray(parsed.artworks) ? parsed.artworks : [],
    journalEntries: Array.isArray(parsed.journalEntries) ? parsed.journalEntries : [],
    memoryBox: Array.isArray(parsed.memoryBox) ? parsed.memoryBox : [],
    weeklyPlan: Array.isArray(parsed.weeklyPlan) ? parsed.weeklyPlan : [],
    tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
    subjects: normalizedSubjects,
    projects: normalizedProjects,
    ideas: normalizedIdeas,
    personalNotes: Array.isArray(parsed.personalNotes) ? parsed.personalNotes : [],
    readingGoals: parsed.readingGoals
      ? {
          dailyPagesGoal: Number(parsed.readingGoals.dailyPagesGoal) || 0,
          weeklyBooksGoal: Number(parsed.readingGoals.weeklyBooksGoal) || 0,
          books: Array.isArray(parsed.readingGoals.books) ? parsed.readingGoals.books : [],
        }
      : DEFAULT_CREATIVE_STUDIO_STATE.readingGoals,
  };
}

export function loadCreativeStudioState(): CreativeStudioState {
  try {
    const rawV2 = window.localStorage.getItem(CREATIVE_STUDIO_STORAGE_KEY);
    if (rawV2) {
      return normalizeCreativeStudioState(JSON.parse(rawV2) as Partial<CreativeStudioState>);
    }
    // Migrate from v1 once (safely stripping only the 6 legacy demo pins)
    const rawV1 = window.localStorage.getItem(LEGACY_CREATIVE_STUDIO_STORAGE_KEY);
    if (rawV1) {
      const migrated = normalizeCreativeStudioState(
        JSON.parse(rawV1) as Partial<CreativeStudioState>
      );
      return migrated;
    }
    return DEFAULT_CREATIVE_STUDIO_STATE;
  } catch {
    return DEFAULT_CREATIVE_STUDIO_STATE;
  }
}

export const ART_PALETTE_COLORS = [
  '#FF6FAD',
  '#FF9FCB',
  '#FFB8D9',
  '#CDBBFF',
  '#9C83F0',
  '#75BDF5',
  '#A8D8FF',
  '#7CE0B8',
  '#58C482',
  '#FFD166',
  '#FF9E64',
  '#E07A5F',
  '#303B60',
  '#FFFFFF',
];

export const JOURNAL_STICKERS = ['🌸', '🎀', '✨', '☕', '📚', '🎨', '💻', '🦋', '🍓', '🌙', '💌', '🪴'];
export const WASHI_TAPE_COLORS = ['#FF9FCB', '#A8D8FF', '#CDBBFF', '#FFD1A9', '#8EEBC6', '#FFD166'];
