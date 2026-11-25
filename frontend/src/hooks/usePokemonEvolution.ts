import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchEvolutionChain } from '@/services/api/pokeApi';
import { STARTER_POKEMON_CATALOG } from '@/services/mocks/seedData';
import { EnrichedEvolutionStage, StarterPokemonId } from '@/types/domain';

export function usePokemonEvolution(speciesId?: StarterPokemonId | null) {
  const query = useQuery({
    queryKey: ['pokeapi', 'evolution-chain', speciesId],
    queryFn: () => fetchEvolutionChain(speciesId!),
    enabled: Boolean(speciesId),
    staleTime: 1000 * 60 * 60 * 24,
    gcTime: 1000 * 60 * 60 * 24,
    retry: 1,
  });

  const stages: EnrichedEvolutionStage[] = useMemo(() => {
    if (!speciesId) return [];
    const baseStages = STARTER_POKEMON_CATALOG[speciesId].evolutions;
    const apiList = query.data ?? [];

    return baseStages.map((stage) => {
      const matched = apiList.find(
        (item) => item.speciesSlug === stage.speciesSlug
      );
      return matched ? { ...stage, apiData: matched } : stage;
    });
  }, [speciesId, query.data]);

  return {
    stages,
    isLoading: query.isLoading,
    isError: query.isError,
    isFromApi: Boolean(query.data?.length),
  };
}
