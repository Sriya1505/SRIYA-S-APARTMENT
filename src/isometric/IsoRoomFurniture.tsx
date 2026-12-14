import React from 'react';
import { CatalogItemSprite, getCatalogItem } from '../editor/catalog';
import { useCustomization } from '../editor/CustomizationContext';
import {
  CUSHION_STYLES,
  RUG_THEMES,
  SOFA_THEMES,
  useLivingRoom,
} from '../livingroom/LivingRoomContext';
import { usePersonal } from '../personal/PersonalContext';
import { InteractionPanelType, RoomId } from '../types/apartment';

interface IsoRoomFurnitureProps {
  roomId: RoomId;
  cx: number;
  cy: number;
  tvOn: boolean;
  stoveOn: boolean;
  projectorOn: boolean;
  washerRunning: boolean;
  hasPhoneHere: boolean;
  hasServedFood: boolean;
  onObjectClick: (label: string, openPanel?: InteractionPanelType) => void;
}

/**
 * Miniature Isometric Pixel-Art Furniture Illustrations for ALL 19 Rooms!
 * Every key object (bed, Blue iPhone 15, triple-monitor computer, fridge, stove,
 * treadmill, sofa, TV, shoe rack, pool, theatre screen, vanity, washer, relaxation lounge daybed, etc.)
 * is recognizable and directly clickable.
 */
export const IsoRoomFurniture: React.FC<IsoRoomFurnitureProps> = ({
  roomId,
  cx,
  cy,
  tvOn,
  stoveOn,
  projectorOn,
  washerRunning,
  hasPhoneHere,
  hasServedFood,
  onObjectClick,
}) => {
  const { placedByRoom, devRoomConfig } = useCustomization();
  const { living } = useLivingRoom();
  const { entranceLightsOn } = usePersonal();
  const livingSofa = SOFA_THEMES[living.sofaTheme];
  const livingCushions = CUSHION_STYLES[living.cushionStyle];
  const livingRug = RUG_THEMES[living.rugTheme];
  const livingTvIsOn = living.tvPowerOn || tvOn;
  const customPlaced = placedByRoom[roomId] ?? [];

  const clickProp = (label: string, openPanel?: InteractionPanelType) => ({
    className: 'interactive-hotspot',
    onClick: (e: React.MouseEvent) => {
      e.stopPropagation();
      onObjectClick(label, openPanel);
    },
  });

  return (
    <g transform={`translate(${cx}, ${cy})`} className="pixel-crisp">
      {/* ==================== BEDROOM ==================== */}
      {roomId === 'bedroom' && (
        <g>
          {/* Pastel Rug */}
          <polygon points="0,-10 54,17 0,44 -54,17" fill="#CDBBFF" opacity="0.5" />
          {/* Cloud Pink & Blue Bed */}
          <g {...clickProp('Cloud Pastel Bed')}>
            {/* Headboard */}
            <polygon points="-24,-40 18,-19 18,4 -24,-17" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.4" />
            {/* Mattress & Quilt */}
            <polygon points="-24,-17 18,4 -16,21 -58,0" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.4" />
            <polygon points="-24,-17 18,4 8,9 -34,-12" fill="#FF9FCB" />
            {/* Pillows */}
            <polygon points="-20,-19 -4,-11 -12,-7 -28,-15" fill="#FFF8F5" />
            <polygon points="-2,-10 14,-2 6,2 -10,-6" fill="#D9EEFF" />
            {/* Bed front thickness */}
            <polygon points="-58,0 -16,21 -16,30 -58,9" fill="#75BDF5" stroke="#303B60" strokeWidth="1.2" />
            <polygon points="-16,21 18,4 18,13 -16,30" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.2" />
          </g>
          {/* Bedside Table + Lamp + Sriya's Blue iPhone 15! */}
          <g {...clickProp("Bedside Table & Blue iPhone 15", hasPhoneHere ? 'iphone' : 'alarm')}>
            <polygon points="24,-14 44,-4 30,3 10,-7" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.2" />
            <polygon points="10,-7 30,3 30,15 10,5" fill="#FFE6F2" stroke="#303B60" strokeWidth="1.2" />
            {/* Mushroom Lamp */}
            <circle cx="28" cy="-16" r="7" fill="#FF9FCB" />
            <rect x="26" y="-11" width="4" height="5" fill="#FFF8F5" />
            {/* Blue iPhone 15 resting on table */}
            {hasPhoneHere && (
              <g>
                <rect x="15" y="-10" width="7" height="10" rx="1.5" fill="#3B82F6" stroke="#FFFFFF" strokeWidth="0.9" />
                <circle cx="17.5" cy="-7" r="1" fill="#1E293B" />
                <circle cx="19.5" cy="-5" r="1" fill="#1E293B" />
              </g>
            )}
          </g>
          {/* Wardrobe & Mirror on right */}
          <g {...clickProp('Bedroom Wardrobe', 'wardrobe')}>
            <polygon points="48,-36 74,-23 74,8 48,-5" fill="#FFE6F2" stroke="#303B60" strokeWidth="1.3" />
            <polygon points="48,-36 60,-42 86,-29 74,-23" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.2" />
          </g>
        </g>
      )}

      {/* ==================== DEVELOPER & GAMING ROOM ==================== */}
      {roomId === 'developer' && (
        <g>
          {/* RGB Rug */}
          <polygon points="0,-6 52,20 0,46 -52,20" fill="#CDBBFF" opacity="0.45" />
          {/* L-Shaped Pastel Desk + Live Monitor Setup (Synced with Dev PC Config!) */}
          <g {...clickProp('Triple-Monitor DreamOS Computer', 'computer')}>
            {/* Desk Surface */}
            <polygon points="-44,-26 36,14 14,25 -66,-15" fill={devRoomConfig.deskColor} stroke="#303B60" strokeWidth="1.4" />
            <polygon points="-66,-15 14,25 14,35 -66,-5" fill={devRoomConfig.rgbColor} opacity="0.85" stroke="#303B60" strokeWidth="1.2" />
            {/* 1, 2, or 3 Glowing Monitors */}
            {devRoomConfig.monitorCount >= 2 && (
              <polygon points="-42,-44 -20,-33 -20,-18 -42,-29" fill="#303B60" stroke={devRoomConfig.rgbColor} strokeWidth="1.3" />
            )}
            <polygon points="-16,-32 10,-19 10,-4 -16,-17" fill="#303B60" stroke={devRoomConfig.rgbColor} strokeWidth="1.5" />
            {devRoomConfig.monitorCount >= 3 && (
              <polygon points="14,-17 34,-7 34,8 14,-2" fill="#303B60" stroke="#A8D8FF" strokeWidth="1.3" />
            )}
            {/* Pastel Keyboard */}
            <polygon points="-24,-10 0,2 -6,5 -30,-7" fill={devRoomConfig.keyboardColor} />
          </g>
          {/* RGB Gaming PC Tower */}
          <g {...clickProp('RGB Gaming PC', 'computer')}>
            <polygon points="42,-24 58,-16 58,12 42,4" fill="#303B60" stroke={devRoomConfig.rgbColor} strokeWidth="1.3" />
            <circle cx="50" cy="-6" r="4" fill="#A8D8FF" className="animate-twinkle" />
            <circle cx="50" cy="4" r="4" fill={devRoomConfig.rgbColor} className="animate-twinkle" />
          </g>
          {/* Cute Gaming Chair */}
          <g {...clickProp('Pastel Gaming Chair', 'computer')}>
            <polygon points="-18,4 2,14 -8,20 -28,10" fill={devRoomConfig.chairColor} stroke="#303B60" strokeWidth="1.2" />
            <polygon points="-24,-12 -10,-5 -10,12 -24,5" fill={devRoomConfig.chairColor} stroke="#303B60" strokeWidth="1.2" />
          </g>
        </g>
      )}

      {/* ==================== KITCHEN ==================== */}
      {roomId === 'kitchen' && (
        <g>
          {/* Pastel Refrigerator (Back Left) */}
          <g {...clickProp('Pastel Refrigerator & Freezer', 'kitchen-fridge')}>
            <polygon points="-68,-46 -44,-34 -44,6 -68,-6" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.4" />
            <polygon points="-68,-46 -52,-54 -28,-42 -44,-34" fill="#D9EEFF" stroke="#303B60" strokeWidth="1.2" />
            <polygon points="-44,-34 -28,-42 -28,-2 -44,6" fill="#EBF6FF" stroke="#303B60" strokeWidth="1.2" />
            <rect x="-41" y="-22" width="3" height="12" fill="#FF6FAD" />
          </g>
          {/* Kitchen Counters + Stove & Oven */}
          <g {...clickProp('Stove, Oven & Prep Counter', 'kitchen-cook')}>
            <polygon points="-24,-34 52,4 32,14 -44,-24" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.4" />
            <polygon points="-44,-24 32,14 32,28 -44,-10" fill="#FFE6F2" stroke="#303B60" strokeWidth="1.2" />
            {/* Stove Burners + Oven Window */}
            <circle cx="4" cy="-12" r="5" fill={stoveOn ? '#FF6FAD' : '#303B60'} />
            <circle cx="18" cy="-5" r="5" fill={stoveOn ? '#FF9E64' : '#303B60'} />
            <polygon points="-4,2 22,15 22,25 -4,12" fill="#303B60" />
          </g>
          {/* Kitchen Dining Table */}
          <g {...clickProp('Kitchen Dining Table', 'kitchen-dining')}>
            <polygon points="-14,12 18,28 -4,39 -36,23" fill="#FFF8F5" stroke="#FF9FCB" strokeWidth="1.5" />
            {hasServedFood && <circle cx="-8" cy="24" r="6" fill="#FF6FAD" />}
          </g>
        </g>
      )}

      {/* ==================== LIVING ROOM (SYNCED WITH SMART TV, LIGHTING & L-SOFA!) ==================== */}
      {roomId === 'living' && (
        <g>
          {/* Customizable Pastel Area Rug */}
          <polygon points="0,-10 66,23 0,56 -66,23" fill={livingRug.outer} opacity="0.88" stroke={livingRug.border} strokeWidth="1" />
          <polygon points="0,-2 50,23 0,48 -50,23" fill={livingRug.inner} opacity="0.9" />
          {/* Feature Wall + Ambient LED Backlight + Large YouTube Smart TV & Console */}
          <g {...clickProp('YouTube Smart TV & Entertainment Wall', 'living-tv')}>
            <polygon points="-60,-28 -14,-5 -26,1 -72,-22" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.3" />
            <polygon
              points="-58,-48 -18,-28 -18,-10 -58,-30"
              fill={livingTvIsOn ? '#1D244B' : '#181C33'}
              stroke={living.ledStripOn ? living.ledColor : '#303B60'}
              strokeWidth={living.ledStripOn ? '2' : '1.4'}
            />
            {livingTvIsOn && (
              <>
                <rect x="-46" y="-34" width="16" height="8" rx="2" fill="#FF0033" />
                <polygon points="-40,-32 -34,-30 -40,-28" fill="#FFFFFF" />
              </>
            )}
          </g>
          {/* Luxury L-Shaped Pastel Sofa with Chaise & Cushions */}
          <g {...clickProp('Luxury L-Shaped Pastel Sofa')}>
            <polygon points="2,-24 58,4 40,13 -16,-15" fill={livingSofa.trim} stroke="#303B60" strokeWidth="1.4" />
            {/* Chaise Extension */}
            <polygon points="34,10 60,23 44,31 18,18" fill={livingSofa.trim} stroke="#303B60" strokeWidth="1.3" />
            <polygon points="8,-36 62,-9 58,4 2,-24" fill={livingSofa.main} stroke="#303B60" strokeWidth="1.3" />
            <polygon points="-16,-15 40,13 40,22 -16,-6" fill={livingSofa.main} stroke="#303B60" strokeWidth="1.2" />
            {/* Cushions */}
            <circle cx="12" cy="-16" r="4.5" fill={livingCushions.c1} />
            <circle cx="28" cy="-8" r="4.5" fill={livingCushions.c2} />
            <circle cx="44" cy="0" r="4.5" fill={livingCushions.c3} />
          </g>
          {/* Marble Coffee Table & Refreshment Tray */}
          <g {...clickProp('Coffee Table & Refreshments', 'living-refreshments')}>
            <polygon points="-10,12 22,28 4,37 -28,21" fill="#FFFBF8" stroke="#E6C298" strokeWidth="1.5" />
            <circle cx="-4" cy="23" r="3" fill="#FF9FCB" />
            <circle cx="4" cy="25" r="2.5" fill="#A8D8FF" />
          </g>
          {/* Indoor Botanical Corner */}
          <circle cx="-62" cy="4" r="9" fill="#6BD490" />
          <rect x="-66" y="8" width="8" height="8" fill="#FF9FCB" />
          {/* Movie Night Mood Glow in Dollhouse */}
          {living.movieNightActive && (
            <polygon points="0,-14 68,20 0,56 -68,20" fill="#181E42" opacity="0.22" pointerEvents="none" />
          )}
        </g>
      )}

      {/* ==================== HOME GYM ==================== */}
      {roomId === 'gym' && (
        <g>
          {/* Wall Mirror */}
          <polygon points="-54,-44 26,-4 26,10 -54,-30" fill="#D9EEFF" stroke="#FF9FCB" strokeWidth="1.5" opacity="0.85" />
          {/* Treadmill */}
          <g {...clickProp('Pastel Treadmill', 'gym-tracker')}>
            <polygon points="-64,-12 -32,4 -46,11 -78,-5" fill="#303B60" stroke="#FF9FCB" strokeWidth="1.3" />
            <polygon points="-64,-30 -52,-24 -52,-8 -64,-14" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.2" />
          </g>
          {/* Weight Bench & Barbell */}
          <g {...clickProp('Adjustable Bench & Dumbbells', 'gym-tracker')}>
            <polygon points="6,-18 42,0 32,5 -4,-13" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.3" />
            <line x1="12" y1="-22" x2="36" y2="-10" stroke="#303B60" strokeWidth="2.5" />
            <circle cx="12" cy="-22" r="4.5" fill="#FF6FAD" />
            <circle cx="36" cy="-10" r="4.5" fill="#FF6FAD" />
          </g>
          {/* Pink Yoga Mat */}
          <g {...clickProp('Pastel Yoga Mat', 'gym-tracker')}>
            <polygon points="-16,14 20,32 6,39 -30,21" fill="#FF91BD" stroke="#FFF8F5" strokeWidth="1.3" />
          </g>
        </g>
      )}

      {/* ==================== LUXURY DINING ROOM ==================== */}
      {roomId === 'dining' && (
        <g>
          {/* Scalloped Pastel Dining Rug */}
          <ellipse cx="0" cy="18" rx="46" ry="22" fill="#FFE6F2" opacity="0.85" stroke="#FF9FCB" strokeWidth="1.2" />
          {/* Back-wall Glass Buffet Cabinet & Café Espresso Corner */}
          <g {...clickProp('Glass Buffet & Café Corner', 'dining')}>
            <polygon points="-58,-34 -18,-14 -18,4 -58,-16" fill="#FFF8F5" stroke="#E8C58E" strokeWidth="1.4" />
            <polygon points="22,-22 54,-6 54,10 22,-6" fill="#EBF6FF" stroke="#FF9FCB" strokeWidth="1.3" />
            <rect x="32" y="-14" width="10" height="10" rx="2" fill="#FF9FCB" />
          </g>
          {/* Marble & Gold Dining Table + Rose Centrepiece & Candles */}
          <g {...clickProp('Luxury Marble Dining Table', 'dining')}>
            <polygon points="0,-6 44,16 0,38 -44,16" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="1.8" />
            <polygon points="0,0 32,16 0,32 -32,16" fill="#FFE6F2" />
            <circle cx="0" cy="14" r="6" fill="#FF6FAD" />
            <circle cx="-5" cy="12" r="3.5" fill="#FFF8F5" />
            <circle cx="5" cy="12" r="3.5" fill="#FF9FCB" />
            <circle cx="-18" cy="16" r="4" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="1" />
            <circle cx="18" cy="16" r="4" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="1" />
          </g>
        </g>
      )}

      {/* ==================== BATHROOM ==================== */}
      {roomId === 'bathroom' && (
        <g>
          {/* Bubble Bathtub */}
          <g {...clickProp('Bubble Soaking Tub')}>
            <polygon points="8,-26 60,0 36,12 -16,-14" fill="#FFF8F5" stroke="#A8D8FF" strokeWidth="1.6" />
            <polygon points="10,-21 52,0 34,9 -8,-12" fill="#A8D8FF" />
            <circle cx="18" cy="-8" r="5" fill="#FFFFFF" opacity="0.85" />
            <circle cx="30" cy="-2" r="4" fill="#FFE6F2" opacity="0.85" />
          </g>
          {/* Glass Shower & Vanity */}
          <polygon points="-64,-42 -36,-28 -36,4 -64,-10" fill="#D9EEFF" opacity="0.7" stroke="#75BDF5" strokeWidth="1.3" />
          <polygon points="-24,6 0,18 -14,25 -38,13" fill="#FFE6F2" stroke="#303B60" strokeWidth="1.2" />
        </g>
      )}

      {/* ==================== WALK-IN WARDROBE ==================== */}
      {roomId === 'wardrobe' && (
        <g>
          <polygon points="0,-4 44,18 0,40 -44,18" fill="#FFE6F2" />
          <g {...clickProp('Pastel Outfit Racks', 'wardrobe')}>
            <polygon points="-60,-34 -12,-10 -12,6 -60,-18" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.2" />
            <polygon points="14,-22 60,1 60,17 14,-6" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.2" />
            <rect x="-6" y="-34" width="16" height="28" rx="4" fill="#D9EEFF" stroke="#FF6FAD" strokeWidth="1.5" />
          </g>
        </g>
      )}

      {/* ==================== LUXURY BEAUTY STUDIO ==================== */}
      {roomId === 'beauty' && (
        <g>
          <ellipse cx="0" cy="18" rx="38" ry="18" fill="#FFD1E3" opacity="0.78" />
          <g {...clickProp('Hollywood LED Makeup Vanity', 'beauty-studio')}>
            {/* Skincare Glass Shelf Left */}
            <rect x="-56" y="-26" width="18" height="24" rx="3" fill="#EBF6FF" stroke="#5BA4E6" strokeWidth="1.2" />
            <rect x="-52" y="-22" width="4" height="8" fill="#2563EB" />
            <rect x="-45" y="-20" width="4" height="6" fill="#FDBA74" />
            {/* Hollywood Mirror & Vanity */}
            <polygon points="-30,-38 26,-10 26,10 -30,-18" fill="#FFF8F5" stroke="#FF6FAD" strokeWidth="1.5" />
            <polygon points="-22,-32 18,-12 18,0 -22,-20" fill="#EBF6FF" />
            <circle cx="-16" cy="-32" r="2.5" fill="#FFF3B0" />
            <circle cx="0" cy="-24" r="2.5" fill="#FFF3B0" />
            <circle cx="16" cy="-16" r="2.5" fill="#FFF3B0" />
            <polygon points="-34,-14 28,17 12,25 -50,-6" fill="#FFE6F2" stroke="#303B60" strokeWidth="1.3" />
            {/* Dyson Airwrap Case & Fuchsia Dryer Right */}
            <rect x="30" y="-12" width="18" height="12" rx="3" fill="#B68B6B" stroke="#303B60" strokeWidth="1.1" />
            <rect x="36" y="-8" width="8" height="4" rx="1" fill="#EC4899" />
            {/* Perfume Flacon & Manicure Spa Accent */}
            <circle cx="-36" cy="20" r="6" fill="#CDBBFF" stroke="#303B60" strokeWidth="1.1" />
            <circle cx="42" cy="14" r="5" fill="#FFC4DC" stroke="#E8C58E" strokeWidth="1.2" />
          </g>
        </g>
      )}

      {/* ==================== LUXURY LAUNDRY BOUTIQUE ==================== */}
      {roomId === 'laundry' && (
        <g>
          {/* Soft Pastel Laundry Rug */}
          <ellipse cx="4" cy="22" rx="34" ry="15" fill="#FFE6F2" stroke="#FF9FCB" strokeWidth="1" opacity="0.85" />
          <g {...clickProp('Luxury Laundry Boutique (Washer, Dryer, Marble Island & Sewing)', 'laundry-studio')}>
            {/* Linen Cabinet Far Left */}
            <rect x="-64" y="-30" width="16" height="28" rx="3" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="1.2" />
            <rect x="-61" y="-24" width="10" height="5" fill="#FF9FCB" />
            <rect x="-61" y="-17" width="10" height="5" fill="#A8D8FF" />
            {/* Front-Load Washer & Detergent Bottles */}
            <polygon points="-44,-30 -18,-17 -18,10 -44,-3" fill="#FFF8F5" stroke="#75BDF5" strokeWidth="1.4" />
            <circle cx="-31" cy="-8" r="8" fill={washerRunning ? '#75BDF5' : '#D9EEFF'} stroke="#303B60" strokeWidth="1.2" />
            <rect x="-40" y="-36" width="5" height="7" fill="#18A56B" />
            <rect x="-33" y="-36" width="5" height="7" fill="#FF6B1A" />
            <rect x="-26" y="-36" width="5" height="7" fill="#5CB6FF" />
            {/* Tumble Dryer */}
            <polygon points="-12,-14 14,-1 14,26 -12,13" fill="#FFF8F5" stroke="#FF9FCB" strokeWidth="1.4" />
            <circle cx="1" cy="8" r="8" fill="#FFE6F2" stroke="#303B60" strokeWidth="1.2" />
            {/* Sorting Baskets & Ironing Board Right */}
            <rect x="24" y="-12" width="10" height="10" rx="2" fill="#A8D8FF" stroke="#303B60" strokeWidth="1" />
            <rect x="36" y="-6" width="10" height="10" rx="2" fill="#FF9FCB" stroke="#303B60" strokeWidth="1" />
            <rect x="46" y="2" width="12" height="8" rx="2" fill="#CDBBFF" stroke="#303B60" strokeWidth="1" />
            {/* Central Cream Marble Folding Island */}
            <polygon points="-14,14 26,32 10,40 -30,22" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="1.4" />
            <rect x="-8" y="18" width="12" height="5" rx="1.5" fill="#FF9FCB" />
            <rect x="6" y="24" width="10" height="5" rx="1.5" fill="#A8D8FF" />
          </g>
        </g>
      )}

      {/* ==================== CREATIVE PERSONAL LIBRARY (STUDY ROOM) ==================== */}
      {roomId === 'study' && (
        <g>
          {/* Distinct Cream Reading Corner Rug + Lavender Study Desk Rug */}
          <ellipse cx="-12" cy="18" rx="22" ry="11" fill="#FFFBF6" stroke="#E8C9B8" strokeWidth="1.2" opacity="0.92" />
          <polygon points="10,-2 48,17 24,29 -14,10" fill="#CDBBFF" opacity="0.52" />
          {/* ONE Continuous Built-In Floor-to-Ceiling Library Wall (Left) */}
          <g {...clickProp("Sriya's Continuous Built-In Library Wall", 'books')}>
            <polygon points="-66,-44 -14,-18 -14,12 -66,-14" fill="#D9A782" stroke="#303B60" strokeWidth="1.5" />
            <polygon points="-66,-44 -58,-48 -6,-22 -14,-18" fill="#E8C58E" stroke="#303B60" strokeWidth="1.1" />
            {/* Color-Organized Book Rows Across Continuous Bays (Romance · Fantasy · Computer Science) */}
            <line x1="-62" y1="-32" x2="-18" y2="-10" stroke="#E84393" strokeWidth="4" />
            <line x1="-62" y1="-23" x2="-18" y2="-1" stroke="#8B68E8" strokeWidth="4" />
            <line x1="-62" y1="-14" x2="-18" y2="8" stroke="#2B5B84" strokeWidth="4" />
            <line x1="-34" y1="-18" x2="-18" y2="-10" stroke="#1E40AF" strokeWidth="4" />
            <line x1="-34" y1="-9" x2="-18" y2="-1" stroke="#0E7490" strokeWidth="4" />
          </g>
          {/* Plush Reading Armchair + Warm Lamp + Reading Stack */}
          <g {...clickProp('Cozy Reading Armchair & Lamp', 'books')}>
            <circle cx="-12" cy="14" r="9.5" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.3" />
            <circle cx="-14" cy="12" r="4.5" fill="#FFF8EC" />
            <circle cx="2" cy="8" r="3.5" fill="#FFD1A9" stroke="#303B60" strokeWidth="1" />
          </g>
          {/* Separate Creative Study Desk + Fairy-Lit Moodboard (Right) */}
          <g {...clickProp('Creative Study Desk & Ideas Board', 'study-hub')}>
            <polygon points="8,-34 46,-15 46,0 8,-19" fill="#F7EFFF" stroke="#FF6FAD" strokeWidth="1.3" />
            <polygon points="6,-14 50,8 34,16 -10,-6" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.3" />
            <rect x="20" y="-8" width="14" height="9" rx="1.5" fill="#75BDF5" stroke="#303B60" strokeWidth="1" />
          </g>
        </g>
      )}

      {/* ==================== INDOOR GARDEN ==================== */}
      {roomId === 'garden' && (
        <g>
          <g {...clickProp('Stone Fountain & Plants', 'garden-hub')}>
            <ellipse cx="0" cy="8" rx="22" ry="12" fill="#A8D8FF" stroke="#FFF8F5" strokeWidth="2" />
            <circle cx="0" cy="4" r="7" fill="#D9EEFF" />
            <circle cx="-42" cy="-2" r="11" fill="#6BD490" />
            <circle cx="-42" cy="-6" r="5" fill="#FF9FCB" />
            <circle cx="42" cy="-2" r="11" fill="#7CE0B8" />
            <circle cx="42" cy="-6" r="5" fill="#A8D8FF" />
            <circle cx="-22" cy="24" r="9" fill="#6BD490" />
          </g>
        </g>
      )}

      {/* ==================== RELAXATION LOUNGE ==================== */}
      {roomId === 'lounge' && (
        <g>
          {/* Lo-Fi Vinyl Music Console */}
          <g {...clickProp('Lo-Fi Vinyl & Aromatherapy', 'music')}>
            <rect x="-54" y="-16" width="26" height="18" rx="3" fill="#FFF8F5" stroke="#303B60" strokeWidth="1.2" />
            <rect x="-50" y="-22" width="18" height="8" rx="2" fill="#FF9FCB" stroke="#303B60" strokeWidth="1" />
            <circle cx="-41" cy="-18" r="3" fill="#303B60" />
          </g>
          {/* Cloud Pastel Daybed & Pillows */}
          <g {...clickProp('Cloud Daybed & Cushions')}>
            <ellipse cx="0" cy="12" rx="28" ry="14" fill="#FF9FCB" stroke="#FFF8F5" strokeWidth="2" />
            <ellipse cx="0" cy="10" rx="20" ry="9" fill="#FFF8F5" />
            <circle cx="-10" cy="7" r="4.5" fill="#A8D8FF" />
            <circle cx="0" cy="6" r="4.5" fill="#CDBBFF" />
            <circle cx="11" cy="8" r="4.5" fill="#B8F0D2" />
          </g>
          {/* Herbal Tea Cart & Potted Lounge Plant */}
          <g {...clickProp('Herbal Tea & Reading Nook', 'books')}>
            <rect x="28" y="-8" width="22" height="18" rx="3" fill="#D9EEFF" stroke="#303B60" strokeWidth="1.2" />
            <circle cx="39" cy="-10" r="4.5" fill="#FF6FAD" />
            <circle cx="48" cy="16" r="7" fill="#7CE0B8" />
          </g>
        </g>
      )}

      {/* ==================== LUXURY PRIVATE CINEMA ==================== */}
      {roomId === 'theatre' && (
        <g>
          {/* Cinema Rug */}
          <ellipse cx="0" cy="24" rx="40" ry="16" fill="#232952" stroke="#FF6FAD" strokeWidth="1" opacity="0.9" />
          <g {...clickProp('4K YouTube Private Cinema Screen, Seating & Arcade', 'cinema-studio')}>
            {/* Ultra-Wide 4K Screen with YouTube Red Play Icon */}
            <polygon
              points="-50,-46 42,0 42,22 -50,-24"
              fill={projectorOn ? '#1B224B' : '#12162E'}
              stroke="#FF6FAD"
              strokeWidth="1.8"
            />
            <rect x="-14" y="-20" width="16" height="10" rx="3" fill="#FF0033" />
            <polygon points="-8,-18 -8,-12 -2,-15" fill="#FFFFFF" />
            {/* Left Popcorn Snack Bar */}
            <rect x="-66" y="-12" width="16" height="22" rx="3" fill="#FF6FAD" stroke="#FFF8F5" strokeWidth="1.2" />
            <circle cx="-58" cy="-12" r="4" fill="#FFF3B0" />
            {/* Right RGB Gaming Corner */}
            <rect x="44" y="-2" width="16" height="14" rx="2" fill="#181E3B" stroke="#38BDF8" strokeWidth="1.2" />
            {/* Luxury Reclining Cinema Sofa */}
            <polygon points="-28,16 28,40 16,46 -40,22" fill="#FF9FCB" stroke="#303B60" strokeWidth="1.4" />
            <rect x="-20" y="18" width="12" height="6" rx="2" fill="#A8D8FF" />
            <rect x="4" y="28" width="12" height="6" rx="2" fill="#CDBBFF" />
          </g>
        </g>
      )}

      {/* ==================== BALCONY ==================== */}
      {roomId === 'balcony' && (
        <g>
          <path d="M -56 -22 Q 0 -6 56 -22" fill="none" stroke="#FFF8F5" strokeWidth="1.5" />
          {[-40, -14, 14, 40].map((fx, i) => (
            <circle key={fx} cx={fx} cy={-16} r="3" fill={i % 2 === 0 ? '#FFE082' : '#FF9FCB'} className="animate-twinkle" />
          ))}
          <ellipse cx="-22" cy="10" rx="14" ry="8" fill="#A8D8FF" />
          <ellipse cx="22" cy="12" rx="14" ry="8" fill="#FF9FCB" />
          <circle cx="46" cy="-2" r="8" fill="#6BD490" />
        </g>
      )}

      {/* ==================== FIVE-STAR SKY RESORT ROOFTOP ==================== */}
      {roomId === 'rooftop' && (
        <g>
          <g {...clickProp('Five-Star Sky Resort Cabanas, Cinema & Fire Pit', 'rooftop-resort')}>
            {/* Draped White/Pink Cabana */}
            <polygon points="-58,-22 -16,-1 -16,20 -58,-1" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="1.4" />
            <rect x="-50" y="-4" width="24" height="10" rx="2" fill="#FF9FCB" />
            {/* Open-Air Sky Cinema Screen */}
            <polygon points="-4,-28 34,-9 34,12 -4,-7" fill="#181E3B" stroke="#FF6FAD" strokeWidth="1.4" />
            <rect x="8" y="-12" width="12" height="7" rx="2" fill="#FF0033" />
            {/* Sunset Fire Pit & Smoothie Bar */}
            <circle cx="8" cy="24" r="7" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="1.2" />
            <circle cx="8" cy="23" r="3.5" fill="#FB923C" />
            <rect x="34" y="6" width="22" height="12" rx="3" fill="#FFE6F2" stroke="#303B60" strokeWidth="1" />
          </g>
          {[-42, -14, 14, 42].map((fx, i) => (
            <circle key={fx} cx={fx} cy={-24} r="3" fill={i % 2 === 0 ? '#FFE082' : '#FF9FCB'} className="animate-twinkle" />
          ))}
        </g>
      )}

      {/* ==================== FIVE-STAR INFINITY POOL & JACUZZI ==================== */}
      {roomId === 'pool' && (
        <g>
          <g {...clickProp('Five-Star Infinity Pool, Outdoor Jacuzzi & Cabana', 'rooftop-resort')}>
            <polygon points="-4,-24 58,7 -4,38 -66,7" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="1.8" />
            <polygon points="-4,-18 48,7 -4,32 -56,7" fill="#75BDF5" />
            <polygon points="-4,-13 38,7 -4,27 -46,7" fill="#9BD5FF" />
            {/* Pink Flamingo Floatie */}
            <circle cx="10" cy="8" r="7" fill="#FF6FAD" />
            <circle cx="10" cy="8" r="3" fill="#9BD5FF" />
            {/* Round Outdoor Marble Jacuzzi */}
            <ellipse cx="48" cy="22" rx="14" ry="9" fill="#FFFDF9" stroke="#E8C58E" strokeWidth="1.5" />
            <ellipse cx="48" cy="21" rx="10" ry="6" fill="#A8E2FF" />
          </g>
          {/* Draped Pool Cabana */}
          <polygon points="-58,-14 -40,-30 -22,-14" fill="#FF9FCB" stroke="#FFFDF9" strokeWidth="1.2" />
        </g>
      )}

      {/* ==================== LUXURY PENTHOUSE ENTRANCE (APT 015) ==================== */}
      {roomId === 'exterior' && (
        <g>
          {/* Glossy Cream & Rose Marble Foyer Runner */}
          <polygon points="0,-6 44,16 0,38 -44,16" fill="#FFFBF8" stroke="#E5C090" strokeWidth="1.2" opacity="0.92" />
          {/* Grand Double-Door Penthouse Portal & Canopy */}
          <g {...clickProp('APT 015 · Luxury Penthouse Entrance')}>
            {/* Layered Lavender & Cream Portal Frame */}
            <polygon points="-28,-48 16,-26 16,10 -28,-12" fill="#E6DBFF" stroke="#E5C090" strokeWidth="1.5" />
            {/* Symmetrical Pastel Double Doors */}
            <polygon points="-24,-42 -4,-32 -4,2 -24,-8" fill="#FFA8CE" stroke="#FFFBF8" strokeWidth="1.2" />
            <polygon points="-3,-31 12,-24 12,10 -3,3" fill="#FFBCD9" stroke="#FFFBF8" strokeWidth="1.2" />
            {/* APT 015 Champagne-Gold Plaque */}
            <rect x="-26" y="-56" width="38" height="10" rx="2.5" fill="#353E68" stroke="#E5C090" strokeWidth="1" />
            <text
              x="-7"
              y="-49"
              textAnchor="middle"
              fill="#FFF6E6"
              fontFamily="'Silkscreen', monospace"
              fontSize="5.2"
              fontWeight="bold"
            >
              APT 015
            </text>
            {/* Golden Wall Sconces */}
            {entranceLightsOn && (
              <>
                <circle cx="-30" cy="-24" r="4.5" fill="#FFE6A3" opacity="0.85" />
                <circle cx="19" cy="-4" r="4.5" fill="#FFE6A3" opacity="0.85" />
              </>
            )}
            {/* HOME ♡ Welcome Mat */}
            <polygon points="-6,4 22,18 6,26 -22,12" fill="#FFA8CE" stroke="#E5C090" strokeWidth="1.2" />
          </g>
          {/* Luxury Console Table & Flowers (Left) */}
          <g {...clickProp('Luxury Entrance Console & Key Tray', 'exterior-console')}>
            <polygon points="-62,-22 -36,-9 -36,6 -62,-7" fill="#FFF8FB" stroke="#E5C090" strokeWidth="1.3" />
            <circle cx="-54" cy="-16" r="4" fill="#FF84B7" />
            <circle cx="-42" cy="-12" r="3.5" fill="#FFE6A3" />
          </g>
          {/* Illuminated Boutique Glass Shoe Cabinet & Mirror (Right) */}
          <g {...clickProp('Boutique Shoe Display Cabinet & Mirror', 'shoe-rack')}>
            <polygon points="24,-18 58,-1 58,22 24,5" fill="#FFF9F6" stroke="#E5C090" strokeWidth="1.5" />
            <rect x="30" y="-6" width="9" height="4" fill="#FF9FCB" />
            <rect x="44" y="1" width="9" height="4" fill="#A8D8FF" />
            <rect x="32" y="4" width="9" height="4" fill="#CDBBFF" />
          </g>
          {/* Symmetrical Potted Plants */}
          <circle cx="-44" cy="4" r="8" fill="#74CF9F" />
          <circle cx="62" cy="14" r="8" fill="#74CF9F" />
        </g>
      )}

      {/* ==================== BOUTIQUE GUEST BEDROOM SUITE ==================== */}
      {roomId === 'guest-bedroom' && (
        <g>
          {/* Large Fluffy Cream & Blush Rug */}
          <ellipse cx="0" cy="18" rx="44" ry="20" fill="#FFF8F5" stroke="#FF9FCB" strokeWidth="1.2" opacity="0.92" />
          {/* Guest Wardrobe & Vanity Left */}
          <g {...clickProp('Guest Wardrobe & Vanity')}>
            <polygon points="-60,-40 -34,-27 -34,6 -60,-7" fill="#FFE6F2" stroke="#E8C58E" strokeWidth="1.4" />
            <rect x="-54" y="-26" width="12" height="16" rx="2" fill="#EBF6FF" />
          </g>
          {/* King-Size Upholstered Guest Bed (Center) */}
          <g {...clickProp('King-Size Boutique Guest Bed')}>
            <polygon points="-24,-22 24,2 -4,16 -52,-8" fill="#FFFDF9" stroke="#303B60" strokeWidth="1.4" />
            <polygon points="-16,-14 20,4 0,14 -36,-4" fill="#FF9FCB" />
            <polygon points="-26,-32 18,-10 18,-2 -26,-24" fill="#CDBBFF" stroke="#E8C58E" strokeWidth="1.3" />
            <circle cx="-12" cy="-16" r="4.5" fill="#FFF8F5" />
            <circle cx="4" cy="-8" r="4.5" fill="#FFE6F2" />
          </g>
          {/* Hospitality Coffee Table & Reading Armchair */}
          <g {...clickProp('Hospitality Tea Bar & Reading Chair')}>
            <circle cx="34" cy="10" r="9" fill="#A8D8FF" stroke="#303B60" strokeWidth="1.2" />
            <ellipse cx="-20" cy="24" rx="12" ry="6" fill="#E8C39E" stroke="#303B60" strokeWidth="1.2" />
            <circle cx="-20" cy="22" r="3" fill="#FF6FAD" />
          </g>
        </g>
      )}

      {/* ==================== CITY BOULEVARD ==================== */}
      {roomId === 'city' && (
        <g>
          <g {...clickProp('Pastel City Café & Shops')}>
            {/* Mini Pastel Café */}
            <polygon points="-56,-28 -24,-12 -24,14 -56,-2" fill="#FFE6F2" stroke="#FF6FAD" strokeWidth="1.4" />
            <polygon points="-58,-30 -22,-12 -22,-4 -58,-22" fill="#FF6FAD" />
            {/* Mini Dream Mall */}
            <polygon points="-14,-10 24,9 24,30 -14,11" fill="#D9EEFF" stroke="#75BDF5" strokeWidth="1.4" />
            {/* Mini Sakura Park */}
            <circle cx="44" cy="14" r="12" fill="#7CE0B8" />
            <circle cx="40" cy="8" r="6" fill="#FF9FCB" />
          </g>
        </g>
      )}
      {/* ==================== LIVE CUSTOM PLACED FURNITURE (SYNCED WITH EDIT MODE) ==================== */}
      {customPlaced.map((placed) => {
        const meta = getCatalogItem(placed.catalogId);
        if (!meta) return null;
        // Map 2D apartment coordinates (x: 90..1350, y: 80..860) onto the isometric room diamond
        const nx = Math.max(0, Math.min(1, (placed.x - 90) / 1180));
        const ny =
          meta.layer === 'wall'
            ? Math.max(0, Math.min(1, (placed.y - 80) / 440))
            : Math.max(0, Math.min(1, (placed.y - 600) / 260));
        const isoX =
          meta.layer === 'wall'
            ? Math.round((nx - 0.5) * 116)
            : Math.round((nx - ny) * 66);
        const isoY =
          meta.layer === 'wall'
            ? Math.round(-46 + ny * 26)
            : Math.round((nx + ny - 1) * 32);
        const miniScale = 0.24 * placed.scale;
        const mw = meta.w * miniScale;
        const mh = meta.h * miniScale;
        const rot = placed.rotation ?? 0;

        return (
          <g
            key={placed.uid}
            transform={`translate(${isoX - mw / 2}, ${isoY - mh / 2})`}
            {...clickProp(`${meta.name} (Custom Placed)`)}
          >
            <g transform={`rotate(${rot}, ${mw / 2}, ${mh / 2})`}>
              <g
                transform={
                  placed.flipX
                    ? `translate(${mw}, 0) scale(${-miniScale}, ${miniScale})`
                    : `scale(${miniScale})`
                }
              >
                <CatalogItemSprite
                  item={meta}
                  color={placed.color}
                  material={placed.material ?? 'pastel'}
                />
              </g>
            </g>
          </g>
        );
      })}
    </g>
  );
};
