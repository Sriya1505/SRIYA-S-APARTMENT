import React, { useEffect, useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useCharacterState } from '../character/CharacterStateManager';
import { useApartment } from '../context/ApartmentContext';
import { getRoomPalette } from '../components/engine/EnvironmentDefs';
import { RoomShell } from '../components/engine/RoomShell';
import { SkyWindowSprite } from '../components/engine/SkyWindowSprite';
import { ROOM_SEAT_ANCHORS } from '../engine/seatingSystem';
import { BOOK_CATALOG, getLibraryBook } from '../library/BookCatalog';
import { useLibrary } from '../library/LibraryContext';
import { LibraryShelfId } from '../library/ReadingProgress';
import { CreativeDesk } from './CreativeDesk';
import { useCreativeStudio } from './CreativeStudioContext';
import { STUDIO_ACTIVITIES, StudioActivitySpec } from './StudyActivitySystem';
import { StudyLibrary } from './StudyLibrary';

export const CreativeStudyRoom: React.FC = () => {
  const {
    state,
    activePanel,
    toggleFurnitureFlag,
    moveCharacterTo,
    sitOnSeat,
    setActivePanel,
    setTooltip,
    pushToast,
    recordActivity,
    showHotspots,
  } = useApartment();

  const { playTransientAnim } = useCharacterState();
  const {
    ownedBookIds,
    progressByBook,
    carriedBookId,
    placedBooks,
    libraryStyle,
    setActiveShelfShortcut,
    setActiveBookId,
    setReaderOpenForBookId,
    placeCarriedBookAt,
    updateLibraryStyle,
  } = useLibrary();
  const { studio, organizeStationery, waterWindowPlants } = useCreativeStudio();

  const pal = getRoomPalette(state.timeOfDay);
  const { studyLampOn, completedStudySessions } = state.furniture;
  const [clockText, setClockText] = useState('12:00');
  const [activityMenuOpen, setActivityMenuOpen] = useState(false);
  const [readingLampOn, setReadingLampOn] = useState(true);

  useEffect(() => {
    const update = () => {
      const d = new Date();
      setClockText(
        `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
      );
    };
    update();
    const id = window.setInterval(update, 10000);
    return () => window.clearInterval(id);
  }, []);

  const remainingTasks = studio.tasks.filter((t) => !t.done).length;
  const ownedSet = useMemo(() => new Set(ownedBookIds), [ownedBookIds]);

  const rinaBooks = useMemo(
    () => BOOK_CATALOG.filter((b) => b.authorGroup === 'rina-kent' && ownedSet.has(b.id)),
    [ownedSet]
  );
  const anaBooks = useMemo(
    () => BOOK_CATALOG.filter((b) => b.authorGroup === 'ana-huang' && ownedSet.has(b.id)),
    [ownedSet]
  );
  const dorkBooks = useMemo(
    () => BOOK_CATALOG.filter((b) => b.authorGroup === 'dork-diaries' && ownedSet.has(b.id)),
    [ownedSet]
  );

  const featuredBook = useMemo(() => {
    const readingId = ownedBookIds.find(
      (id) => progressByBook[id]?.status === 'currently-reading'
    );
    return (
      (readingId ? getLibraryBook(readingId) : undefined) ??
      (ownedBookIds[0] ? getLibraryBook(ownedBookIds[0]) : undefined) ??
      BOOK_CATALOG[0]
    );
  }, [ownedBookIds, progressByBook]);

  const wallArtwork = useMemo(
    () => studio.artworks.find((a) => a.displayOnWall) ?? studio.artworks[0] ?? null,
    [studio.artworks]
  );

  const deskBook = placedBooks.studyDesk ? getLibraryBook(placedBooks.studyDesk) ?? null : null;
  const carriedBook = carriedBookId ? getLibraryBook(carriedBookId) ?? null : null;

  const openShelf = (shelf: LibraryShelfId, walkX: number, shelfTitle: string) => {
    moveCharacterTo(walkX, 668, 'reading', `Browsing ${shelfTitle} 📚`);
    playTransientAnim('INTERACTING', 900);
    setActiveShelfShortcut(shelf);
    setActivePanel('books');
  };

  const launchActivity = (act: StudioActivitySpec) => {
    setActivityMenuOpen(false);
    moveCharacterTo(act.stationX, act.stationY, act.pose, act.statusText);
    playTransientAnim(act.anim, 1600);
    recordActivity(act.logLabel);
    if (act.openPanel) {
      setActivePanel(act.openPanel);
    }
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <RoomShell
        floorPattern="wood"
        ambientDim={!studyLampOn}
        behindCharacter={
          <g className="pixel-crisp">
            {/* Soft Lavender-Rose Aesthetic Wallpaper Accent Arch Behind Reading Window */}
            <path
              d="M 546 624 L 546 196 Q 661 72 776 196 L 776 624 Z"
              fill={pal.isNight ? '#2C2756' : '#F8EEFF'}
              opacity="0.82"
            />
            <path
              d="M 552 624 L 552 200 Q 661 84 770 200 L 770 624 Z"
              fill={pal.isNight ? '#342D63' : '#FFF3F8'}
              opacity="0.72"
            />

            {/* ================= 1. CONTINUOUS BUILT-IN CREATIVE LIBRARY WALL ================= */}
            <StudyLibrary
              isNight={pal.isNight}
              bookshelfColor={libraryStyle.bookshelfColor}
              shelfArrangement={libraryStyle.shelfArrangement}
              fairyLightsOn={libraryStyle.fairyLightsOn}
              rinaBooks={rinaBooks}
              anaBooks={anaBooks}
              dorkBooks={dorkBooks}
              progressByBook={progressByBook}
              onOpenShelf={openShelf}
              onHover={setTooltip}
              onOrganizeDecor={() => {
                organizeStationery();
                playTransientAnim('INTERACTING', 1100);
                pushToast('✨', 'Tidied vintage camera, bookends & tiny plants on the library wall!');
              }}
            />

            {/* ================= 2. DREAMY WINDOW, CURTAINS, NIGHT SKYLINE & COZY READING CORNER ================= */}
            {/* Pastel Library Motto Plaque Above Window */}
            <g>
              <rect
                x="595"
                y="60"
                width="132"
                height="22"
                rx="11"
                fill={pal.isNight ? '#251F47' : '#FFF8F5'}
                stroke="#D88BB3"
                strokeWidth="1.8"
              />
              <text
                x="661"
                y="74"
                textAnchor="middle"
                fill={pal.isNight ? '#FFB6D9' : '#B55B8A'}
                fontFamily="'Silkscreen', monospace"
                fontSize="8"
                fontWeight="bold"
              >
                READ · DREAM ♡
              </text>
            </g>

            {/* Large Outdoor Window with Dynamic Sky */}
            <SkyWindowSprite
              x={556}
              y={102}
              width={210}
              height={196}
              timeOfDay={state.timeOfDay}
              weather={state.weather}
              curtainsOpen={true}
              clipId="creativeStudioWindowClip"
            />

            {/* Nighttime / Evening City Skyline Silhouette Through Window */}
            {(state.timeOfDay === 'night' || state.timeOfDay === 'evening') && (
              <g style={{ pointerEvents: 'none' }}>
                <defs>
                  <clipPath id="librarySkylineClip">
                    <rect x="564" y="110" width="194" height="180" rx="4" />
                  </clipPath>
                </defs>
                <g clipPath="url(#librarySkylineClip)">
                  {/* Distant lavender city towers */}
                  <rect x="564" y="226" width="28" height="68" fill="#2A2652" opacity="0.85" />
                  <rect x="590" y="206" width="24" height="88" fill="#221E44" opacity="0.92" />
                  <rect x="612" y="232" width="26" height="62" fill="#2E295A" opacity="0.88" />
                  <rect x="636" y="194" width="30" height="100" fill="#1E1A3D" opacity="0.94" />
                  <rect x="664" y="218" width="24" height="76" fill="#2A2550" opacity="0.9" />
                  <rect x="686" y="202" width="28" height="92" fill="#201C42" opacity="0.94" />
                  <rect x="712" y="228" width="24" height="66" fill="#2C2756" opacity="0.88" />
                  <rect x="734" y="210" width="26" height="84" fill="#221E44" opacity="0.92" />
                  {/* Glowing warm skyline apartment windows */}
                  {[
                    [596, 216, '#FFD166'], [604, 216, '#FF9FCB'], [596, 228, '#FFE8A3'],
                    [644, 204, '#FFD166'], [654, 204, '#A8D8FF'], [644, 216, '#FF9FCB'],
                    [654, 228, '#FFD166'], [644, 240, '#FFE8A3'], [672, 228, '#FFD166'],
                    [694, 212, '#FFE8A3'], [702, 222, '#FF9FCB'], [694, 234, '#A8D8FF'],
                    [742, 220, '#FFD166'], [742, 234, '#FF9FCB'], [620, 244, '#FFD166'],
                  ].map(([wx, wy, wc], idx) => (
                    <rect
                      key={idx}
                      x={wx as number}
                      y={wy as number}
                      width="4.5"
                      height="6"
                      rx="1"
                      fill={wc as string}
                      opacity="0.9"
                    />
                  ))}
                </g>
              </g>
            )}

            {/* Elegant Flowing Dusty-Pink & Warm-Cream Curtains + Champagne Brass Rod */}
            <g style={{ pointerEvents: 'none' }}>
              <rect x="542" y="96" width="238" height="5" rx="2.5" fill="#E8C58E" stroke="#303B60" strokeWidth="1" />
              <circle cx="542" cy="98.5" r="4.5" fill="#E8C58E" stroke="#303B60" strokeWidth="1" />
              <circle cx="780" cy="98.5" r="4.5" fill="#E8C58E" stroke="#303B60" strokeWidth="1" />
              {/* Left Curtain Panel */}
              <path
                d="M 548 101 L 580 101 Q 574 176 560 226 Q 572 268 574 306 L 548 306 Z"
                fill="#E8A9C4"
                stroke="#303B60"
                strokeWidth="1.4"
              />
              <path
                d="M 556 101 L 568 101 Q 564 178 556 226 L 552 306 L 548 306 Z"
                fill="#FFF4F8"
                opacity="0.45"
              />
              <rect x="547" y="220" width="18" height="5" rx="2" fill="#E8C58E" stroke="#303B60" strokeWidth="0.9" />
              {/* Right Curtain Panel */}
              <path
                d="M 742 101 L 774 101 L 774 306 L 748 306 Q 750 268 762 226 Q 748 176 742 101 Z"
                fill="#E8A9C4"
                stroke="#303B60"
                strokeWidth="1.4"
              />
              <path
                d="M 754 101 L 766 101 L 774 306 L 770 306 L 766 226 Q 758 178 754 101 Z"
                fill="#FFF4F8"
                opacity="0.45"
              />
              <rect x="757" y="220" width="18" height="5" rx="2" fill="#E8C58E" stroke="#303B60" strokeWidth="0.9" />
            </g>

            {/* Clickable Draped Twinkling Fairy Lights Across Window (Toggles All Library Fairy Lights!) */}
            <g
              className="interactive-hotspot"
              role="button"
              tabIndex={0}
              onClick={() => {
                const next = !libraryStyle.fairyLightsOn;
                updateLibraryStyle({ fairyLightsOn: next });
                pushToast('✨', next ? 'Twinkling Library Fairy Lights ON ✨' : 'Library Fairy Lights OFF 🌙');
              }}
              onMouseEnter={() =>
                setTooltip({
                  title: `Library Fairy Lights (${libraryStyle.fairyLightsOn ? 'ON' : 'OFF'})`,
                  hint: 'Click to toggle warm fairy lights across bookshelf, window & moodboard ✨',
                  accent: 'lavender',
                })
              }
              onMouseLeave={() => setTooltip(null)}
            >
              <path
                d="M 550 106 Q 605 134 661 114 T 772 108"
                fill="none"
                stroke="#4D3F6B"
                strokeWidth="1.6"
              />
              {[566, 598, 630, 661, 692, 724, 756].map((fx, i) => (
                <g key={fx}>
                  {libraryStyle.fairyLightsOn && (
                    <circle
                      cx={fx}
                      cy={i % 2 === 0 ? 118 : 124}
                      r="8"
                      fill="#FFE6B0"
                      opacity={pal.isNight ? 0.36 : 0.18}
                    />
                  )}
                  <circle
                    cx={fx}
                    cy={i % 2 === 0 ? 118 : 124}
                    r="4"
                    fill={
                      libraryStyle.fairyLightsOn
                        ? i % 2 === 0
                          ? '#FFD166'
                          : '#FF9FCB'
                        : '#9EA4BD'
                    }
                    className={libraryStyle.fairyLightsOn ? 'animate-twinkle' : undefined}
                  />
                </g>
              ))}
            </g>

            {/* Window Sill Potted Plants & Trailing Ivy (Interactive Watering!) */}
            <g
              className="interactive-hotspot"
              role="button"
              tabIndex={0}
              onClick={() => {
                moveCharacterTo(661, 668, 'watering', 'Watering sunlit library window plants 🪴');
                playTransientAnim('INTERACTING', 1300);
                waterWindowPlants();
                pushToast(
                  '🪴',
                  `Watered window sill plants! (${studio.windowPlantsWateredCount + 1}× cared for ♡)`
                );
              }}
              onMouseEnter={() =>
                setTooltip({
                  title: 'Sunlit Window Plants & Trailing Ivy',
                  hint: 'Click to water Sriya’s library window plants 💧',
                  accent: 'blue',
                })
              }
              onMouseLeave={() => setTooltip(null)}
            >
              <rect x="550" y="298" width="222" height="11" rx="4" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.5" />
              {/* Left Terracotta Blush Pot */}
              <rect x="572" y="281" width="22" height="17" rx="3" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.2" />
              <circle cx="579" cy="276" r="7" fill="#6BD490" />
              <circle cx="588" cy="274" r="6.5" fill="#58C482" />
              <circle cx="583" cy="270" r="3" fill="#FF6FAD" />
              {/* Center Mini Succulent */}
              <rect x="650" y="285" width="22" height="13" rx="3" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.2" />
              <circle cx="661" cy="280" r="6.5" fill="#7CE0B8" />
              {/* Right Trailing Ivy Pot */}
              <rect x="726" y="281" width="22" height="17" rx="3" fill="#CDBBFF" stroke="#303B60" strokeWidth="1.2" />
              <circle cx="737" cy="275" r="7.5" fill="#58C482" />
              <circle cx="745" cy="289" r="4.5" fill="#7CE0B8" />
              <circle cx="749" cy="303" r="4" fill="#6BD490" />
            </g>

            {/* ================= DISTINCT AREA RUGS (SEPARATES READING CORNER FROM STUDY DESK) ================= */}
            {/* Fluffy Cream Reading Corner Rug */}
            <g style={{ pointerEvents: 'none' }}>
              <rect
                x="544"
                y="636"
                width="230"
                height="92"
                rx="30"
                fill="#F5E6D8"
                stroke="#E6C9B8"
                strokeWidth="2"
                opacity="0.92"
              />
              <rect
                x="556"
                y="646"
                width="206"
                height="72"
                rx="24"
                fill="#FFFBF6"
                opacity="0.95"
              />
              <rect
                x="570"
                y="656"
                width="178"
                height="52"
                rx="18"
                fill="#FFF3F8"
                opacity="0.72"
              />
            </g>

            {/* Separate Pastel Lavender Study Desk Area Rug */}
            <g style={{ pointerEvents: 'none' }}>
              <rect
                x="792"
                y="652"
                width="368"
                height="122"
                rx="22"
                fill={libraryStyle.rugColor}
                opacity="0.58"
              />
              <rect x="808" y="664" width="336" height="98" rx="16" fill="#FFF8F5" opacity="0.86" />
              <rect x="824" y="676" width="304" height="74" rx="12" fill="#F4ECFF" opacity="0.72" />
            </g>

            {/* Luxurious Dusty-Pink / Lavender Reading Armchair + Knit Blanket + Soft Ottoman */}
            <g
              className="interactive-hotspot"
              role="button"
              tabIndex={0}
              onClick={() => {
                const seat = ROOM_SEAT_ANCHORS.study?.[0];
                if (seat) {
                  sitOnSeat(seat);
                } else {
                  moveCharacterTo(620, 672, 'reading', `Curled up by the window reading "${featuredBook.title}" 📖`);
                }
                playTransientAnim('READING', 2200);
                setActiveBookId(featuredBook.id);
                setReaderOpenForBookId(featuredBook.id);
                setActivePanel('books');
              }}
              onMouseEnter={() =>
                setTooltip({
                  title: 'Cozy Reading Armchair, Knit Blanket & Ottoman',
                  hint: `Click to curl up in the armchair & read "${featuredBook.title}" 📖`,
                  accent: 'pink',
                })
              }
              onMouseLeave={() => setTooltip(null)}
            >
              {/* Warm reading lamp light spill over armchair when lamp is ON */}
              {readingLampOn && (
                <ellipse
                  cx="644"
                  cy="558"
                  rx="82"
                  ry="68"
                  fill="#FFE6B0"
                  opacity={pal.isNight ? 0.24 : 0.14}
                  style={{ pointerEvents: 'none' }}
                />
              )}
              {/* Curved Wingback Armchair Frame */}
              <rect
                x="560"
                y="490"
                width="120"
                height="128"
                rx="20"
                fill={libraryStyle.chairColor}
                stroke="#303B60"
                strokeWidth="2"
              />
              {/* Tufted Plush Inner Backrest */}
              <rect x="574" y="504" width="92" height="78" rx="12" fill="#FFF6FA" />
              <circle cx="598" cy="524" r="2.2" fill="#D88BB3" />
              <circle cx="620" cy="524" r="2.2" fill="#D88BB3" />
              <circle cx="642" cy="524" r="2.2" fill="#D88BB3" />
              {/* Soft Cushions (Baby Blue + Heart Pillow) */}
              <rect x="580" y="534" width="38" height="32" rx="8" fill={libraryStyle.cushionsColor} stroke="#303B60" strokeWidth="1.2" />
              <rect x="622" y="542" width="36" height="26" rx="8" fill="#E8A9C4" stroke="#303B60" strokeWidth="1.1" />
              {/* Plush Rolled Armrests & Seat Cushion */}
              <rect x="552" y="558" width="136" height="58" rx="14" fill={libraryStyle.chairColor} stroke="#303B60" strokeWidth="2" />
              <rect x="572" y="570" width="96" height="32" rx="8" fill="#FFE6F2" />
              {/* Draped Warm-Cream Knit Throw Blanket over Left Armrest */}
              <path
                d="M 552 558 Q 564 550 578 558 L 578 608 Q 566 614 554 606 Z"
                fill="#FFF8EC"
                stroke="#D9B99B"
                strokeWidth="1.4"
              />
              <line x1="558" y1="568" x2="572" y2="568" stroke="#E8C9A9" strokeWidth="1.2" />
              <line x1="558" y1="578" x2="572" y2="578" stroke="#E8C9A9" strokeWidth="1.2" />
              <line x1="558" y1="588" x2="572" y2="588" stroke="#E8C9A9" strokeWidth="1.2" />
              <line x1="558" y1="598" x2="572" y2="598" stroke="#E8C9A9" strokeWidth="1.2" />
              {/* Matching Soft Tufted Ottoman Footrest */}
              <rect x="584" y="614" width="72" height="18" rx="9" fill="#CDBBFF" stroke="#303B60" strokeWidth="1.5" />
              <line x1="598" y1="623" x2="642" y2="623" stroke="#FFF8F5" strokeWidth="1.4" opacity="0.7" />
            </g>

            {/* Small Round Wooden Side Table + Toggleable Reading Lamp + Coffee Cup + Currently Reading Stack */}
            <g>
              {/* Round Wooden Side Table Base */}
              <line x1="708" y1="574" x2="704" y2="620" stroke="#A67652" strokeWidth="5" strokeLinecap="round" />
              <line x1="752" y1="574" x2="756" y2="620" stroke="#A67652" strokeWidth="5" strokeLinecap="round" />
              <line x1="730" y1="574" x2="730" y2="622" stroke="#916442" strokeWidth="4.5" strokeLinecap="round" />
              <ellipse cx="730" cy="570" rx="38" ry="12" fill="#E8C39E" stroke="#303B60" strokeWidth="1.8" />
              <ellipse cx="730" cy="568" rx="31" ry="8" fill="#F5DEC6" />

              {/* Clickable Warm Adjustable Reading Lamp */}
              <g
                className="interactive-hotspot"
                role="button"
                tabIndex={0}
                onClick={() => {
                  const next = !readingLampOn;
                  setReadingLampOn(next);
                  pushToast(next ? '💡' : '🌙', next ? 'Cozy Reading Lamp ON ✨' : 'Cozy Reading Lamp OFF');
                }}
                onMouseEnter={() =>
                  setTooltip({
                    title: `Adjustable Reading Lamp (${readingLampOn ? 'ON' : 'OFF'})`,
                    hint: 'Click to toggle warm golden reading light 💡',
                    accent: 'lavender',
                  })
                }
                onMouseLeave={() => setTooltip(null)}
              >
                {readingLampOn && (
                  <circle cx="708" cy="534" r="30" fill="#FFE6B0" opacity={pal.isNight ? 0.36 : 0.22} style={{ pointerEvents: 'none' }} />
                )}
                <rect x="702" y="558" width="16" height="7" rx="3" fill="#E8C58E" stroke="#303B60" strokeWidth="1.1" />
                <path d="M 710 558 L 710 536 Q 710 526 700 528" fill="none" stroke="#303B60" strokeWidth="2.4" />
                <polygon
                  points="690,538 716,538 711,522 695,522"
                  fill={readingLampOn ? '#FFD1A9' : '#D5CBE8'}
                  stroke="#303B60"
                  strokeWidth="1.3"
                />
              </g>

              {/* Stack of Currently Reading Books + Steaming Coffee/Tea Cup */}
              <g
                className="interactive-hotspot"
                role="button"
                tabIndex={0}
                onClick={() => {
                  moveCharacterTo(726, 672, 'relaxing', 'Sipping warm rose tea beside the reading stack ☕');
                  playTransientAnim('DRINKING', 2000);
                  pushToast('☕', 'Enjoying a steaming cup of tea by your reading stack!');
                }}
                onMouseEnter={() =>
                  setTooltip({
                    title: 'Steaming Tea Cup & Currently Reading Stack',
                    hint: 'Click to sip warm coffee or tea while reading ☕📚',
                    accent: 'pink',
                  })
                }
                onMouseLeave={() => setTooltip(null)}
              >
                {/* Currently Reading Book Stack (3 neat horizontal books) */}
                <rect x="724" y="560" width="32" height="7" rx="1.5" fill="#9B7EDE" stroke="#303B60" strokeWidth="1" />
                <rect x="726" y="553" width="28" height="7" rx="1.5" fill="#FF9FCB" stroke="#303B60" strokeWidth="1" />
                <rect x="728" y="546" width="24" height="7" rx="1.5" fill="#FFFDF9" stroke="#303B60" strokeWidth="1" />
                {/* Gold Ribbon Bookmark */}
                <line x1="744" y1="553" x2="747" y2="564" stroke="#E8C58E" strokeWidth="1.8" />
                {/* Steaming Porcelain Coffee/Tea Cup */}
                <rect x="733" y="534" width="14" height="12" rx="3" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.2" />
                <path d="M 747 537 Q 752 537 752 541 Q 752 544 747 544" fill="none" stroke="#303B60" strokeWidth="1.2" />
                <path d="M 737 531 Q 735 526 738 522" fill="none" stroke="#FFFDF9" strokeWidth="1.4" opacity="0.85" className="animate-twinkle" />
                <path d="M 743 531 Q 741 526 744 522" fill="none" stroke="#FFFDF9" strokeWidth="1.4" opacity="0.85" className="animate-twinkle" />
              </g>
            </g>

            {/* ================= 3. MAIN CREATIVE DESK + IDEAS & MOODBOARD WALL ================= */}
            <CreativeDesk
              isNight={pal.isNight}
              deskColor={libraryStyle.deskColor}
              studyLampOn={studyLampOn}
              fairyLightsOn={libraryStyle.fairyLightsOn}
              remainingTasks={remainingTasks}
              completedStudySessions={completedStudySessions}
              boardStyle={studio.boardStyle}
              inspirationCards={studio.inspirationCards}
              wallArtwork={wallArtwork}
              deskBook={deskBook}
              carriedBook={carriedBook}
              clockText={clockText}
              showHotspots={showHotspots}
              onOpenInspiration={() => {
                moveCharacterTo(955, 668, 'idle', 'Admiring & updating Pinterest Moodboard 📌');
                playTransientAnim('INTERACTING', 900);
                setActivePanel('studio-inspiration');
              }}
              onOpenComputer={() => {
                moveCharacterTo(895, 672, 'coding', 'Opening DreamOS Virtual Computer 💻');
                playTransientAnim('TYPING', 1200);
                setActivePanel('computer');
              }}
              onOpenStudyHub={() => {
                moveCharacterTo(985, 672, 'reading', 'Opening Creative Productivity Board 🎓');
                playTransientAnim('INTERACTING', 900);
                setActivePanel('study-hub');
              }}
              onOpenArtStudio={() => {
                moveCharacterTo(1218, 678, 'idle', 'Creating original art in the Art Studio 🎨');
                playTransientAnim('INTERACTING', 900);
                setActivePanel('studio-art');
              }}
              onToggleLamp={() =>
                toggleFurnitureFlag(
                  'studyLampOn',
                  ['💡', 'Warm Studio Lamp ON'],
                  ['🌙', 'Cozy Ambient Mode']
                )
              }
              onDeskBookClick={() => {
                if (carriedBook) {
                  placeCarriedBookAt('studyDesk');
                  playTransientAnim('INTERACTING', 900);
                  pushToast('📚', `Placed "${carriedBook.title}" on your Creative Desk!`);
                } else {
                  setActivePanel('books');
                }
              }}
              onOrganizeStationery={() => {
                moveCharacterTo(1065, 672, 'idle', 'Organizing pens, markers & desk stationery ✏️');
                playTransientAnim('INTERACTING', 1200);
                organizeStationery();
                pushToast('✏️', 'Organized pastel pens, markers & studio stationery neatly ♡');
              }}
              onSipCoffee={() => {
                moveCharacterTo(830, 672, 'idle', 'Taking a cozy coffee & hydration break ☕');
                playTransientAnim('DRINKING', 1800);
                pushToast('☕', 'Refreshed with iced studio coffee & water!');
              }}
              onHover={setTooltip}
            />

            {/* ================= 4. DEDICATED ART & PAINTING CORNER (RIGHT) ================= */}
            <g
              className="interactive-hotspot"
              role="button"
              tabIndex={0}
              onClick={() => {
                moveCharacterTo(1218, 678, 'idle', 'Painting & sketching at the Art Corner 🎨');
                playTransientAnim('INTERACTING', 1100);
                setActivePanel('studio-art');
              }}
              onMouseEnter={() =>
                setTooltip({
                  title: `Art & Painting Corner (${studio.artworks.length} artworks saved)`,
                  hint: 'Click to paint on canvas, sketch, watercolor & save to iPhone Gallery 🎨',
                  accent: 'pink',
                })
              }
              onMouseLeave={() => setTooltip(null)}
            >
              {/* Wooden Studio Easel Legs */}
              <line x1="1212" y1="452" x2="1178" y2="620" stroke="#C99B74" strokeWidth="7" strokeLinecap="round" />
              <line x1="1212" y1="452" x2="1246" y2="620" stroke="#C99B74" strokeWidth="7" strokeLinecap="round" />
              <line x1="1212" y1="464" x2="1212" y2="616" stroke="#B6855D" strokeWidth="6" />
              {/* Canvas on Easel (Displays Live Saved Artwork!) */}
              <rect x="1166" y="468" width="92" height="74" rx="4" fill="#FFFDF9" stroke="#303B60" strokeWidth="2" />
              {wallArtwork ? (
                <image
                  href={wallArtwork.imageDataUrl}
                  x="1169"
                  y="471"
                  width="86"
                  height="68"
                  preserveAspectRatio="xMidYMid slice"
                />
              ) : (
                <g>
                  <rect x="1172" y="474" width="80" height="62" fill="#FFF0F7" />
                  <circle cx="1194" cy="496" r="10" fill="#FF9FCB" />
                  <circle cx="1224" cy="502" r="12" fill="#A8D8FF" opacity="0.85" />
                  <circle cx="1210" cy="516" r="9" fill="#CDBBFF" opacity="0.85" />
                </g>
              )}
              <rect x="1160" y="540" width="104" height="9" rx="3" fill="#E6C3A5" stroke="#303B60" strokeWidth="1.4" />

              {/* Art Supply Drawer Cart: Brushes, Watercolor Palette, Acrylics & Sketchbooks */}
              <rect x="1256" y="544" width="52" height="78" rx="6" fill="#FFE6F2" stroke="#303B60" strokeWidth="1.8" />
              <rect x="1262" y="556" width="40" height="16" rx="3" fill="#FFF8F5" />
              <rect x="1262" y="578" width="40" height="16" rx="3" fill="#D9EEFF" />
              <rect x="1262" y="600" width="40" height="14" rx="3" fill="#EBDDFD" />
              {/* Paint Brush Jar & Watercolor Palette on Top */}
              <rect x="1262" y="526" width="16" height="18" rx="3" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.2" />
              <line x1="1266" y1="514" x2="1266" y2="526" stroke="#FF6FAD" strokeWidth="2.5" />
              <line x1="1270" y1="512" x2="1270" y2="526" stroke="#FFD166" strokeWidth="2.5" />
              <line x1="1274" y1="516" x2="1274" y2="526" stroke="#58C482" strokeWidth="2.5" />
              <ellipse cx="1294" cy="536" rx="11" ry="7" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.2" />
              <circle cx="1290" cy="535" r="2" fill="#FF6FAD" />
              <circle cx="1295" cy="533" r="2" fill="#75BDF5" />
              <circle cx="1299" cy="537" r="2" fill="#FFD166" />
            </g>

            {/* ================= 5. FOREGROUND JOURNALING & SCRAPBOOKING CORNER (LEFT) ================= */}
            <g
              className="interactive-hotspot"
              role="button"
              tabIndex={0}
              onClick={() => {
                moveCharacterTo(344, 722, 'sitting', 'Journaling & planning with washi tapes 📔');
                playTransientAnim('READING', 1300);
                setActivePanel('studio-journal');
              }}
              onMouseEnter={() =>
                setTooltip({
                  title: `Journaling & Scrapbooking Nook (${studio.journalEntries.length} entries)`,
                  hint: 'Click to write in Pink Journal, plan week, scrapbook & sync with iPhone 📔',
                  accent: 'pink',
                })
              }
              onMouseLeave={() => setTooltip(null)}
            >
              {/* Soft Plush Rug Under Journaling Table */}
              <rect x="218" y="730" width="252" height="90" rx="18" fill="#FFE6F2" opacity="0.82" />
              {/* Low Wooden Pastel Journaling Table */}
              <rect x="248" y="746" width="192" height="46" rx="8" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.8" />
              <rect x="256" y="752" width="176" height="32" rx="5" fill="#FFF0F7" />
              <rect x="260" y="792" width="10" height="18" fill="#E6C3A5" />
              <rect x="418" y="792" width="10" height="18" fill="#E6C3A5" />
              {/* Open Pink Journal */}
              <rect x="272" y="754" width="46" height="28" rx="3" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.2" />
              <rect x="276" y="757" width="18" height="22" fill="#FFFDF9" />
              <rect x="296" y="757" width="18" height="22" fill="#FFFDF9" />
              {/* Washi Tape Rolls, Stickers & Memory Box */}
              <circle cx="338" cy="766" r="7" fill="#A8D8FF" stroke="#303B60" strokeWidth="1" />
              <circle cx="338" cy="766" r="3" fill="#FFF8F5" />
              <circle cx="356" cy="766" r="7" fill="#CDBBFF" stroke="#303B60" strokeWidth="1" />
              <circle cx="356" cy="766" r="3" fill="#FFF8F5" />
              <rect x="374" y="755" width="44" height="26" rx="4" fill="#FFD1A9" stroke="#303B60" strokeWidth="1.2" />
              <text
                x="396"
                y="771"
                textAnchor="middle"
                fill="#303B60"
                fontFamily="'Silkscreen', monospace"
                fontSize="6"
              >
                MEMS
              </text>
            </g>
          </g>
        }
      />

      {/* Compact Collapsible Creative Activity Selector Pill (keeps room itself as hero!) */}
      {activePanel === null && (
        <div className="fixed bottom-4 left-4 z-30 flex flex-col items-start gap-2">
          {activityMenuOpen && (
            <div className="w-72 sm:w-80 rounded-3xl glass-pastel border-2 border-[#FF9FCB]/70 shadow-2xl p-3 space-y-2 text-[#303B60]">
              <div className="flex items-center justify-between">
                <span className="font-pixel text-[10px] text-[#FF6FAD]">
                  CREATIVE STUDIO ACTIVITIES
                </span>
                <button
                  type="button"
                  onClick={() => setActivityMenuOpen(false)}
                  className="text-xs font-bold px-1.5 text-[#6A739C]"
                >
                  ✕
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {STUDIO_ACTIVITIES.map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => launchActivity(act)}
                    className="px-2.5 py-1.5 rounded-xl bg-white/90 hover:bg-[#FFEBF4] border border-[#D9EEFF] text-left text-[11px] font-bold flex items-center gap-1.5 transition"
                  >
                    <span>{act.emoji}</span>
                    <span className="truncate">{act.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setActivityMenuOpen((v) => !v)}
            className="px-3.5 py-2 rounded-full bg-white/92 hover:bg-[#FFEBF4] border-2 border-[#FF9FCB] shadow-lg text-[#303B60] font-pixel text-[10px] flex items-center gap-1.5 transition"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FF6FAD]" />
            Studio Activities
          </button>
        </div>
      )}
    </div>
  );
};
