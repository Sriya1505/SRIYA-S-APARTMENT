import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { BOOK_CATALOG, getLibraryBook } from './BookCatalog';
import {
  BookBookmark,
  BookUserProgress,
  EMPTY_BOOK_PROGRESS,
  LibraryShelfId,
  ReadingSessionLog,
  ReadingStatus,
} from './ReadingProgress';

export const LIBRARY_STORAGE_KEY = 'sriyas-world-library-v1';

export interface LibraryRoomStyle {
  bookshelfColor: string;
  shelfArrangement: 'classic-wood' | 'pastel-cream' | 'blush-boutique' | 'midnight-luxe';
  chairColor: string;
  deskColor: string;
  lampColor: string;
  rugColor: string;
  cushionsColor: string;
  posterTheme: 'bookish-quotes' | 'pastel-botanical' | 'starry-night';
  fairyLightsOn: boolean;
  plantsVisible: boolean;
  displayStandVisible: boolean;
}

export interface LibraryCollectionRecord {
  id: string;
  bookId: string;
  title: string;
  addedAt: string;
}

interface PersistedLibraryState {
  ownedBookIds: string[];
  wishlistBookIds: string[];
  favoriteBookIds: string[];
  recentlyAddedIds: string[];
  progressByBook: Record<string, BookUserProgress>;
  sessions: ReadingSessionLog[];
  readingGoal: number;
  carriedBookId: string | null;
  placedBooks: {
    bedroomBedside: string | null;
    studyDesk: string | null;
  };
  libraryStyle: LibraryRoomStyle;
  collectionHistory: LibraryCollectionRecord[];
}

const DEFAULT_LIBRARY_STYLE: LibraryRoomStyle = {
  bookshelfColor: '#D9A782',
  shelfArrangement: 'classic-wood',
  chairColor: '#FF9FCB',
  deskColor: '#FFF8F5',
  lampColor: '#FF9FCB',
  rugColor: '#CDBBFF',
  cushionsColor: '#A8D8FF',
  posterTheme: 'bookish-quotes',
  fairyLightsOn: true,
  plantsVisible: true,
  displayStandVisible: true,
};

const STARTER_OWNED_IDS = BOOK_CATALOG.filter((b) => b.starterOwned).map((b) => b.id);

// Starts with ZERO completed books, ZERO reading progress, ZERO fake streaks!
const DEFAULT_LIBRARY_STATE: PersistedLibraryState = {
  ownedBookIds: STARTER_OWNED_IDS,
  wishlistBookIds: [],
  favoriteBookIds: [],
  recentlyAddedIds: [],
  progressByBook: {},
  sessions: [],
  readingGoal: 12,
  carriedBookId: null,
  placedBooks: {
    bedroomBedside: null,
    studyDesk: null,
  },
  libraryStyle: DEFAULT_LIBRARY_STYLE,
  collectionHistory: [],
};

function loadLibraryState(): PersistedLibraryState {
  try {
    const raw = window.localStorage.getItem(LIBRARY_STORAGE_KEY);
    if (!raw) return DEFAULT_LIBRARY_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedLibraryState>;
    const csStarterIds = BOOK_CATALOG.filter(
      (b) => b.authorGroup === 'computer-science' && b.starterOwned
    ).map((b) => b.id);
    const mergedOwned = Array.isArray(parsed.ownedBookIds)
      ? Array.from(new Set([...parsed.ownedBookIds, ...csStarterIds]))
      : STARTER_OWNED_IDS;
    return {
      ...DEFAULT_LIBRARY_STATE,
      ...parsed,
      ownedBookIds: mergedOwned,
      wishlistBookIds: Array.isArray(parsed.wishlistBookIds) ? parsed.wishlistBookIds : [],
      favoriteBookIds: Array.isArray(parsed.favoriteBookIds) ? parsed.favoriteBookIds : [],
      recentlyAddedIds: Array.isArray(parsed.recentlyAddedIds) ? parsed.recentlyAddedIds : [],
      progressByBook: parsed.progressByBook ?? {},
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      placedBooks: {
        ...DEFAULT_LIBRARY_STATE.placedBooks,
        ...(parsed.placedBooks ?? {}),
      },
      libraryStyle: {
        ...DEFAULT_LIBRARY_STYLE,
        ...(parsed.libraryStyle ?? {}),
      },
      collectionHistory: Array.isArray(parsed.collectionHistory) ? parsed.collectionHistory : [],
    };
  } catch {
    return DEFAULT_LIBRARY_STATE;
  }
}

interface LibraryContextValue {
  ownedBookIds: string[];
  wishlistBookIds: string[];
  favoriteBookIds: string[];
  recentlyAddedIds: string[];
  progressByBook: Record<string, BookUserProgress>;
  sessions: ReadingSessionLog[];
  readingGoal: number;
  carriedBookId: string | null;
  placedBooks: { bedroomBedside: string | null; studyDesk: string | null };
  libraryStyle: LibraryRoomStyle;
  collectionHistory: LibraryCollectionRecord[];
  activeShelfShortcut: LibraryShelfId;
  setActiveShelfShortcut: (shelf: LibraryShelfId) => void;
  activeBookId: string | null;
  setActiveBookId: (id: string | null) => void;
  readerOpenForBookId: string | null;
  setReaderOpenForBookId: (id: string | null) => void;
  getBookProgress: (bookId: string) => BookUserProgress;
  setBookStatus: (bookId: string, status: ReadingStatus) => void;
  setBookPage: (bookId: string, page: number) => void;
  addBookmark: (bookId: string, page: number, label: string) => void;
  removeBookmark: (bookId: string, bookmarkId: string) => void;
  setBookNotes: (bookId: string, notes: string) => void;
  addFavoriteQuote: (bookId: string, quote: string) => void;
  removeFavoriteQuote: (bookId: string, idx: number) => void;
  moveBookToShelf: (bookId: string, shelf: LibraryShelfId) => void;
  toggleFavorite: (bookId: string) => void;
  toggleWishlist: (bookId: string) => void;
  logReadingSession: (bookId: string, minutes: number, pagesRead: number) => void;
  setReadingGoal: (goal: number) => void;
  addBookToLibrary: (bookId: string) => { ok: boolean; message: string };
  pickUpBookToCarry: (bookId: string) => void;
  returnCarriedBookToShelf: () => void;
  placeCarriedBookAt: (spot: 'bedroomBedside' | 'studyDesk') => boolean;
  pickUpPlacedBook: (spot: 'bedroomBedside' | 'studyDesk') => string | null;
  updateLibraryStyle: (patch: Partial<LibraryRoomStyle>) => void;
}

const LibraryContext = createContext<LibraryContextValue | null>(null);

export const LibraryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedLibraryState>(() => loadLibraryState());
  const [activeShelfShortcut, setActiveShelfShortcut] = useState<LibraryShelfId>('rina-kent');
  const [activeBookId, setActiveBookId] = useState<string | null>(null);
  const [readerOpenForBookId, setReaderOpenForBookId] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  const getBookProgress = useCallback(
    (bookId: string): BookUserProgress => state.progressByBook[bookId] ?? EMPTY_BOOK_PROGRESS,
    [state.progressByBook]
  );

  const patchBookProgress = useCallback(
    (bookId: string, updater: (prev: BookUserProgress) => BookUserProgress) => {
      setState((prev) => {
        const cur = prev.progressByBook[bookId] ?? EMPTY_BOOK_PROGRESS;
        return {
          ...prev,
          progressByBook: {
            ...prev.progressByBook,
            [bookId]: { ...updater(cur), updatedAt: Date.now() },
          },
        };
      });
    },
    []
  );

  const setBookStatus = useCallback(
    (bookId: string, status: ReadingStatus) => {
      const book = getLibraryBook(bookId);
      const todayISO = new Date().toISOString().slice(0, 10);
      patchBookProgress(bookId, (cur) => ({
        ...cur,
        status,
        currentPage:
          status === 'finished' && book
            ? book.pageCount
            : status === 'unread'
            ? 0
            : cur.currentPage,
        startedAt: status === 'currently-reading' && !cur.startedAt ? todayISO : cur.startedAt,
        finishedAt: status === 'finished' ? todayISO : cur.finishedAt,
      }));
    },
    [patchBookProgress]
  );

  const setBookPage = useCallback(
    (bookId: string, page: number) => {
      const book = getLibraryBook(bookId);
      const maxP = book?.pageCount ?? 500;
      const clamped = Math.max(0, Math.min(maxP, Math.round(page)));
      const todayISO = new Date().toISOString().slice(0, 10);
      patchBookProgress(bookId, (cur) => ({
        ...cur,
        currentPage: clamped,
        status:
          clamped >= maxP
            ? 'finished'
            : clamped > 0 && cur.status === 'unread'
            ? 'currently-reading'
            : cur.status,
        startedAt: clamped > 0 && !cur.startedAt ? todayISO : cur.startedAt,
        finishedAt: clamped >= maxP ? todayISO : cur.finishedAt,
      }));
    },
    [patchBookProgress]
  );

  const addBookmark = useCallback(
    (bookId: string, page: number, label: string) => {
      const bm: BookBookmark = {
        id: `bm-${Date.now()}`,
        page: Math.max(1, Math.round(page)),
        label: label.trim() || `Page ${Math.max(1, Math.round(page))}`,
        createdAt: new Date().toLocaleDateString(),
      };
      patchBookProgress(bookId, (cur) => ({
        ...cur,
        bookmarks: [bm, ...cur.bookmarks],
      }));
    },
    [patchBookProgress]
  );

  const removeBookmark = useCallback(
    (bookId: string, bookmarkId: string) => {
      patchBookProgress(bookId, (cur) => ({
        ...cur,
        bookmarks: cur.bookmarks.filter((b) => b.id !== bookmarkId),
      }));
    },
    [patchBookProgress]
  );

  const setBookNotes = useCallback(
    (bookId: string, notes: string) => {
      patchBookProgress(bookId, (cur) => ({ ...cur, notes }));
    },
    [patchBookProgress]
  );

  const addFavoriteQuote = useCallback(
    (bookId: string, quote: string) => {
      const clean = quote.trim();
      if (!clean) return;
      patchBookProgress(bookId, (cur) => ({
        ...cur,
        favoriteQuotes: [clean, ...cur.favoriteQuotes],
      }));
    },
    [patchBookProgress]
  );

  const removeFavoriteQuote = useCallback(
    (bookId: string, idx: number) => {
      patchBookProgress(bookId, (cur) => ({
        ...cur,
        favoriteQuotes: cur.favoriteQuotes.filter((_, i) => i !== idx),
      }));
    },
    [patchBookProgress]
  );

  const toggleFavorite = useCallback((bookId: string) => {
    setState((prev) => {
      const exists = prev.favoriteBookIds.includes(bookId);
      return {
        ...prev,
        favoriteBookIds: exists
          ? prev.favoriteBookIds.filter((id) => id !== bookId)
          : [bookId, ...prev.favoriteBookIds],
      };
    });
  }, []);

  const toggleWishlist = useCallback((bookId: string) => {
    setState((prev) => {
      const exists = prev.wishlistBookIds.includes(bookId);
      return {
        ...prev,
        wishlistBookIds: exists
          ? prev.wishlistBookIds.filter((id) => id !== bookId)
          : [bookId, ...prev.wishlistBookIds],
      };
    });
  }, []);

  const moveBookToShelf = useCallback(
    (bookId: string, shelf: LibraryShelfId) => {
      if (shelf === 'currently-reading') {
        setBookStatus(bookId, 'currently-reading');
        return;
      }
      if (shelf === 'finished') {
        setBookStatus(bookId, 'finished');
        return;
      }
      if (shelf === 'want-to-read') {
        setBookStatus(bookId, 'want-to-read');
        return;
      }
      if (shelf === 'favorites') {
        setState((prev) => ({
          ...prev,
          favoriteBookIds: prev.favoriteBookIds.includes(bookId)
            ? prev.favoriteBookIds
            : [bookId, ...prev.favoriteBookIds],
        }));
        return;
      }
      patchBookProgress(bookId, (cur) => ({ ...cur, customShelf: shelf }));
    },
    [patchBookProgress, setBookStatus]
  );

  const logReadingSession = useCallback((bookId: string, minutes: number, pagesRead: number) => {
    if (minutes <= 0 && pagesRead <= 0) return;
    const now = new Date();
    const dateISO = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;
    const entry: ReadingSessionLog = {
      id: `rs-${Date.now()}`,
      bookId,
      dateISO,
      minutes: Math.max(1, Math.round(minutes)),
      pagesRead: Math.max(0, Math.round(pagesRead)),
    };
    setState((prev) => ({
      ...prev,
      sessions: [entry, ...prev.sessions.slice(0, 99)],
    }));
  }, []);

  const setReadingGoal = useCallback((goal: number) => {
    setState((prev) => ({ ...prev, readingGoal: Math.max(1, Math.min(200, Math.round(goal))) }));
  }, []);

  const addBookToLibrary = useCallback(
    (bookId: string): { ok: boolean; message: string } => {
      const book = getLibraryBook(bookId);
      if (!book) return { ok: false, message: 'Book not found in catalog.' };
      if (state.ownedBookIds.includes(bookId)) {
        return { ok: false, message: `${book.title} is already in Sriya's Personal Library!` };
      }

      const rec: LibraryCollectionRecord = {
        id: `lc-${Date.now()}`,
        bookId: book.id,
        title: book.title,
        addedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setState((prev) => ({
        ...prev,
        ownedBookIds: [...prev.ownedBookIds, bookId],
        recentlyAddedIds: [bookId, ...prev.recentlyAddedIds.filter((id) => id !== bookId)].slice(0, 20),
        wishlistBookIds: prev.wishlistBookIds.filter((id) => id !== bookId),
        collectionHistory: [rec, ...prev.collectionHistory.slice(0, 39)],
      }));

      return { ok: true, message: `Added "${book.title}" to Sriya's Personal Library ♡ 📚` };
    },
    [state.ownedBookIds]
  );

  const pickUpBookToCarry = useCallback((bookId: string) => {
    setState((prev) => ({ ...prev, carriedBookId: bookId }));
  }, []);

  const returnCarriedBookToShelf = useCallback(() => {
    setState((prev) => ({ ...prev, carriedBookId: null }));
  }, []);

  const placeCarriedBookAt = useCallback(
    (spot: 'bedroomBedside' | 'studyDesk'): boolean => {
      if (!state.carriedBookId) return false;
      const bookId = state.carriedBookId;
      setState((prev) => ({
        ...prev,
        carriedBookId: null,
        placedBooks: {
          ...prev.placedBooks,
          [spot]: bookId,
        },
      }));
      return true;
    },
    [state.carriedBookId]
  );

  const pickUpPlacedBook = useCallback(
    (spot: 'bedroomBedside' | 'studyDesk'): string | null => {
      const bookId = state.placedBooks[spot];
      if (!bookId) return null;
      setState((prev) => ({
        ...prev,
        carriedBookId: bookId,
        placedBooks: {
          ...prev.placedBooks,
          [spot]: null,
        },
      }));
      return bookId;
    },
    [state.placedBooks]
  );

  const updateLibraryStyle = useCallback((patch: Partial<LibraryRoomStyle>) => {
    setState((prev) => ({
      ...prev,
      libraryStyle: { ...prev.libraryStyle, ...patch },
    }));
  }, []);

  return (
    <LibraryContext.Provider
      value={{
        ownedBookIds: state.ownedBookIds,
        wishlistBookIds: state.wishlistBookIds,
        favoriteBookIds: state.favoriteBookIds,
        recentlyAddedIds: state.recentlyAddedIds,
        progressByBook: state.progressByBook,
        sessions: state.sessions,
        readingGoal: state.readingGoal,
        carriedBookId: state.carriedBookId,
        placedBooks: state.placedBooks,
        libraryStyle: state.libraryStyle,
        collectionHistory: state.collectionHistory,
        activeShelfShortcut,
        setActiveShelfShortcut,
        activeBookId,
        setActiveBookId,
        readerOpenForBookId,
        setReaderOpenForBookId,
        getBookProgress,
        setBookStatus,
        setBookPage,
        addBookmark,
        removeBookmark,
        setBookNotes,
        addFavoriteQuote,
        removeFavoriteQuote,
        moveBookToShelf,
        toggleFavorite,
        toggleWishlist,
        logReadingSession,
        setReadingGoal,
        addBookToLibrary,
        pickUpBookToCarry,
        returnCarriedBookToShelf,
        placeCarriedBookAt,
        pickUpPlacedBook,
        updateLibraryStyle,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
};

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error('useLibrary must be used within LibraryProvider');
  return ctx;
}
