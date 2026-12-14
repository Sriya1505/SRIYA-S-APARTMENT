import React, { useMemo, useState } from 'react';
import { BookOpen, Check, RotateCcw, Sparkles, X } from 'lucide-react';
import { useApartment } from '../../context/ApartmentContext';
import { RectCollider } from '../../engine/collisionSystem';
import { BOOK_CATALOG, LibraryBook } from '../../library/BookCatalog';
import { useLibrary } from '../../library/LibraryContext';
import { useWorld } from '../../world/WorldContext';
import { useCity } from '../CityContext';
import { InteriorNpcAgent } from '../NPCActivityController';
import { StoreHotspot, StoreInteriorShell, StoreSeatOption } from './StoreInteriorShell';

interface BookstoreInteriorProps {
  onExitToCity: () => void;
}

type BookstoreSection =
  | 'fiction-romance'
  | 'fantasy-mystery'
  | 'tech-cs'
  | 'programming'
  | 'personal-dev'
  | 'stationery';

interface BookstoreEntry {
  id: string;
  section: BookstoreSection;
  title: string;
  author: string;
  tag: string;
  color: string;
  summary: string;
  libraryBookRef?: LibraryBook;
}

const SPECIALTY_BOOKS: BookstoreEntry[] = [
  // Fantasy & Mystery
  { id: 'bs-fm-1', section: 'fantasy-mystery', title: 'Crown of Starlit Petals', author: 'Elena Vance', tag: 'Fantasy', color: '#8E6DE0', summary: 'A celestial academy where starlight weavers unlock hidden realm libraries.' },
  { id: 'bs-fm-2', section: 'fantasy-mystery', title: 'The Midnight Tea Shop Mystery', author: 'Clara Lin', tag: 'Cozy Mystery', color: '#5B4B8A', summary: 'A young archivist decodes pastel postcards left inside rare first editions.' },
  { id: 'bs-fm-3', section: 'fantasy-mystery', title: 'Chronicles of the Cloud Citadel', author: 'Sora Takahashi', tag: 'Fantasy', color: '#75BDF5', summary: 'Floating pastel islands connected by glass sky-trains and ancient maps.' },
  // Technology & CS
  { id: 'bs-cs-1', section: 'tech-cs', title: 'Visual Data Structures & Algorithms', author: 'Dr. A. Mehta', tag: 'Computer Science', color: '#5BA4E6', summary: 'Trees, graphs, dynamic programming and complexity explained with clean diagrams.' },
  { id: 'bs-cs-2', section: 'tech-cs', title: 'Designing Distributed Systems', author: 'M. Sato', tag: 'Systems', color: '#303B60', summary: 'Modern architecture, consensus, caching and resilient cloud applications.' },
  { id: 'bs-cs-3', section: 'tech-cs', title: 'Human-Centered UI Engineering', author: 'N. Kapoor', tag: 'Design & Tech', color: '#FF9FCB', summary: 'Craft delightful, accessible interfaces with crisp visual hierarchy.' },
  // Programming & Coding
  { id: 'bs-pr-1', section: 'programming', title: 'TypeScript Mastery for Builders', author: 'R. Verma', tag: 'Programming', color: '#3B82F6', summary: 'Strict types, generics, React architecture and production testing patterns.' },
  { id: 'bs-pr-2', section: 'programming', title: 'Python Creative Coding & AI', author: 'L. Chen', tag: 'Coding', color: '#58C482', summary: 'Automations, data notebooks, neural networks and creative graphics in Python.' },
  { id: 'bs-pr-3', section: 'programming', title: 'Pixel Game Engines from Scratch', author: 'K. Patel', tag: 'Game Dev', color: '#FF6FAD', summary: 'Tilemaps, sprite animation state machines, collisions and cozy world design.' },
  // Personal Development
  { id: 'bs-pd-1', section: 'personal-dev', title: 'Gentle Focus & Deep Creativity', author: 'S. Iyer', tag: 'Personal Growth', color: '#F4A261', summary: 'Sustainable study rituals, joyful habit loops and calm daily planning.' },
  { id: 'bs-pd-2', section: 'personal-dev', title: 'Designing Your Dream Routine', author: 'M. Brooks', tag: 'Productivity', color: '#CDBBFF', summary: 'Build a balanced life around reading, coding, wellness and creative rest.' },
  // Journals, Notebooks & Stationery
  { id: 'bs-st-1', section: 'stationery', title: 'Sakura Dotted Reading Journal', author: 'Starlight Press', tag: 'Journal', color: '#FF9FCB', summary: '240 cream dot-grid pages with reading trackers, book review templates & ribbon.' },
  { id: 'bs-st-2', section: 'stationery', title: 'Pastel Grid Study Notebook Trio', author: 'Starlight Press', tag: 'Notebooks', color: '#A8D8FF', summary: 'Blush, sky-blue and lavender soft-touch notebooks for notes & sketches.' },
  { id: 'bs-st-3', section: 'stationery', title: 'Pastel Fountain Pen & Bookmark Set', author: 'Starlight Press', tag: 'Stationery', color: '#FFE082', summary: 'Fine-nib pastel pen, brass floral bookmarks & translucent sticky tabs.' },
];

const BOOKSTORE_COLLIDERS: RectCollider[] = [
  { id: 'bs-shelves', label: 'Bookstore Shelves', x: 110, y: 598, w: 1220, h: 20 },
  { id: 'bs-display-table', label: 'Book Display Table', x: 542, y: 726, w: 210, h: 42 },
];

const READING_SEATS: StoreSeatOption[] = [
  {
    id: 'bs-armchair',
    label: 'Cozy Reading Corner Armchair',
    seatX: 1152,
    seatY: 736,
    standX: 1152,
    standY: 794,
    facing: 'front',
    anim: 'READING',
  },
  {
    id: 'bs-reading-table',
    label: 'Reading Table Chair',
    seatX: 256,
    seatY: 742,
    standX: 256,
    standY: 796,
    facing: 'front',
    anim: 'READING',
  },
];

const BOOKSTORE_NPCS: InteriorNpcAgent[] = [
  {
    id: 'bs-npc-chloe',
    name: 'Chloe',
    role: 'Reader',
    hairColor: '#D49B6A',
    outfitColor: '#CDBBFF',
    accentColor: '#F3EBFF',
    x: 340,
    y: 676,
    facingLeft: false,
    step: 0,
    phase: 'browsing',
    chatBubble: 'Ooh, new romance & fantasy releases! 📖',
    speed: 68,
    waypointIdx: 0,
    pauseTimer: 2,
    waypoints: [
      { x: 260, y: 668, phase: 'browsing', durationSec: 6, chatLine: 'Checking the Fiction & Romance wall ♡' },
      { x: 645, y: 696, phase: 'browsing', durationSec: 5, chatLine: 'Love this featured display table ✨' },
      { x: 960, y: 668, phase: 'browsing', durationSec: 6, chatLine: 'Picking a pastel reading journal 📔' },
    ],
  },
  {
    id: 'bs-npc-arjun',
    name: 'Arjun',
    role: 'Tech Reader',
    hairColor: '#2B2D42',
    outfitColor: '#A8D8FF',
    accentColor: '#EBF6FF',
    x: 840,
    y: 728,
    facingLeft: true,
    step: 0,
    phase: 'browsing',
    chatBubble: 'Reading coding & UI design books 💻',
    speed: 64,
    waypointIdx: 0,
    pauseTimer: 3,
    waypoints: [
      { x: 740, y: 668, phase: 'browsing', durationSec: 6, chatLine: 'Great CS & Programming section!' },
      { x: 1020, y: 748, phase: 'seated', durationSec: 8, chatLine: 'Such a peaceful reading corner 📚' },
    ],
  },
];

const SECTION_TABS: { id: BookstoreSection; label: string; icon: string; x: number }[] = [
  { id: 'fiction-romance', label: 'Fiction & Romance', icon: '💗', x: 240 },
  { id: 'fantasy-mystery', label: 'Fantasy & Mystery', icon: '✨', x: 430 },
  { id: 'tech-cs', label: 'Tech & CS', icon: '💻', x: 620 },
  { id: 'programming', label: 'Programming', icon: '📘', x: 810 },
  { id: 'personal-dev', label: 'Personal Dev', icon: '🌿', x: 1000 },
  { id: 'stationery', label: 'Journals & Pens', icon: '📔', x: 1190 },
];

export const BookstoreInterior: React.FC<BookstoreInteriorProps> = ({ onExitToCity }) => {
  const { setActivePanel, pushToast } = useApartment();
  const { ownedBookIds, addBookToLibrary, setActiveBookId, setReaderOpenForBookId } = useLibrary();
  const { collectedBooks, collectBook, completeCityQuest } = useCity();
  const { logWorldActivity } = useWorld();

  const [browseSection, setBrowseSection] = useState<BookstoreSection | null>(null);
  const [heldBook, setHeldBook] = useState<BookstoreEntry | null>(null);
  const [readingOverlay, setReadingOverlay] = useState<BookstoreEntry | null>(null);
  const [activeSeat, setActiveSeat] = useState<StoreSeatOption | null>(null);

  const allEntries = useMemo<BookstoreEntry[]>(() => {
    const fictionEntries: BookstoreEntry[] = BOOK_CATALOG.map((b) => ({
      id: `cat-${b.id}`,
      section: 'fiction-romance',
      title: b.title,
      author: b.author,
      tag: b.series,
      color: b.coverPalette.bg,
      summary: b.description,
      libraryBookRef: b,
    }));
    return [...fictionEntries, ...SPECIALTY_BOOKS];
  }, []);

  const sectionBooks = useMemo(
    () => (browseSection ? allEntries.filter((b) => b.section === browseSection) : []),
    [allEntries, browseSection]
  );

  const isOwned = (entry: BookstoreEntry) =>
    entry.libraryBookRef
      ? ownedBookIds.includes(entry.libraryBookRef.id)
      : collectedBooks.includes(entry.title);

  const handleCollectBook = (entry: BookstoreEntry) => {
    if (entry.libraryBookRef) {
      addBookToLibrary(entry.libraryBookRef.id);
    }
    collectBook(entry.title);
    completeCityQuest('q-book');
    logWorldActivity(`Collected "${entry.title}" at Starlight Bookstore 📚`);
    pushToast('📚', `Added "${entry.title}" to Sriya’s Study Room Library (Free) ♡`);
  };

  const handleReadEntry = (entry: BookstoreEntry) => {
    setBrowseSection(null);
    if (entry.libraryBookRef) {
      addBookToLibrary(entry.libraryBookRef.id);
      setActiveBookId(entry.libraryBookRef.id);
      setReaderOpenForBookId(entry.libraryBookRef.id);
      setActivePanel('books');
    } else {
      setReadingOverlay(entry);
    }
  };

  const hotspots = useMemo<StoreHotspot[]>(
    () => [
      ...SECTION_TABS.map((sec) => ({
        id: `shelf-${sec.id}`,
        label: `Browse ${sec.label}`,
        x: sec.x,
        y: 644,
        radius: 95,
        onActivate: () => setBrowseSection(sec.id),
      })),
      {
        id: 'display-table',
        label: 'Inspect Featured Book Display Table',
        x: 646,
        y: 742,
        radius: 115,
        onActivate: () => setBrowseSection('fiction-romance'),
      },
      {
        id: 'seat-armchair',
        label: 'Sit & Read in Cozy Reading Corner',
        x: 1152,
        y: 746,
        radius: 115,
        onActivate: () => setActiveSeat(READING_SEATS[0]),
      },
      {
        id: 'seat-table',
        label: 'Sit at Reading Table',
        x: 256,
        y: 746,
        radius: 110,
        onActivate: () => setActiveSeat(READING_SEATS[1]),
      },
      {
        id: 'checkout-counter',
        label: 'Checkout Counter · Bookseller Clara',
        x: 132,
        y: 664,
        radius: 105,
        onActivate: () => {
          if (heldBook) {
            handleCollectBook(heldBook);
            setHeldBook(null);
          } else {
            pushToast('📚', 'Bookseller Clara: "Every book is free! Pick any book & bring it here or collect directly ♡"');
          }
        },
      },
    ],
    [heldBook]
  );

  return (
    <StoreInteriorShell
      title="Starlight Bookstore & Library"
      icon="📚"
      accentColor="#8E6DE0"
      bgColor="#F7F2FF"
      colliders={BOOKSTORE_COLLIDERS}
      hotspots={hotspots}
      initialNpcs={BOOKSTORE_NPCS}
      modalOpen={browseSection !== null || readingOverlay !== null}
      carryingAnim={heldBook ? 'READING' : null}
      activeSeat={activeSeat}
      onStandUpSeat={() => setActiveSeat(null)}
      onExit={onExitToCity}
      headerActions={
        <>
          <button
            type="button"
            onClick={() => setBrowseSection('fiction-romance')}
            className="px-3 py-1.5 rounded-xl bg-[#8E6DE0] text-white font-pixel text-[9px] flex items-center gap-1"
          >
            <BookOpen className="w-3 h-3" /> Browse All Shelves (Free)
          </button>
          {heldBook && (
            <button
              type="button"
              onClick={() => {
                handleCollectBook(heldBook);
                setHeldBook(null);
              }}
              className="px-2.5 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-pixel text-[9px]"
            >
              Keep "{heldBook.title.slice(0, 14)}" ♡
            </button>
          )}
          {heldBook && (
            <button
              type="button"
              onClick={() => {
                pushToast('↩️', `Returned "${heldBook.title}" neatly to the shelf!`);
                setHeldBook(null);
              }}
              className="px-2.5 py-1.5 rounded-xl bg-white border border-[#CDBBFF] text-[#303B60] font-pixel text-[9px] flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Return
            </button>
          )}
        </>
      }
      bottomBar={
        activeSeat ? (
          <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 flex flex-wrap items-center gap-2 px-4 py-2.5 rounded-3xl glass-pastel border-2 border-[#CDBBFF] shadow-xl">
            <span className="font-pixel text-[9px] text-[#8E6DE0]">📖 {activeSeat.label}</span>
            <button
              type="button"
              onClick={() =>
                heldBook ? handleReadEntry(heldBook) : setBrowseSection('fiction-romance')
              }
              className="px-3 py-1.5 rounded-xl bg-[#8E6DE0] text-white font-pixel text-[9px]"
            >
              {heldBook ? `Read "${heldBook.title.slice(0, 16)}"` : 'Pick a Book to Read'}
            </button>
            <button
              type="button"
              onClick={() => setActiveSeat(null)}
              className="px-3 py-1.5 rounded-xl bg-[#303B60] text-white font-pixel text-[9px]"
            >
              Stand Up (SPACE)
            </button>
          </div>
        ) : undefined
      }
      renderSvgScene={({ handleFloorClick }) => (
        <g className="pixel-crisp">
          <defs>
            <pattern id="bookWoodFloor" width="80" height="40" patternUnits="userSpaceOnUse">
              <rect width="80" height="40" fill="#F3DEC5" />
              <line x1="0" y1="20" x2="80" y2="20" stroke="#DFC09C" strokeWidth="1.5" />
              <line x1="40" y1="0" x2="40" y2="20" stroke="#DFC09C" strokeWidth="1.5" />
            </pattern>
          </defs>

          {/* Warm Pastel Lavender-Cream Walls & Fairy Lights */}
          <rect x="0" y="0" width="1440" height="622" fill="#FBF5FF" />
          <path
            d="M 120 96 Q 420 144 720 100 T 1320 98"
            fill="none"
            stroke="#5A4B7C"
            strokeWidth="2"
          />
          {[180, 320, 460, 600, 740, 880, 1020, 1160, 1300].map((fx, i) => (
            <circle
              key={fx}
              cx={fx}
              cy={i % 2 === 0 ? 112 : 122}
              r="5"
              fill={i % 2 === 0 ? '#FFD166' : '#FF9FCB'}
              className="animate-twinkle"
            />
          ))}

          {/* Walkable Warm Wood Floor */}
          <rect
            x="0"
            y="622"
            width="1440"
            height="278"
            fill="url(#bookWoodFloor)"
            onClick={handleFloorClick}
            style={{ cursor: 'pointer' }}
          />

          {/* Checkout Counter (Far Left) with Bookseller Clara */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => {
              if (heldBook) {
                handleCollectBook(heldBook);
                setHeldBook(null);
              } else {
                setBrowseSection('fiction-romance');
              }
            }}
          >
            <rect x="44" y="458" width="124" height="160" rx="10" fill="#FFF8F5" stroke="#8E6DE0" strokeWidth="2.4" />
            <rect x="86" y="394" width="38" height="36" rx="10" fill="#5B3A29" stroke="#303B60" strokeWidth="1.5" />
            <rect x="92" y="402" width="26" height="22" rx="6" fill="#FFE0C8" />
            <circle cx="100" cy="412" r="2" fill="#303B60" />
            <circle cx="110" cy="412" r="2" fill="#303B60" />
            <rect x="84" y="428" width="42" height="34" rx="8" fill="#CDBBFF" stroke="#303B60" strokeWidth="1.5" />
            <text x="106" y="544" textAnchor="middle" fill="#8E6DE0" fontFamily="'Silkscreen', monospace" fontSize="7.5">
              CHECKOUT ♡
            </text>
          </g>

          {/* 6 Tall Organized Floor-to-Ceiling Bookstore Shelves */}
          {SECTION_TABS.map((sec, idx) => {
            const x = sec.x - 84;
            return (
              <g
                key={sec.id}
                className="interactive-hotspot"
                role="button"
                tabIndex={0}
                onClick={() => setBrowseSection(sec.id)}
              >
                <rect x={x} y="156" width="168" height="462" rx="8" fill="#D9A782" stroke="#303B60" strokeWidth="2.2" />
                <rect x={x + 10} y="166" width="148" height="24" rx="6" fill="#303B60" />
                <text x={sec.x} y="181" textAnchor="middle" fill="#FFE082" fontFamily="'Silkscreen', monospace" fontSize="6.5">
                  {sec.label.toUpperCase()}
                </text>
                {[246, 326, 406, 486, 566].map((sy, r) => (
                  <g key={sy}>
                    <rect x={x + 10} y={sy} width="148" height="8" fill="#B8835A" />
                    {[0, 1, 2, 3, 4, 5].map((b) => {
                      const cols = ['#FF6FAD', '#8E6DE0', '#5BA4E6', '#FFD166', '#58C482', '#FF9FCB'];
                      return (
                        <rect
                          key={b}
                          x={x + 16 + b * 22}
                          y={sy - 44 - ((b + r + idx) % 2) * 8}
                          width="17"
                          height={44 + ((b + r + idx) % 2) * 8}
                          rx="2"
                          fill={cols[(b + r + idx) % cols.length]}
                          stroke="#303B60"
                          strokeWidth="1"
                        />
                      );
                    })}
                  </g>
                ))}
              </g>
            );
          })}

          {/* Central Featured Book Display Table */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => setBrowseSection('fiction-romance')}
          >
            <rect x="538" y="718" width="218" height="58" rx="12" fill="#FFF8F5" stroke="#303B60" strokeWidth="2.2" />
            <rect x="556" y="728" width="44" height="30" rx="4" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.2" />
            <rect x="614" y="728" width="44" height="30" rx="4" fill="#CDBBFF" stroke="#303B60" strokeWidth="1.2" />
            <rect x="672" y="728" width="44" height="30" rx="4" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.2" />
            <text x="647" y="770" textAnchor="middle" fill="#8E6DE0" fontFamily="'Silkscreen', monospace" fontSize="7">
              BESTSELLERS TABLE ✨
            </text>
          </g>

          {/* Left Reading Table & Chair */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => setActiveSeat(READING_SEATS[1])}
          >
            <ellipse cx="256" cy="752" rx="86" ry="38" fill="#EFE6FF" opacity="0.86" />
            <rect x="228" y="716" width="56" height="44" rx="12" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.8" />
            <rect x="292" y="724" width="66" height="42" rx="8" fill="#E8C39E" stroke="#303B60" strokeWidth="1.8" />
            <rect x="308" y="732" width="28" height="18" rx="3" fill="#FFFDF9" stroke="#FF9FCB" strokeWidth="1.2" />
          </g>

          {/* Right Dedicated Cozy Reading Corner (Armchair, Fluffy Rug & Warm Floor Lamp) */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => setActiveSeat(READING_SEATS[0])}
          >
            <ellipse cx="1152" cy="752" rx="108" ry="44" fill="#FFFBF6" stroke="#E8C9B8" strokeWidth="2" />
            <rect x="1104" y="698" width="96" height="72" rx="18" fill="#FF9FCB" stroke="#303B60" strokeWidth="2" />
            <rect x="1118" y="710" width="68" height="44" rx="10" fill="#FFE6F2" />
            {/* Warm Floor Reading Lamp */}
            <circle cx="1226" cy="692" r="24" fill="#FFE6B0" opacity="0.45" />
            <rect x="1223" y="692" width="6" height="62" fill="#303B60" />
            <polygon points="1210,694 1242,694 1236,674 1216,674" fill="#FFD1A9" stroke="#303B60" strokeWidth="1.4" />
            <text x="1152" y="788" textAnchor="middle" fill="#FF6FAD" fontFamily="'Silkscreen', monospace" fontSize="7">
              READING CORNER 📖
            </text>
          </g>
        </g>
      )}
    >
      {/* Interactive Bookstore Shelf Modal */}
      {browseSection && (
        <div
          className="fixed inset-0 z-50 bg-[#303B60]/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
          onClick={() => setBrowseSection(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#F7F2FF] to-[#EBF6FF] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[88vh] text-[#303B60]"
          >
            <div className="px-5 py-3.5 bg-gradient-to-r from-[#CDBBFF]/85 via-[#FFE6F2] to-[#A8D8FF]/75 border-b border-white flex items-center justify-between">
              <div>
                <h2 className="font-pixel text-sm text-[#303B60]">
                  📚 STARLIGHT BOOKSTORE SHELVES
                </h2>
                <p className="text-[11px] text-[#303B60]/80">
                  Pick up, read previews, or add any book for free straight into Sriya’s Study Room Library!
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBrowseSection(null)}
                className="p-2 rounded-xl bg-white/90 text-[#303B60]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 pt-3 pb-2 flex flex-wrap gap-1.5 bg-white/60 border-b border-white">
              {SECTION_TABS.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setBrowseSection(sec.id)}
                  className={`px-3 py-1.5 rounded-xl font-pixel text-[9px] transition ${
                    browseSection === sec.id
                      ? 'bg-[#8E6DE0] text-white shadow-sm'
                      : 'bg-white text-[#303B60] border border-[#E6DBFF]'
                  }`}
                >
                  {sec.icon} {sec.label}
                </button>
              ))}
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 content-start">
              {sectionBooks.map((entry) => {
                const owned = isOwned(entry);
                return (
                  <div
                    key={entry.id}
                    className="p-3.5 rounded-2xl bg-white/95 border-2 border-white hover:border-[#CDBBFF] shadow-sm flex flex-col justify-between gap-2.5"
                  >
                    <div className="flex gap-3">
                      <div
                        className="w-12 h-16 rounded-lg shrink-0 border border-[#303B60]/40 shadow-sm flex items-center justify-center text-white text-lg"
                        style={{ backgroundColor: entry.color }}
                      >
                        📖
                      </div>
                      <div className="min-w-0">
                        <span className="text-[9px] font-pixel text-[#8E6DE0]">{entry.tag}</span>
                        <h4 className="font-bold text-xs leading-tight">{entry.title}</h4>
                        <p className="text-[10px] text-[#6A739C]">{entry.author}</p>
                        <p className="text-[10px] text-[#4C5578] line-clamp-2 mt-1">
                          {entry.summary}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setHeldBook(entry);
                          setBrowseSection(null);
                          pushToast('📖', `Picked up "${entry.title}"! Sit in the reading corner or collect it ♡`);
                        }}
                        className="flex-1 py-1.5 px-2 rounded-xl bg-[#F3EBFF] text-[#303B60] text-[10px] font-bold hover:bg-[#E7D8FF]"
                      >
                        Pick Up
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReadEntry(entry)}
                        className="flex-1 py-1.5 px-2 rounded-xl bg-[#EBF6FF] text-[#303B60] text-[10px] font-bold hover:bg-[#D9EEFF]"
                      >
                        Read
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCollectBook(entry)}
                        className={`w-full py-1.5 px-2 rounded-xl text-[10px] font-pixel flex items-center justify-center gap-1 ${
                          owned
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-[#FF6FAD] text-white'
                        }`}
                      >
                        {owned ? (
                          <>
                            <Check className="w-3 h-3" /> In Study Library
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3 h-3" /> Add to Study Library (Free) ♡
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Specialty Book Quick Reader Modal */}
      {readingOverlay && (
        <div
          className="fixed inset-0 z-50 bg-[#303B60]/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setReadingOverlay(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-[#FFFDF9] border-2 border-[#CDBBFF] shadow-2xl p-6 space-y-4 text-[#303B60]"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-pixel text-[9px] text-[#8E6DE0]">{readingOverlay.tag}</span>
                <h3 className="font-pixel text-base mt-0.5">{readingOverlay.title}</h3>
                <p className="text-xs text-[#6A739C]">by {readingOverlay.author}</p>
              </div>
              <button
                type="button"
                onClick={() => setReadingOverlay(null)}
                className="p-2 rounded-xl bg-[#F3EBFF]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 rounded-2xl bg-[#FFF8F5] border border-[#FFE0EE] text-xs leading-relaxed">
              {readingOverlay.summary}
            </div>
            <button
              type="button"
              onClick={() => {
                handleCollectBook(readingOverlay);
                setReadingOverlay(null);
              }}
              className="w-full py-2.5 rounded-2xl bg-[#8E6DE0] text-white font-pixel text-[10px]"
            >
              ADD TO STUDY ROOM LIBRARY (FREE) ♡
            </button>
          </div>
        </div>
      )}
    </StoreInteriorShell>
  );
};
