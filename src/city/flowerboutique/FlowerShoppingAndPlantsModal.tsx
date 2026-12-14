import React, { useMemo, useState } from 'react';
import {
  Check,
  Droplets,
  Home,
  Palette,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Sprout,
  X,
} from 'lucide-react';
import {
  FLOWER_DISPLAY_ZONES,
  FLOWER_SHOP_PRODUCTS,
  FlowerColorOption,
  FlowerDisplayId,
  FlowerProductDef,
  INDOOR_PLANTS_CATALOG,
  IndoorPlantDef,
  OwnedBoutiquePlant,
  POT_OPTIONS,
  PotStyleId,
} from './flowerBoutiqueData';
import { PixelFlowerSprite, PixelPottedPlant } from './PixelFlowerArt';

interface FlowerShoppingAndPlantsModalProps {
  initialTab: 'flowers' | 'plants';
  initialDisplayId?: FlowerDisplayId | 'all';
  dailySpecialId: string;
  ownedPlants: OwnedBoutiquePlant[];
  onAddToCart: (product: FlowerProductDef, color: FlowerColorOption, qty: number) => void;
  onBuyProductNow: (product: FlowerProductDef, color: FlowerColorOption, qty: number) => boolean;
  onAdoptPlant: (plant: IndoorPlantDef, potStyle: PotStyleId, potColor: string) => boolean;
  onWaterPlant: (plantId: string) => void;
  onRepotPlant: (plantId: string) => void;
  onRotatePlant: (plantId: string) => void;
  onDecoratePlant: (plantId: string) => void;
  onPlacePlantInApartment: (plantId: string) => void;
  onClose: () => void;
}

const POT_SWATCHES = ['#FFF6EB', '#FFC9E2', '#D9EEFF', '#E4D8FF', '#CBEBD6', '#DF9B78'];
const GROWTH_LABELS: Record<1 | 2 | 3 | 4, string> = {
  1: 'Stage 1 · Young Sprout',
  2: 'Stage 2 · Leafy Growth',
  3: 'Stage 3 · Lush Foliage',
  4: 'Stage 4 · Radiant Bloom',
};

export const FlowerShoppingAndPlantsModal: React.FC<FlowerShoppingAndPlantsModalProps> = ({
  initialTab,
  initialDisplayId = 'all',
  dailySpecialId,
  ownedPlants,
  onAddToCart,
  onBuyProductNow,
  onAdoptPlant,
  onWaterPlant,
  onRepotPlant,
  onRotatePlant,
  onDecoratePlant,
  onPlacePlantInApartment,
  onClose,
}) => {
  const [tab, setTab] = useState<'flowers' | 'plants'>(initialTab);
  const [displayFilter, setDisplayFilter] = useState<FlowerDisplayId | 'all'>(initialDisplayId);

  const [selectedColors, setSelectedColors] = useState<Record<string, string>>({});
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [confirmBuyProduct, setConfirmBuyProduct] = useState<{
    product: FlowerProductDef;
    color: FlowerColorOption;
    qty: number;
  } | null>(null);

  const [selectedPlantId, setSelectedPlantId] = useState<IndoorPlantDef['id']>('monstera');
  const [selectedPotStyle, setSelectedPotStyle] = useState<PotStyleId>('ceramic');
  const [selectedPotColor, setSelectedPotColor] = useState<string>(POT_OPTIONS[0].defaultColor);
  const [confirmAdoptOpen, setConfirmAdoptOpen] = useState(false);

  const visibleProducts = useMemo(() => {
    if (displayFilter === 'all' || displayFilter === 'plant-conservatory') {
      return FLOWER_SHOP_PRODUCTS;
    }
    return FLOWER_SHOP_PRODUCTS.filter((p) => p.displayId === displayFilter);
  }, [displayFilter]);

  const activePlantDef =
    INDOOR_PLANTS_CATALOG.find((p) => p.id === selectedPlantId) ?? INDOOR_PLANTS_CATALOG[0];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#263052]/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl max-h-[92vh] rounded-3xl bg-gradient-to-br from-[#FFFDF9] via-[#FFF4F8] to-[#F0FFF6] border-2 border-[#DFC088] shadow-2xl overflow-hidden flex flex-col text-[#263052]"
      >
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#FFE5F1] via-[#FFF6EB] to-[#E5F9ED] border-b border-[#DFC088]/50 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-pixel text-xs sm:text-sm">
              🌸 PETAL &amp; BLOOM BOUTIQUE CATALOG &amp; CONSERVATORY
            </h2>
            <p className="text-[11px] text-[#5B6488]">
              Fresh Roses, Romantic Flowers, Luxury Collections &amp; Interactive Indoor Plant Care
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-white border border-[#DFC088] font-pixel text-[8.5px] text-emerald-600">
              FREE ♡
            </span>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white border border-[#F2C7DB]"
              aria-label="Close Boutique Catalog"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="px-5 py-2 bg-white/80 border-b border-[#F3DCE7] flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('flowers')}
            className={`px-3.5 py-1.5 rounded-xl font-pixel text-[9px] flex items-center gap-1.5 ${
              tab === 'flowers'
                ? 'bg-[#E8669E] text-white shadow-sm'
                : 'bg-white border border-[#F2C7DB] text-[#5B6488]'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Flowers, Bouquets &amp; Vases
          </button>
          <button
            type="button"
            onClick={() => setTab('plants')}
            className={`px-3.5 py-1.5 rounded-xl font-pixel text-[9px] flex items-center gap-1.5 ${
              tab === 'plants'
                ? 'bg-[#58C482] text-white shadow-sm'
                : 'bg-white border border-[#CBEBD6] text-[#5B6488]'
            }`}
          >
            <Sprout className="w-3.5 h-3.5" /> Indoor Plants &amp; Care ({ownedPlants.length})
          </button>
        </div>

        {tab === 'flowers' ? (
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setDisplayFilter('all')}
                className={`px-3 py-1 rounded-full text-[10px] font-bold border ${
                  displayFilter === 'all'
                    ? 'bg-[#263052] text-white border-[#263052]'
                    : 'bg-white text-[#5B6488] border-[#E7DCE2]'
                }`}
              >
                All Boutique Displays ({FLOWER_SHOP_PRODUCTS.length})
              </button>
              {FLOWER_DISPLAY_ZONES.filter((z) => z.id !== 'plant-conservatory').map((z) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setDisplayFilter(z.id)}
                  className={`px-3 py-1 rounded-full text-[10px] font-bold border ${
                    displayFilter === z.id
                      ? 'bg-[#E8669E] text-white border-[#E8669E]'
                      : 'bg-white text-[#5B6488] border-[#F2DCE6]'
                  }`}
                >
                  {z.shortLabel}
                </button>
              ))}
            </div>

            {confirmBuyProduct && (
              <div className="p-3.5 rounded-2xl bg-[#FFF6EB] border-2 border-[#DFC088] flex flex-wrap items-center justify-between gap-3 shadow-sm">
                <div className="flex items-center gap-2.5">
                  <PixelFlowerSprite
                    type={confirmBuyProduct.product.spriteType}
                    color={confirmBuyProduct.color.hex}
                    size={40}
                  />
                  <div>
                    <p className="text-xs font-bold">
                      Collect Free: {confirmBuyProduct.qty}× {confirmBuyProduct.product.name} (
                      {confirmBuyProduct.color.label})
                    </p>
                    <p className="text-[11px] text-emerald-600 font-bold">
                      100% complimentary — adds straight to Sriya’s Floral Inventory &amp; Apartment!
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const ok = onBuyProductNow(
                        confirmBuyProduct.product,
                        confirmBuyProduct.color,
                        confirmBuyProduct.qty
                      );
                      if (ok) setConfirmBuyProduct(null);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[#58C482] text-white font-pixel text-[9px] flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" /> FREE COLLECT
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmBuyProduct(null)}
                    className="px-3 py-2 rounded-xl bg-white border border-[#DCCFD6] text-xs font-bold"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {visibleProducts.map((prod) => {
                const isDaily = prod.id === dailySpecialId;
                const activeColorId = selectedColors[prod.id] ?? prod.colors[0].id;
                const activeColor = prod.colors.find((c) => c.id === activeColorId) ?? prod.colors[0];
                const qty = quantities[prod.id] ?? 1;

                return (
                  <div
                    key={prod.id}
                    className="p-3.5 rounded-2xl bg-white border border-[#F2DCE6] hover:border-[#E8669E] transition flex flex-col justify-between gap-2.5 shadow-sm"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="w-12 h-12 rounded-2xl bg-[#FFF7FB] border border-[#F6DCE8] flex items-center justify-center shrink-0">
                            <PixelFlowerSprite type={prod.spriteType} color={activeColor.hex} size={42} />
                          </div>
                          <div>
                            <p className="font-bold text-xs leading-tight">{prod.name}</p>
                            <p className="text-[10px] text-[#7D85A8]">{prod.category}</p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          {isDaily && (
                            <span className="inline-block px-1.5 py-0.5 rounded-md bg-[#FFE082] text-[#5C410A] font-pixel text-[7px] mb-0.5">
                              FLORIST PICK
                            </span>
                          )}
                          {!isDaily && prod.badge && (
                            <span className="inline-block px-1.5 py-0.5 rounded-md bg-[#F5EEFF] text-[#7D63C8] font-pixel text-[7px] mb-0.5">
                              {prod.badge.toUpperCase()}
                            </span>
                          )}
                          <p className="font-pixel text-[8.5px] text-emerald-600">FREE ♡</p>
                        </div>
                      </div>

                      <p className="text-[11px] text-[#5B6488] mt-2 leading-snug">{prod.description}</p>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {prod.colors.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              title={c.label}
                              onClick={() => setSelectedColors((prev) => ({ ...prev, [prod.id]: c.id }))}
                              className={`w-4 h-4 rounded-full border ${
                                activeColor.id === c.id
                                  ? 'border-[#263052] ring-2 ring-[#E8669E]/50 scale-110'
                                  : 'border-[#263052]/30'
                              }`}
                              style={{ backgroundColor: c.hex }}
                            />
                          ))}
                          <span className="text-[9px] text-[#7A82A3]">{activeColor.label}</span>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setQuantities((prev) => ({ ...prev, [prod.id]: Math.max(1, qty - 1) }))
                            }
                            className="w-5 h-5 rounded-md bg-[#FFF5FA] border border-[#EBCFD9] text-xs font-bold"
                          >
                            -
                          </button>
                          <span className="w-5 text-center text-[11px] font-bold">{qty}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setQuantities((prev) => ({ ...prev, [prod.id]: Math.min(10, qty + 1) }))
                            }
                            className="w-5 h-5 rounded-md bg-[#FFF5FA] border border-[#EBCFD9] text-xs font-bold"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => onAddToCart(prod, activeColor, qty)}
                        className="py-1.5 rounded-xl bg-[#FFF0F7] border border-[#F5B7D3] text-[#C8437C] font-pixel text-[8px]"
                      >
                        + ADD TO BAG
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmBuyProduct({ product: prod, color: activeColor, qty })
                        }
                        className="py-1.5 rounded-xl bg-[#E8669E] text-white font-pixel text-[8px]"
                      >
                        FREE COLLECT
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
            <div className="p-4 rounded-3xl bg-white/95 border-2 border-[#CBEBD6] grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-8 space-y-3">
                <p className="font-pixel text-[9px] text-[#3F9B66]">
                  🌿 ADOPT FROM 10 BOTANICAL INDOOR PLANTS
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {INDOOR_PLANTS_CATALOG.map((pl) => (
                    <button
                      key={pl.id}
                      type="button"
                      onClick={() => {
                        setSelectedPlantId(pl.id);
                        setConfirmAdoptOpen(false);
                      }}
                      className={`p-2 rounded-2xl border-2 text-center flex flex-col items-center transition ${
                        selectedPlantId === pl.id
                          ? 'bg-[#EDFFF4] border-[#58C482]'
                          : 'bg-[#FFFDF9] border-[#E8F2EC] hover:border-[#9BE0B6]'
                      }`}
                    >
                      <PixelPottedPlant
                        speciesId={pl.id}
                        potStyle={selectedPotStyle}
                        potColor={selectedPotColor}
                        growthStage={2}
                        size={42}
                      />
                      <span className="text-[10px] font-bold leading-tight mt-1">{pl.name}</span>
                      <span className="text-[8.5px] font-pixel text-emerald-600">FREE ♡</span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <p className="font-pixel text-[8px] text-[#5B6488] mb-1.5">SELECT DESIGNER POT STYLE</p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {POT_OPTIONS.map((pot) => (
                        <button
                          key={pot.id}
                          type="button"
                          onClick={() => {
                            setSelectedPotStyle(pot.id);
                            setSelectedPotColor(pot.defaultColor);
                          }}
                          className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold border text-left ${
                            selectedPotStyle === pot.id
                              ? 'bg-[#EDFFF4] border-[#58C482]'
                              : 'bg-white border-[#E5EAE7]'
                          }`}
                        >
                          {pot.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="font-pixel text-[8px] text-[#5B6488] mb-1.5">POT GLAZE COLOR</p>
                    <div className="flex items-center gap-2 flex-wrap">
                      {POT_SWATCHES.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => setSelectedPotColor(hex)}
                          className={`w-7 h-7 rounded-full border-2 ${
                            selectedPotColor === hex
                              ? 'border-[#263052] scale-110'
                              : 'border-[#263052]/25'
                          }`}
                          style={{ backgroundColor: hex }}
                          aria-label={`Pot color ${hex}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 p-3.5 rounded-2xl bg-gradient-to-b from-[#F4FFF8] to-[#FFFDF9] border border-[#CBEBD6] flex flex-col items-center justify-between text-center">
                <div>
                  <PixelPottedPlant
                    speciesId={activePlantDef.id}
                    potStyle={selectedPotStyle}
                    potColor={selectedPotColor}
                    growthStage={2}
                    size={96}
                  />
                  <p className="font-bold text-sm mt-1">{activePlantDef.name}</p>
                  <p className="text-[10px] text-[#5B6488] mt-0.5">{activePlantDef.description}</p>
                </div>

                <div className="w-full mt-3">
                  {!confirmAdoptOpen ? (
                    <button
                      type="button"
                      onClick={() => setConfirmAdoptOpen(true)}
                      className="w-full py-2.5 rounded-xl bg-[#58C482] text-white font-pixel text-[9px]"
                    >
                      🪴 ADOPT PLANT FREE ♡
                    </button>
                  ) : (
                    <div className="p-2.5 rounded-xl bg-[#FFF6EB] border border-[#DFC088] space-y-2">
                      <p className="text-[10px] font-bold">
                        Adopt complimentary <strong>{activePlantDef.name}</strong> into Sriya’s Plant Collection?
                      </p>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const ok = onAdoptPlant(activePlantDef, selectedPotStyle, selectedPotColor);
                            if (ok) setConfirmAdoptOpen(false);
                          }}
                          className="flex-1 py-1.5 rounded-lg bg-[#58C482] text-white font-pixel text-[8px]"
                        >
                          CONFIRM
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmAdoptOpen(false)}
                          className="px-2.5 py-1.5 rounded-lg bg-white border border-[#DCDCDC] text-[10px] font-bold"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div>
              <p className="font-pixel text-[9px] text-[#263052] mb-2">
                💧 MY CONSERVATORY PLANTS — WATER, REPOT, ROTATE, DECORATE &amp; PLACE IN APARTMENT
              </p>
              {ownedPlants.length === 0 ? (
                <div className="p-8 text-center rounded-2xl bg-white/80 border-2 border-dashed border-[#CBEBD6]">
                  <p className="text-2xl mb-1">🪴</p>
                  <p className="font-bold text-xs">Your Indoor Plant Shelf is Ready!</p>
                  <p className="text-[11px] text-[#6A739C] mt-0.5">
                    Adopt any plant above to nurture its growth (Stages 1–4), repot, decorate, and place it in
                    Sriya’s Apartment.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {ownedPlants.map((pl) => (
                    <div
                      key={pl.id}
                      className="p-3.5 rounded-2xl bg-white border border-[#D4EFE0] shadow-sm flex items-center gap-3"
                    >
                      <div className="w-20 h-20 rounded-2xl bg-[#F4FFF8] border border-[#D4EFE0] flex items-center justify-center shrink-0">
                        <PixelPottedPlant
                          speciesId={pl.speciesId}
                          potStyle={pl.potStyle}
                          potColor={pl.potColor}
                          growthStage={pl.growthStage}
                          rotationDeg={pl.rotationDeg}
                          decorCharm={pl.decorCharm}
                          size={72}
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-bold text-xs truncate">{pl.name}</p>
                          <span className="px-2 py-0.5 rounded-full bg-[#EDFFF4] text-[#3B9762] text-[9px] font-bold shrink-0">
                            {GROWTH_LABELS[pl.growthStage]}
                          </span>
                        </div>
                        <p className="text-[10px] text-[#6A739C] mt-0.5">
                          Pot: {pl.potStyle} · Watered {pl.waterCount}× · Charm: {pl.decorCharm}
                        </p>

                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => onWaterPlant(pl.id)}
                            className="px-2.5 py-1 rounded-lg bg-[#EBF6FF] border border-[#96CDF8] text-[#285B8E] text-[10px] font-bold flex items-center gap-1"
                          >
                            <Droplets className="w-3 h-3" /> Water
                          </button>
                          <button
                            type="button"
                            onClick={() => onRepotPlant(pl.id)}
                            className="px-2.5 py-1 rounded-lg bg-[#FFF6EB] border border-[#DFC088] text-[#8E6524] text-[10px] font-bold flex items-center gap-1"
                          >
                            <Palette className="w-3 h-3" /> Repot
                          </button>
                          <button
                            type="button"
                            onClick={() => onRotatePlant(pl.id)}
                            className="px-2.5 py-1 rounded-lg bg-[#F5F0FF] border border-[#CDBBFF] text-[#5B449E] text-[10px] font-bold flex items-center gap-1"
                          >
                            <RefreshCw className="w-3 h-3" /> Rotate
                          </button>
                          <button
                            type="button"
                            onClick={() => onDecoratePlant(pl.id)}
                            className="px-2.5 py-1 rounded-lg bg-[#FFF0F7] border border-[#FFADD1] text-[#C8437C] text-[10px] font-bold flex items-center gap-1"
                          >
                            <Sparkles className="w-3 h-3" /> Decorate
                          </button>
                          <button
                            type="button"
                            onClick={() => onPlacePlantInApartment(pl.id)}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 ${
                              pl.placedInApartment
                                ? 'bg-[#58C482] text-white'
                                : 'bg-[#263052] text-white'
                            }`}
                          >
                            <Home className="w-3 h-3" />{' '}
                            {pl.placedInApartment ? 'In Apartment ✓' : 'Place in Home'}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
