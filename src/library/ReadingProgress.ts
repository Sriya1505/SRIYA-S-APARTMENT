import { BOOK_CATALOG, LibraryBook } from './BookCatalog';

export type ReadingStatus = 'unread' | 'want-to-read' | 'currently-reading' | 'finished';

export type LibraryShelfId =
  | 'rina-kent'
  | 'ana-huang'
  | 'dork-diaries'
  | 'computer-science'
  | 'recently-added'
  | 'currently-reading'
  | 'finished'
  | 'want-to-read'
  | 'favorites';

export interface BookBookmark {
  id: string;
  page: number;
  label: string;
  createdAt: string;
}

export interface BookUserProgress {
  status: ReadingStatus;
  currentPage: number;
  bookmarks: BookBookmark[];
  notes: string;
  favoriteQuotes: string[]; // Strictly user-entered quotes!
  rating: number; // 0..5 (0 = unrated)
  customShelf?: LibraryShelfId;
  startedAt?: string;
  finishedAt?: string;
  updatedAt: number;
}

export interface ReadingSessionLog {
  id: string;
  bookId: string;
  dateISO: string; // YYYY-MM-DD
  minutes: number;
  pagesRead: number;
}

export const EMPTY_BOOK_PROGRESS: BookUserProgress = {
  status: 'unread',
  currentPage: 0,
  bookmarks: [],
  notes: '',
  favoriteQuotes: [],
  rating: 0,
  updatedAt: 0,
};

export function getBookPercent(book: LibraryBook, prog?: BookUserProgress): number {
  if (!prog) return 0;
  if (prog.status === 'finished') return 100;
  if (book.pageCount <= 0 || prog.currentPage <= 0) return 0;
  return Math.min(100, Math.round((prog.currentPage / book.pageCount) * 100));
}

/** Calculates real consecutive-day reading streak strictly from actual logged reading sessions */
export function computeRealReadingStreak(sessions: ReadingSessionLog[]): number {
  if (sessions.length === 0) return 0;
  const uniqueDates = Array.from(new Set(sessions.map((s) => s.dateISO))).sort().reverse();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const toISO = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  const todayISO = toISO(today);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const yesterdayISO = toISO(yesterday);

  // Streak is active only if user logged reading today or yesterday
  if (uniqueDates[0] !== todayISO && uniqueDates[0] !== yesterdayISO) return 0;

  let streak = 0;
  const cursor = new Date(uniqueDates[0] + 'T00:00:00');
  for (const iso of uniqueDates) {
    if (iso === toISO(cursor)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function computeReadingStats(
  ownedIds: string[],
  wishlistIds: string[],
  favoriteIds: string[],
  progressByBook: Record<string, BookUserProgress>,
  sessions: ReadingSessionLog[]
) {
  const ownedSet = new Set(ownedIds);
  const ownedBooks = BOOK_CATALOG.filter((b) => ownedSet.has(b.id));

  let currentlyReading = 0;
  let completed = 0;
  let wantToRead = 0;
  const authorCounts: Record<string, number> = {};
  const seriesCounts: Record<string, number> = {};

  for (const book of ownedBooks) {
    const p = progressByBook[book.id];
    if (p?.status === 'currently-reading') currentlyReading++;
    if (p?.status === 'finished') completed++;
    if (p?.status === 'want-to-read') wantToRead++;
    if (favoriteIds.includes(book.id) || p?.status === 'finished') {
      authorCounts[book.author] = (authorCounts[book.author] ?? 0) + 1;
      seriesCounts[book.series] = (seriesCounts[book.series] ?? 0) + 1;
    }
  }

  const favoriteAuthors = Object.entries(authorCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([author, score]) => ({ author, score }));

  const favoriteSeries = Object.entries(seriesCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([series, score]) => ({ series, score }));

  const totalMinutes = sessions.reduce((s, x) => s + x.minutes, 0);
  const streakDays = computeRealReadingStreak(sessions);

  return {
    totalCollection: ownedBooks.length,
    currentlyReading,
    completed,
    wantToRead,
    wishlistCount: wishlistIds.length,
    favoritesCount: favoriteIds.length,
    favoriteAuthors,
    favoriteSeries,
    totalMinutes,
    streakDays,
  };
}
