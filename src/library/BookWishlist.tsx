import React, { useMemo, useState } from 'react';
import { BookmarkPlus, Check, Heart, Search, Sparkles } from 'lucide-react';
import { useApartment } from '../context/ApartmentContext';
import { AUTHOR_COLLECTIONS, BOOK_CATALOG, BookAuthorGroup, LibraryBook } from './BookCatalog';
import { BookCoverArt, BookItem } from './BookItem';
import { useLibrary } from './LibraryContext';

export const BookWishlist: React.FC = () => {
  const { pushToast } = useApartment();
  const {
    ownedBookIds,
    wishlistBookIds,
    toggleWishlist,
    addBookToLibrary,
    collectionHistory,
  } = useLibrary();

  const [mode, setMode] = useState<'bookstore' | 'wishlist'>('bookstore');
  const [authorFilter, setAuthorFilter] = useState<'all' | BookAuthorGroup>('all');
  const [seriesFilter, setSeriesFilter] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [previewBook, setPreviewBook] = useState<LibraryBook>(
    BOOK_CATALOG.find((b) => !ownedBookIds.includes(b.id)) ?? BOOK_CATALOG[0]
  );

  const ownedSet = useMemo(() => new Set(ownedBookIds), [ownedBookIds]);
  const wishSet = useMemo(() => new Set(wishlistBookIds), [wishlistBookIds]);

  const seriesOptions = useMemo(() => {
    const filtered =
      authorFilter === 'all'
        ? BOOK_CATALOG
        : BOOK_CATALOG.filter((b) => b.authorGroup === authorFilter);
    return Array.from(new Set(filtered.map((b) => b.series)));
  }, [authorFilter]);

  const visibleBooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return BOOK_CATALOG.filter((b) => {
      if (mode === 'wishlist' && !wishSet.has(b.id)) return false;
      if (authorFilter !== 'all' && b.authorGroup !== authorFilter) return false;
      if (seriesFilter !== 'All' && b.series !== seriesFilter) return false;
      if (
        q &&
        !b.title.toLowerCase().includes(q) &&
        !b.author.toLowerCase().includes(q) &&
        !b.series.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    }).sort((a, b) => {
      if (a.series !== b.series) return a.series.localeCompare(b.series);
      return a.readingOrder - b.readingOrder;
    });
  }, [mode, wishSet, authorFilter, seriesFilter, search]);

  const handleAddBook = (book: LibraryBook) => {
    const res = addBookToLibrary(book.id);
    pushToast('📚', res.message);
  };

  const previewOwned = ownedSet.has(previewBook.id);
  const previewWished = wishSet.has(previewBook.id);

  return (
    <div className="space-y-3 text-[#303B60]">
      {/* Bookstore Header Banner */}
      <div className="p-3 rounded-2xl bg-gradient-to-r from-[#FFEBF4] via-[#F7EFFF] to-[#E6F4FF] border border-[#FF9FCB]/60 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-pixel text-xs text-[#FF6FAD] flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" /> SRIYA&apos;S FREE BOOK CATALOG &amp; WISHLIST
          </div>
          <p className="text-[11px] opacity-75">
            Add any book to your Personal Library shelves completely free — track pages, notes, quotes &amp; reading goals!
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMode('bookstore')}
            className={`px-3 py-1.5 rounded-xl font-pixel text-[9px] ${
              mode === 'bookstore' ? 'bg-[#FF6FAD] text-white' : 'bg-white border border-[#D9EEFF]'
            }`}
          >
            Browse Catalog ({BOOK_CATALOG.length})
          </button>
          <button
            type="button"
            onClick={() => setMode('wishlist')}
            className={`px-3 py-1.5 rounded-xl font-pixel text-[9px] ${
              mode === 'wishlist' ? 'bg-[#75BDF5] text-white' : 'bg-white border border-[#D9EEFF]'
            }`}
          >
            My Wishlist ({wishlistBookIds.length})
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[160px]">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 opacity-50" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Rina Kent, Ana Huang, Dork Diaries..."
            className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white border border-[#D9EEFF] text-xs focus:outline-none focus:border-[#FF6FAD]"
          />
        </div>
        <div className="flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => {
              setAuthorFilter('all');
              setSeriesFilter('All');
            }}
            className={`px-2.5 py-1 rounded-xl text-[10px] font-bold ${
              authorFilter === 'all' ? 'bg-[#303B60] text-white' : 'bg-white border border-[#D9EEFF]'
            }`}
          >
            All Authors
          </button>
          {AUTHOR_COLLECTIONS.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => {
                setAuthorFilter(a.id);
                setSeriesFilter('All');
              }}
              className={`px-2.5 py-1 rounded-xl text-[10px] font-bold ${
                authorFilter === a.id ? 'bg-[#FF6FAD] text-white' : 'bg-white border border-[#D9EEFF]'
              }`}
            >
              {a.author}
            </button>
          ))}
        </div>
        <select
          value={seriesFilter}
          onChange={(e) => setSeriesFilter(e.target.value)}
          className="px-2.5 py-1.5 rounded-xl bg-white border border-[#D9EEFF] text-[11px] font-semibold"
        >
          <option value="All">All Series</option>
          {seriesOptions.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Selected Book Preview & Free Collection Button */}
        <div className="lg:col-span-4 rounded-3xl p-4 bg-white border-2 border-[#FF9FCB]/60 flex flex-col justify-between gap-3">
          <div className="space-y-2.5">
            <div className="flex justify-center">
              <BookCoverArt book={previewBook} size="lg" />
            </div>
            <div className="text-center">
              <div className="font-pixel text-[9px] text-[#FF6FAD]">
                {previewBook.series} · {previewBook.seriesNumber}
              </div>
              <h4 className="font-bold text-sm mt-0.5">{previewBook.title}</h4>
              {previewBook.subtitle && (
                <div className="text-[10px] opacity-65">{previewBook.subtitle}</div>
              )}
              <div className="text-xs text-[#75BDF5] font-semibold">by {previewBook.author}</div>
            </div>
            <p className="text-xs opacity-80 leading-relaxed">{previewBook.description}</p>
            <div className="flex justify-between text-[10px] font-semibold bg-[#FFF8F5] px-2.5 py-1.5 rounded-xl">
              <span>Published: {previewBook.publicationYear}</span>
              <span>{previewBook.pageCount} pages</span>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-[#FF9FCB]/30">
            {previewOwned ? (
              <div className="w-full py-2 rounded-xl bg-[#E8FBF3] text-[#1D5B44] font-pixel text-[10px] flex items-center justify-center gap-1">
                <Check className="w-4 h-4" /> Already in Sriya&apos;s Library
              </div>
            ) : (
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => handleAddBook(previewBook)}
                  className="flex-1 py-2 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-[10px] shadow-sm flex items-center justify-center gap-1"
                >
                  <Heart className="w-3.5 h-3.5" /> ADD TO MY LIBRARY ♡
                </button>
                <button
                  type="button"
                  onClick={() => {
                    toggleWishlist(previewBook.id);
                    pushToast(
                      '✨',
                      previewWished
                        ? `Removed "${previewBook.title}" from wishlist`
                        : `Added "${previewBook.title}" to wishlist!`
                    );
                  }}
                  className={`px-3 py-2 rounded-xl border font-bold text-xs flex items-center gap-1 ${
                    previewWished
                      ? 'bg-[#FFE4F0] border-[#FF6FAD] text-[#FF6FAD]'
                      : 'bg-white border-[#D9EEFF]'
                  }`}
                  title="Toggle Wishlist"
                >
                  <BookmarkPlus className="w-4 h-4" />
                </button>
              </div>
            )}
            <p className="text-[9px] text-center opacity-60">
              Free catalog entry for your personal reading shelf &amp; tracker · Official links inside the Reader.
            </p>
          </div>
        </div>

        {/* Right: Browseable Catalog Shelves */}
        <div className="lg:col-span-8 space-y-3">
          {visibleBooks.length === 0 ? (
            <div className="p-10 rounded-3xl bg-white/85 border-2 border-dashed border-[#CDBBFF] text-center space-y-1.5">
              <Sparkles className="w-8 h-8 mx-auto text-[#FF9FCB]" />
              <div className="font-pixel text-xs">
                {mode === 'wishlist' ? 'Your wishlist is empty' : 'No matching books found'}
              </div>
              <p className="text-xs opacity-65">
                {mode === 'wishlist'
                  ? 'Click the bookmark icon on any book to save it to your wishlist.'
                  : 'Try another author, series, or search keyword.'}
              </p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2 max-h-[46vh] overflow-y-auto p-3 rounded-3xl bg-white/75 border border-[#D9EEFF]">
              {visibleBooks.map((book) => (
                <BookItem
                  key={book.id}
                  book={book}
                  isOwned={ownedSet.has(book.id)}
                  isWishlisted={wishSet.has(book.id)}
                  selected={previewBook.id === book.id}
                  onClick={() => setPreviewBook(book)}
                />
              ))}
            </div>
          )}

          {collectionHistory.length > 0 && (
            <div className="px-3 py-2 rounded-2xl bg-[#FFF8F5] border border-[#D9EEFF] text-[11px] flex items-center justify-between">
              <span className="font-bold">Recently Added: {collectionHistory[0].title}</span>
              <span className="font-mono text-[#FF6FAD]">{collectionHistory[0].addedAt}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
