import {
  CentrepieceId,
  CutleryStyleId,
  DiningArrangementId,
  GlassStyleId,
  PlateStyleId,
  TableDesignId,
} from './TablewareSystem';

export const DINING_STORAGE_KEY = 'sriyas-world-dining-v1';

export interface ActiveCafeBeverage {
  id: string;
  name: string;
  emoji: string;
  color: string;
  sipsLeft: number;
}

export interface PersistedDiningState {
  arrangementId: DiningArrangementId;
  tableDesign: TableDesignId;
  chairColorId: string;
  tableclothId: string;
  runnerId: string;
  plateStyle: PlateStyleId;
  glassStyle: GlassStyleId;
  cutleryStyle: CutleryStyleId;
  centrepiece: CentrepieceId;
  candlesLit: boolean;
  sconcesOn: boolean;
  curtainsOpen: boolean;
  buffetOpen: boolean;
  placedTableware: {
    plates: boolean;
    bowls: boolean;
    cutlery: boolean;
    glasses: boolean;
    napkins: boolean;
    tray: boolean;
  };
  tableNeedsCleaning: boolean;
  pulledChairIndex: number | null;
  activeCafeDrink: ActiveCafeBeverage | null;
  windowPlantsWatered: number;
}

export const DEFAULT_DINING_STATE: PersistedDiningState = {
  arrangementId: 'family-lunch',
  tableDesign: 'cream-marble-gold',
  chairColorId: 'blush-velvet',
  tableclothId: 'ivory-lace',
  runnerId: 'rose-satin',
  plateStyle: 'cream-gold',
  glassStyle: 'crystal-goblet',
  cutleryStyle: 'gold-flatware',
  centrepiece: 'pink-white-roses',
  candlesLit: true,
  sconcesOn: true,
  curtainsOpen: true,
  buffetOpen: false,
  placedTableware: {
    plates: true,
    bowls: true,
    cutlery: true,
    glasses: true,
    napkins: true,
    tray: true,
  },
  tableNeedsCleaning: false,
  pulledChairIndex: null,
  activeCafeDrink: null,
  windowPlantsWatered: 0,
};

export function loadDiningState(): PersistedDiningState {
  try {
    const raw = window.localStorage.getItem(DINING_STORAGE_KEY);
    if (!raw) return DEFAULT_DINING_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedDiningState>;
    return {
      ...DEFAULT_DINING_STATE,
      ...parsed,
      placedTableware: {
        ...DEFAULT_DINING_STATE.placedTableware,
        ...(parsed.placedTableware ?? {}),
      },
    };
  } catch {
    return DEFAULT_DINING_STATE;
  }
}
