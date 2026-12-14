import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Heart, Star } from 'lucide-react';
import { LibraryBook, getBookCoverUrl } from './BookCatalog';
import { BookUserProgress, getBookPercent } from './ReadingProgress';

interface BookItemProps {
  book: LibraryBook;
  progress?: BookUserProgress;
  isFavorite?: boolean;
  isOwned?: boolean;
  isWishlisted?: boolean;
  selected?: boolean;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
}

/**
 * Realistic 3D Hardcover Book Cover with legitimate Open Library ISBN artwork
 * and a bespoke embossed typographic hardcover jacket fallback (never random images!).
 */
export const BookCoverArt: React.FC<{
  book: LibraryBook;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}> = ({ book, size = 'md', className = '' }) => {
  const coverUrl = getBookCoverUrl(book);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgFailed, setImgFailed] = useState(!coverUrl);

  const dims =
    size === 'sm'
      ? 'w-16 h-24'
      : size === 'lg'
      ? 'w-36 h-52'
      : 'w-24 h-36';

  return (
    <div
      className={`relative rounded-r-lg rounded-l-[3px] overflow-hidden shadow-[4px_6px_14px_rgba(48,59,96,0.28)] select-none shrink-0 ${dims} ${className}`}
      style={{
        background: `linear-gradient(155deg, ${book.coverPalette.bg} 0%, ${book.coverPalette.bgEnd} 100%)`,
      }}
    >
      {/* 3D Book Spine Crease & Page Edge Highlight */}
      <div
        className="absolute inset-y-0 left-0 w-2 z-20 pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, rgba(0,0,0,0.34) 0%, rgba(255,255,255,0.22) 55%, rgba(0,0,0,0.12) 100%)',
        }}
      />
      <div
        className="absolute inset-y-1 right-0 w-[3px] z-20 pointer-events-none opacity-80"
        style={{
          background: 'repeating-linear-gradient(180deg, #FFF8F5 0 2px, #E8DFDC 2px 4px)',
        }}
      />

      {/* Legitimate Official Catalog Cover Image (Open Library ISBN) */}
      {coverUrl && !imgFailed && (
        <img
          src={coverUrl}
          alt={`${book.title} by ${book.author}`}
          loading="lazy"
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgFailed(true)}
          className={`absolute inset-0 w-full h-full object-cover z-10 transition-opacity duration-300 ${
            imgLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Bespoke Embossed Hardcover Jacket (Shown while loading or if offline/unavailable) */}
      <div
        className="absolute inset-0 flex flex-col justify-between p-2 pl-3 text-center"
        style={{ color: book.coverPalette.text }}
      >
        <div
          className="text-[7px] font-bold uppercase tracking-wider truncate px-1 py-0.5 rounded-sm"
          style={{
            backgroundColor: 'rgba(255,255,255,0.14)',
            color: book.coverPalette.accent,
          }}
        >
          {book.seriesNumber}
        </div>

        <div className="my-auto px-0.5">
          <div
            className="w-full h-[1px] mb-1 opacity-55"
            style={{ backgroundColor: book.coverPalette.accent }}
          />
          <div
            className={`font-bold leading-tight line-clamp-3 ${
              size === 'lg' ? 'text-xs' : size === 'sm' ? 'text-[8px]' : 'text-[10px]'
            }`}
          >
            {book.title.replace(/^Dork Diaries:\s*/i, '')}
          </div>
          <div
            className="w-full h-[1px] mt-1 opacity-55"
            style={{ backgroundColor: book.coverPalette.accent }}
          />
        </div>

        <div
          className={`font-semibold truncate opacity-90 ${
            size === 'lg' ? 'text-[10px]' : 'text-[7px]'
          }`}
          style={{ color: book.coverPalette.accent }}
        >
          {book.author}
        </div>
      </div>
    </div>
  );
};

export const BookItem: React.FC<BookItemProps> = ({
  book,
  progress,
  isFavorite = false,
  isOwned = true,
  isWishlisted = false,
  selected = false,
  size = 'md',
  onClick,
}) => {
  const pct = getBookPercent(book, progress);
  const status = progress?.status ?? 'unread';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative flex flex-col items-center p-2 rounded-2xl transition-all duration-200 text-left ${
        selected
          ? 'bg-[#FFE4F0] ring-2 ring-[#FF6FAD] -translate-y-1 shadow-md'
          : 'hover:bg-white/75 hover:-translate-y-1'
      }`}
    >
      <div className="relative">
        <BookCoverArt book={book} size={size} />

        {/* Visual Reading Status Badges */}
        {isFavorite && (
          <span
            className="absolute -top-1.5 -right-1.5 z-30 w-5 h-5 rounded-full bg-[#FF6FAD] text-white flex items-center justify-center shadow"
            title="Favorite"
          >
            <Heart className="w-3 h-3 fill-current" />
          </span>
        )}
        {status === 'finished' && (
          <span
            className="absolute bottom-1 right-1 z-30 px-1.5 py-0.5 rounded-md bg-[#5CC99F] text-white text-[8px] font-bold flex items-center gap-0.5 shadow"
            title="Finished"
          >
            <CheckCircle2 className="w-2.5 h-2.5" /> Done
          </span>
        )}
        {status === 'currently-reading' && (
          <span
            className="absolute bottom-1 right-1 z-30 px-1.5 py-0.5 rounded-md bg-[#75BDF5] text-white text-[8px] font-bold flex items-center gap-0.5 shadow"
            title="Currently Reading"
          >
            <BookOpen className="w-2.5 h-2.5" /> {pct}%
          </span>
        )}
        {status === 'want-to-read' && (
          <span className="absolute bottom-1 right-1 z-30 px-1.5 py-0.5 rounded-md bg-[#CDBBFF] text-[#303B60] text-[8px] font-bold shadow">
            TBR
          </span>
        )}
        {!isOwned && (
          <span className="absolute top-1 left-1 z-30 px-1.5 py-0.5 rounded-md bg-[#FF6FAD] text-white font-pixel text-[8px] shadow">
            FREE ♡
          </span>
        )}
        {isWishlisted && !isOwned && (
          <span className="absolute bottom-1 left-1 z-30 px-1 py-0.5 rounded bg-[#FF9FCB] text-[#303B60] text-[8px] font-bold">
            ★ Wish
          </span>
        )}
      </div>

      {/* Mini Progress Bar if reading */}
      {pct > 0 && pct < 100 && (
        <div className="w-24 h-1.5 rounded-full bg-[#D9EEFF] overflow-hidden mt-1.5">
          <div
            className="h-full bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5]"
            style={{ width: `${pct}%` }}
          />
        </div>
      )}

      <div className="w-24 mt-1.5 text-center">
        <div className="font-bold text-[10px] text-[#303B60] leading-tight line-clamp-2">
          {book.title}
        </div>
        <div className="text-[9px] text-[#6A739C] truncate">{book.seriesNumber}</div>
        {progress && progress.rating > 0 && (
          <div className="flex items-center justify-center gap-0.5 mt-0.5 text-[#F5A623]">
            {Array.from({ length: progress.rating }).map((_, i) => (
              <Star key={i} className="w-2.5 h-2.5 fill-current" />
            ))}
          </div>
        )}
      </div>
    </button>
  );
};
