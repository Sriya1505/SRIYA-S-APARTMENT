import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, ShoppingBag, CheckCircle2, Sparkles, Camera, Bus } from 'lucide-react';
import { CharacterSpriteHtml } from '../character/CharacterSprite';
import { useCharacterState } from '../character/CharacterStateManager';
import {
  ACCESSORY_OPTIONS,
  CharacterAppearance,
  HAIR_COLOR_PALETTES,
  HAIRSTYLE_OPTIONS,
  HairColorId,
  OUTFIT_OPTIONS,
} from '../character/characterTypes';
import { useApartment } from '../context/ApartmentContext';
import { useGym } from '../gym/GymInteractionManager';
import { useKitchen } from '../kitchen/CookingController';
import { usePersonal } from '../personal/PersonalContext';
import { SHOE_RACK_ITEMS } from '../personal/PersonalContext';
import { ShoeArt } from '../personal/ShoeArt';
import { useWorld } from '../world/WorldContext';
import { useCity } from './CityContext';
import {
  BOOKSTORE_CATALOG,
  CAFE_MENU,
  CITY_LOCATIONS,
  FLOWER_STEMS,
  FOOD_STREET_MENU,
  getCityLocation,
} from './cityData';
import { CityLocationId } from './cityTypes';

interface CityLocationModalProps {
  locationId: CityLocationId;
  onClose: () => void;
  onOpenGroceryFull: () => void;
  onOpenShopFull: () => void;
  onRideTransitTo: (targetId: CityLocationId) => void;
}

export const CityLocationModal: React.FC<CityLocationModalProps> = ({
  locationId,
  onClose,
  onOpenGroceryFull,
  onOpenShopFull,
  onRideTransitTo,
}) => {
  const loc = getCityLocation(locationId);
  const { state, setActivePanel, pushToast } = useApartment();
  const { appearance, applyAppearance, playTransientAnim } = useCharacterState();
  const { addGroceryToKitchen, groceryList } = useKitchen();
  const { addTodayExercise, saveWorkoutToHistory } = useGym();
  const { snapApartmentPhoto } = usePersonal();
  const { unlockAchievement, logWorldActivity, waterRooftopFlowers } = useWorld();
  const {
    collectCityItem,
    completeCityQuest,
    setCarryingShoppingBags,
    collectedBooks,
    collectBook,
    collectBouquet,
    collectCosmetic,
    activeTransport,
    setActiveTransport,
    selectTransport,
  } = useCity();

  const [notice, setNotice] = useState<string | null>(null);
  const [mallStore, setMallStore] = useState<
    'boutique' | 'shoes' | 'beauty' | 'electronics' | 'jewelry' | 'decor' | 'books' | 'food'
  >('boutique');
  const [previewApp, setPreviewApp] = useState<CharacterAppearance>(appearance);
  const [selectedStems, setSelectedStems] = useState<string[]>(['rose', 'tulip']);
  const [seatedCafeItem, setSeatedCafeItem] = useState<string | null>(null);

  const showMsg = (msg: string) => {
    setNotice(msg);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#303B60]/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl rounded-3xl bg-gradient-to-br from-[#FFF8F5] via-[#FFF0F7] to-[#E6F4FF] border-2 border-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#FF9FCB]/70 via-[#CDBBFF]/60 to-[#A8D8FF]/70 border-b border-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{loc.icon}</span>
            <div>
              <h2 className="font-pixel text-sm sm:text-base text-[#303B60]">{loc.name}</h2>
              <p className="text-xs text-[#303B60]/80">{loc.description}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-2xl bg-white/95 text-[11px] font-bold text-[#FF6FAD] shadow-sm">
              <Sparkles className="w-3.5 h-3.5" /> FREE ACCESS ♡
            </span>
            <button onClick={onClose} className="p-2 rounded-xl bg-white/85 text-[#303B60]">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {notice && (
          <div className="mx-5 mt-3 px-3.5 py-2 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" /> {notice}
          </div>
        )}

        <div className="p-5 overflow-y-auto flex-1 text-xs text-[#303B60] space-y-4">
          {/* ==================== A. COZY PASTEL CAFÉ ==================== */}
          {locationId === 'cafe' && (
            <div className="space-y-4">
              {seatedCafeItem && (
                <div className="p-4 rounded-2xl bg-[#FFF0F7] border-2 border-[#FF9FCB] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <CharacterSpriteHtml
                      appearance={appearance}
                      animState="DRINKING"
                      direction="front"
                      frame={1}
                      scale={1.5}
                    />
                    <div>
                      <p className="font-pixel text-xs text-[#FF6FAD]">ENJOYING AT PATIO TABLE ♡</p>
                      <p className="font-bold mt-0.5">Sriya is sipping &amp; enjoying {seatedCafeItem}!</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSeatedCafeItem(null)}
                    className="px-3 py-1.5 rounded-xl bg-white font-bold border border-[#FF9FCB]"
                  >
                    Order More
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                {CAFE_MENU.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      collectCityItem(item.name, '☁️ SRIYA CLOUD CAFE ♡');
                      setSeatedCafeItem(item.name);
                      playTransientAnim(item.type === 'drink' ? 'DRINKING' : 'EATING', 2000);
                      unlockAchievement('first-coffee');
                      const qDone = completeCityQuest('q-cafe');
                      logWorldActivity(`Enjoyed ${item.name} at ☁️ SRIYA CLOUD CAFE ♡`);
                      showMsg(
                        `Barista Lina served ${item.name} right to your patio table ♡${
                          qDone ? ' (Café Stamp Earned!)' : ''
                        }`
                      );
                    }}
                    className="p-3 rounded-2xl bg-white/95 border border-[#FF9FCB]/50 hover:border-[#FF6FAD] text-left flex flex-col justify-between gap-2 transition"
                  >
                    <span className="text-2xl">{item.emoji}</span>
                    <div>
                      <p className="font-bold">{item.name}</p>
                      <p className="text-[10px] font-bold text-[#FF6FAD] mt-0.5">ENJOY FREE ♡</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ==================== B. MULTI-STOREY DREAMLIGHT SHOPPING MALL (FLOORS 1–3) ==================== */}
          {locationId === 'mall' && (
            <div className="space-y-4">
              {/* Interactive Multi-Storey Mall Elevator & Escalator Bar */}
              <div className="p-2.5 rounded-2xl bg-white/95 border border-[#A8D8FF]/70 flex flex-wrap items-center justify-between gap-2">
                <span className="font-pixel text-[10px] text-[#5BA4E6]">
                  🛗 MULTI-STOREY ELEVATOR · 100% FREE BOUTIQUES
                </span>
                <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
                  <button
                    type="button"
                    onClick={() => setMallStore('boutique')}
                    className={`px-2.5 py-1 rounded-xl ${['boutique', 'shoes', 'decor'].includes(mallStore) ? 'bg-[#FF6FAD] text-white' : 'bg-[#FFF0F7]'}`}
                  >
                    1F Fashion, Zara/H&amp;M &amp; Sneakers
                  </button>
                  <button
                    type="button"
                    onClick={() => setMallStore('beauty')}
                    className={`px-2.5 py-1 rounded-xl ${['beauty', 'jewelry', 'books'].includes(mallStore) ? 'bg-[#75BDF5] text-white' : 'bg-[#EBF6FF]'}`}
                  >
                    2F Sephora Beauty, Jewelry &amp; Books
                  </button>
                  <button
                    type="button"
                    onClick={() => setMallStore('food')}
                    className={`px-2.5 py-1 rounded-xl ${['food', 'electronics'].includes(mallStore) ? 'bg-[#CDBBFF] text-[#303B60]' : 'bg-[#F5F0FF]'}`}
                  >
                    3F Food Court, Tech &amp; Cinema
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['boutique', '👗 Zara / H&M / Luxury'],
                    ['shoes', '👟 Sneaker Boutique'],
                    ['beauty', '💄 Sephora Beauty'],
                    ['electronics', '📱 Electronics'],
                    ['jewelry', '💎 Jewelry & Bags'],
                    ['decor', '🛋️ Home Décor'],
                    ['books', '📚 Bookstore'],
                    ['food', '🧋 Food Court'],
                  ] as const
                ).map(([id, lbl]) => (
                  <button
                    key={id}
                    onClick={() => setMallStore(id)}
                    className={`px-3 py-1.5 rounded-xl font-bold ${
                      mallStore === id ? 'bg-[#FF6FAD] text-white' : 'bg-white border border-[#A8D8FF]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              {mallStore === 'boutique' && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  <div className="md:col-span-4 p-4 rounded-2xl bg-white border border-[#FF9FCB]/50 flex flex-col items-center justify-center gap-2">
                    <p className="font-pixel text-[10px] text-[#FF6FAD]">LIVE FIT PREVIEW</p>
                    <CharacterSpriteHtml
                      appearance={previewApp}
                      animState="IDLE"
                      direction="front"
                      frame={0}
                      scale={3}
                    />
                    <p className="font-bold text-[11px]">{previewApp.outfit}</p>
                  </div>
                  <div className="md:col-span-8 grid grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">
                    {OUTFIT_OPTIONS.slice(0, 10).map((o) => (
                      <div
                        key={o.id}
                        className="p-2.5 rounded-2xl bg-white border border-[#A8D8FF]/50 flex flex-col justify-between gap-2"
                      >
                        <div>
                          <p className="font-bold">{o.label}</p>
                          <p className="text-[10px] text-[#6A739C]">{o.category} · Free Wardrobe</p>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => setPreviewApp({ ...previewApp, outfit: o.id })}
                            className="flex-1 py-1 rounded-lg bg-[#D9EEFF] font-bold text-[10px]"
                          >
                            Preview
                          </button>
                          <button
                            onClick={() => {
                              collectCityItem(o.label, 'Dreamlight Boutique');
                              applyAppearance({ ...appearance, outfit: o.id });
                              setCarryingShoppingBags(true);
                              unlockAchievement('shopping-queen');
                              completeCityQuest('q-mall');
                              showMsg(`Added & wearing ${o.label}! Carrying pastel boutique bag 🛍️`);
                            }}
                            className="flex-1 py-1 rounded-lg bg-[#FF6FAD] text-white font-bold text-[10px]"
                          >
                            Wear ♡
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {mallStore === 'shoes' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {SHOE_RACK_ITEMS.map((sh) => (
                    <div
                      key={sh.id}
                      className="p-3 rounded-2xl bg-white border border-[#FF9FCB]/50 flex flex-col items-center gap-2 text-center"
                    >
                      <ShoeArt shoeId={sh.id} size={62} />
                      <p className="font-bold">{sh.name}</p>
                      <button
                        onClick={() => {
                          collectCityItem(sh.name, 'Mall Shoe Store');
                          applyAppearance({ ...appearance, shoes: sh.id });
                          setCarryingShoppingBags(true);
                          unlockAchievement('shopping-queen');
                          completeCityQuest('q-mall');
                          showMsg(`Added & wearing ${sh.name} ♡`);
                        }}
                        className="w-full py-1.5 rounded-xl bg-[#FF6FAD] text-white font-bold text-[11px]"
                      >
                        ADD TO MY WARDROBE ♡
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {(mallStore === 'beauty' || mallStore === 'jewelry' || mallStore === 'electronics') && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {(mallStore === 'beauty'
                    ? [
                        { name: 'Sakura Lip Gloss Set', emoji: '💄' },
                        { name: 'Cloud Dew Serum', emoji: '🫧' },
                        { name: 'Pastel Blush Palette', emoji: '🌸' },
                      ]
                    : mallStore === 'jewelry'
                    ? [
                        { name: 'Crystal Heart Earrings', emoji: '💎' },
                        { name: 'Pastel Pearl Bracelet', emoji: '📿' },
                        { name: 'Rose-Gold Smart Watch', emoji: '⌚' },
                      ]
                    : [
                        { name: 'Pastel MagSafe Case (iPhone 15)', emoji: '📱' },
                        { name: 'Pink Wireless Earbuds', emoji: '🎧' },
                        { name: 'Mini Instant Polaroid Cam', emoji: '📷' },
                      ]
                  ).map((it) => (
                    <div
                      key={it.name}
                      className="p-3.5 rounded-2xl bg-white border border-[#A8D8FF]/60 flex flex-col justify-between gap-2"
                    >
                      <span className="text-2xl">{it.emoji}</span>
                      <p className="font-bold">{it.name}</p>
                      <button
                        onClick={() => {
                          const res = collectCosmetic(it.name);
                          setCarryingShoppingBags(true);
                          unlockAchievement('shopping-queen');
                          completeCityQuest('q-mall');
                          showMsg(res.message);
                        }}
                        className="py-1.5 rounded-xl bg-[#FF6FAD] text-white font-bold text-[10px]"
                      >
                        {mallStore === 'jewelry' ? 'ADD TO MY ACCESSORIES ♡' : 'ADD TO MY COLLECTION ♡'}
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {mallStore === 'decor' && (
                <div className="p-6 rounded-2xl bg-white border border-[#CDBBFF] text-center space-y-3">
                  <p className="text-2xl">🛋️</p>
                  <p className="font-bold">Open the Full Home Décor &amp; Furniture Catalog</p>
                  <p className="text-[11px] text-[#6A739C]">
                    Preview colors, collect for free &amp; place directly into any room in Sriya&apos;s Apartment!
                  </p>
                  <button
                    onClick={() => {
                      completeCityQuest('q-mall');
                      onOpenShopFull();
                    }}
                    className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-bold inline-flex items-center gap-1.5"
                  >
                    <ShoppingBag className="w-4 h-4" /> Enter Home Décor Showroom
                  </button>
                </div>
              )}

              {mallStore === 'books' && (
                <div className="grid grid-cols-2 gap-2.5">
                  {BOOKSTORE_CATALOG.map((b) => (
                    <div key={b.id} className="p-3 rounded-2xl bg-white border border-[#CDBBFF] flex justify-between items-center gap-2">
                      <div>
                        <p className="font-bold">{b.emoji} {b.title}</p>
                        <p className="text-[10px] text-[#6A739C]">{b.author}</p>
                      </div>
                      <button
                        onClick={() => {
                          const res = collectBook(b.title);
                          if (res.ok) completeCityQuest('q-book');
                          showMsg(res.message);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-bold text-[10px] shrink-0"
                      >
                        {collectedBooks.includes(b.title) ? 'In Library ✓' : 'ADD TO MY LIBRARY ♡'}
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {mallStore === 'food' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {CAFE_MENU.slice(0, 6).map((f) => (
                    <button
                      key={f.id}
                      onClick={() => {
                        collectCityItem(f.name, 'Mall Food Court');
                        playTransientAnim('EATING', 1600);
                        showMsg(`Enjoyed ${f.name} at the Mall Food Court ♡`);
                      }}
                      className="p-3 rounded-2xl bg-white border border-[#FF9FCB]/50 text-left"
                    >
                      <p className="text-xl">{f.emoji}</p>
                      <p className="font-bold mt-1">{f.name}</p>
                      <p className="text-[#FF6FAD] font-bold text-[10px]">ENJOY FREE ♡</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==================== C. SAKURA PARK ==================== */}
          {locationId === 'park' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                {
                  label: 'Picnic by Pond',
                  emoji: '🧺',
                  action: () => {
                    playTransientAnim('EATING', 1800);
                    completeCityQuest('q-park');
                    showMsg('Enjoyed a peaceful pastel picnic under cherry blossoms! 🌸');
                  },
                },
                {
                  label: 'Morning Park Jog',
                  emoji: '🏃‍♀️',
                  action: () => {
                    playTransientAnim('RUNNING', 1800);
                    addTodayExercise({
                      name: 'SRIYA PARK ♡ Jog',
                      muscleGroup: 'Cardio',
                      equipment: 'SRIYA PARK ♡ Garden Trail',
                      sets: 1,
                      reps: '15 min',
                      restSeconds: 60,
                      notes: 'Outdoor jog in SRIYA PARK ♡',
                    });
                    completeCityQuest('q-park');
                    showMsg('Refreshed after a scenic SRIYA PARK ♡ jog! Logged to Fitness Tracker!');
                  },
                },
                {
                  label: 'Read on Bench',
                  emoji: '📖',
                  action: () => {
                    playTransientAnim('READING', 1800);
                    completeCityQuest('q-park');
                    showMsg('Reading peacefully beside blooming sakura trees & chirping birds!');
                  },
                },
                {
                  label: 'Snap Park Photo',
                  emoji: '📸',
                  action: () => {
                    snapApartmentPhoto({
                      roomName: 'SRIYA PARK ♡',
                      timeOfDay: state.timeOfDay,
                      weather: state.weather,
                      caption: 'Golden sunset inside SRIYA PARK ♡ 🌸🎠',
                      accent: '#FF85B8',
                    });
                    completeCityQuest('q-park');
                    showMsg("Saved park snapshot to Sriya's Blue iPhone 15 Gallery!");
                  },
                },
              ].map((act) => (
                <button
                  key={act.label}
                  onClick={act.action}
                  className="p-4 rounded-2xl bg-white border-2 border-[#7CE0B8]/70 hover:border-[#FF6FAD] text-center space-y-1.5 transition"
                >
                  <span className="text-3xl block">{act.emoji}</span>
                  <p className="font-bold">{act.label}</p>
                </button>
              ))}
            </div>
          )}

          {/* ==================== D. BOOKSTORE & LIBRARY ==================== */}
          {locationId === 'bookstore' && (
            <div className="space-y-3">
              <p className="text-[#54608C]">
                Collected in Sriya&apos;s Personal Home Library: <strong>{collectedBooks.length}</strong> book(s)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {BOOKSTORE_CATALOG.map((book) => {
                  const owned = collectedBooks.includes(book.title);
                  return (
                    <div
                      key={book.id}
                      className="p-3.5 rounded-2xl bg-white border border-[#CDBBFF] flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-bold">{book.emoji} {book.title}</p>
                        <p className="text-[10px] text-[#6A739C]">by {book.author}</p>
                      </div>
                      <button
                        onClick={() => {
                          if (owned) {
                            playTransientAnim('READING', 1800);
                            completeCityQuest('q-book');
                            showMsg(`Reading "${book.title}" at the cozy library table 📚`);
                          } else {
                            const res = collectBook(book.title);
                            if (res.ok) {
                              playTransientAnim('READING', 1500);
                              completeCityQuest('q-book');
                            }
                            showMsg(res.message);
                          }
                        }}
                        className={`px-3.5 py-1.5 rounded-xl font-bold shrink-0 ${
                          owned ? 'bg-[#D9EEFF] text-[#303B60]' : 'bg-[#FF6FAD] text-white'
                        }`}
                      >
                        {owned ? 'Read Now' : 'ADD TO MY LIBRARY ♡'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==================== E. GROCERY STORE (SYNCED WITH KITCHEN!) ==================== */}
          {locationId === 'grocery' && (
            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-white border border-[#7CE0B8] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold">Synced with Sriya&apos;s Apartment Refrigerator &amp; Pantry!</p>
                  <p className="text-[11px] text-[#6A739C]">
                    Current Apartment Grocery List: {groceryList.length} item(s) waiting to restock.
                  </p>
                </div>
                <button
                  onClick={() => {
                    completeCityQuest('q-grocery');
                    onOpenGroceryFull();
                  }}
                  className="px-4 py-2 rounded-2xl bg-gradient-to-r from-[#58C482] to-[#75BDF5] text-white font-bold shadow"
                >
                  Open Full Fresh Grocery Market
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'tomatoes', label: '🍅 Tomatoes ×3', qty: 3 },
                  { id: 'strawberries', label: '🍓 Strawberries ×2', qty: 2 },
                  { id: 'milk', label: '🥛 Fresh Milk ×2', qty: 2 },
                  { id: 'paneer', label: '🧈 Paneer ×2', qty: 2 },
                ].map((q) => (
                  <button
                    key={q.id}
                    onClick={() => {
                      const res = addGroceryToKitchen(q.id, q.qty);
                      if (res.ok) completeCityQuest('q-grocery');
                      showMsg(res.message);
                    }}
                    className="p-3 rounded-2xl bg-white border border-[#A8D8FF] hover:border-[#58C482] font-bold text-left"
                  >
                    <p>{q.label}</p>
                    <p className="text-[#58C482] text-[10px] mt-1">ADD TO MY KITCHEN ♡</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ==================== F. BEAUTY SALON (LIVE PREVIEW!) ==================== */}
          {locationId === 'salon' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-4 p-4 rounded-2xl bg-white border border-[#FF9FCB]/60 flex flex-col items-center justify-between gap-3">
                <p className="font-pixel text-[10px] text-[#FF6FAD]">LIVE SALON MIRROR</p>
                <CharacterSpriteHtml
                  appearance={previewApp}
                  animState="IDLE"
                  direction="front"
                  frame={0}
                  scale={3}
                />
                <button
                  onClick={() => {
                    collectCityItem('Salon Hair & Glow Styling', 'LUXURY SALON ♡');
                    applyAppearance(previewApp);
                    playTransientAnim('CELEBRATING', 1400);
                    showMsg('New salon hairstyle & color confirmed and saved! ✨');
                  }}
                  className="w-full py-2 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-bold shadow"
                >
                  Confirm New Look ♡
                </button>
              </div>
              <div className="md:col-span-8 space-y-3">
                <div>
                  <p className="font-bold mb-1.5">Hairstyles</p>
                  <div className="flex flex-wrap gap-1.5">
                    {HAIRSTYLE_OPTIONS.map((hs) => (
                      <button
                        key={hs.id}
                        onClick={() => setPreviewApp({ ...previewApp, hairstyle: hs.id })}
                        className={`px-3 py-1.5 rounded-xl font-bold ${
                          previewApp.hairstyle === hs.id ? 'bg-[#FF6FAD] text-white' : 'bg-white border'
                        }`}
                      >
                        {hs.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="font-bold mb-1.5">Hair Color</p>
                  <div className="flex flex-wrap gap-1.5">
                    {(Object.keys(HAIR_COLOR_PALETTES) as HairColorId[]).map((hc) => (
                      <button
                        key={hc}
                        onClick={() => setPreviewApp({ ...previewApp, hairColor: hc })}
                        className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 ${
                          previewApp.hairColor === hc ? 'bg-[#303B60] text-white' : 'bg-white border'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: HAIR_COLOR_PALETTES[hc].main }}
                        />
                        {HAIR_COLOR_PALETTES[hc].label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="font-bold mb-1.5">Hair Accessories</p>
                  <div className="flex flex-wrap gap-1.5">
                    {ACCESSORY_OPTIONS.map((ac) => (
                      <button
                        key={ac.id}
                        onClick={() => setPreviewApp({ ...previewApp, accessory: ac.id })}
                        className={`px-2.5 py-1 rounded-xl font-bold ${
                          previewApp.accessory === ac.id ? 'bg-[#75BDF5] text-white' : 'bg-white border'
                        }`}
                      >
                        {ac.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== G. CITY GYM (SYNCED TO FITNESS TRACKER!) ==================== */}
          {locationId === 'city-gym' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-white border border-[#FF9FCB]/60 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold">
                    Membership Status: Unlimited VIP Pass Active ✓
                  </p>
                  <p className="text-[11px] text-[#6A739C]">
                    All completed workouts record directly into Sriya&apos;s Apartment Workout Tracker!
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { name: 'City Treadmill Sprint', muscleGroup: 'Cardio' as const, equipment: 'City Treadmill', anim: 'TREADMILL_RUN' as const, emoji: '🏃‍♀️' },
                  { name: 'Trainer Dumbbell Strength', muscleGroup: 'Full body' as const, equipment: 'Studio Dumbbells', anim: 'LIFTING' as const, emoji: '🏋️‍♀️' },
                  { name: 'Skyline Yoga Flow', muscleGroup: 'Stretching' as const, equipment: 'Studio Yoga Mat', anim: 'YOGA' as const, emoji: '🧘‍♀️' },
                ].map((wk) => (
                  <button
                    key={wk.name}
                    onClick={() => {
                      playTransientAnim(wk.anim, 2000);
                      addTodayExercise({
                        name: wk.name,
                        muscleGroup: wk.muscleGroup,
                        equipment: wk.equipment,
                        sets: 3,
                        reps: '12 reps',
                        restSeconds: 45,
                        notes: 'Completed at CAMEL CREW GYM with Trainer Khalid',
                      });
                      saveWorkoutToHistory();
                      unlockAchievement('fitness-girl');
                      completeCityQuest('q-gym');
                      showMsg(`Completed ${wk.name}! Logged to Workout History 💪`);
                    }}
                    className="p-4 rounded-2xl bg-white border border-[#FF9FCB]/50 hover:border-[#FF6FAD] text-center space-y-1.5"
                  >
                    <span className="text-3xl block">{wk.emoji}</span>
                    <p className="font-bold">{wk.name}</p>
                    <p className="text-[10px] text-[#FF6FAD] font-bold">
                      Start Free Session ♡
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ==================== H. CINEMA & PERSONAL ARCADE ==================== */}
          {locationId === 'cinema' && (
            <div className="p-6 rounded-3xl bg-gradient-to-br from-[#FFF8FC] via-[#F7EFFF] to-[#E6F4FF] border-2 border-white text-center space-y-3">
              <div className="text-3xl">🎬 🎮</div>
              <p className="font-pixel text-xs text-[#303B60]">
                PASTEL CINEMA &amp; PERSONAL ARCADE ♡
              </p>
              <p className="text-xs text-[#54608C] max-w-md mx-auto">
                Watch real YouTube videos on the 4K screen or open your clean, empty-start Personal Arcade with zero preloaded games or fake scores.
              </p>
              <button
                onClick={() => {
                  completeCityQuest('q-cinema');
                  onClose();
                  setActivePanel('cinema-studio');
                }}
                className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#FF6FAD] via-[#C084FC] to-[#75BDF5] text-white font-pixel text-[10px] shadow"
              >
                ▶ OPEN YOUTUBE CINEMA &amp; PERSONAL ARCADE ♡
              </button>
            </div>
          )}

          {/* ==================== I. FLOWER SHOP (CUSTOM BOUQUET BUILDER!) ==================== */}
          {locationId === 'flower-shop' && (
            <div className="space-y-4">
              <p className="font-bold">Select 1–3 flower stems to design Sriya&apos;s Custom Bouquet:</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {FLOWER_STEMS.map((st) => {
                  const active = selectedStems.includes(st.id);
                  return (
                    <button
                      key={st.id}
                      onClick={() =>
                        setSelectedStems((prev) =>
                          prev.includes(st.id)
                            ? prev.filter((x) => x !== st.id)
                            : [...prev, st.id].slice(0, 3)
                        )
                      }
                      className={`p-3 rounded-2xl border-2 text-center ${
                        active ? 'bg-[#FFF0F7] border-[#FF6FAD]' : 'bg-white border-[#D9EEFF]'
                      }`}
                    >
                      <span className="text-2xl block">{st.emoji}</span>
                      <p className="font-bold mt-1">{st.name}</p>
                      <p className="text-[#FF6FAD] text-[10px] font-bold">
                        {active ? 'Selected ✓' : 'Fresh Stem ♡'}
                      </p>
                    </button>
                  );
                })}
              </div>
              <button
                disabled={selectedStems.length === 0}
                onClick={() => {
                  const chosen = FLOWER_STEMS.filter((s) => selectedStems.includes(s.id));
                  const label = chosen.map((s) => s.name.split(' ')[1] ?? s.name).join(' & ') + ' Bouquet';
                  const res = collectBouquet(label);
                  if (res.ok) {
                    waterRooftopFlowers();
                    completeCityQuest('q-flowers');
                  }
                  showMsg(res.message);
                }}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#FF6FAD] to-[#FF9FCB] text-white font-pixel text-xs shadow disabled:opacity-40"
              >
                💐 ADD BOUQUET TO MY COLLECTION ♡
              </button>
            </div>
          )}

          {/* ==================== J. CLOUD NINE MATCHA & TEA HOUSE ==================== */}
          {locationId === 'tea-house' && (
            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-gradient-to-r from-[#E8FFF3] to-[#FFEBF4] border border-[#7CE0B8] text-center">
                <p className="text-3xl">🍵</p>
                <p className="font-pixel text-xs mt-1">CLOUD NINE MATCHA &amp; TEA HOUSE</p>
                <p className="text-[#54608C] text-[11px] mt-1">
                  Hand-whisked pastel matcha, floral herbal infusions &amp; soft mochi treats — enjoy freely!
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  { id: 'tea-matcha', name: 'Iced Strawberry Matcha', emoji: '🍵', desc: 'Ceremonial matcha layered with pink berry milk' },
                  { id: 'tea-rose', name: 'Rose Vanilla Milk Tea', emoji: '🌹', desc: 'Fragrant rose petals & silky oat cream' },
                  { id: 'tea-chamomile', name: 'Honey Chamomile Pot', emoji: '🫖', desc: 'Calming golden floral infusion for cozy afternoons' },
                  { id: 'tea-mochi', name: 'Sakura Cream Mochi', emoji: '🍡', desc: 'Soft pastel mochi trio dusted with sweet sakura' },
                ].map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl bg-white border border-[#7CE0B8]/70 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{item.emoji}</span>
                      <div>
                        <p className="font-bold">{item.name}</p>
                        <p className="text-[10px] text-[#54608C]">{item.desc}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        collectCityItem(item.name, loc.name);
                        playTransientAnim('DRINKING', 1800);
                        unlockAchievement('zen-lounge');
                        logWorldActivity(`Enjoyed ${item.name} at ${loc.name} ${item.emoji}`);
                        pushToast(item.emoji, `Enjoying ${item.name} at Cloud Nine Tea House ♡`);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#5CC99F] to-[#75BDF5] text-white font-pixel text-[9px] shrink-0"
                    >
                      ENJOY ♡
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== K. RESTAURANT & FOOD STREET (DINE-IN + TAKEAWAY!) ==================== */}
          {locationId === 'food-street' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {FOOD_STREET_MENU.map((dish) => (
                <div
                  key={dish.id}
                  className="p-3.5 rounded-2xl bg-white border border-[#FFD166] flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{dish.emoji}</span>
                    <div>
                      <p className="font-bold">{dish.name}</p>
                      <p className="text-[#FF6FAD] text-[10px] font-bold">Freshly Made ♡</p>
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => {
                        collectCityItem(dish.name, 'Blossom Food Street');
                        playTransientAnim('EATING', 1800);
                        completeCityQuest('q-takeaway');
                        showMsg(`Dined on hot ${dish.name} at Food Street! 😋`);
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-[#FF6FAD] text-white font-bold text-[10px]"
                    >
                      Eat Here
                    </button>
                    <button
                      onClick={() => {
                        collectCityItem(`Takeaway ${dish.name}`, 'Blossom Food Street');
                        setCarryingShoppingBags(true);
                        completeCityQuest('q-takeaway');
                        logWorldActivity(`Picked up takeaway ${dish.name} to bring home 🥡`);
                        showMsg(`Packed Takeaway ${dish.name} in your bag to bring home! 🥡`);
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-[#D9EEFF] text-[#303B60] font-bold text-[10px]"
                    >
                      Takeaway
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ==================== BUS STOP & TRANSPORTATION HUB ==================== */}
          {(locationId === 'bus-west' || locationId === 'bus-east') && (
            <div className="space-y-4">
              {/* Switch Walk / Bicycle / Scooter */}
              <div className="p-4 rounded-2xl bg-white border border-[#A8D8FF] space-y-2.5">
                <p className="font-pixel text-[11px] text-[#303B60]">PERSONAL CITY TRANSPORT</p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => {
                      setActiveTransport('walk');
                      showMsg('Walking on foot — cozy stroll mode!');
                    }}
                    className={`p-3 rounded-xl border font-bold ${
                      activeTransport === 'walk' ? 'bg-[#FF6FAD] text-white' : 'bg-[#FFF8F5]'
                    }`}
                  >
                    🚶‍♀️ Walk
                  </button>
                  <button
                    onClick={() => showMsg(selectTransport('bicycle').message)}
                    className={`p-3 rounded-xl border font-bold ${
                      activeTransport === 'bicycle' ? 'bg-[#FF6FAD] text-white' : 'bg-[#D9EEFF]'
                    }`}
                  >
                    🚲 Pastel Bicycle
                  </button>
                  <button
                    onClick={() => showMsg(selectTransport('scooter').message)}
                    className={`p-3 rounded-xl border font-bold ${
                      activeTransport === 'scooter' ? 'bg-[#FF6FAD] text-white' : 'bg-[#F7EFFF]'
                    }`}
                  >
                    🛵 Pastel Scooter
                  </button>
                </div>
              </div>

              {/* Free Pastel City Bus */}
              <div className="p-4 rounded-2xl bg-white border border-[#FF9FCB]/50 space-y-2.5">
                <p className="font-pixel text-[11px] text-[#FF6FAD] flex items-center gap-1.5">
                  <Bus className="w-4 h-4" /> RIDE PASTEL CITY BUS (FREE TRANSIT ♡)
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {CITY_LOCATIONS.filter((l) => l.category !== 'transit').map((dest) => (
                    <button
                      key={dest.id}
                      onClick={() => {
                        collectCityItem(`Bus Ride → ${dest.shortName}`, 'City Bus');
                        pushToast('🚌', `Rode Pastel City Bus to ${dest.shortName} ♡`);
                        onRideTransitTo(dest.id);
                        onClose();
                      }}
                      className="p-2.5 rounded-xl bg-[#FFF8F5] hover:bg-[#FFE6F2] border border-[#FF9FCB]/40 font-bold text-left"
                    >
                      {dest.icon} {dest.shortName}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Quick Camera Memory Shortcut Inside Any Venue */}
          <div className="pt-2 border-t border-[#FF9FCB]/30 flex justify-between items-center">
            <button
              onClick={() => {
                snapApartmentPhoto({
                  roomName: loc.name,
                  timeOfDay: state.timeOfDay,
                  weather: state.weather,
                  caption: `Visiting ${loc.shortName} in Sriya's World ${loc.icon}`,
                  accent: loc.accentColor,
                });
                pushToast('📸', `Snapshot of ${loc.shortName} saved to Blue iPhone 15 Gallery!`);
              }}
              className="px-3.5 py-1.5 rounded-xl bg-[#D9EEFF] text-[#303B60] font-bold flex items-center gap-1.5"
            >
              <Camera className="w-3.5 h-3.5" /> Snap iPhone Photo
            </button>
            <button onClick={onClose} className="px-5 py-1.5 rounded-xl bg-[#303B60] text-white font-bold">
              Step Outside
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
