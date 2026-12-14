import React from 'react';
import { LibraryBook } from '../library/BookCatalog';
import { TooltipPayload } from '../types/apartment';
import { BoardSurfaceStyle, InspirationCard, StudioArtwork } from './CreativeInventory';

interface CreativeDeskProps {
  isNight: boolean;
  deskColor: string;
  studyLampOn: boolean;
  fairyLightsOn: boolean;
  remainingTasks: number;
  completedStudySessions: number;
  boardStyle: BoardSurfaceStyle;
  inspirationCards: InspirationCard[];
  wallArtwork: StudioArtwork | null;
  deskBook: LibraryBook | null;
  carriedBook: LibraryBook | null;
  clockText: string;
  showHotspots: boolean;
  onOpenInspiration: () => void;
  onOpenComputer: () => void;
  onOpenStudyHub: () => void;
  onOpenArtStudio: () => void;
  onToggleLamp: () => void;
  onDeskBookClick: () => void;
  onOrganizeStationery: () => void;
  onSipCoffee: () => void;
  onHover: (info: TooltipPayload | null) => void;
}

export const CreativeDesk: React.FC<CreativeDeskProps> = ({
  isNight,
  deskColor,
  studyLampOn,
  fairyLightsOn,
  remainingTasks,
  completedStudySessions,
  boardStyle,
  inspirationCards,
  wallArtwork,
  deskBook,
  carriedBook,
  clockText,
  showHotspots,
  onOpenInspiration,
  onOpenComputer,
  onOpenStudyHub,
  onOpenArtStudio,
  onToggleLamp,
  onDeskBookClick,
  onOrganizeStationery,
  onSipCoffee,
  onHover,
}) => {
  const boardFill =
    boardStyle === 'corkboard'
      ? '#E7C59C'
      : boardStyle === 'pastel-magnetic'
      ? '#F7EFFF'
      : '#FFFDF9';
  const boardStroke = boardStyle === 'corkboard' ? '#B98A5F' : '#CDBBFF';
  const cards = inspirationCards.slice(0, 6);

  return (
    <g className="pixel-crisp">
      {/* ================= 1. PINTEREST INSPIRATION WALL ABOVE DESK ================= */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={onOpenInspiration}
        onMouseEnter={() =>
          onHover({
            title: `Pinterest Inspiration Board (${inspirationCards.length} pins)`,
            hint: 'Click to add notes, upload Polaroids, restyle posters & reorder cards 📌',
            accent: 'pink',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        {/* Board Frame */}
        <rect
          x="786"
          y="96"
          width="350"
          height="232"
          rx="10"
          fill="#FFF8F5"
          stroke="#303B60"
          strokeWidth="2.2"
        />
        <rect
          x="796"
          y="106"
          width="330"
          height="212"
          rx="6"
          fill={boardFill}
          stroke={boardStroke}
          strokeWidth="2"
        />
        {/* Subtle Magnetic Grid Lines when Pastel Magnetic */}
        {boardStyle === 'pastel-magnetic' &&
          [850, 905, 960, 1015, 1070].map((gx) => (
            <line
              key={gx}
              x1={gx}
              y1="108"
              x2={gx}
              y2="316"
              stroke="#CDBBFF"
              strokeWidth="1"
              opacity="0.55"
            />
          ))}

        {/* Render Live Pinned Cards (Up to 6 in 3x2 Aesthetic Collage) or Clean Empty State */}
        {cards.length === 0 ? (
          <g>
            <rect
              x="836"
              y="168"
              width="250"
              height="86"
              rx="10"
              fill="#FFFDF9"
              opacity="0.88"
              stroke="#D8B4E2"
              strokeDasharray="5 4"
              strokeWidth="1.6"
            />
            <text
              x="961"
              y="204"
              textAnchor="middle"
              fill="#6A4C93"
              fontFamily="'Silkscreen', monospace"
              fontSize="9"
              fontWeight="bold"
            >
              YOUR INSPIRATION WALL ♡
            </text>
            <text
              x="961"
              y="224"
              textAnchor="middle"
              fill="#8D6FA8"
              fontFamily="sans-serif"
              fontSize="9.5"
              fontWeight="600"
            >
              Click to pin your first idea or photo!
            </text>
          </g>
        ) : (
          cards.map((card, i) => {
            const col = i % 3;
            const row = Math.floor(i / 3);
            const cx = 808 + col * 106;
            const cy = 118 + row * 98;
            const tilt = i % 2 === 0 ? -2 : 2;
            const previewImg = card.thumbnailUrl || card.imageDataUrl;
            return (
              <g key={card.id} transform={`translate(${cx}, ${cy}) rotate(${tilt}, 46, 40)`}>
                {/* Card Frame */}
                <rect
                  x="0"
                  y="0"
                  width="92"
                  height="82"
                  rx="5"
                  fill={card.category === 'Sticky Note' ? card.accentColor : '#FFFFFF'}
                  stroke="#303B60"
                  strokeWidth="1.2"
                />
                {/* Pastel Washi Tape Pin */}
                <rect
                  x="32"
                  y="-5"
                  width="28"
                  height="8"
                  rx="2"
                  fill={card.accentColor}
                  opacity="0.92"
                />
                {previewImg ? (
                  <image
                    href={previewImg}
                    x="6"
                    y="7"
                    width="80"
                    height="52"
                    preserveAspectRatio="xMidYMid slice"
                  />
                ) : card.paletteColors ? (
                  <g>
                    {card.paletteColors.slice(0, 5).map((hex, pi) => (
                      <rect
                        key={hex}
                        x={7 + pi * 15.6}
                        y="10"
                        width="15.6"
                        height="36"
                        fill={hex}
                      />
                    ))}
                  </g>
                ) : (
                  <rect
                    x="6"
                    y="8"
                    width="80"
                    height="42"
                    rx="3"
                    fill={card.accentColor}
                    opacity={card.category === 'Sticky Note' ? 0.35 : 0.72}
                  />
                )}
                <text
                  x="46"
                  y="64"
                  textAnchor="middle"
                  fill="#303B60"
                  fontFamily="'Silkscreen', monospace"
                  fontSize="6"
                  fontWeight="bold"
                >
                  {card.title.slice(0, 12)}
                </text>
                <text
                  x="46"
                  y="75"
                  textAnchor="middle"
                  fill="#FF6FAD"
                  fontFamily="sans-serif"
                  fontSize="6"
                >
                  {card.category}
                </text>
              </g>
            );
          })
        )}

        {/* Board Corner Tag */}
        <rect x="888" y="88" width="146" height="16" rx="8" fill="#FF6FAD" />
        <text
          x="961"
          y="99"
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily="'Silkscreen', monospace"
          fontSize="7"
        >
          IDEAS &amp; MOODBOARD ♡
        </text>

        {/* Cute Twinkling Fairy Lights Framing the Creative Ideas Wall */}
        {fairyLightsOn && (
          <g style={{ pointerEvents: 'none' }}>
            <path
              d="M 784 102 Q 828 112 872 100 T 960 100 T 1048 100 T 1138 102"
              fill="none"
              stroke="#5A4B7C"
              strokeWidth="1.2"
              opacity="0.7"
            />
            {[796, 832, 868, 904, 940, 982, 1018, 1054, 1090, 1126].map((lx, idx) => (
              <g key={lx}>
                <circle
                  cx={lx}
                  cy={idx % 2 === 0 ? 104 : 107}
                  r="5.5"
                  fill="#FFE6B0"
                  opacity={isNight ? 0.42 : 0.22}
                />
                <circle
                  cx={lx}
                  cy={idx % 2 === 0 ? 104 : 107}
                  r="2.8"
                  fill={idx % 3 === 0 ? '#FFD166' : idx % 3 === 1 ? '#FF9FCB' : '#FFFDF5'}
                  className="animate-twinkle"
                />
              </g>
            ))}
            {/* Side vertical fairy drops along board frame */}
            {[146, 198, 250, 302].map((ly, idx) => (
              <g key={ly}>
                <circle cx="786" cy={ly} r="2.6" fill={idx % 2 === 0 ? '#FFD166' : '#FF9FCB'} className="animate-twinkle" />
                <circle cx="1136" cy={ly} r="2.6" fill={idx % 2 === 0 ? '#FF9FCB' : '#FFD166'} className="animate-twinkle" />
              </g>
            ))}
          </g>
        )}
      </g>

      {/* ================= 2. WALL ARTWORK FRAME + LIVE STUDIO CLOCK ================= */}
      <g
        className="interactive-hotspot"
        role="button"
        tabIndex={0}
        onClick={onOpenArtStudio}
        onMouseEnter={() =>
          onHover({
            title: wallArtwork
              ? `Studio Wall Gallery · "${wallArtwork.title}"`
              : 'Studio Wall Artwork Frame',
            hint: 'Click to paint artwork & hang your creations on the studio wall 🎨',
            accent: 'pink',
          })
        }
        onMouseLeave={() => onHover(null)}
      >
        <rect
          x="1156"
          y="108"
          width="112"
          height="96"
          rx="6"
          fill="#E8C39E"
          stroke="#303B60"
          strokeWidth="2"
        />
        <rect x="1164" y="116" width="96" height="80" fill="#FFFDF9" />
        {wallArtwork ? (
          <image
            href={wallArtwork.imageDataUrl}
            x="1166"
            y="118"
            width="92"
            height="76"
            preserveAspectRatio="xMidYMid slice"
          />
        ) : (
          <g>
            <rect x="1166" y="118" width="92" height="76" fill="#FFEBF4" />
            <circle cx="1196" cy="144" r="14" fill="#FFD166" opacity="0.85" />
            <path d="M 1166 184 Q 1196 154 1222 174 T 1258 168 L 1258 194 L 1166 194 Z" fill="#A8D8FF" />
            <text
              x="1212"
              y="190"
              textAnchor="middle"
              fill="#303B60"
              fontFamily="'Silkscreen', monospace"
              fontSize="6"
            >
              YOUR ART
            </text>
          </g>
        )}
      </g>

      {/* Cute Pastel Studio Clock + Mini Calendar & To-Do Board */}
      <g>
        <circle cx="1212" cy="248" r="32" fill="#FF9FCB" stroke="#303B60" strokeWidth="2" />
        <circle cx="1212" cy="248" r="25" fill="#FFF8F5" />
        <text
          x="1212"
          y="252"
          textAnchor="middle"
          fill="#303B60"
          fontFamily="'Silkscreen', monospace"
          fontSize="9.5"
        >
          {clockText}
        </text>
        {/* Mini Wall Calendar & To-Do Checklist Card */}
        <g
          className="interactive-hotspot"
          role="button"
          tabIndex={0}
          onClick={onOpenStudyHub}
          onMouseEnter={() =>
            onHover({
              title: `Mini Calendar & To-Do List (${remainingTasks} open)`,
              hint: 'Click to view schedule & study checklist 📋',
              accent: 'lavender',
            })
          }
          onMouseLeave={() => onHover(null)}
        >
          <rect x="1162" y="294" width="100" height="82" rx="6" fill="#FFFDF9" stroke="#303B60" strokeWidth="1.6" />
          <rect x="1162" y="294" width="100" height="18" rx="6" fill="#CDBBFF" stroke="#303B60" strokeWidth="1.4" />
          <text x="1212" y="306" textAnchor="middle" fill="#303B60" fontFamily="'Silkscreen', monospace" fontSize="6.5" fontWeight="bold">
            TO-DO &amp; PLAN
          </text>
          {/* Mini calendar grid dots */}
          {[0, 1, 2, 3, 4].map((c) => (
            <g key={c}>
              <rect x={1170 + c * 17} y="320" width="11" height="8" rx="1.5" fill={c === 2 ? '#FF9FCB' : '#EBF6FF'} />
              <rect x={1170 + c * 17} y="332" width="11" height="8" rx="1.5" fill={c === 4 ? '#CDBBFF' : '#FFEBF4'} />
            </g>
          ))}
          {/* Checklist lines */}
          <rect x="1170" y="348" width="6" height="6" rx="1.5" fill="#58C482" />
          <rect x="1180" y="350" width="68" height="3" rx="1.5" fill="#8A93B8" />
          <rect x="1170" y="360" width="6" height="6" rx="1.5" fill="#FF9FCB" />
          <rect x="1180" y="362" width="54" height="3" rx="1.5" fill="#8A93B8" />
        </g>
      </g>

      {/* ================= 3. LARGE WOODEN & PASTEL CREATIVE WORKSTATION DESK ================= */}
      <g>
        {/* RGB Soft Ambient Under-Desk Glow Strip */}
        <rect
          x="794"
          y="486"
          width="334"
          height="7"
          rx="3"
          fill={isNight ? '#FF6FAD' : '#A8D8FF'}
          opacity={isNight ? 0.85 : 0.5}
        />
        {/* Main Desk Cabinet & Wooden Top */}
        <rect
          x="788"
          y="486"
          width="346"
          height="136"
          rx="6"
          fill={isNight ? '#3C4673' : deskColor}
          stroke="#303B60"
          strokeWidth="2"
        />
        <rect
          x="780"
          y="474"
          width="362"
          height="16"
          rx="5"
          fill="#F2D0B6"
          stroke="#303B60"
          strokeWidth="1.8"
        />
        {/* Left Stationery Drawers */}
        <rect x="798" y="502" width="84" height="32" rx="4" fill="#FFE6F2" stroke="#303B60" strokeWidth="1.2" />
        <rect x="830" y="515" width="20" height="5" rx="2" fill="#FF6FAD" />
        <rect x="798" y="540" width="84" height="32" rx="4" fill="#D9EEFF" stroke="#303B60" strokeWidth="1.2" />
        <rect x="830" y="553" width="20" height="5" rx="2" fill="#75BDF5" />
        <rect x="798" y="578" width="84" height="32" rx="4" fill="#F7EFFF" stroke="#303B60" strokeWidth="1.2" />
        <rect x="830" y="591" width="20" height="5" rx="2" fill="#CDBBFF" />

        {/* Right Desk Storage Cabinet + Cable Organizer */}
        <rect x="1044" y="502" width="80" height="108" rx="4" fill="#E6F4FF" stroke="#303B60" strokeWidth="1.2" />
        <rect x="1074" y="552" width="20" height="6" rx="2" fill="#FF9FCB" />

        {/* Desk Speakers (Left & Right) */}
        <rect x="790" y="438" width="22" height="36" rx="4" fill="#303B60" />
        <circle cx="801" cy="450" r="5" fill="#FF9FCB" />
        <circle cx="801" cy="464" r="6" fill="#A8D8FF" />
        <rect x="1024" y="438" width="22" height="36" rx="4" fill="#303B60" />
        <circle cx="1035" cy="450" r="5" fill="#FF9FCB" />
        <circle cx="1035" cy="464" r="6" fill="#A8D8FF" />

        {/* EXTERNAL WIDE MONITOR -> LAUNCHES DREAMOS VIRTUAL COMPUTER! */}
        <g
          className="interactive-hotspot"
          role="button"
          tabIndex={0}
          onClick={onOpenComputer}
          onMouseEnter={() =>
            onHover({
              title: 'Coding Monitor · DreamOS Virtual Computer',
              hint: 'Click to sit down & launch Code Editor, Terminal, Files & Google Browser 💻',
              accent: 'blue',
            })
          }
          onMouseLeave={() => onHover(null)}
        >
          <rect x="822" y="380" width="136" height="82" rx="6" fill="#A8D8FF" stroke="#303B60" strokeWidth="2" />
          <rect x="830" y="388" width="120" height="66" rx="3" fill="#1E2448" />
          {/* Crisp Code Lines */}
          <rect x="838" y="396" width="42" height="4" rx="2" fill="#FF9FCB" />
          <rect x="838" y="405" width="76" height="4" rx="2" fill="#A8D8FF" />
          <rect x="846" y="414" width="58" height="4" rx="2" fill="#7CE0B8" />
          <rect x="846" y="423" width="84" height="4" rx="2" fill="#CDBBFF" />
          <rect x="838" y="432" width="50" height="4" rx="2" fill="#FFD166" />
          <text
            x="890"
            y="449"
            textAnchor="middle"
            fill="#FFF8F5"
            fontFamily="'Silkscreen', monospace"
            fontSize="6.5"
          >
            DREAM OS 💻
          </text>
          {/* Monitor Stand */}
          <rect x="880" y="462" width="20" height="12" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.2" />
          {/* Mechanical Keyboard + Mouse */}
          <rect x="842" y="476" width="84" height="9" rx="2" fill="#FFE6F2" stroke="#303B60" strokeWidth="1" />
          <rect x="932" y="477" width="14" height="8" rx="4" fill="#A8D8FF" stroke="#303B60" strokeWidth="1" />
          {showHotspots && (
            <circle cx="890" cy="422" r="24" fill="none" stroke="#75BDF5" strokeWidth="3" strokeDasharray="6 4" />
          )}
        </g>

        {/* PASTEL LAPTOP -> OPENS REDESIGNED STUDY HUB PRODUCTIVITY BOARD! */}
        <g
          className="interactive-hotspot"
          role="button"
          tabIndex={0}
          onClick={onOpenStudyHub}
          onMouseEnter={() =>
            onHover({
              title: 'Creative Study Laptop · Productivity Board',
              hint: `${remainingTasks} tasks open · ${completedStudySessions} focus sessions — Click to plan & study 🎓`,
              accent: 'pink',
            })
          }
          onMouseLeave={() => onHover(null)}
        >
          <rect x="966" y="416" width="54" height="48" rx="4" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.6" />
          <rect x="971" y="421" width="44" height="36" fill="#303B60" />
          <text x="993" y="437" textAnchor="middle" fill="#FF9FCB" fontFamily="'Silkscreen', monospace" fontSize="6.5">
            HUB
          </text>
          <text x="993" y="449" textAnchor="middle" fill="#A8D8FF" fontFamily="monospace" fontSize="6.5">
            {remainingTasks}t
          </text>
          <rect x="960" y="464" width="66" height="8" rx="2" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.2" />
        </g>

        {/* Drawing Tablet with Stylus + Mini Robot Figurine + Cat-Ear Headphones */}
        <g
          className="interactive-hotspot"
          role="button"
          tabIndex={0}
          onClick={onOpenArtStudio}
          onMouseEnter={() =>
            onHover({
              title: 'Digital Drawing Tablet & Stylus',
              hint: 'Click to sketch & paint digitally in the Art Studio ✏️',
              accent: 'lavender',
            })
          }
          onMouseLeave={() => onHover(null)}
        >
          <rect x="1052" y="464" width="40" height="10" rx="2" fill="#303B60" />
          <rect x="1056" y="466" width="32" height="6" fill="#CDBBFF" />
          <line x1="1095" y1="462" x2="1104" y2="472" stroke="#FF6FAD" strokeWidth="2.5" />
        </g>

        {/* Stationery Pen Organizer + Mini Flower Vase + Desk Calendar */}
        <g
          className="interactive-hotspot"
          role="button"
          tabIndex={0}
          onClick={onOrganizeStationery}
          onMouseEnter={() =>
            onHover({
              title: 'Stationery Organizer, Calendar & Mini Vase',
              hint: 'Click to organize pens, markers, sticky notes & desk accessories ✏️',
              accent: 'pink',
            })
          }
          onMouseLeave={() => onHover(null)}
        >
          {/* Pen Cup */}
          <rect x="1054" y="436" width="16" height="20" rx="3" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.2" />
          <line x1="1058" y1="426" x2="1058" y2="436" stroke="#75BDF5" strokeWidth="2.5" />
          <line x1="1062" y1="424" x2="1062" y2="436" stroke="#FFD166" strokeWidth="2.5" />
          <line x1="1066" y1="428" x2="1066" y2="436" stroke="#FF6FAD" strokeWidth="2.5" />
          {/* Mini Desk Succulent Plant */}
          <rect x="1074" y="446" width="16" height="12" rx="3" fill="#E6C3A5" stroke="#303B60" strokeWidth="1.2" />
          <circle cx="1079" cy="442" r="5" fill="#6BD490" />
          <circle cx="1086" cy="441" r="5" fill="#58C482" />
          <circle cx="1082" cy="437" r="3.5" fill="#9AE6B4" />
          <circle cx="1082" cy="436" r="1.6" fill="#FF9FCB" />
        </g>

        {/* Warm Pastel Desk Lamp */}
        <g
          className="interactive-hotspot"
          role="button"
          tabIndex={0}
          onClick={onToggleLamp}
          onMouseEnter={() =>
            onHover({
              title: `Studio Desk Lamp (${studyLampOn ? 'ON' : 'OFF'})`,
              hint: 'Click to toggle warm ambient studio lighting 💡',
              accent: 'lavender',
            })
          }
          onMouseLeave={() => onHover(null)}
        >
          {studyLampOn && (
            <circle cx="1114" cy="422" r="40" fill="#FFE6B0" opacity="0.28" style={{ pointerEvents: 'none' }} />
          )}
          <rect x="1104" y="464" width="24" height="8" rx="3" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.2" />
          <rect x="1114" y="428" width="5" height="36" fill="#303B60" />
          <polygon points="1098,428 1134,428 1126,408 1106,408" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.5" />
        </g>

        {/* Coffee Mug + Pastel Water Bottle */}
        <g
          className="interactive-hotspot"
          role="button"
          tabIndex={0}
          onClick={onSipCoffee}
          onMouseEnter={() =>
            onHover({
              title: 'Pastel Coffee Mug & Water Bottle',
              hint: 'Click for a cozy studio coffee break ☕',
              accent: 'blue',
            })
          }
          onMouseLeave={() => onHover(null)}
        >
          <rect x="816" y="458" width="12" height="14" rx="3" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.2" />
          <rect x="794" y="408" width="12" height="24" rx="4" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.2" />
          <rect x="797" y="403" width="6" height="5" rx="1" fill="#FF6FAD" />
        </g>

        {/* Placeable Library Book Spot on Desk */}
        <g
          className="interactive-hotspot"
          role="button"
          tabIndex={0}
          onClick={onDeskBookClick}
          onMouseEnter={() =>
            onHover({
              title: carriedBook
                ? `Place "${carriedBook.title}" on Studio Desk`
                : deskBook
                ? `Desk Book · ${deskBook.title}`
                : 'Open Studio Notebook & Book Spot',
              hint: carriedBook
                ? 'Click to place your carried book here 📚'
                : 'Click to open Personal Library 📖',
              accent: 'pink',
            })
          }
          onMouseLeave={() => onHover(null)}
        >
          {deskBook ? (
            <rect
              x="952"
              y="475"
              width="28"
              height="10"
              rx="2"
              fill={deskBook.coverPalette.bg}
              stroke="#FFF8F5"
              strokeWidth="1.2"
            />
          ) : (
            <rect
              x="952"
              y="475"
              width="26"
              height="9"
              rx="2"
              fill="#FFF8F5"
              stroke="#FF9FCB"
              strokeWidth="1.2"
            />
          )}
        </g>

        {/* Ergonomic Pink & White Chair (tucked cleanly in front of desk — non-blocking!) */}
        <g style={{ pointerEvents: 'none' }}>
          <rect x="920" y="544" width="62" height="56" rx="14" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.8" />
          <rect x="930" y="556" width="42" height="32" rx="8" fill="#FFF8F5" />
          <rect x="946" y="600" width="10" height="18" fill="#303B60" />
          <rect x="926" y="616" width="50" height="7" rx="3" fill="#303B60" />
        </g>
      </g>
    </g>
  );
};
