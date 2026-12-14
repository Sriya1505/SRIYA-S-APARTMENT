import React from 'react';
import { Shirt } from 'lucide-react';
import { useApartment } from '../context/ApartmentContext';
import { ModalShell } from '../components/modals/ModalShell';
import { CharacterCustomization } from './CharacterCustomization';

export const CharacterWardrobe: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { state, pushToast } = useApartment();
  const isNight = state.timeOfDay === 'night';

  return (
    <ModalShell
      title="Protagonist Wardrobe & Stylist"
      subtitle="Customize hairstyle, hair color, pastel outfits, accessories & shoes — live 48×64 pixel sprite"
      icon={<Shirt className="w-5 h-5" />}
      theme={isNight ? 'night' : 'day'}
      onClose={onClose}
      maxWidthClass="max-w-4xl"
    >
      <CharacterCustomization isNight={isNight} onNotify={pushToast} />
    </ModalShell>
  );
};
