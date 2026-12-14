import React from 'react';
import { LibraryBook } from '../library/BookCatalog';
import { BookUserProgress, LibraryShelfId } from '../library/ReadingProgress';
import { TooltipPayload } from '../types/apartment';

interface StudyLibraryProps {
  isNight: boolean;
  bookshelfColor: string;
  shelfArrangement: 'classic-wood' | 'pastel-cream' | 'blush-boutique' | 'midnight-luxe';
  fairyLightsOn: boolean;
  rinaBooks: LibraryBook[];
  anaBooks: LibraryBook[];
  dorkBooks: LibraryBook[];
  progressByBook: Record<string, BookUserProgress>;
  onOpenShelf: (shelf: LibraryShelfId, walkX: number, shelfTitle: string) => void;
  onHover: (tip: TooltipPayload | null) => void;
  onOrganizeDecor: () => void;
}

const CURATED_ROWS: {
  bay: 0 | 1 | 2;
  row: number;
  categoryTag?: string;
  spines: { color: string; accent: string; h: number; w: number; label?: string }[];
  horizontalStack?: { colors: string[] };
  hasTinyPlant?: boolean;
  hasBookend?: boolean;
  codingDecor?: 'brackets' | 'laptop' | 'mug';
}[] = [
  // Bay 0 (Novels & Romance): color-graded rose, wine, blush & cream
  {
    bay: 0,
    row: 0,
    spines: [
      { color: '#6D214F', accent: '#FFD1E6', h: 50, w: 16 },
      { color: '#B33771', accent: '#FFF8F5', h: 46, w: 14 },
      { color: '#E84393', accent: '#FFE6F2', h: 52, w: 16 },
      { color: '#FF9FCB', accent: '#303B60', h: 44, w: 14 },
      { color: '#FFC4E0', accent: '#6D214F', h: 48, w: 15 },
    ],
    hasBookend: true,
  },
  {
    bay: 0,
    row: 2,
    spines: [
      { color: '#4B1833', accent: '#F4B6C2', h: 52, w: 15 },
      { color: '#833471', accent: '#FFF8F5', h: 46, w: 15 },
      { color: '#D980FA', accent: '#303B60', h: 44, w: 14 },
    ],
    horizontalStack: { colors: ['#FF9FCB', '#FFF8F5', '#CDBBFF'] },
  },
  {
    bay: 0,
    row: 4,
    spines: [
      { color: '#FF6FAD', accent: '#FFFDF9', h: 48, w: 16 },
      { color: '#FDA7DF', accent: '#303B60', h: 46, w: 15 },
      { color: '#F8A5C2', accent: '#FFF8F5', h: 50, w: 16 },
      { color: '#FFE6F2', accent: '#FF6FAD', h: 44, w: 14 },
    ],
    hasTinyPlant: true,
  },
  // Bay 1 (Fiction & Fantasy): deep lavender, twilight plum, pastel lilac & starlight gold
  {
    bay: 1,
    row: 0,
    spines: [
      { color: '#3B2C68', accent: '#E8C58E', h: 52, w: 16 },
      { color: '#5F4B8B', accent: '#FFE6F2', h: 48, w: 15 },
      { color: '#8B68E8', accent: '#FFF8F5', h: 50, w: 16 },
      { color: '#B598F7', accent: '#303B60', h: 44, w: 14 },
      { color: '#DCD0FF', accent: '#5F4B8B', h: 46, w: 15 },
    ],
    hasTinyPlant: true,
  },
  {
    bay: 1,
    row: 3,
    spines: [
      { color: '#303B60', accent: '#A8D8FF', h: 50, w: 16 },
      { color: '#575FCF', accent: '#FFF8F5', h: 46, w: 15 },
      { color: '#A88BFF', accent: '#FFE699', h: 48, w: 15 },
    ],
    horizontalStack: { colors: ['#CDBBFF', '#FFE6F2', '#A8D8FF'] },
  },
  // Bay 2 (COMPUTER SCIENCE & SOFTWARE ENGINEERING): navy, royal blue, lavender, teal, pastel pink & cream textbooks
  {
    bay: 2,
    row: 0,
    categoryTag: 'PROGRAMMING',
    spines: [
      { color: '#1D3557', accent: '#FFE082', h: 52, w: 17, label: 'PY' },
      { color: '#2B3A67', accent: '#A8D8FF', h: 48, w: 16, label: 'CLN' },
      { color: '#4E3B7B', accent: '#FFE6F2', h: 50, w: 16, label: 'JAV' },
      { color: '#F7EFE7', accent: '#1D3557', h: 45, w: 15, label: 'C' },
      { color: '#30475E', accent: '#FFE59E', h: 49, w: 16, label: 'JS' },
    ],
    codingDecor: 'brackets',
  },
  {
    bay: 2,
    row: 1,
    categoryTag: 'DSA',
    spines: [
      { color: '#162447', accent: '#FF9FCB', h: 54, w: 18, label: 'CLRS' },
      { color: '#2A7B88', accent: '#FFE6F2', h: 46, w: 16, label: 'ALG' },
      { color: '#2541B2', accent: '#D9EEFF', h: 50, w: 16, label: 'DSA' },
    ],
    horizontalStack: { colors: ['#1F6F78', '#FFF8F5', '#CDBBFF'] },
  },
  {
    bay: 2,
    row: 2,
    categoryTag: 'DATABASES',
    spines: [
      { color: '#1B4965', accent: '#BEE9E8', h: 53, w: 18, label: 'DBMS' },
      { color: '#2C6E7F', accent: '#FFF8F5', h: 50, w: 17, label: 'DB' },
      { color: '#4A5D8F', accent: '#FFD4E6', h: 46, w: 16, label: 'SQL' },
    ],
    codingDecor: 'laptop',
  },
  {
    bay: 2,
    row: 3,
    categoryTag: 'AI / ML',
    spines: [
      { color: '#3B2C68', accent: '#A8D8FF', h: 52, w: 17, label: 'AI' },
      { color: '#884B8F', accent: '#FFF8F5', h: 49, w: 16, label: 'ML' },
      { color: '#2C2A5A', accent: '#FFB8D6', h: 51, w: 17, label: 'DL' },
      { color: '#6D4C91', accent: '#FFF6EE', h: 47, w: 16, label: 'PR' },
    ],
    codingDecor: 'mug',
  },
  {
    bay: 2,
    row: 4,
    categoryTag: 'SYSTEM DESIGN',
    spines: [
      { color: '#233D63', accent: '#FF9FCB', h: 51, w: 17, label: 'DDIA' },
      { color: '#D4729C', accent: '#FFFDF9', h: 46, w: 15, label: 'PRAG' },
      { color: '#1A365D', accent: '#A8D8FF', h: 52, w: 17, label: 'NET' },
    ],
    horizontalStack: { colors: ['#2A4D69', '#A8D8FF', '#FFE6F2'] },
  },
];

/**
 * ONE CONTINUOUS, BUILT-IN FLOOR-TO-CEILING CREATIVE LIBRARY WALL (x: 118..532, y: 102..624).
 * Brings ALL books together into 3 aligned, seamlessly joined bays with warm under-shelf LED lighting,
 * color-organized novels/romance/fantasy/tech/CS/design/creativity collections, horizontal book stacks,
 * champagne-gold bookends, category plaques, and tiny potted plants between sections.
 */
export const StudyLibrary: React.FC<StudyLibraryProps> = ({
  isNight,
  bookshelfColor,
  shelfArrangement,
  fairyLightsOn,
  rinaBooks,
  anaBooks,
  dorkBooks,
  progressByBook,
  onOpenShelf,
  onHover,
}) => {
  const frameFill =
    shelfArrangement === 'midnight-luxe' || isNight
      ? '#342E58'
      : shelfArrangement === 'classic-wood'
      ? '#E4BF9F'
      : bookshelfColor;
  const trimGold = '#E8C58E';
  const backFill =
    shelfArrangement === 'midnight-luxe' || isNight ? '#1E2342' : '#FFF8F4';

  const bays: {
    bayIndex: 0 | 1 | 2;
    x: number;
    label: string;
    subtitle: string;
    shelfId: LibraryShelfId;
    books: LibraryBook[];
    accent: string;
  }[] = [
    {
      bayIndex: 0,
      x: 128,
      label: 'ROMANCE & NOVELS',
      subtitle: 'Rina Kent & Ana Huang romance collections',
      shelfId: 'rina-kent',
      books: [...rinaBooks.slice(0, 8), ...anaBooks.slice(0, 8)],
      accent: '#C44569',
    },
    {
      bayIndex: 1,
      x: 262,
      label: 'FICTION & FANTASY',
      subtitle: 'Dork Diaries, teen fiction & fantasy series',
      shelfId: 'dork-diaries',
      books: dorkBooks.slice(0, 14),
      accent: '#6C5CE7',
    },
    {
      bayIndex: 2,
      x: 396,
      label: 'COMPUTER SCIENCE',
      subtitle: "27 CS Textbooks & Sriya's CSE Study Collection ♡ (DSA, DBMS, AI/ML, OS, Networks & SWE)",
      shelfId: 'computer-science',
      books: [],
      accent: '#2541B2',
    },
  ];

  const shelfTops = [152, 240, 328, 416, 504];

  return (
    <g className="pixel-crisp">
      {/* ================= CONTINUOUS BUILT-IN LIBRARY WALL CABINETRY ================= */}
      {/* Outer Built-In Unit Body */}
      <rect
        x="118"
        y="108"
        width="414"
        height="516"
        rx="6"
        fill={frameFill}
        stroke="#303B60"
        strokeWidth="2.6"
      />
      {/* Architectural Crown Moulding Top Cornice */}
      <rect
        x="110"
        y="96"
        width="430"
        height="16"
        rx="5"
        fill={frameFill}
        stroke="#303B60"
        strokeWidth="2.2"
      />
      <line x1="114" y1="102" x2="536" y2="102" stroke={trimGold} strokeWidth="2" opacity="0.85" />
      {/* Continuous Baseboard Plinth */}
      <rect
        x="114"
        y="610"
        width="422"
        height="14"
        rx="3"
        fill={frameFill}
        stroke="#303B60"
        strokeWidth="2"
      />

      {/* Library Header Brass Plaque Centered on Crown */}
      <rect x="242" y="99" width="166" height="15" rx="4" fill="#FFFDF9" stroke={trimGold} strokeWidth="1.4" />
      <text
        x="325"
        y="109.5"
        textAnchor="middle"
        fill="#303B60"
        fontFamily="'Silkscreen', monospace"
        fontSize="7.2"
        fontWeight="bold"
      >
        SRIYA&apos;S CREATIVE LIBRARY ♡
      </text>

      {/* Subtle Warm Fairy Lights Draped Across Library Cornice */}
      {fairyLightsOn && (
        <g>
          <path
            d="M 122 114 Q 222 132 325 114 Q 428 132 528 114"
            fill="none"
            stroke={trimGold}
            strokeWidth="1.6"
            opacity="0.85"
          />
          {[148, 196, 244, 294, 344, 394, 444, 494].map((fx, i) => (
            <g key={fx} className="animate-twinkle">
              <circle cx={fx} cy={i % 2 === 0 ? 120 : 124} r="5.5" fill="#FFE699" opacity="0.32" />
              <circle cx={fx} cy={i % 2 === 0 ? 120 : 124} r="2.5" fill={i % 2 === 0 ? '#FFF7CC' : '#FFD1E6'} />
            </g>
          ))}
        </g>
      )}

      {/* ================= 3 ALIGNED, CONTINUOUS SIDE-BY-SIDE LIBRARY BAYS ================= */}
      {bays.map((bay) => (
        <g
          key={bay.bayIndex}
          className="interactive-hotspot"
          role="button"
          tabIndex={0}
          onClick={() => onOpenShelf(bay.shelfId, bay.x + 62, bay.label)}
          onMouseEnter={() =>
            onHover({
              title: `Built-In Library · ${bay.label}`,
              hint: `${bay.subtitle} — Click to browse, pick up & read books 📚`,
              accent: bay.bayIndex === 0 ? 'pink' : bay.bayIndex === 1 ? 'lavender' : 'blue',
            })
          }
          onMouseLeave={() => onHover(null)}
        >
          {/* Continuous Recessed Interior Bay */}
          <rect
            x={bay.x}
            y="142"
            width="126"
            height="466"
            rx="3"
            fill={backFill}
            stroke="#303B60"
            strokeWidth="1.4"
          />

          {/* Brass Category Label Plaque */}
          <rect
            x={bay.x + 6}
            y="120"
            width="114"
            height="17"
            rx="4"
            fill="#FFFDF9"
            stroke={trimGold}
            strokeWidth="1.2"
          />
          <text
            x={bay.x + 63}
            y="131"
            textAnchor="middle"
            fill={bay.accent}
            fontFamily="'Silkscreen', monospace"
            fontSize="6.4"
            fontWeight="bold"
          >
            {bay.label}
          </text>

          {/* 5 Aligned Shelf Tiers with Subtle Under-Shelf LED Glow */}
          {shelfTops.map((sy, rowIdx) => {
            const curated = CURATED_ROWS.find(
              (r) => r.bay === bay.bayIndex && r.row === rowIdx
            );
            const liveSlice = bay.books.slice(rowIdx * 4, rowIdx * 4 + 4);
            const shelfFloorY = sy + 76;

            return (
              <g key={sy}>
                {/* Subtle Warm Under-Shelf LED Glow Strip */}
                <rect
                  x={bay.x + 4}
                  y={sy + 2}
                  width="118"
                  height="3.5"
                  rx="1.5"
                  fill="#FFF2B2"
                  opacity={isNight ? 0.85 : 0.45}
                />
                <rect
                  x={bay.x + 4}
                  y={sy + 5}
                  width="118"
                  height="16"
                  fill="#FFF7CC"
                  opacity={isNight ? 0.14 : 0.06}
                />

                {/* Wooden / Pastel Shelf Plank */}
                <rect
                  x={bay.x}
                  y={shelfFloorY}
                  width="126"
                  height="9"
                  fill={frameFill}
                  stroke="#303B60"
                  strokeWidth="1.2"
                />

                {curated ? (
                  <g>
                    {/* Tiny Category Sign Plaque on CS Shelf Plank */}
                    {curated.categoryTag && (
                      <g>
                        <rect
                          x={bay.x + 26}
                          y={shelfFloorY + 0.5}
                          width="74"
                          height="8"
                          rx="2"
                          fill="#1E2B58"
                        />
                        <text
                          x={bay.x + 63}
                          y={shelfFloorY + 6.5}
                          textAnchor="middle"
                          fill="#FFE6F2"
                          fontFamily="'Silkscreen', monospace"
                          fontSize="5"
                        >
                          {curated.categoryTag}
                        </text>
                      </g>
                    )}

                    {/* Color-Arranged Vertical Books with Recognizable Spine Labels */}
                    {curated.spines.map((sp, i) => {
                      const bx = bay.x + 7 + i * 18;
                      return (
                        <g key={i}>
                          <rect
                            x={bx}
                            y={shelfFloorY - sp.h}
                            width={sp.w}
                            height={sp.h}
                            rx="2"
                            fill={sp.color}
                            stroke="#303B60"
                            strokeWidth="1"
                          />
                          <rect
                            x={bx + 2}
                            y={shelfFloorY - sp.h + 6}
                            width={sp.w - 4}
                            height="3"
                            fill={sp.accent}
                            opacity="0.92"
                          />
                          {sp.label && (
                            <text
                              x={bx + sp.w / 2}
                              y={shelfFloorY - sp.h / 2 + 5}
                              textAnchor="middle"
                              fill={sp.color === '#F7EFE7' ? '#1D3557' : '#FFFDF9'}
                              fontFamily="'Silkscreen', monospace"
                              fontSize="4.6"
                              fontWeight="bold"
                            >
                              {sp.label.slice(0, 3)}
                            </text>
                          )}
                        </g>
                      );
                    })}

                    {/* Tiny Coding-Themed Decorative Objects Between CS Sections */}
                    {curated.codingDecor === 'brackets' && (
                      <g transform={`translate(${bay.x + 98}, ${shelfFloorY - 22})`}>
                        <rect x="0" y="0" width="22" height="22" rx="4" fill="#1D3557" stroke={trimGold} strokeWidth="1.2" />
                        <text x="11" y="14" textAnchor="middle" fill="#A8D8FF" fontFamily="monospace" fontSize="9" fontWeight="bold">
                          &lt;/&gt;
                        </text>
                      </g>
                    )}
                    {curated.codingDecor === 'laptop' && (
                      <g transform={`translate(${bay.x + 88}, ${shelfFloorY - 22})`}>
                        <rect x="2" y="2" width="26" height="16" rx="2" fill="#2B3A67" stroke="#A8D8FF" strokeWidth="1" />
                        <rect x="5" y="5" width="20" height="10" fill="#A8D8FF" opacity="0.65" />
                        <rect x="0" y="18" width="30" height="4" rx="1" fill="#FFB8D6" />
                      </g>
                    )}
                    {curated.codingDecor === 'mug' && (
                      <g transform={`translate(${bay.x + 96}, ${shelfFloorY - 18})`}>
                        <rect x="2" y="4" width="14" height="14" rx="3" fill="#FFE6F2" stroke="#303B60" strokeWidth="1" />
                        <rect x="16" y="7" width="4" height="7" rx="2" fill="none" stroke="#303B60" strokeWidth="1.2" />
                        <text x="9" y="13" textAnchor="middle" fill="#2541B2" fontFamily="monospace" fontSize="6" fontWeight="bold">
                          {'{}'}
                        </text>
                      </g>
                    )}

                    {/* Horizontal Stacked Books for Curated Editorial Variety */}
                    {curated.horizontalStack && (
                      <g transform={`translate(${bay.x + 68}, ${shelfFloorY - 27})`}>
                        {curated.horizontalStack.colors.map((hc, hi) => (
                          <rect
                            key={hi}
                            x={hi * 2}
                            y={18 - hi * 9}
                            width={48 - hi * 4}
                            height="9"
                            rx="2"
                            fill={hc}
                            stroke="#303B60"
                            strokeWidth="1"
                          />
                        ))}
                      </g>
                    )}

                    {/* Champagne-Gold Decorative Bookend */}
                    {curated.hasBookend && (
                      <path
                        d={`M ${bay.x + 96} ${shelfFloorY - 26} L ${bay.x + 96} ${shelfFloorY} L ${bay.x + 112} ${shelfFloorY} Z`}
                        fill={trimGold}
                        stroke="#303B60"
                        strokeWidth="1"
                      />
                    )}

                    {/* Tiny Potted Plant Nestled Between Book Sections */}
                    {curated.hasTinyPlant && (
                      <g transform={`translate(${bay.x + 98}, ${shelfFloorY - 28})`}>
                        <rect x="3" y="14" width="16" height="14" rx="3" fill="#FFFDF9" stroke="#303B60" strokeWidth="1" />
                        <circle cx="8" cy="11" r="6" fill="#5CC99F" />
                        <circle cx="15" cy="10" r="6" fill="#7CE0B8" />
                        <circle cx="11" cy="6" r="5" fill="#8EEBC6" />
                      </g>
                    )}
                  </g>
                ) : (
                  /* Live Owned Books from Sriya's Personal Library */
                  <g>
                    {liveSlice.map((bk, bIdx) => {
                      const prog = progressByBook[bk.id];
                      const bh = 46 + ((bIdx + rowIdx) % 3) * 5;
                      const bx = bay.x + 10 + bIdx * 24;
                      return (
                        <g key={bk.id}>
                          <rect
                            x={bx}
                            y={shelfFloorY - bh}
                            width="20"
                            height={bh}
                            rx="2"
                            fill={bk.coverPalette.spine}
                            stroke="#303B60"
                            strokeWidth="1"
                          />
                          <rect
                            x={bx + 2}
                            y={shelfFloorY - bh + 8}
                            width="16"
                            height="3.5"
                            fill={bk.coverPalette.accent}
                            opacity="0.9"
                          />
                          {prog?.status === 'currently-reading' && (
                            <circle cx={bx + 10} cy={shelfFloorY - 7} r="3" fill="#75BDF5" />
                          )}
                          {prog?.status === 'finished' && (
                            <circle cx={bx + 10} cy={shelfFloorY - 7} r="3" fill="#5CC99F" />
                          )}
                        </g>
                      );
                    })}
                    {/* Tiny brass bookend / trinket at end of row */}
                    <rect
                      x={bay.x + 108}
                      y={shelfFloorY - 22}
                      width="10"
                      height="22"
                      rx="2"
                      fill={trimGold}
                      stroke="#303B60"
                      strokeWidth="1"
                    />
                  </g>
                )}
              </g>
            );
          })}
        </g>
      ))}

      {/* Desk-Side CSE Study Book Stack & Cute Coding Bookmark (`</>`) */}
      <g
        transform="translate(534, 578)"
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={() => onOpenShelf('computer-science', 500, "SRIYA'S CSE STUDY COLLECTION ♡")}
        onMouseEnter={() =>
          onHover({
            title: "Sriya's CSE Study Stack & Coding Bookmark",
            hint: 'DSA · DBMS · OS · CN · AI/ML · Click to open CSE Study Collection 💻',
            accent: 'blue',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        <rect x="0" y="28" width="44" height="10" rx="2" fill="#1D3557" stroke="#303B60" strokeWidth="1" />
        <rect x="2" y="19" width="40" height="9" rx="2" fill="#2A7B88" stroke="#303B60" strokeWidth="1" />
        <rect x="4" y="10" width="36" height="9" rx="2" fill="#6C5CE7" stroke="#303B60" strokeWidth="1" />
        {/* Cute Pastel Pink Coding Bookmark Ribbon */}
        <polygon points="32,10 38,10 38,24 35,20 32,24" fill="#FF6FAD" />
        <text x="22" y="35.5" textAnchor="middle" fill="#A8D8FF" fontFamily="'Silkscreen', monospace" fontSize="5">
          CSE ♡
        </text>
      </g>
    </g>
  );
};
