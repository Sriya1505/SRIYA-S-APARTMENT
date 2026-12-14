export type RoomId =
  | 'exterior'
  | 'living'
  | 'developer'
  | 'bedroom'
  | 'kitchen'
  | 'dining'
  | 'bathroom'
  | 'wardrobe'
  | 'balcony'
  | 'study'
  | 'garden'
  | 'gym'
  | 'beauty'
  | 'laundry'
  | 'theatre'
  | 'lounge'
  | 'rooftop'
  | 'pool'
  | 'guest-bedroom'
  | 'city';

export type TimeOfDay = 'morning' | 'evening' | 'night';
export type WeatherMode = 'clear' | 'rain';

export type CharacterPose =
  | 'idle'
  | 'walking'
  | 'sitting'
  | 'sleeping'
  | 'coding'
  | 'cooking'
  | 'reading'
  | 'watering'
  | 'relaxing';

export type CharacterFacing = 'left' | 'right' | 'front' | 'back';

export type DoorAnimState = 'closed' | 'handle' | 'opening' | 'open' | 'closing';

export type OutfitId =
  | 'sakura-hoodie'
  | 'skyline-knit'
  | 'cloud-pjs'
  | 'apron-chef'
  | 'cyber-dev'
  | 'garden-dress';

export type AccessoryId =
  | 'none'
  | 'bunny-ears'
  | 'cat-headphones'
  | 'flower-crown'
  | 'star-clips'
  | 'pastel-beret';

export type DiningSetupId = 'breakfast' | 'tea-party' | 'dinner' | 'pizza-night';
export type DiningDecorId = 'sakura-vase' | 'candles' | 'berry-bowl' | 'star-garland';
export type PotStyleId = 'pink-ceramic' | 'blue-striped' | 'lavender-terra' | 'bunny-cream';

export type InteractionPanelType =
  | null
  | 'map'
  | 'computer'
  | 'code'
  | 'dashboard'
  | 'projects'
  | 'books'
  | 'notes'
  | 'calendar'
  | 'music'
  | 'github'
  | 'wardrobe'
  | 'cooking'
  | 'alarm'
  | 'mirror'
  | 'dining'
  | 'study-hub'
  | 'studio-art'
  | 'studio-inspiration'
  | 'studio-journal'
  | 'garden-hub'
  | 'gym-tracker'
  | 'kitchen-fridge'
  | 'kitchen-pantry'
  | 'kitchen-recipes'
  | 'kitchen-cook'
  | 'kitchen-grocery'
  | 'kitchen-dining'
  | 'kitchen-sink'
  | 'kitchen-cupboard'
  | 'kitchen-storage'
  | 'kitchen-apron'
  | 'shoe-rack'
  | 'iphone'
  | 'beauty-studio'
  | 'laundry-studio'
  | 'cinema-studio'
  | 'bathroom-spa'
  | 'rooftop-resort'
  | 'smart-home'
  | 'guest-bed'
  | 'guest-wardrobe'
  | 'guest-hospitality'
  | 'guest-hosting'
  | 'living-tv'
  | 'living-refreshments'
  | 'living-lighting'
  | 'exterior-console';

export interface DoorConnection {
  id: string;
  targetRoom: RoomId;
  targetDoorId: string;
  label: string;
  x: number;
  y: number;
  // Walkable point right inside this room next to the doorway
  spawnX: number;
  spawnY: number;
  side: 'left' | 'right' | 'top' | 'bottom';
  style?: 'door' | 'arch' | 'glass';
  locked?: boolean;
  lockReason?: string;
}

export interface RoomDefinition {
  id: RoomId;
  name: string;
  shortName: string;
  subtitle: string;
  icon: string;
  accent: string;
  mapCol: number;
  mapRow: number;
  spawnX: number;
  spawnY: number;
  walkBounds: { minX: number; maxX: number; minY: number; maxY: number };
  doors: DoorConnection[];
}

export interface GardenPlantState {
  id: string;
  name: string;
  species: 'sakura-bonsai' | 'blue-hydrangea' | 'lavender-fern' | 'rose-tulip' | 'star-monstera';
  growth: number;
  potStyle: PotStyleId;
  waterCount: number;
}

export interface AlarmItem {
  id: string;
  time: string;
  label: string;
  enabled: boolean;
}

export interface StudyTask {
  id: string;
  text: string;
  done: boolean;
}

export interface RecipeItem {
  id: string;
  name: string;
  emoji: string;
  ingredients: string[];
  color: string;
  description: string;
}

export interface OutfitCombo {
  id: string;
  name: string;
  outfitId: OutfitId;
  accessoryId: AccessoryId;
}

export interface FurnitureState {
  tvOn: boolean;
  livingLampOn: boolean;
  livingCurtainsOpen: boolean;
  pcBooted: boolean;
  miniFridgeOpen: boolean;
  bedLampOn: boolean;
  bedroomCurtainsOpen: boolean;
  alarms: AlarmItem[];
  fridgeOpen: boolean;
  stoveOn: boolean;
  coffeeBrewing: boolean;
  microwaveSeconds: number;
  cookedDishes: string[];
  diningSetup: DiningSetupId;
  diningDecor: DiningDecorId;
  diningFood: string;
  diningLightOn: boolean;
  showerOn: boolean;
  bathroomLightOn: boolean;
  bathroomCabinetOpen: boolean;
  bubbleBathOn: boolean;
  fairyLightsOn: boolean;
  studyLampOn: boolean;
  studyTasks: StudyTask[];
  studyNotes: string;
  completedStudySessions: number;
  plants: GardenPlantState[];
}

export interface CharacterState {
  x: number;
  y: number;
  facing: CharacterFacing;
  pose: CharacterPose;
  outfitId: OutfitId;
  accessoryId: AccessoryId;
  savedCombos: OutfitCombo[];
  statusText: string;
}

export interface ApartmentPersistedState {
  currentRoom: RoomId;
  timeOfDay: TimeOfDay;
  weather: WeatherMode;
  character: CharacterState;
  furniture: FurnitureState;
  completedActivities: string[];
}

export interface TooltipPayload {
  title: string;
  hint: string;
  accent?: 'pink' | 'blue' | 'lavender';
}
