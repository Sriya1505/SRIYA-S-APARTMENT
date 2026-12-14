import React, { useEffect, useState } from 'react';
import { BarChart3, BookOpen, Library, Paintbrush, ShoppingBag } from 'lucide-react';
import { useCharacterState } from '../character/CharacterStateManager';
import { useApartment } from '../context/ApartmentContext';
import { ModalShell } from '../components/modals/ModalShell';
import { useCustomization } from '../editor/CustomizationContext';
import { BOOK_CATALOG, LibraryBook, getLibraryBook } from './BookCatalog';
import { BookDetails } from './BookDetails';
import { BookReader } from './BookReader';
import { Bookshelf } from './Bookshelf';
import { BookWishlist } from './BookWishlist';
import { LibraryCustomization } from './LibraryCustomization';
import { useLibrary } from './LibraryContext';
import { ReadingTracker } from './ReadingTracker';

type LibraryTab = 'shelves' | 'reader' | 'bookstore' | 'tracker' | 'customize';

interface PersonalLibraryProps {
  onClose: () => void;
}

export const PersonalLibrary: React.FC<PersonalLibraryProps> = ({ onClose }) => {
  const { state, moveCharacterTo, pushToast } = useApartment();
  const { playTransientAnim } = useCharacterState();
  const { setEditMode } = useCustomization();
  const {
    ownedBookIds,
    activeBookId,
    setActiveBookId,
    readerOpenForBookId,
    setReaderOpenForBookId,
    pickUpBookToCarry,
  } = useLibrary();

  const [tab, setTab] = useState<LibraryTab>(readerOpenForBookId ? 'reader' : 'shelves');

  const selectedBook: LibraryBook =
    (activeBookId ? getLibraryBook(activeBookId) : undefined) ??
    (ownedBookIds[0] ? getLibraryBook(ownedBookIds[0]) : undefined) ??
    BOOK_CATALOG[0];

  const readerBook: LibraryBook =
    (readerOpenForBookId ? getLibraryBook(readerOpenForBookId) : undefined) ?? selectedBook;

  useEffect(() => {
    if (readerOpenForBookId) {
      setTab('reader');
    }
  }, [readerOpenForBookId]);

  const handleStartReading = (book: LibraryBook) => {
    setActiveBookId(book.id);
    setReaderOpenForBookId(book.id);
    setTab('reader');
    if (state.currentRoom === 'study') {
      moveCharacterTo(558, 668, 'reading', `Reading "${book.title}" in the cozy reading chair 📖`);
    }
    playTransientAnim('READING', 2000);
  };

  const handleCarryBook = (book: LibraryBook) => {
    pickUpBookToCarry(book.id);
    playTransientAnim('INTERACTING', 1100);
    pushToast(
      '📚',
      `Sriya is carrying "${book.title}"! Click the Study Desk or Bedroom Bedside Table to place it.`
    );
  };

  return (
    <ModalShell
      title="Sriya's Personal Library"
      subtitle="Rina Kent · Ana Huang · Dork Diaries · Interactive Bookshelves, Reader, Bookstore & Tracker"
      icon={<Library className="w-5 h-5" />}
      theme={state.timeOfDay === 'night' ? 'night' : 'day'}
      onClose={() => {
        setReaderOpenForBookId(null);
        onClose();
      }}
      maxWidthClass="max-w-6xl"
    >
      {/* Top Library Navigation Bar */}
      <div className="flex flex-wrap items-center gap-1.5 mb-4">
        {(
          [
            { id: 'shelves', label: 'Bookshelves', icon: <Library className="w-3.5 h-3.5" /> },
            { id: 'reader', label: 'Reading Desk', icon: <BookOpen className="w-3.5 h-3.5" /> },
            { id: 'bookstore', label: 'Bookstore & Wishlist', icon: <ShoppingBag className="w-3.5 h-3.5" /> },
            { id: 'tracker', label: 'Reading Tracker', icon: <BarChart3 className="w-3.5 h-3.5" /> },
            { id: 'customize', label: 'Customize Library', icon: <Paintbrush className="w-3.5 h-3.5" /> },
          ] as const
        ).map((nav) => (
          <button
            key={nav.id}
            type="button"
            onClick={() => setTab(nav.id)}
            className={`px-3 py-2 rounded-xl font-pixel text-[9px] flex items-center gap-1.5 transition ${
              tab === nav.id
                ? 'bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white shadow-sm'
                : 'bg-white/90 text-[#303B60] border border-[#D9EEFF] hover:bg-[#FFEBF4]'
            }`}
          >
            {nav.icon}
            <span>{nav.label}</span>
          </button>
        ))}
      </div>

      {/* Active Tab View */}
      {tab === 'shelves' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <Bookshelf
              selectedBookId={selectedBook.id}
              onSelectBook={(bk) => {
                setActiveBookId(bk.id);
                playTransientAnim('INTERACTING', 800);
              }}
              onOpenStore={() => setTab('bookstore')}
            />
          </div>
          <div className="lg:col-span-5">
            <BookDetails
              book={selectedBook}
              onStartReading={handleStartReading}
              onCarryBook={handleCarryBook}
              onSelectSiblingBook={(sib) => {
                setActiveBookId(sib.id);
                if (!ownedBookIds.includes(sib.id)) {
                  setTab('bookstore');
                }
              }}
            />
          </div>
        </div>
      )}

      {tab === 'reader' && (
        <BookReader
          book={readerBook}
          onCloseReader={() => {
            setReaderOpenForBookId(null);
            setTab('shelves');
          }}
        />
      )}

      {tab === 'bookstore' && <BookWishlist />}

      {tab === 'tracker' && <ReadingTracker />}

      {tab === 'customize' && (
        <LibraryCustomization
          onOpenFullEditMode={() => {
            setEditMode(true);
            onClose();
          }}
        />
      )}
    </ModalShell>
  );
};
