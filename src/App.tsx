import { BathroomProvider } from './bathroom/BathroomInteractionSystem';
import { BeautyStudioProvider } from './beauty/BeautyStudioContext';
import { CharacterStateProvider } from './character/CharacterStateManager';
import { CityProvider } from './city/CityContext';
import { ApartmentWorld } from './components/apartment/ApartmentWorld';
import { ApartmentProvider } from './context/ApartmentContext';
import { CustomizationProvider } from './editor/CustomizationContext';
import { DiningProvider } from './dining/DiningInteractionSystem';
import { BotanicalGardenProvider } from './garden/GardeningInteractionSystem';
import { GuestBedroomProvider } from './guestroom/GuestBedroomContext';
import { LivingRoomProvider } from './livingroom/LivingRoomContext';
import { GymProvider } from './gym/GymInteractionManager';
import { KitchenProvider } from './kitchen/CookingController';
import { LaundryProvider } from './laundry/LaundryWorkflow';
import { LibraryProvider } from './library/LibraryContext';
import { MobileProvider } from './mobile/MobileContext';
import { OSProvider } from './os/OSContext';
import { PersonalProvider } from './personal/PersonalContext';
import { RooftopProvider } from './rooftop/RooftopInteractionSystem';
import { CreativeStudioProvider } from './studio/CreativeStudioContext';
import { TheatreProvider } from './theatre/MovieNightSystem';
import { WardrobeProvider } from './wardrobe/WardrobeContext';
import { WorldProvider } from './world/WorldContext';

export function App() {
  return (
    <MobileProvider>
      <OSProvider>
        <CustomizationProvider>
          <LibraryProvider>
            <CreativeStudioProvider>
              <CharacterStateProvider>
                <BeautyStudioProvider>
                  <WardrobeProvider>
                    <PersonalProvider>
                      <WorldProvider>
                        <CityProvider>
                          <GymProvider>
                            <KitchenProvider>
                              <DiningProvider>
                                <LaundryProvider>
                                  <BotanicalGardenProvider>
                                    <BathroomProvider>
                                      <RooftopProvider>
                                        <TheatreProvider>
                                          <GuestBedroomProvider>
                                            <LivingRoomProvider>
                                              <ApartmentProvider>
                                                <ApartmentWorld />
                                              </ApartmentProvider>
                                            </LivingRoomProvider>
                                          </GuestBedroomProvider>
                                        </TheatreProvider>
                                      </RooftopProvider>
                                    </BathroomProvider>
                                  </BotanicalGardenProvider>
                                </LaundryProvider>
                              </DiningProvider>
                            </KitchenProvider>
                          </GymProvider>
                        </CityProvider>
                      </WorldProvider>
                    </PersonalProvider>
                  </WardrobeProvider>
                </BeautyStudioProvider>
              </CharacterStateProvider>
            </CreativeStudioProvider>
          </LibraryProvider>
        </CustomizationProvider>
      </OSProvider>
    </MobileProvider>
  );
}

export default App;
