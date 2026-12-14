import React from 'react';
import {
  BookOpen,
  CheckCircle2,
  Hand,
  Heart,
  Sparkles,
} from 'lucide-react';
import { BOOK_CATALOG, LibraryBook } from './BookCatalog';
import { BookCoverArt } from './BookItem';
import { useLibrary } from './LibraryContext';
import { LibraryShelfId, ReadingStatus, getBookPercent } from './ReadingProgress';

interface BookDetailsProps {
  book: LibraryBook;
  onStartReading: (book: LibraryBook) => void;
  onCarryBook: (book: LibraryBook) => void;
  onSelectSiblingBook: (book: LibraryBook) => void;
}

export const BookDetails: React.FC<BookDetailsProps> = ({
  book,
  onStartReading,
  onCarryBook,
  onSelectSiblingBook,
}) => {
  const {
    ownedBookIds,
    favoriteBookIds,
    carriedBookId,
    getBookProgress,
    setBookStatus,
    toggleFavorite,
    moveBookToShelf,
    returnCarriedBookToShelf,
  } = useLibrary();

  const prog = getBookProgress(book.id);
  const isFav = favoriteBookIds.includes(book.id);
  const isOwned = ownedBookIds.includes(book.id);
  const isCarried = carriedBookId === book.id;
  const pct = getBookPercent(book, prog);

  const seriesSiblings = BOOK_CATALOG.filter((b) => b.series === book.series).sort(
    (a, b) => a.readingOrder - b.readingOrder
  );

  return (
    <div className="rounded-3xl p-4 bg-white/95 border-2 border-[#FF9FCB]/60 text-[#303B60] space-y-3 shadow-sm">
      <div className="flex gap-3.5 items-start">
        <BookCoverArt book={book} size="lg" />
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-block px-2 py-0.5 rounded-full bg-[#F7EFFF] text-[#FF6FAD] font-pixel text-[8px]">
                {book.series} · {book.seriesNumber}
              </span>
              <h3 className="font-bold text-sm leading-snug mt-1">{book.title}</h3>
              {book.subtitle && (
                <div className="text-[10px] text-[#6A739C]">{book.subtitle}</div>
              )}
              <div className="text-xs font-semibold text-[#75BDF5] mt-0.5">by {book.author}</div>
            </div>
            <button
              type="button"
              onClick={() => toggleFavorite(book.id)}
              className={`p-2 rounded-xl border transition shrink-0 ${
                isFav
                  ? 'bg-[#FFE4F0] border-[#FF6FAD] text-[#FF6FAD]'
                  : 'bg-[#FFF8F5] border-[#D9EEFF] text-[#303B60]/50 hover:text-[#FF6FAD]'
              }`}
              title={isFav ? 'Remove from Favorites' : 'Add to Favorites'}
            >
              <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5 text-[10px]">
            <span className="px-2 py-0.5 rounded-lg bg-[#E6F4FF] font-semibold">{book.genre}</span>
            <span className="px-2 py-0.5 rounded-lg bg-[#FFF0F7] font-semibold">
              Published: {book.publicationYear}
            </span>
            <span className="px-2 py-0.5 rounded-lg bg-[#F7EFFF] font-semibold">
              {book.pageCount} pages
            </span>
          </div>

          <p className="text-xs leading-relaxed text-[#48527A]">{book.description}</p>

          <div className="text-[10px] text-[#6A739C]">
            Publisher: <strong>{book.publisher}</strong>
            {book.isbn ? ` · ISBN ${book.isbn}` : ''}
          </div>
        </div>
      </div>

      {/* Reading Status Selector */}
      {isOwned && (
        <div className="space-y-2 pt-2 border-t border-[#FF9FCB]/30">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-pixel text-[9px] text-[#FF6FAD]">READING STATUS</span>
            <span className="text-[10px] font-bold text-[#75BDF5]">{pct}% Read</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {(
              [
                ['want-to-read', 'Want to Read'],
                ['currently-reading', 'Currently Reading'],
                ['finished', 'Finished'],
                ['unread', 'On Shelf'],
              ] as [ReadingStatus, string][]
            ).map(([st, label]) => (
              <button
                key={st}
                type="button"
                onClick={() => setBookStatus(book.id, st)}
                className={`py-1.5 px-2 rounded-xl text-[10px] font-bold border transition ${
                  prog.status === st
                    ? 'bg-[#303B60] text-white border-[#303B60]'
                    : 'bg-[#FFF8F5] border-[#D9EEFF] hover:border-[#FF9FCB]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Progress bar + Move Shelf */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex-1 min-w-[140px]">
              <div className="flex justify-between text-[10px] font-semibold mb-0.5">
                <span>
                  Page {prog.currentPage} / {book.pageCount}
                </span>
                <span>{pct}%</span>
              </div>
              <div className="h-2 rounded-full bg-[#E6F4FF] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5]"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>

            <select
              value={prog.customShelf ?? book.authorGroup}
              onChange={(e) => moveBookToShelf(book.id, e.target.value as LibraryShelfId)}
              className="px-2 py-1 rounded-xl bg-[#F7EFFF] border border-[#CDBBFF] text-[10px] font-bold"
              title="Move book to shelf"
            >
              <option value={book.authorGroup}>Default Author Shelf</option>
              <option value="currently-reading">Move → Currently Reading</option>
              <option value="want-to-read">Move → Want to Read</option>
              <option value="finished">Move → Finished</option>
              <option value="favorites">Pin → Favorites</option>
            </select>
          </div>

          {/* Primary Actions: Sit & Read + Carry to Bedroom/Desk */}
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => onStartReading(book)}
              className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-[10px] flex items-center justify-center gap-1.5 shadow-sm"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Sit &amp; Read Book
            </button>
            {isCarried ? (
              <button
                type="button"
                onClick={returnCarriedBookToShelf}
                className="px-3 py-2 rounded-xl bg-[#FFE4F0] text-[#FF6FAD] font-bold text-[11px] flex items-center gap-1"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Return to Shelf
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onCarryBook(book)}
                className="px-3 py-2 rounded-xl bg-[#303B60] text-white font-bold text-[11px] flex items-center gap-1"
                title="Carry this book and place it on your Bedroom bedside table or Study desk!"
              >
                <Hand className="w-3.5 h-3.5 text-[#FF9FCB]" /> Carry Book
              </button>
            )}
          </div>
        </div>
      )}

      {/* Series Reading Order Strip */}
      <div className="pt-2 border-t border-[#D9EEFF]">
        <div className="font-pixel text-[9px] text-[#75BDF5] mb-1.5 flex items-center gap-1">
          <Sparkles className="w-3 h-3" /> {book.series.toUpperCase()} READING ORDER
        </div>
        <div className="flex flex-wrap gap-1">
          {seriesSiblings.map((sib) => {
            const sibOwned = ownedBookIds.includes(sib.id);
            return (
              <button
                key={sib.id}
                type="button"
                onClick={() => onSelectSiblingBook(sib)}
                className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold border transition ${
                  sib.id === book.id
                    ? 'bg-[#FF6FAD] text-white border-[#FF6FAD]'
                    : sibOwned
                    ? 'bg-[#F7EFFF] border-[#CDBBFF] hover:bg-[#FFEBF4]'
                    : 'bg-white border-dashed border-[#D9EEFF] opacity-70 hover:opacity-100'
                }`}
              >
                {sib.seriesNumber.replace('Book ', '')}: {sib.title.replace(/^Dork Diaries:\s*/i, '')}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
