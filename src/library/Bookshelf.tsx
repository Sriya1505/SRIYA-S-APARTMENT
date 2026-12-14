import React, { useMemo, useState } from 'react';
import { ArrowUpDown, BookMarked, Search, Sparkles } from 'lucide-react';
import { AUTHOR_COLLECTIONS, BOOK_CATALOG, BookGenre, LibraryBook } from './BookCatalog';
import { SRIYAS_CSE_STUDY_COLLECTION } from './ComputerScienceCatalog';
import { BookItem } from './BookItem';
import { useLibrary } from './LibraryContext';
import { LibraryShelfId } from './ReadingProgress';

const SHELF_TABS: { id: LibraryShelfId; label: string; emoji: string }[] = [
  { id: 'rina-kent', label: 'Rina Kent', emoji: '🖤' },
  { id: 'ana-huang', label: 'Ana Huang', emoji: '👑' },
  { id: 'dork-diaries', label: 'Dork Diaries', emoji: '🎀' },
  { id: 'computer-science', label: 'CS & CSE', emoji: '💻' },
  { id: 'currently-reading', label: 'Currently Reading', emoji: '📖' },
  { id: 'want-to-read', label: 'Want to Read', emoji: '✨' },
  { id: 'finished', label: 'Finished Books', emoji: '✅' },
  { id: 'favorites', label: 'Favorites', emoji: '💖' },
  { id: 'recently-added', label: 'Recently Added', emoji: '🆕' },
];

interface BookshelfProps {
  onSelectBook: (book: LibraryBook) => void;
  selectedBookId: string | null;
  onOpenStore: () => void;
}

export const Bookshelf: React.FC<BookshelfProps> = ({
  onSelectBook,
  selectedBookId,
  onOpenStore,
}) => {
  const {
    ownedBookIds,
    favoriteBookIds,
    recentlyAddedIds,
    progressByBook,
    activeShelfShortcut,
    setActiveShelfShortcut,
    libraryStyle,
  } = useLibrary();

  const [search, setSearch] = useState('');
  const [seriesFilter, setSeriesFilter] = useState<string>('All');
  const [genreFilter, setGenreFilter] = useState<'All' | BookGenre>('All');
  const [cseSubjectId, setCseSubjectId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'series' | 'alpha'>('series');

  const ownedSet = useMemo(() => new Set(ownedBookIds), [ownedBookIds]);
  const ownedBooks = useMemo(
    () => BOOK_CATALOG.filter((b) => ownedSet.has(b.id)),
    [ownedSet]
  );

  const shelfBooks = useMemo(() => {
    let base: LibraryBook[] = [];
    switch (activeShelfShortcut) {
      case 'rina-kent':
      case 'ana-huang':
      case 'dork-diaries':
      case 'computer-science':
        base = ownedBooks.filter(
          (b) =>
            b.authorGroup === activeShelfShortcut ||
            progressByBook[b.id]?.customShelf === activeShelfShortcut
        );
        break;
      case 'recently-added':
        base = recentlyAddedIds
          .map((id) => ownedBooks.find((b) => b.id === id))
          .filter((b): b is LibraryBook => Boolean(b));
        break;
      case 'currently-reading':
        base = ownedBooks.filter((b) => progressByBook[b.id]?.status === 'currently-reading');
        break;
      case 'finished':
        base = ownedBooks.filter((b) => progressByBook[b.id]?.status === 'finished');
        break;
      case 'want-to-read':
        base = ownedBooks.filter((b) => progressByBook[b.id]?.status === 'want-to-read');
        break;
      case 'favorites':
        base = ownedBooks.filter((b) => favoriteBookIds.includes(b.id));
        break;
    }

    const q = search.trim().toLowerCase();
    const activeCseSubj =
      activeShelfShortcut === 'computer-science' && cseSubjectId
        ? SRIYAS_CSE_STUDY_COLLECTION.find((s) => s.id === cseSubjectId)
        : null;
    return base
      .filter((b) => {
        if (activeCseSubj && !activeCseSubj.bookIds.includes(b.id)) return false;
        if (q && !b.title.toLowerCase().includes(q) && !b.author.toLowerCase().includes(q) && !b.series.toLowerCase().includes(q)) {
          return false;
        }
        if (seriesFilter !== 'All' && b.series !== seriesFilter) return false;
        if (genreFilter !== 'All' && b.genre !== genreFilter) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'alpha') return a.title.localeCompare(b.title);
        if (a.series !== b.series) return a.series.localeCompare(b.series);
        return a.readingOrder - b.readingOrder;
      });
  }, [
    activeShelfShortcut,
    ownedBooks,
    progressByBook,
    recentlyAddedIds,
    favoriteBookIds,
    search,
    seriesFilter,
    genreFilter,
    cseSubjectId,
    sortBy,
  ]);

  // Group displayed books by series for clean physical wooden/pastel bookshelf tiers!
  const groupedBySeries = useMemo(() => {
    const map = new Map<string, LibraryBook[]>();
    for (const book of shelfBooks) {
      const list = map.get(book.series) ?? [];
      list.push(book);
      map.set(book.series, list);
    }
    return Array.from(map.entries());
  }, [shelfBooks]);

  const allSeries = useMemo(
    () => Array.from(new Set(ownedBooks.map((b) => b.series))),
    [ownedBooks]
  );
  const allGenres = useMemo(
    () => Array.from(new Set(ownedBooks.map((b) => b.genre))),
    [ownedBooks]
  );

  const authorBanner = AUTHOR_COLLECTIONS.find((c) => c.id === activeShelfShortcut);

  return (
    <div className="space-y-3 text-[#303B60]">
      {/* 8 Interactive Shelf Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {SHELF_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveShelfShortcut(tab.id);
              setSeriesFilter('All');
            }}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition flex items-center gap-1 ${
              activeShelfShortcut === tab.id
                ? 'bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white shadow-sm'
                : 'bg-white/90 border border-[#D9EEFF] hover:bg-[#FFEBF4]'
            }`}
          >
            <span>{tab.emoji}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Author Collection Header Banner */}
      {authorBanner && (
        <div
          className="p-3 rounded-2xl border-2 flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-[#FFF0F7] via-[#F7EFFF] to-[#E6F4FF]"
          style={{ borderColor: `${authorBanner.accent}80` }}
        >
          <div>
            <div className="font-pixel text-xs" style={{ color: authorBanner.accent }}>
              {authorBanner.title}
            </div>
            <p className="text-[11px] opacity-75 mt-0.5">{authorBanner.tagline}</p>
          </div>
          <button
            type="button"
            onClick={onOpenStore}
            className="px-3 py-1.5 rounded-xl bg-white border border-[#FF9FCB] text-[10px] font-pixel text-[#FF6FAD] hover:bg-[#FFEBF4]"
          >
            + Discover More in Bookstore
          </button>
        </div>
      )}

      {/* Dedicated SRIYA'S CSE STUDY COLLECTION ♡ Subject Shelf Bar */}
      {activeShelfShortcut === 'computer-science' && (
        <div className="p-3 rounded-2xl bg-gradient-to-r from-[#EEF4FF] via-[#F7F1FF] to-[#FFF0F7] border border-[#BFD4FF] space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-pixel text-[10px] text-[#2541B2]">
              💻 SRIYA&apos;S CSE STUDY COLLECTION ♡ (12 CORE SUBJECTS)
            </span>
            {cseSubjectId && (
              <button
                type="button"
                onClick={() => setCseSubjectId(null)}
                className="text-[10px] font-bold text-[#FF6FAD] hover:underline"
              >
                Show All 27 CS Books
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SRIYAS_CSE_STUDY_COLLECTION.map((subj) => {
              const active = cseSubjectId === subj.id;
              return (
                <button
                  key={subj.id}
                  type="button"
                  onClick={() => setCseSubjectId(active ? null : subj.id)}
                  className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border transition ${
                    active
                      ? 'text-white border-transparent shadow-sm'
                      : 'bg-white text-[#303B60] border-[#D9E6FF] hover:border-[#75BDF5]'
                  }`}
                  style={active ? { backgroundColor: subj.color } : undefined}
                >
                  {subj.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Search, Series/Genre Filter & Sort Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[160px]">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 opacity-50" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, author, or series..."
            className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white border border-[#D9EEFF] text-xs focus:outline-none focus:border-[#FF6FAD]"
          />
        </div>
        <select
          value={seriesFilter}
          onChange={(e) => setSeriesFilter(e.target.value)}
          className="px-2.5 py-1.5 rounded-xl bg-white border border-[#D9EEFF] text-[11px] font-semibold"
        >
          <option value="All">All Series</option>
          {allSeries.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={genreFilter}
          onChange={(e) => setGenreFilter(e.target.value as 'All' | BookGenre)}
          className="px-2.5 py-1.5 rounded-xl bg-white border border-[#D9EEFF] text-[11px] font-semibold"
        >
          <option value="All">All Genres</option>
          {allGenres.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setSortBy((s) => (s === 'series' ? 'alpha' : 'series'))}
          className="px-2.5 py-1.5 rounded-xl bg-white border border-[#D9EEFF] hover:bg-[#F7EFFF] text-[11px] font-bold flex items-center gap-1"
        >
          <ArrowUpDown className="w-3.5 h-3.5 text-[#75BDF5]" />
          {sortBy === 'series' ? 'Series Order' : 'A → Z'}
        </button>
      </div>

      {/* Physical Bookshelf Rows */}
      {groupedBySeries.length === 0 ? (
        <div className="p-8 rounded-3xl bg-white/80 border-2 border-dashed border-[#CDBBFF] text-center space-y-2">
          <BookMarked className="w-9 h-9 mx-auto text-[#FF9FCB]" />
          <div className="font-pixel text-xs">This shelf is currently empty</div>
          <p className="text-xs opacity-70 max-w-sm mx-auto">
            Mark books as Currently Reading, Want to Read, Finished, or Favorite—or purchase new titles in the Bookstore!
          </p>
        </div>
      ) : (
        <div className="space-y-4 max-h-[48vh] overflow-y-auto pr-1">
          {groupedBySeries.map(([seriesName, books]) => (
            <div
              key={seriesName}
              className="rounded-3xl p-3 border-2 shadow-sm"
              style={{
                background:
                  libraryStyle.shelfArrangement === 'midnight-luxe'
                    ? 'linear-gradient(180deg, #EDE9FE 0%, #FDF2F8 100%)'
                    : 'linear-gradient(180deg, #FFF8F5 0%, #FFEBF4 100%)',
                borderColor: `${libraryStyle.bookshelfColor}99`,
              }}
            >
              <div className="flex items-center justify-between mb-2 px-1">
                <span className="font-pixel text-[10px] text-[#303B60] flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-[#FF6FAD]" />
                  {seriesName} ({books.length})
                </span>
                <span className="text-[10px] opacity-65">Reading Order Shown</span>
              </div>

              <div className="flex flex-wrap gap-2 items-end pb-2">
                {books.map((book) => (
                  <BookItem
                    key={book.id}
                    book={book}
                    progress={progressByBook[book.id]}
                    isFavorite={favoriteBookIds.includes(book.id)}
                    selected={selectedBookId === book.id}
                    onClick={() => onSelectBook(book)}
                  />
                ))}
              </div>

              {/* Wooden / Pastel Physical Shelf Plank */}
              <div
                className="h-3 rounded-full shadow-inner border border-[#303B60]/15"
                style={{ backgroundColor: libraryStyle.bookshelfColor }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
