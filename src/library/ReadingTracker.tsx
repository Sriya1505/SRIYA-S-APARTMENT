import React, { useMemo } from 'react';
import { BookOpen, Flame, Heart, Target } from 'lucide-react';
import { getLibraryBook } from './BookCatalog';
import { useLibrary } from './LibraryContext';
import { computeReadingStats } from './ReadingProgress';

export const ReadingTracker: React.FC = () => {
  const {
    ownedBookIds,
    wishlistBookIds,
    favoriteBookIds,
    progressByBook,
    sessions,
    readingGoal,
    setReadingGoal,
  } = useLibrary();

  const stats = useMemo(
    () =>
      computeReadingStats(
        ownedBookIds,
        wishlistBookIds,
        favoriteBookIds,
        progressByBook,
        sessions
      ),
    [ownedBookIds, wishlistBookIds, favoriteBookIds, progressByBook, sessions]
  );

  const goalPct = Math.min(100, Math.round((stats.completed / Math.max(1, readingGoal)) * 100));

  return (
    <div className="space-y-4 text-[#303B60]">
      {/* Real Stats Summary Grid (Zero Fabricated Numbers!) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {[
          { label: 'Collection', val: stats.totalCollection, emoji: '📚', bg: '#FFEBF4' },
          { label: 'Reading Now', val: stats.currentlyReading, emoji: '📖', bg: '#E6F4FF' },
          { label: 'Completed', val: stats.completed, emoji: '✅', bg: '#E8FBF3' },
          { label: 'Wishlist', val: stats.wishlistCount, emoji: '✨', bg: '#F7EFFF' },
          { label: 'Streak (Days)', val: stats.streakDays, emoji: '🔥', bg: '#FFF5E1' },
        ].map((card) => (
          <div
            key={card.label}
            className="p-3 rounded-2xl border border-[#D9EEFF] text-center"
            style={{ backgroundColor: card.bg }}
          >
            <div className="text-lg">{card.emoji}</div>
            <div className="font-pixel text-base mt-0.5">{card.val}</div>
            <div className="text-[10px] font-bold opacity-75">{card.label}</div>
          </div>
        ))}
      </div>

      {/* Personal Reading Goal */}
      <div className="p-4 rounded-3xl bg-white border-2 border-[#FF9FCB]/50 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-pixel text-[10px] text-[#FF6FAD] flex items-center gap-1.5">
            <Target className="w-4 h-4" /> PERSONAL READING GOAL ({stats.completed} / {readingGoal} BOOKS)
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <span className="opacity-70">Goal:</span>
            <input
              type="number"
              min={1}
              max={200}
              value={readingGoal}
              onChange={(e) => setReadingGoal(Number(e.target.value))}
              className="w-16 px-2 py-0.5 rounded-lg border border-[#D9EEFF] font-mono text-center"
            />
          </div>
        </div>
        <div className="h-3 rounded-full bg-[#F7EFFF] overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#FF6FAD] via-[#CDBBFF] to-[#75BDF5] transition-all"
            style={{ width: `${goalPct}%` }}
          />
        </div>
        <div className="flex justify-between text-[10px] opacity-70">
          <span>{goalPct}% of goal completed</span>
          <span className="flex items-center gap-1">
            <Flame className="w-3 h-3 text-[#FF9E64]" /> {stats.totalMinutes} total minutes logged
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Favorite Authors & Series */}
        <div className="p-4 rounded-3xl bg-white border border-[#D9EEFF] space-y-3">
          <div className="font-pixel text-[10px] text-[#75BDF5] flex items-center gap-1.5">
            <Heart className="w-3.5 h-3.5 text-[#FF6FAD]" /> FAVORITE AUTHORS &amp; SERIES
          </div>

          {stats.favoriteAuthors.length === 0 ? (
            <p className="text-xs opacity-60">
              Mark books as Favorites or finish reading them to see your real top authors &amp; series here.
            </p>
          ) : (
            <div className="space-y-2">
              <div>
                <div className="text-[10px] font-bold opacity-65 mb-1">Top Authors</div>
                <div className="flex flex-wrap gap-1.5">
                  {stats.favoriteAuthors.map((a) => (
                    <span
                      key={a.author}
                      className="px-2.5 py-1 rounded-xl bg-[#FFEBF4] text-[#FF6FAD] text-xs font-bold"
                    >
                      {a.author} ({a.score})
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-bold opacity-65 mb-1">Top Series</div>
                <div className="flex flex-wrap gap-1.5">
                  {stats.favoriteSeries.map((s) => (
                    <span
                      key={s.series}
                      className="px-2.5 py-1 rounded-xl bg-[#E6F4FF] text-[#303B60] text-xs font-bold"
                    >
                      {s.series} ({s.score})
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Real Reading History Log */}
        <div className="p-4 rounded-3xl bg-white border border-[#D9EEFF] space-y-2">
          <div className="font-pixel text-[10px] text-[#FF6FAD] flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" /> READING HISTORY ({sessions.length})
          </div>
          {sessions.length === 0 ? (
            <div className="py-8 text-center text-xs opacity-60">
              No reading sessions recorded yet. Open any book and use the Reading Timer to log real sessions!
            </div>
          ) : (
            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {sessions.map((s) => {
                const bk = getLibraryBook(s.bookId);
                return (
                  <div
                    key={s.id}
                    className="p-2.5 rounded-xl bg-[#F7EFFF] border border-[#CDBBFF]/50 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-bold truncate">{bk?.title ?? s.bookId}</div>
                      <div className="text-[10px] opacity-65">{s.dateISO}</div>
                    </div>
                    <div className="text-right shrink-0 font-mono text-[11px] font-bold text-[#FF6FAD]">
                      {s.minutes} min
                      {s.pagesRead > 0 ? ` · +${s.pagesRead}p` : ''}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
