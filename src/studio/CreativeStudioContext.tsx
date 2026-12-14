import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  ArtMedium,
  BoardSurfaceStyle,
  CREATIVE_STUDIO_STORAGE_KEY,
  CreativeProject,
  CreativeStudioState,
  InspirationCard,
  JournalEntry,
  MemoryBoxItem,
  MoodboardBoard,
  ProjectStatus,
  StudioArtwork,
  StudioNote,
  StudioReadingBook,
  StudioTask,
  StudySubject,
  WeeklyPlanItem,
  loadCreativeStudioState,
} from './CreativeInventory';
import {
  deleteStudioImageFromIdb,
  generateImageThumbnail,
  loadAllStudioImagesFromIdb,
  loadStudioDataset,
  saveStudioDataset,
  saveStudioImageToIdb,
} from './studioDb';

const RESTYLE_PALETTES: Array<{ accent: string; secondary: string }> = [
  { accent: '#FF9FCB', secondary: '#FFEBF4' },
  { accent: '#A8D8FF', secondary: '#E6F4FF' },
  { accent: '#CDBBFF', secondary: '#F7EFFF' },
  { accent: '#FFD1A9', secondary: '#FFF5EB' },
  { accent: '#8EEBC6', secondary: '#E8FFF5' },
  { accent: '#FFF3B0', secondary: '#FFFBE0' },
];

interface CreativeStudioContextValue {
  studio: CreativeStudioState;
  // Boards & Inspiration Wall
  setBoardStyle: (style: BoardSurfaceStyle) => void;
  createBoard: (name: string, theme?: BoardSurfaceStyle, coverImageUrl?: string) => MoodboardBoard;
  updateBoard: (id: string, patch: Partial<Omit<MoodboardBoard, 'id'>>) => void;
  deleteBoard: (id: string) => void;
  duplicateBoard: (id: string) => MoodboardBoard | null;
  addInspirationCard: (card: Omit<InspirationCard, 'id'>) => Promise<InspirationCard>;
  updateInspirationCard: (id: string, patch: Partial<Omit<InspirationCard, 'id'>>) => void;
  removeInspirationCard: (id: string) => void;
  duplicateInspirationCard: (id: string) => void;
  moveInspirationCard: (id: string, dir: 'left' | 'right') => void;
  reorderInspirationCards: (sourceId: string, targetId: string) => void;
  restyleBoardCards: (boardId?: string | null) => void;
  // Art Studio & Wall Gallery
  saveArtwork: (art: {
    title: string;
    medium: ArtMedium;
    imageDataUrl: string;
    displayOnWall?: boolean;
    savedToPhone?: boolean;
  }) => StudioArtwork;
  toggleArtworkOnWall: (id: string) => void;
  markArtworkSavedToPhone: (id: string) => void;
  deleteArtwork: (id: string) => void;
  // Journal, Scrapbook & Weekly Planner
  addJournalEntry: (entry: Omit<JournalEntry, 'id' | 'updatedAt'>) => void;
  deleteJournalEntry: (id: string) => void;
  addMemoryItem: (item: Omit<MemoryBoxItem, 'id'>) => void;
  deleteMemoryItem: (id: string) => void;
  addWeeklyPlanItem: (day: WeeklyPlanItem['day'], text: string) => void;
  toggleWeeklyPlanItem: (id: string) => void;
  deleteWeeklyPlanItem: (id: string) => void;
  // Productivity Board — Tasks, Subjects, Projects, Ideas, Notes, Reading Goals
  addStudioTask: (task: Omit<StudioTask, 'id' | 'done' | 'createdAt'>) => StudioTask;
  updateStudioTask: (id: string, patch: Partial<Omit<StudioTask, 'id'>>) => void;
  toggleStudioTask: (id: string) => void;
  deleteStudioTask: (id: string) => void;
  addSubject: (name: string, color: string, notes?: string) => void;
  updateSubject: (id: string, patch: Partial<Omit<StudySubject, 'id'>>) => void;
  deleteSubject: (id: string) => void;
  logSubjectStudySession: (subjectId: string, minutes: number) => void;
  addProject: (project: Omit<CreativeProject, 'id'>) => void;
  updateProject: (id: string, patch: Partial<Omit<CreativeProject, 'id'>>) => void;
  cycleProjectStatus: (id: string) => void;
  deleteProject: (id: string) => void;
  addIdea: (text: string, tag: string, color: string) => void;
  updateIdea: (id: string, patch: { text?: string; tag?: string; color?: string }) => void;
  deleteIdea: (id: string) => void;
  addStudioNote: (note: { title: string; body: string; category: string }) => StudioNote;
  updateStudioNote: (id: string, patch: Partial<Omit<StudioNote, 'id' | 'createdAt'>>) => void;
  deleteStudioNote: (id: string) => void;
  togglePinStudioNote: (id: string) => void;
  setStudioReadingGoals: (patch: { dailyPagesGoal?: number; weeklyBooksGoal?: number }) => void;
  addReadingGoalBook: (book: Omit<StudioReadingBook, 'id' | 'updatedAt'>) => void;
  updateReadingGoalBook: (id: string, patch: Partial<Omit<StudioReadingBook, 'id'>>) => void;
  deleteReadingGoalBook: (id: string) => void;
  // Room Micro-Interactions
  organizeStationery: () => void;
  waterWindowPlants: () => void;
}

const CreativeStudioContext = createContext<CreativeStudioContextValue | null>(null);

function stripLargeImagesForLocalStorage(state: CreativeStudioState): CreativeStudioState {
  return {
    ...state,
    inspirationCards: state.inspirationCards.map((c) =>
      c.imageId
        ? { ...c, imageDataUrl: c.thumbnailUrl || undefined }
        : c
    ),
  };
}

export const CreativeStudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [studio, setStudio] = useState<CreativeStudioState>(() => loadCreativeStudioState());
  const hydratedRef = useRef(false);

  // Hydrate full-res uploaded images & datasets from IndexedDB on mount
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [savedDataset, imageMap] = await Promise.all([
          loadStudioDataset<Partial<CreativeStudioState>>('studio-state'),
          loadAllStudioImagesFromIdb(),
        ]);
        if (!active) return;
        setStudio((prev) => {
          const mergedCards = (
            savedDataset && Array.isArray(savedDataset.inspirationCards) && prev.inspirationCards.length === 0
              ? savedDataset.inspirationCards
              : prev.inspirationCards
          ).map((card) => {
            if (card.imageId && imageMap[card.imageId]) {
              const imgRec = imageMap[card.imageId];
              return {
                ...card,
                imageDataUrl: imgRec.dataUrl,
                thumbnailUrl: imgRec.thumbDataUrl,
              };
            }
            return card;
          });
          return {
            ...prev,
            inspirationCards: mergedCards,
          };
        });
      } catch {
        // Fallback silently to localStorage state
      } finally {
        hydratedRef.current = true;
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Persist compact mirror to localStorage + full dataset to IndexedDB
  useEffect(() => {
    try {
      const compact = stripLargeImagesForLocalStorage(studio);
      window.localStorage.setItem(CREATIVE_STUDIO_STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // ignore localStorage quota errors; IndexedDB stores full dataset
    }
    if (hydratedRef.current) {
      void saveStudioDataset('studio-state', stripLargeImagesForLocalStorage(studio));
    }
  }, [studio]);

  const setBoardStyle = useCallback((boardStyle: BoardSurfaceStyle) => {
    setStudio((prev) => ({ ...prev, boardStyle }));
  }, []);

  const createBoard = useCallback(
    (name: string, theme: BoardSurfaceStyle = 'pastel-magnetic', coverImageUrl?: string) => {
      const created: MoodboardBoard = {
        id: `board-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        name: name.trim() || 'Untitled Board',
        theme,
        coverImageUrl,
        createdAt: new Date().toISOString(),
      };
      setStudio((prev) => ({ ...prev, boards: [created, ...prev.boards] }));
      return created;
    },
    []
  );

  const updateBoard = useCallback((id: string, patch: Partial<Omit<MoodboardBoard, 'id'>>) => {
    setStudio((prev) => ({
      ...prev,
      boards: prev.boards.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
  }, []);

  const deleteBoard = useCallback((id: string) => {
    setStudio((prev) => ({
      ...prev,
      boards: prev.boards.filter((b) => b.id !== id),
      inspirationCards: prev.inspirationCards.map((c) =>
        c.boardId === id ? { ...c, boardId: undefined } : c
      ),
    }));
  }, []);

  const duplicateBoard = useCallback((id: string): MoodboardBoard | null => {
    let created: MoodboardBoard | null = null;
    setStudio((prev) => {
      const orig = prev.boards.find((b) => b.id === id);
      if (!orig) return prev;
      const newBoardId = `board-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      created = {
        ...orig,
        id: newBoardId,
        name: `${orig.name} (Copy)`,
        createdAt: new Date().toISOString(),
      };
      const copiedCards = prev.inspirationCards
        .filter((c) => c.boardId === id)
        .map((c, idx) => ({
          ...c,
          id: `insp-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
          boardId: newBoardId,
          createdAt: new Date().toISOString(),
        }));
      return {
        ...prev,
        boards: [created, ...prev.boards],
        inspirationCards: [...copiedCards, ...prev.inspirationCards],
      };
    });
    return created;
  }, []);

  const addInspirationCard = useCallback(
    async (card: Omit<InspirationCard, 'id'>): Promise<InspirationCard> => {
      const id = `insp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      let imageId = card.imageId;
      let thumbnailUrl = card.thumbnailUrl;

      if (card.imageDataUrl && card.imageDataUrl.startsWith('data:image/')) {
        imageId = imageId || `img-${id}`;
        try {
          thumbnailUrl = await generateImageThumbnail(card.imageDataUrl, 360);
          const mimeMatch = card.imageDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);/);
          await saveStudioImageToIdb({
            id: imageId,
            dataUrl: card.imageDataUrl,
            thumbDataUrl: thumbnailUrl,
            mimeType: mimeMatch?.[1] ?? 'image/jpeg',
            sizeBytes: Math.round((card.imageDataUrl.length * 3) / 4),
            createdAt: Date.now(),
          });
        } catch {
          // Keep inline dataUrl fallback
        }
      }

      const created: InspirationCard = {
        ...card,
        id,
        imageId,
        thumbnailUrl,
        tags: card.tags ?? [],
        favorite: card.favorite ?? false,
        pinned: card.pinned ?? false,
        sourceType: card.sourceType ?? 'manual',
        createdAt: card.createdAt ?? new Date().toISOString(),
      };

      setStudio((prev) => ({
        ...prev,
        inspirationCards: [created, ...prev.inspirationCards],
      }));
      return created;
    },
    []
  );

  const updateInspirationCard = useCallback(
    (id: string, patch: Partial<Omit<InspirationCard, 'id'>>) => {
      setStudio((prev) => ({
        ...prev,
        inspirationCards: prev.inspirationCards.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      }));
    },
    []
  );

  const removeInspirationCard = useCallback((id: string) => {
    setStudio((prev) => {
      const target = prev.inspirationCards.find((c) => c.id === id);
      if (target?.imageId) {
        const stillUsed = prev.inspirationCards.some(
          (c) => c.id !== id && c.imageId === target.imageId
        );
        if (!stillUsed) {
          void deleteStudioImageFromIdb(target.imageId);
        }
      }
      return {
        ...prev,
        inspirationCards: prev.inspirationCards.filter((c) => c.id !== id),
      };
    });
  }, []);

  const duplicateInspirationCard = useCallback((id: string) => {
    setStudio((prev) => {
      const orig = prev.inspirationCards.find((c) => c.id === id);
      if (!orig) return prev;
      const copy: InspirationCard = {
        ...orig,
        id: `insp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        title: `${orig.title} (Copy)`,
        createdAt: new Date().toISOString(),
      };
      const idx = prev.inspirationCards.findIndex((c) => c.id === id);
      const next = [...prev.inspirationCards];
      next.splice(idx + 1, 0, copy);
      return { ...prev, inspirationCards: next };
    });
  }, []);

  const moveInspirationCard = useCallback((id: string, dir: 'left' | 'right') => {
    setStudio((prev) => {
      const idx = prev.inspirationCards.findIndex((c) => c.id === id);
      if (idx === -1) return prev;
      const target = dir === 'left' ? idx - 1 : idx + 1;
      if (target < 0 || target >= prev.inspirationCards.length) return prev;
      const copy = [...prev.inspirationCards];
      const [moved] = copy.splice(idx, 1);
      copy.splice(target, 0, moved);
      return { ...prev, inspirationCards: copy };
    });
  }, []);

  const reorderInspirationCards = useCallback((sourceId: string, targetId: string) => {
    if (sourceId === targetId) return;
    setStudio((prev) => {
      const sourceIdx = prev.inspirationCards.findIndex((c) => c.id === sourceId);
      const targetIdx = prev.inspirationCards.findIndex((c) => c.id === targetId);
      if (sourceIdx === -1 || targetIdx === -1) return prev;
      const copy = [...prev.inspirationCards];
      const [moved] = copy.splice(sourceIdx, 1);
      copy.splice(targetIdx, 0, moved);
      return { ...prev, inspirationCards: copy };
    });
  }, []);

  const restyleBoardCards = useCallback((boardId?: string | null) => {
    setStudio((prev) => {
      const shift = Math.floor(Math.random() * (RESTYLE_PALETTES.length - 1)) + 1;
      return {
        ...prev,
        inspirationCards: prev.inspirationCards.map((card, i) => {
          if (boardId && card.boardId !== boardId) return card;
          const nextTheme = RESTYLE_PALETTES[(i + shift) % RESTYLE_PALETTES.length];
          return {
            ...card,
            accentColor: nextTheme.accent,
            secondaryColor: nextTheme.secondary,
          };
        }),
      };
    });
  }, []);

  const saveArtwork = useCallback(
    (art: {
      title: string;
      medium: ArtMedium;
      imageDataUrl: string;
      displayOnWall?: boolean;
      savedToPhone?: boolean;
    }): StudioArtwork => {
      const created: StudioArtwork = {
        id: `art-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        title: art.title.trim() || 'Untitled Studio Art',
        medium: art.medium,
        imageDataUrl: art.imageDataUrl,
        createdAt: new Date().toLocaleDateString([], { month: 'short', day: 'numeric' }),
        displayOnWall: art.displayOnWall ?? true,
        savedToPhone: art.savedToPhone ?? false,
      };
      setStudio((prev) => ({
        ...prev,
        artworks: [created, ...prev.artworks].slice(0, 18),
      }));
      return created;
    },
    []
  );

  const toggleArtworkOnWall = useCallback((id: string) => {
    setStudio((prev) => ({
      ...prev,
      artworks: prev.artworks.map((a) =>
        a.id === id ? { ...a, displayOnWall: !a.displayOnWall } : a
      ),
    }));
  }, []);

  const markArtworkSavedToPhone = useCallback((id: string) => {
    setStudio((prev) => ({
      ...prev,
      artworks: prev.artworks.map((a) => (a.id === id ? { ...a, savedToPhone: true } : a)),
    }));
  }, []);

  const deleteArtwork = useCallback((id: string) => {
    setStudio((prev) => ({
      ...prev,
      artworks: prev.artworks.filter((a) => a.id !== id),
    }));
  }, []);

  const addJournalEntry = useCallback((entry: Omit<JournalEntry, 'id' | 'updatedAt'>) => {
    const created: JournalEntry = {
      ...entry,
      id: `jrnl-${Date.now()}`,
      updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setStudio((prev) => ({
      ...prev,
      journalEntries: [created, ...prev.journalEntries].slice(0, 50),
    }));
  }, []);

  const deleteJournalEntry = useCallback((id: string) => {
    setStudio((prev) => ({
      ...prev,
      journalEntries: prev.journalEntries.filter((e) => e.id !== id),
    }));
  }, []);

  const addMemoryItem = useCallback((item: Omit<MemoryBoxItem, 'id'>) => {
    setStudio((prev) => ({
      ...prev,
      memoryBox: [{ ...item, id: `mem-${Date.now()}` }, ...prev.memoryBox].slice(0, 40),
    }));
  }, []);

  const deleteMemoryItem = useCallback((id: string) => {
    setStudio((prev) => ({
      ...prev,
      memoryBox: prev.memoryBox.filter((m) => m.id !== id),
    }));
  }, []);

  const addWeeklyPlanItem = useCallback((day: WeeklyPlanItem['day'], text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setStudio((prev) => ({
      ...prev,
      weeklyPlan: [
        ...prev.weeklyPlan,
        { id: `wp-${Date.now()}`, day, text: trimmed, done: false },
      ],
    }));
  }, []);

  const toggleWeeklyPlanItem = useCallback((id: string) => {
    setStudio((prev) => ({
      ...prev,
      weeklyPlan: prev.weeklyPlan.map((w) => (w.id === id ? { ...w, done: !w.done } : w)),
    }));
  }, []);

  const deleteWeeklyPlanItem = useCallback((id: string) => {
    setStudio((prev) => ({
      ...prev,
      weeklyPlan: prev.weeklyPlan.filter((w) => w.id !== id),
    }));
  }, []);

  // ===== PRODUCTIVITY BOARD ACTIONS =====
  const addStudioTask = useCallback(
    (task: Omit<StudioTask, 'id' | 'done' | 'createdAt'>): StudioTask => {
      const created: StudioTask = {
        ...task,
        id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        title: task.title.trim(),
        done: false,
        createdAt: new Date().toISOString(),
      };
      setStudio((prev) => ({
        ...prev,
        tasks: [created, ...prev.tasks],
      }));
      return created;
    },
    []
  );

  const updateStudioTask = useCallback((id: string, patch: Partial<Omit<StudioTask, 'id'>>) => {
    setStudio((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  }, []);

  const toggleStudioTask = useCallback((id: string) => {
    setStudio((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    }));
  }, []);

  const deleteStudioTask = useCallback((id: string) => {
    setStudio((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  }, []);

  const addSubject = useCallback((name: string, color: string, notes = '') => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setStudio((prev) => ({
      ...prev,
      subjects: [
        ...prev.subjects,
        {
          id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 4)}`,
          name: trimmed,
          color,
          notes,
          totalMinutes: 0,
          sessions: [],
        },
      ],
    }));
  }, []);

  const updateSubject = useCallback((id: string, patch: Partial<Omit<StudySubject, 'id'>>) => {
    setStudio((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  }, []);

  const deleteSubject = useCallback((id: string) => {
    setStudio((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((s) => s.id !== id),
    }));
  }, []);

  const logSubjectStudySession = useCallback((subjectId: string, minutes: number) => {
    const mins = Math.max(1, Math.round(minutes));
    setStudio((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) =>
        s.id === subjectId
          ? {
              ...s,
              totalMinutes: s.totalMinutes + mins,
              sessions: [
                { id: `sess-${Date.now()}`, dateISO: new Date().toISOString(), minutes: mins },
                ...s.sessions,
              ].slice(0, 60),
            }
          : s
      ),
    }));
  }, []);

  const addProject = useCallback((project: Omit<CreativeProject, 'id'>) => {
    if (!project.title.trim()) return;
    setStudio((prev) => ({
      ...prev,
      projects: [
        {
          ...project,
          id: `proj-${Date.now()}-${Math.random().toString(36).slice(2, 4)}`,
          title: project.title.trim(),
        },
        ...prev.projects,
      ],
    }));
  }, []);

  const updateProject = useCallback((id: string, patch: Partial<Omit<CreativeProject, 'id'>>) => {
    setStudio((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }, []);

  const cycleProjectStatus = useCallback((id: string) => {
    const order: ProjectStatus[] = ['Not Started', 'In Progress', 'Completed'];
    setStudio((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== id) return p;
        const nextStatus = order[(order.indexOf(p.status) + 1) % order.length];
        const nextProgress =
          nextStatus === 'Completed' ? 100 : nextStatus === 'Not Started' ? 0 : Math.max(25, p.progress);
        return { ...p, status: nextStatus, progress: nextProgress };
      }),
    }));
  }, []);

  const deleteProject = useCallback((id: string) => {
    setStudio((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
  }, []);

  const addIdea = useCallback((text: string, tag: string, color: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setStudio((prev) => ({
      ...prev,
      ideas: [
        {
          id: `idea-${Date.now()}-${Math.random().toString(36).slice(2, 4)}`,
          text: trimmed,
          tag: tag || 'Creative',
          color,
          createdAt: new Date().toISOString(),
        },
        ...prev.ideas,
      ],
    }));
  }, []);

  const updateIdea = useCallback(
    (id: string, patch: { text?: string; tag?: string; color?: string }) => {
      setStudio((prev) => ({
        ...prev,
        ideas: prev.ideas.map((i) => (i.id === id ? { ...i, ...patch } : i)),
      }));
    },
    []
  );

  const deleteIdea = useCallback((id: string) => {
    setStudio((prev) => ({
      ...prev,
      ideas: prev.ideas.filter((i) => i.id !== id),
    }));
  }, []);

  const addStudioNote = useCallback(
    (note: { title: string; body: string; category: string }): StudioNote => {
      const now = new Date().toISOString();
      const created: StudioNote = {
        id: `snote-${Date.now()}-${Math.random().toString(36).slice(2, 4)}`,
        title: note.title.trim() || 'Untitled Note',
        body: note.body,
        category: note.category || 'Study',
        pinned: false,
        createdAt: now,
        updatedAt: now,
      };
      setStudio((prev) => ({
        ...prev,
        personalNotes: [created, ...prev.personalNotes],
      }));
      return created;
    },
    []
  );

  const updateStudioNote = useCallback(
    (id: string, patch: Partial<Omit<StudioNote, 'id' | 'createdAt'>>) => {
      setStudio((prev) => ({
        ...prev,
        personalNotes: prev.personalNotes.map((n) =>
          n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n
        ),
      }));
    },
    []
  );

  const deleteStudioNote = useCallback((id: string) => {
    setStudio((prev) => ({
      ...prev,
      personalNotes: prev.personalNotes.filter((n) => n.id !== id),
    }));
  }, []);

  const togglePinStudioNote = useCallback((id: string) => {
    setStudio((prev) => ({
      ...prev,
      personalNotes: prev.personalNotes.map((n) =>
        n.id === id ? { ...n, pinned: !n.pinned } : n
      ),
    }));
  }, []);

  const setStudioReadingGoals = useCallback(
    (patch: { dailyPagesGoal?: number; weeklyBooksGoal?: number }) => {
      setStudio((prev) => ({
        ...prev,
        readingGoals: {
          ...prev.readingGoals,
          dailyPagesGoal:
            patch.dailyPagesGoal !== undefined
              ? Math.max(0, patch.dailyPagesGoal)
              : prev.readingGoals.dailyPagesGoal,
          weeklyBooksGoal:
            patch.weeklyBooksGoal !== undefined
              ? Math.max(0, patch.weeklyBooksGoal)
              : prev.readingGoals.weeklyBooksGoal,
        },
      }));
    },
    []
  );

  const addReadingGoalBook = useCallback((book: Omit<StudioReadingBook, 'id' | 'updatedAt'>) => {
    if (!book.title.trim()) return;
    const created: StudioReadingBook = {
      ...book,
      id: `rbook-${Date.now()}-${Math.random().toString(36).slice(2, 4)}`,
      title: book.title.trim(),
      author: book.author.trim() || 'Unknown Author',
      totalPages: Math.max(1, book.totalPages || 100),
      pagesRead: Math.max(0, Math.min(book.pagesRead || 0, Math.max(1, book.totalPages || 100))),
      updatedAt: new Date().toISOString(),
    };
    setStudio((prev) => ({
      ...prev,
      readingGoals: {
        ...prev.readingGoals,
        books: [created, ...prev.readingGoals.books],
      },
    }));
  }, []);

  const updateReadingGoalBook = useCallback(
    (id: string, patch: Partial<Omit<StudioReadingBook, 'id'>>) => {
      setStudio((prev) => ({
        ...prev,
        readingGoals: {
          ...prev.readingGoals,
          books: prev.readingGoals.books.map((b) => {
            if (b.id !== id) return b;
            const total = patch.totalPages !== undefined ? Math.max(1, patch.totalPages) : b.totalPages;
            const read =
              patch.pagesRead !== undefined
                ? Math.max(0, Math.min(total, patch.pagesRead))
                : Math.min(total, b.pagesRead);
            const autoStatus =
              patch.status ??
              (read >= total ? 'Completed' : read > 0 ? 'Currently Reading' : b.status);
            return {
              ...b,
              ...patch,
              totalPages: total,
              pagesRead: read,
              status: autoStatus,
              updatedAt: new Date().toISOString(),
            };
          }),
        },
      }));
    },
    []
  );

  const deleteReadingGoalBook = useCallback((id: string) => {
    setStudio((prev) => ({
      ...prev,
      readingGoals: {
        ...prev.readingGoals,
        books: prev.readingGoals.books.filter((b) => b.id !== id),
      },
    }));
  }, []);

  const organizeStationery = useCallback(() => {
    setStudio((prev) => ({
      ...prev,
      stationeryOrganizedAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    }));
  }, []);

  const waterWindowPlants = useCallback(() => {
    setStudio((prev) => ({
      ...prev,
      windowPlantsWateredCount: prev.windowPlantsWateredCount + 1,
    }));
  }, []);

  return (
    <CreativeStudioContext.Provider
      value={{
        studio,
        setBoardStyle,
        createBoard,
        updateBoard,
        deleteBoard,
        duplicateBoard,
        addInspirationCard,
        updateInspirationCard,
        removeInspirationCard,
        duplicateInspirationCard,
        moveInspirationCard,
        reorderInspirationCards,
        restyleBoardCards,
        saveArtwork,
        toggleArtworkOnWall,
        markArtworkSavedToPhone,
        deleteArtwork,
        addJournalEntry,
        deleteJournalEntry,
        addMemoryItem,
        deleteMemoryItem,
        addWeeklyPlanItem,
        toggleWeeklyPlanItem,
        deleteWeeklyPlanItem,
        addStudioTask,
        updateStudioTask,
        toggleStudioTask,
        deleteStudioTask,
        addSubject,
        updateSubject,
        deleteSubject,
        logSubjectStudySession,
        addProject,
        updateProject,
        cycleProjectStatus,
        deleteProject,
        addIdea,
        updateIdea,
        deleteIdea,
        addStudioNote,
        updateStudioNote,
        deleteStudioNote,
        togglePinStudioNote,
        setStudioReadingGoals,
        addReadingGoalBook,
        updateReadingGoalBook,
        deleteReadingGoalBook,
        organizeStationery,
        waterWindowPlants,
      }}
    >
      {children}
    </CreativeStudioContext.Provider>
  );
};

export function useCreativeStudio() {
  const ctx = useContext(CreativeStudioContext);
  if (!ctx) throw new Error('useCreativeStudio must be used within CreativeStudioProvider');
  return ctx;
}
