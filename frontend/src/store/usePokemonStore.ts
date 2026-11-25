import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CompanionPokemonState, PokemonSpecies, StarterPokemonId } from '@/types/domain';
import { STARTER_POKEMON_CATALOG } from '@/services/mocks/seedData';

interface PokemonState {
  companion: CompanionPokemonState | null;
  selectPokemon: (speciesId: StarterPokemonId, nickname?: string) => void;
  updateNickname: (nickname: string) => void;
  getSpecies: () => PokemonSpecies | null;
  resetCompanion: () => void;
}

export const usePokemonStore = create<PokemonState>()(
  persist(
    (set, get) => ({
      companion: null,

      selectPokemon: (speciesId, nickname) => {
        set({
          companion: {
            speciesId,
            nickname: nickname?.trim() || STARTER_POKEMON_CATALOG[speciesId].name,
            selectedAt: new Date().toISOString(),
          },
        });
      },

      updateNickname: (nickname) => {
        set((state) => {
          if (!state.companion) return state;
          return {
            companion: {
              ...state.companion,
              nickname:
                nickname.trim() ||
                STARTER_POKEMON_CATALOG[state.companion.speciesId].name,
            },
          };
        });
      },

      getSpecies: () => {
        const current = get().companion;
        if (!current) return null;
        return STARTER_POKEMON_CATALOG[current.speciesId] ?? null;
      },

      resetCompanion: () => {
        set({ companion: null });
      },
    }),
    {
      name: 'pokestudy-pokemon-storage',
    }
  )
);
