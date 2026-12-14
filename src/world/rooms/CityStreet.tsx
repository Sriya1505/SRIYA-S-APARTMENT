import React from 'react';
import { useCharacterState } from '../../character/CharacterStateManager';
import { useApartment } from '../../context/ApartmentContext';
import { useCustomization } from '../../editor/CustomizationContext';
import { RoomShell } from '../../components/engine/RoomShell';
import { useWorld } from '../WorldContext';

export const CityStreet: React.FC = () => {
  const { state, moveCharacterTo, setActivePanel, setTooltip, pushToast } = useApartment();
  const { setShopOpen } = useCustomization();
  const { playTransientAnim } = useCharacterState();
  const { unlockAchievement, waterRooftopFlowers, logWorldActivity } = useWorld();

  const isNight = state.timeOfDay === 'night';
  const isEvening = state.timeOfDay === 'evening';

  const enjoyCafeCoffee = () => {
    moveCharacterTo(250, 690, 'idle', 'Sipping iced pastel latte at City Café ☕');
    playTransientAnim('DRINKING', 2000);
    unlockAchievement('first-coffee');
    logWorldActivity('Enjoyed an iced sakura latte at Pastel Café ☕');
    pushToast('☕', 'Enjoyed an Iced Sakura Latte at Pastel Café ♡');
  };

  const pickFlowerBouquet = () => {
    moveCharacterTo(1060, 690, 'idle', 'Picking fresh pastel blooms 💐');
    waterRooftopFlowers();
    logWorldActivity('Collected a fresh pastel bouquet at Flower Shop 💐');
    pushToast('💐', 'Picked fresh pastel flowers! Rooftop garden bloomed ♡');
  };

  const SHOPS = [
    {
      id: 'cafe',
      x: 168,
      name: 'PASTEL CAFÉ',
      icon: '☕',
      color: '#FF9FCB',
      hint: 'Click to enjoy an Iced Sakura Latte ☕',
      onClick: enjoyCafeCoffee,
    },
    {
      id: 'mall',
      x: 326,
      name: 'DREAM MALL',
      icon: '🛍️',
      color: '#A8D8FF',
      hint: 'Click to browse Furniture, Decor & Gifts 🛍️',
      onClick: () => {
        moveCharacterTo(395, 690, 'idle', 'Browsing Dream Mall 🛍️');
        setShopOpen(true);
      },
    },
    {
      id: 'bookstore',
      x: 484,
      name: 'BOOKSTORE',
      icon: '📚',
      color: '#CDBBFF',
      hint: 'Click to browse Cozy Bookstore 📚',
      onClick: () => {
        moveCharacterTo(550, 690, 'reading', 'Browsing books at City Bookstore 📚');
        setActivePanel('books');
      },
    },
    {
      id: 'salon',
      x: 642,
      name: 'HAIR SALON',
      icon: '💇‍♀️',
      color: '#FFC1DA',
      hint: 'Click to change hairstyle, hair color & outfits 💇‍♀️',
      onClick: () => {
        moveCharacterTo(710, 690, 'idle', 'Getting a fresh look at Pastel Salon 💇‍♀️');
        setActivePanel('wardrobe');
      },
    },
    {
      id: 'grocery',
      x: 800,
      name: 'GROCERY',
      icon: '🥕',
      color: '#7CE0B8',
      hint: 'Click to restock fresh Kitchen groceries 🥕',
      onClick: () => {
        moveCharacterTo(870, 690, 'idle', 'Picking fresh produce at Grocery Market 🥕');
        setActivePanel('kitchen-grocery');
      },
    },
    {
      id: 'flowers',
      x: 958,
      name: 'FLOWERS',
      icon: '💐',
      color: '#FF9FCB',
      hint: 'Click to pick a pastel bouquet 💐',
      onClick: pickFlowerBouquet,
    },
    {
      id: 'teahouse',
      x: 1116,
      name: 'TEA HOUSE',
      icon: '🍵',
      color: '#B8F0D2',
      hint: 'Click to enjoy iced strawberry matcha & mochi 🍵',
      onClick: () => {
        moveCharacterTo(1185, 690, 'relaxing', 'Sipping iced strawberry matcha at Tea House 🍵');
        pushToast('🍵', 'Enjoyed ceremonial matcha & sakura mochi at Cloud Nine Tea House ♡');
      },
    },
  ];

  return (
    <RoomShell
      floorPattern="deck"
      customWalls={
        <g className="pixel-crisp">
          <defs>
            <linearGradient id="citySkyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={isNight ? '#151A36' : isEvening ? '#FF9FCB' : '#9BD5FF'} />
              <stop offset="100%" stopColor={isNight ? '#2B3568' : isEvening ? '#FFE5D9' : '#EBF6FF'} />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="1440" height="632" fill="url(#citySkyGrad)" />
          {/* Sidewalk & Pastel Boulevard */}
          <rect x="0" y="628" width="1440" height="164" fill={isNight ? '#2A3154' : '#FFF8F5'} />
          <rect x="0" y="792" width="1440" height="108" fill={isNight ? '#1C2240' : '#DCE6F5'} />
          {/* Cute Sakura Park Grass Strip & Bench in Foreground */}
          <rect x="440" y="796" width="560" height="96" rx="18" fill={isNight ? '#1D4240' : '#B8F0D2'} />
        </g>
      }
      behindCharacter={
        <g className="pixel-crisp">
          {/* 7 Interactive Pastel City Storefronts */}
          {SHOPS.map((shop) => (
            <g
              key={shop.id}
              transform={`translate(${shop.x}, 396)`}
              className="interactive-hotspot"
              role="button"
              tabIndex={0}
              onClick={shop.onClick}
              onMouseEnter={() =>
                setTooltip({
                  title: `${shop.icon} ${shop.name}`,
                  hint: shop.hint,
                  accent: 'pink',
                })
              }
              onMouseLeave={() => setTooltip(null)}
            >
              {/* Building Body */}
              <rect x="0" y="24" width="142" height="206" rx="8" fill="#FFF8F5" stroke={shop.color} strokeWidth="4" />
              {/* Awning */}
              <rect x="-6" y="14" width="154" height="28" rx="6" fill={shop.color} />
              <text
                x="71"
                y="32"
                textAnchor="middle"
                fill="#303B60"
                fontFamily="'Silkscreen', monospace"
                fontSize="9"
                fontWeight="bold"
              >
                {shop.name}
              </text>
              {/* Glowing Shop Display Window */}
              <rect x="16" y="62" width="110" height="74" rx="6" fill={isNight ? '#FFE082' : '#D9EEFF'} opacity="0.88" />
              <text x="71" y="110" textAnchor="middle" fontSize="28">
                {shop.icon}
              </text>
              {/* Shop Door */}
              <rect x="48" y="148" width="46" height="82" rx="4" fill={shop.color} />
              <circle cx="84" cy="192" r="3.5" fill="#FFF8F5" />
            </g>
          ))}

          {/* 8th City Destination: SAKURA PARK BENCH (Foreground Center) */}
          <g
            transform="translate(620, 774)"
            className="interactive-hotspot"
            role="button"
            tabIndex={0}
            onClick={() => {
              moveCharacterTo(720, 768, 'relaxing', 'Relaxing in Sakura City Park 🌸');
              pushToast('🌸', 'Enjoying the peaceful breeze in Sakura Park!');
            }}
            onMouseEnter={() =>
              setTooltip({
                title: '🌸 Sakura City Park',
                hint: 'Click to sit on the park bench under cherry blossoms 🌸',
                accent: 'pink',
              })
            }
            onMouseLeave={() => setTooltip(null)}
          >
            <rect x="0" y="24" width="180" height="28" rx="6" fill="#E8C39E" stroke="#303B60" strokeWidth="2.5" />
            <rect x="14" y="52" width="12" height="22" fill="#303B60" />
            <rect x="154" y="52" width="12" height="22" fill="#303B60" />
            <text
              x="90"
              y="42"
              textAnchor="middle"
              fill="#303B60"
              fontFamily="'Silkscreen', monospace"
              fontSize="9"
            >
              SAKURA PARK ♡
            </text>
          </g>
        </g>
      }
    />
  );
};
