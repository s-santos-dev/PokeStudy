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
            nickname: nickname?.trim() || undefined,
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
              nickname: nickname.trim() || undefined,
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

/** Treat the starter species name saved by older versions as an unset nickname. */
export function getCustomPokemonNickname(
  companion: CompanionPokemonState | null | undefined
): string | undefined {
  const nickname = companion?.nickname?.trim();
  if (!nickname || !companion) return undefined;

  const starterName = STARTER_POKEMON_CATALOG[companion.speciesId]?.name;
  return nickname === starterName ? undefined : nickname;
}
