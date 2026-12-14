import React from 'react';
import { useCharacterState } from '../../character/CharacterStateManager';
import { PlayerCharacter } from '../../character/PlayerCharacter';
import { useApartment } from '../../context/ApartmentContext';
import { WardrobeCategory } from '../../wardrobe/ClothingCatalog';
import { useWardrobe } from '../../wardrobe/WardrobeContext';
import { getRoomPalette } from '../engine/EnvironmentDefs';
import { RoomShell } from '../engine/RoomShell';

export const Wardrobe: React.FC = () => {
  const { state, moveCharacterTo, walkToAndInteract, setActivePanel, setTooltip, pushToast, showHotspots } =
    useApartment();
  const { appearance } = useCharacterState();
  const { setActiveCategoryShortcut, putBagAway } = useWardrobe();

  const pal = getRoomPalette(state.timeOfDay);

  const openSection = (cat: WardrobeCategory, walkX: number, label: string) => {
    walkToAndInteract(
      walkX,
      680,
      () => {
        moveCharacterTo(walkX, 680, 'idle', `Browsing ${label} ✨`);
        setActiveCategoryShortcut(cat);
        setActivePanel('wardrobe');
      },
      label
    );
  };

  return (
    <RoomShell
      floorPattern="wood"
      behindCharacter={
        <g className="pixel-crisp">
          {/* Boutique Ceiling Track Spotlights & Pastel Chandelier */}
          <rect x="140" y="70" width="1160" height="10" fill="#CDBBFF" />
          {[240, 480, 720, 960, 1200].map((lx) => (
            <g key={lx}>
              <circle
                cx={lx}
                cy="126"
                r="92"
                fill="url(#lampGlowGrad)"
                opacity="0.72"
                style={{ pointerEvents: 'none' }}
              />
              <rect x={lx - 12} y="80" width="24" height="16" rx="3" fill="#FF9FCB" />
            </g>
          ))}

          {/* 1. LEFT WALK-IN WARDROBE & OPEN CLOTHING RACKS (Casual, Formal, Party & Ethnicwear) */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => openSection('Dresses', 225, 'Clothing Racks & Ethnicwear')}
            onMouseEnter={() =>
              setTooltip({
                title: 'Walk-In Clothing Racks & Dresses',
                hint: 'Browse Casual, Outdoor, Activewear, Pajamas, Formal, Party & Indian Ethnicwear 👗',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="176" y="182" width="184" height="442" rx="6" fill={pal.isNight ? '#382F63' : '#FFF8F5'} stroke="#303B60" strokeWidth="2" />
            <rect x="184" y="196" width="168" height="414" fill={pal.isNight ? '#28224A' : '#FFEBF4'} />
            <rect x="190" y="218" width="156" height="8" fill="#F2C14E" />
            {/* Hanging Dresses, Blazer, Saree & Activewear */}
            {[
              { x: 194, col: '#FF9FCB', sub: '#F2C14E', h: 120 },
              { x: 232, col: '#2D3A64', sub: '#FFF8F5', h: 106 },
              { x: 270, col: '#D93B5E', sub: '#F2C14E', h: 126 },
              { x: 308, col: '#A8D8FF', sub: '#FFF8F5', h: 112 },
            ].map((item) => (
              <g key={item.x}>
                <rect x={item.x + 14} y="220" width="4" height="14" fill="#F2C14E" />
                <polygon points={`${item.x + 2},242 ${item.x + 30},242 ${item.x + 16},232`} fill="#CDBBFF" />
                <rect x={item.x} y="242" width="32" height={item.h} rx="4" fill={item.col} stroke="#303B60" strokeWidth="1.2" />
                <rect x={item.x + 4} y={242 + item.h - 14} width="24" height="6" fill={item.sub} opacity="0.9" />
              </g>
            ))}
            {/* Lower Folded Knitwear & Pajama Drawers */}
            <rect x="190" y="456" width="156" height="146" fill="#FFF8F5" stroke="#FF9FCB" strokeWidth="2" />
            {[472, 516, 560].map((dy) => (
              <g key={dy}>
                <rect x="198" y={dy} width="140" height="34" rx="4" fill="#FFE6F2" stroke="#FF9FCB" strokeWidth="1.2" />
                <rect x="254" y={dy + 13} width="28" height="6" rx="3" fill="#F2C14E" />
              </g>
            ))}
          </g>

          {/* 2. ILLUMINATED SHOE DISPLAY WALL */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => openSection('Shoes', 460, 'Luxury Shoe Display Wall')}
            onMouseEnter={() =>
              setTooltip({
                title: 'Boutique Shoe Wall (15+ Styles)',
                hint: 'Sneakers, Heels, Stilettos, Boots, Loafers, Juttis & Bunny Slippers 👠',
                accent: 'blue',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="374" y="206" width="188" height="418" rx="6" fill={pal.isNight ? '#343D69' : '#FFF8F5'} stroke="#303B60" strokeWidth="2" />
            <rect x="384" y="218" width="168" height="394" fill={pal.isNight ? '#242A4C' : '#EBF6FF'} />
            <text x="468" y="236" textAnchor="middle" fill="#FF6FAD" fontFamily="'Silkscreen', monospace" fontSize="8">
              SHOE WALL
            </text>
            {[264, 344, 424, 504].map((sy, r) => (
              <g key={sy}>
                <rect x="390" y={sy + 42} width="156" height="7" fill="#A8D8FF" />
                {[404, 456, 504].map((sx, c) => (
                  <g key={sx}>
                    <rect
                      x={sx}
                      y={sy + 18}
                      width="30"
                      height="18"
                      rx="3"
                      fill={(r + c) % 3 === 0 ? '#FF9FCB' : (r + c) % 3 === 1 ? '#FFF8F5' : '#D93B5E'}
                      stroke="#303B60"
                      strokeWidth="1.2"
                    />
                    <rect x={sx} y={sy + 34} width="32" height="5" fill="#FFF8F5" />
                  </g>
                ))}
              </g>
            ))}
          </g>

          {/* 3. CENTER GLOWING FULL-LENGTH VANITY MIRROR WITH LIVE LAYERED SRIYA REFLECTION */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => openSection('Tops', 720, 'Full-Length Styling Mirror')}
            onMouseEnter={() =>
              setTooltip({
                title: 'Full-Length Boutique Mirror',
                hint: 'Click to open Sriya’s Luxury Wardrobe, 15 Presets & Fashion Shop ✨',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="596" y="176" width="248" height="442" rx="14" fill="#FF9FCB" stroke="#303B60" strokeWidth="2.2" />
            <rect x="610" y="190" width="220" height="414" rx="10" fill="#D9EEFF" />
            {[218, 286, 354, 422, 490, 558].map((by) => (
              <React.Fragment key={by}>
                <circle cx="603" cy={by} r="4.5" fill="#FFF8F5" className="animate-twinkle" />
                <circle cx="837" cy={by} r="4.5" fill="#FFF8F5" className="animate-twinkle" />
              </React.Fragment>
            ))}
            <g opacity="0.92">
              <PlayerCharacter
                x={720}
                y={554}
                facing="front"
                pose="idle"
                scale={4}
                showShadow={false}
              />
            </g>
            <polygon points="616,198 686,198 616,374" fill="#FFF8F5" opacity="0.25" />
            {showHotspots && (
              <circle cx="720" cy="396" r="30" fill="none" stroke="#FF6FAD" strokeWidth="3" strokeDasharray="6 4" className="animate-hotspot-ring" />
            )}
          </g>

          {/* 4. GLASS-DOOR HANDBAG & PURSE DISPLAY SHELVES */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => openSection('Bags', 964, 'Handbag & Purse Display')}
            onContextMenu={(e) => {
              e.preventDefault();
              if (appearance.layered?.bagId) {
                putBagAway();
                pushToast('👜', 'Stored your handbag safely back on the glass display shelf!');
              }
            }}
            onMouseEnter={() =>
              setTooltip({
                title: 'Glass Handbag Display Cabinet',
                hint: appearance.layered?.bagId
                  ? 'Click to swap bags · Right-click to put current bag away 👜'
                  : 'Totes, Shoulder Bags, Crossbodies, Mini Purses, Backpacks & Clutches 👜',
                accent: 'lavender',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="876" y="206" width="186" height="418" rx="6" fill={pal.isNight ? '#382F63' : '#FFF8F5'} stroke="#303B60" strokeWidth="2" />
            <rect x="886" y="218" width="166" height="394" fill={pal.isNight ? '#28224A' : '#F7EFFF'} />
            <text x="969" y="236" textAnchor="middle" fill="#8B68E8" fontFamily="'Silkscreen', monospace" fontSize="8">
              HANDBAGS
            </text>
            {[264, 344, 424, 504].map((by, r) => (
              <g key={by}>
                <rect x="892" y={by + 42} width="154" height="7" fill="#CDBBFF" />
                {[908, 962, 1012].map((bx, c) => (
                  <g key={bx}>
                    <path d={`M ${bx + 7} ${by + 16} C ${bx + 7} ${by + 8} ${bx + 21} ${by + 8} ${bx + 21} ${by + 16}`} fill="none" stroke="#303B60" strokeWidth="2" />
                    <rect
                      x={bx}
                      y={by + 16}
                      width="28"
                      height="24"
                      rx="4"
                      fill={(r + c) % 3 === 0 ? '#FF6FAD' : (r + c) % 3 === 1 ? '#E8D2BE' : '#232634'}
                      stroke="#303B60"
                      strokeWidth="1.2"
                    />
                    <rect x={bx + 11} y={by + 24} width="6" height="5" fill="#F2C14E" />
                  </g>
                ))}
              </g>
            ))}
          </g>

          {/* 5. DRESSING TABLE WITH WATCH CASE, JEWELRY ORGANIZERS, MAKEUP & PERFUME */}
          <g
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => openSection('Watches', 1200, 'Watch Case & Jewelry Vanity')}
            onMouseEnter={() =>
              setTooltip({
                title: 'Jewelry Organizer, Watch Case & Perfume Vanity',
                hint: 'Browse Watches, Necklaces, Earrings, Jhumkas, Rings, Bracelets & Accessories 💎',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Glowing Oval Vanity Mirror (clear of Right Beauty Studio Door!) */}
            <ellipse cx="1172" cy="368" rx="62" ry="84" fill="#FF9FCB" stroke="#303B60" strokeWidth="2" />
            <ellipse cx="1172" cy="368" rx="50" ry="72" fill="#E6F4FF" />
            {/* Vanity Table & Accessory Drawers */}
            <rect x="1080" y="484" width="184" height="140" rx="6" fill={pal.isNight ? '#3C4673' : '#FFF8F5'} stroke="#303B60" strokeWidth="2" />
            <rect x="1076" y="476" width="192" height="16" rx="4" fill="#FF9FCB" />
            {/* Watch Display Case (Left) */}
            <rect x="1090" y="446" width="56" height="30" rx="4" fill="#303B60" stroke="#F2C14E" strokeWidth="1.8" />
            <circle cx="1104" cy="461" r="5.5" fill="#F2C14E" />
            <circle cx="1118" cy="461" r="5.5" fill="#DCE3F0" />
            <circle cx="1132" cy="461" r="5.5" fill="#FF9FCB" />
            {/* Jewelry Stand & Perfume Bottles (Right) */}
            <rect x="1178" y="442" width="14" height="34" rx="3" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.2" />
            <rect x="1198" y="448" width="16" height="28" rx="4" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.2" />
            <rect x="1222" y="438" width="32" height="38" rx="6" fill="#FFE6F2" stroke="#F2C14E" strokeWidth="1.5" />
            <circle cx="1238" cy="454" r="6" fill="#F2C14E" />
            {/* Plush Velvet Dressing Stool */}
            <rect x="1134" y="576" width="76" height="28" rx="10" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.8" />
            <rect x="1146" y="604" width="8" height="22" fill="#F2C14E" />
            <rect x="1190" y="604" width="8" height="22" fill="#F2C14E" />
          </g>

          {/* Soft Boutique Pastel Rug */}
          <ellipse cx="720" cy="744" rx="280" ry="70" fill="#FF9FCB" opacity="0.45" />
          <ellipse cx="720" cy="744" rx="236" ry="54" fill="#FFF8F5" opacity="0.85" />
          <ellipse cx="720" cy="744" rx="184" ry="38" fill="#EBF6FF" opacity="0.72" />
        </g>
      }
    />
  );
};
