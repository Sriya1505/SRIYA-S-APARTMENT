import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  Coffee,
  Pause,
  Play,
  Plus,
  Quote,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useCharacterState } from '../character/CharacterStateManager';
import { useApartment } from '../context/ApartmentContext';
import { LibraryBook } from './BookCatalog';
import { BookCoverArt } from './BookItem';
import { useLibrary } from './LibraryContext';
import { ReadingStatus, getBookPercent } from './ReadingProgress';

interface BookReaderProps {
  book: LibraryBook;
  onCloseReader: () => void;
}

export const BookReader: React.FC<BookReaderProps> = ({ book, onCloseReader }) => {
  const { pushToast } = useApartment();
  const { playTransientAnim } = useCharacterState();
  const {
    getBookProgress,
    setBookStatus,
    setBookPage,
    addBookmark,
    removeBookmark,
    setBookNotes,
    addFavoriteQuote,
    removeFavoriteQuote,
    logReadingSession,
  } = useLibrary();

  const prog = getBookProgress(book.id);
  const pct = getBookPercent(book, prog);

  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [sessionStartPage, setSessionStartPage] = useState(prog.currentPage);
  const [bookmarkLabel, setBookmarkLabel] = useState('');
  const [quoteInput, setQuoteInput] = useState('');

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const mins = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
  const secs = String(elapsedSec % 60).padStart(2, '0');

  const handleLogSession = () => {
    const minutes = Math.max(1, Math.round(elapsedSec / 60));
    const pagesDelta = Math.max(0, prog.currentPage - sessionStartPage);
    logReadingSession(book.id, minutes, pagesDelta);
    setTimerRunning(false);
    setElapsedSec(0);
    setSessionStartPage(prog.currentPage);
    pushToast('📖', `Logged ${minutes} min reading session for "${book.title}"!`);
  };

  const handleTurnPage = (delta: number) => {
    const next = Math.max(0, Math.min(book.pageCount, prog.currentPage + delta));
    setBookPage(book.id, next);
    playTransientAnim('READING', 1600);
  };

  return (
    <div className="space-y-4 text-[#303B60]">
      {/* Reader Header Bar */}
      <div className="p-3 rounded-2xl bg-gradient-to-r from-[#FFEBF4] via-[#F7EFFF] to-[#E6F4FF] border border-[#FF9FCB]/60 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onCloseReader}
          className="px-3 py-1.5 rounded-xl bg-white border border-[#D9EEFF] font-pixel text-[9px] flex items-center gap-1 hover:bg-[#FFEBF4]"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Close Book &amp; Return
        </button>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => {
              playTransientAnim('DRINKING', 2000);
              pushToast('☕', 'Sipping warm pastel coffee while reading!');
            }}
            className="px-2.5 py-1.5 rounded-xl bg-white border border-[#FF9FCB] text-[11px] font-bold flex items-center gap-1 hover:bg-[#FFEBF4]"
          >
            <Coffee className="w-3.5 h-3.5 text-[#FF6FAD]" /> Sip Coffee
          </button>
          <button
            type="button"
            onClick={() => handleTurnPage(1)}
            className="px-2.5 py-1.5 rounded-xl bg-[#303B60] text-white text-[11px] font-bold flex items-center gap-1"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#A8D8FF]" /> Turn Page (+1)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: Private Book Details, Progress & Reading Timer */}
        <div className="lg:col-span-5 space-y-3">
          <div className="p-4 rounded-3xl bg-white border-2 border-[#FF9FCB]/50 flex gap-3.5 items-start">
            <BookCoverArt book={book} size="md" />
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="font-pixel text-[9px] text-[#FF6FAD]">
                {book.series} · {book.seriesNumber}
              </div>
              <h3 className="font-bold text-sm leading-snug">{book.title}</h3>
              <div className="text-xs text-[#75BDF5] font-semibold">by {book.author}</div>
              <div className="flex flex-wrap gap-1 pt-0.5 text-[10px]">
                <span className="px-2 py-0.5 rounded-lg bg-[#E6F4FF] font-semibold">{book.genre}</span>
                <span className="px-2 py-0.5 rounded-lg bg-[#F7EFFF] font-semibold">
                  {book.pageCount} pages
                </span>
              </div>

              <select
                value={prog.status}
                onChange={(e) => setBookStatus(book.id, e.target.value as ReadingStatus)}
                className="mt-1 w-full px-2 py-1.5 rounded-xl bg-[#F7EFFF] border border-[#CDBBFF] text-[11px] font-bold"
              >
                <option value="unread">On Shelf (Unread)</option>
                <option value="want-to-read">Want to Read</option>
                <option value="currently-reading">Currently Reading</option>
                <option value="finished">Finished</option>
              </select>
            </div>
          </div>

          {/* About This Book (Private Journal Summary) */}
          <div className="p-3.5 rounded-3xl bg-[#FFFDFB] border border-[#F2DCE8] text-xs leading-relaxed text-[#4B557E]">
            <p className="font-pixel text-[9px] text-[#8B68E8] mb-1">BOOK OVERVIEW</p>
            <p>{book.description}</p>
          </div>

          {/* Page Tracker & Progress */}
          <div className="p-4 rounded-3xl bg-white border border-[#D9EEFF] space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>Reading Progress</span>
              <span className="font-pixel text-[10px] text-[#FF6FAD]">{pct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={book.pageCount}
              value={prog.currentPage}
              onChange={(e) => setBookPage(book.id, Number(e.target.value))}
              className="w-full accent-[#FF6FAD]"
            />
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5">
                <span>Page:</span>
                <input
                  type="number"
                  min={0}
                  max={book.pageCount}
                  value={prog.currentPage}
                  onChange={(e) => setBookPage(book.id, Number(e.target.value))}
                  className="w-16 px-2 py-0.5 rounded-lg border border-[#D9EEFF] font-mono text-center"
                />
                <span className="opacity-65">/ {book.pageCount}</span>
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => handleTurnPage(-5)}
                  className="px-2 py-0.5 rounded-lg bg-[#F7EFFF] font-bold text-[10px]"
                >
                  -5
                </button>
                <button
                  type="button"
                  onClick={() => handleTurnPage(10)}
                  className="px-2 py-0.5 rounded-lg bg-[#FFEBF4] text-[#FF6FAD] font-bold text-[10px]"
                >
                  +10
                </button>
              </div>
            </div>
          </div>

          {/* Live Reading Timer */}
          <div className="p-4 rounded-3xl bg-gradient-to-br from-[#FFF0F7] to-[#E6F4FF] border border-[#FF9FCB]/50 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-pixel text-[10px] text-[#303B60]">READING TIMER</span>
              <span className="font-pixel text-lg text-[#FF6FAD]">
                {mins}:{secs}
              </span>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setTimerRunning((r) => !r);
                  playTransientAnim('READING', 1800);
                }}
                className="flex-1 py-1.5 rounded-xl bg-[#303B60] text-white font-pixel text-[9px] flex items-center justify-center gap-1"
              >
                {timerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                {timerRunning ? 'Pause' : 'Start Timer'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setElapsedSec(0);
                }}
                className="p-1.5 rounded-xl bg-white border border-[#D9EEFF]"
                title="Reset timer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={elapsedSec === 0 && prog.currentPage === sessionStartPage}
                onClick={handleLogSession}
                className="px-3 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[9px] disabled:opacity-40"
              >
                Log Session
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Bookmarks, Personal Notes (Autosaved), User-Entered Favorite Quotes */}
        <div className="lg:col-span-7 space-y-3">
          {/* Bookmarks */}
          <div className="p-4 rounded-3xl bg-white border border-[#D9EEFF] space-y-2">
            <div className="font-pixel text-[10px] text-[#75BDF5] flex items-center gap-1.5">
              <Bookmark className="w-3.5 h-3.5" /> BOOKMARKS ({prog.bookmarks.length})
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addBookmark(book.id, Math.max(1, prog.currentPage), bookmarkLabel);
                setBookmarkLabel('');
                pushToast('🔖', `Saved bookmark at page ${Math.max(1, prog.currentPage)}`);
              }}
              className="flex gap-1.5"
            >
              <input
                type="text"
                value={bookmarkLabel}
                onChange={(e) => setBookmarkLabel(e.target.value)}
                placeholder={`Bookmark note for page ${Math.max(1, prog.currentPage)}...`}
                className="flex-1 px-2.5 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#D9EEFF] text-xs focus:outline-none focus:border-[#FF6FAD]"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl bg-[#75BDF5] text-white font-pixel text-[9px] flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> Mark p.{Math.max(1, prog.currentPage)}
              </button>
            </form>
            {prog.bookmarks.length > 0 && (
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                {prog.bookmarks.map((bm) => (
                  <div
                    key={bm.id}
                    className="px-2.5 py-1 rounded-xl bg-[#F7EFFF] border border-[#CDBBFF] text-[11px] flex items-center gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => setBookPage(book.id, bm.page)}
                      className="font-bold hover:underline"
                    >
                      p.{bm.page}: {bm.label}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeBookmark(book.id, bm.id)}
                      className="text-[#FF6FAD]"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Personal Reading Notes (Autosaved) */}
          <div className="p-4 rounded-3xl bg-white border border-[#FF9FCB]/50 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-pixel text-[10px] text-[#FF6FAD]">PERSONAL READING NOTES</span>
              <span className="text-[10px] text-[#5CC99F] font-semibold">Autosaved</span>
            </div>
            <textarea
              rows={5}
              value={prog.notes}
              onChange={(e) => setBookNotes(book.id, e.target.value)}
              placeholder="Write your thoughts, theories, favorite characters, or chapter reactions..."
              className="w-full p-3 rounded-2xl bg-[#FFF8F5] border border-[#D9EEFF] text-xs leading-relaxed focus:outline-none focus:border-[#FF6FAD] resize-none"
            />
          </div>

          {/* User-Entered Favorite Quotes */}
          <div className="p-4 rounded-3xl bg-white border border-[#CDBBFF]/70 space-y-2">
            <div className="font-pixel text-[10px] text-[#8B68E8] flex items-center gap-1.5">
              <Quote className="w-3.5 h-3.5" /> MY SAVED QUOTES ({prog.favoriteQuotes.length})
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!quoteInput.trim()) return;
                addFavoriteQuote(book.id, quoteInput);
                setQuoteInput('');
                pushToast('✨', 'Saved your favorite quote!');
              }}
              className="flex gap-1.5"
            >
              <input
                type="text"
                value={quoteInput}
                onChange={(e) => setQuoteInput(e.target.value)}
                placeholder="Type a short line you loved from your copy..."
                className="flex-1 px-2.5 py-1.5 rounded-xl bg-[#FFF8F5] border border-[#D9EEFF] text-xs focus:outline-none focus:border-[#FF6FAD]"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[9px]"
              >
                Save Quote
              </button>
            </form>
            {prog.favoriteQuotes.length === 0 ? (
              <p className="text-[11px] opacity-55">No saved quotes yet for this book.</p>
            ) : (
              <div className="space-y-1.5 max-h-28 overflow-y-auto">
                {prog.favoriteQuotes.map((q, idx) => (
                  <div
                    key={idx}
                    className="px-3 py-2 rounded-xl bg-[#FFF0F7] border border-[#FF9FCB]/40 text-xs italic flex items-start justify-between gap-2"
                  >
                    <span>&ldquo;{q}&rdquo;</span>
                    <button
                      type="button"
                      onClick={() => removeFavoriteQuote(book.id, idx)}
                      className="text-[#FF6FAD] shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
