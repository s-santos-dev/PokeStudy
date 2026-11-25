import assert from 'node:assert/strict';
import {
  flattenEvolutionChain,
  translateEvolutionTrigger,
  translatePokemonType,
  type PokeApiChainLink,
} from './pokeApi';

export function runPokeApiSelfCheck() {
  const mockChain: PokeApiChainLink = {
    species: { name: 'charmander' },
    evolution_details: [],
    evolves_to: [
      {
        species: { name: 'charmeleon' },
        evolution_details: [{ min_level: 16, trigger: { name: 'level-up' } }],
        evolves_to: [
          {
            species: { name: 'charizard' },
            evolution_details: [{ min_level: 36, trigger: { name: 'level-up' } }],
            evolves_to: [],
          },
        ],
      },
    ],
  };

  const flattened = flattenEvolutionChain(mockChain);
  assert.equal(flattened.length, 3);
  assert.deepEqual(flattened[0], {
    speciesSlug: 'charmander',
    canonicalEvolutionLevel: null,
    evolutionTrigger: null,
  });
  assert.deepEqual(flattened[1], {
    speciesSlug: 'charmeleon',
    canonicalEvolutionLevel: 16,
    evolutionTrigger: 'Subir de nível',
  });
  assert.deepEqual(flattened[2], {
    speciesSlug: 'charizard',
    canonicalEvolutionLevel: 36,
    evolutionTrigger: 'Subir de nível',
  });

  assert.equal(translatePokemonType('fire'), 'Fogo');
  assert.equal(translatePokemonType('flying'), 'Voador');
  assert.equal(translatePokemonType('poison'), 'Veneno');
  assert.equal(translateEvolutionTrigger('level-up'), 'Subir de nível');
  assert.equal(translateEvolutionTrigger('trade'), 'Troca');
}
