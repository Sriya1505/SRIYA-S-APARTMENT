import React, { useState } from 'react';
import { BookOpen, CheckCircle2, ExternalLink } from 'lucide-react';
import { LEARNING_BOOKS } from '../../data/workspaceData';
import { LearningBook, ThemeMode } from '../../types/workspace';
import { ModalShell } from './ModalShell';

interface BooksModalProps {
  theme: ThemeMode;
  onClose: () => void;
}

export const BooksModal: React.FC<BooksModalProps> = ({ theme, onClose }) => {
  const isNight = theme === 'night';
  const [filter, setFilter] = useState<'All' | LearningBook['category']>('All');
  const [readIds, setReadIds] = useState<string[]>([]);

  const categories: ('All' | LearningBook['category'])[] = [
    'All',
    'Frontend',
    'Design',
    'Backend',
    'CS Core',
  ];

  const visibleBooks =
    filter === 'All'
      ? LEARNING_BOOKS
      : LEARNING_BOOKS.filter((b) => b.category === filter);

  const toggleRead = (id: string) => {
    setReadIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <ModalShell
      title="Studio Bookshelf & Resources"
      subtitle="Curated developer guides, creative coding notes & reading tracker"
      icon={<BookOpen className="w-5 h-5" />}
      theme={theme}
      onClose={onClose}
      maxWidthClass="max-w-3xl"
    >
      {/* Category Filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-pixel transition ${
              filter === cat
                ? 'bg-gradient-to-r from-[#FF8FB8] to-[#75BDF5] text-white shadow-sm'
                : isNight
                ? 'bg-white/10 text-[#C8B6FF] hover:bg-white/15'
                : 'bg-white/80 text-[#394568] border border-[#FFD1E3]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Book Cards */}
      <div className="space-y-3">
        {visibleBooks.map((book) => {
          const isFinished = readIds.includes(book.id);
          return (
            <div
              key={book.id}
              className={`rounded-2xl p-4 flex flex-col sm:flex-row gap-4 transition ${
                isNight
                  ? 'bg-[#28214D]/90 border border-[#C8B6FF]/20'
                  : 'bg-white/90 border border-[#FFD1E3]'
              }`}
            >
              {/* Pixel Book Spine Icon */}
              <div
                className="w-full sm:w-14 h-12 sm:h-auto rounded-xl flex items-center justify-center shrink-0 font-pixel text-white text-xs shadow-sm"
                style={{ backgroundColor: book.spineColor }}
              >
                {book.category.slice(0, 3).toUpperCase()}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <h3 className="font-bold text-sm sm:text-base">{book.title}</h3>
                  <span className="text-xs opacity-70">by {book.author}</span>
                </div>
                <p className="text-xs opacity-80 leading-relaxed mb-2.5">
                  {book.summary}
                </p>

                <ul className="space-y-1 mb-3">
                  {book.keyTakeaways.map((tip) => (
                    <li key={tip} className="text-xs flex items-start gap-1.5 opacity-90">
                      <span className="text-[#FF6FAE] font-bold">▸</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-1 max-w-xs">
                    <div
                      className={`h-2 flex-1 rounded-full overflow-hidden ${
                        isNight ? 'bg-white/10' : 'bg-[#F3EBFF]'
                      }`}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${isFinished ? 100 : book.progress}%`,
                          backgroundColor: book.spineColor,
                        }}
                      />
                    </div>
                    <span className="text-[11px] font-mono">
                      {isFinished ? '100%' : `${book.progress}%`}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleRead(book.id)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${
                        isFinished
                          ? 'bg-[#7CE0B8]/25 text-[#45A882]'
                          : 'bg-[#FFD1E3]/40 hover:bg-[#FFD1E3]/70 text-[#FF6FAE]'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {isFinished ? 'Completed' : 'Mark Read'}
                    </button>
                    <a
                      href={book.url}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 bg-[#A8D8FF]/30 hover:bg-[#A8D8FF]/55 transition"
                    >
                      Docs
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </ModalShell>
  );
};
