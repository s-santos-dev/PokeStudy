import { z } from 'zod';
import { PokeApiEvolutionStageData, StarterPokemonId } from '@/types/domain';

const POKEAPI_BASE_URL = 'https://pokeapi.co/api/v2';

const speciesResponseSchema = z.object({
  id: z.number(),
  evolution_chain: z.object({
    url: z.string().url(),
  }),
});

export interface PokeApiChainLink {
  species: {
    name: string;
  };
  evolution_details: Array<{
    min_level: number | null;
    trigger?: {
      name: string;
    } | null;
  }>;
  evolves_to: PokeApiChainLink[];
}

const chainLinkSchema: z.ZodType<PokeApiChainLink, z.ZodTypeDef, unknown> = z.lazy(() =>
  z.object({
    species: z.object({
      name: z.string().min(1),
    }),
    evolution_details: z
      .array(
        z.object({
          min_level: z.number().nullable().optional().default(null),
          trigger: z
            .object({
              name: z.string(),
            })
            .nullable()
            .optional(),
        })
      )
      .default([]),
    evolves_to: z.array(chainLinkSchema).default([]),
  })
);

const evolutionChainResponseSchema = z.object({
  chain: chainLinkSchema,
});

const pokemonResponseSchema = z.object({
  id: z.number(),
  name: z.string().min(1),
  height: z.number(),
  weight: z.number(),
  types: z.array(
    z.object({
      slot: z.number(),
      type: z.object({
        name: z.string(),
      }),
    })
  ),
  stats: z.array(
    z.object({
      base_stat: z.number(),
      stat: z.object({
        name: z.string(),
      }),
    })
  ),
  sprites: z
    .object({
      other: z
        .object({
          'official-artwork': z
            .object({
              front_default: z.string().nullable().optional(),
            })
            .optional(),
        })
        .optional(),
    })
    .optional(),
});

const TYPE_TRANSLATIONS: Record<string, string> = {
  fire: 'Fogo',
  water: 'Água',
  grass: 'Planta',
  poison: 'Veneno',
  flying: 'Voador',
};

const TRIGGER_TRANSLATIONS: Record<string, string> = {
  'level-up': 'Subir de nível',
  'use-item': 'Usar item',
  trade: 'Troca',
};

export function capitalizeSlug(value: string): string {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function translatePokemonType(typeSlug: string): string {
  const normalized = typeSlug.trim().toLowerCase();
  return TYPE_TRANSLATIONS[normalized] ?? capitalizeSlug(normalized);
}

export function translateEvolutionTrigger(triggerSlug: string | null | undefined): string | null {
  if (!triggerSlug) return null;
  const normalized = triggerSlug.trim().toLowerCase();
  return TRIGGER_TRANSLATIONS[normalized] ?? capitalizeSlug(normalized);
}

export interface FlattenedChainNode {
  speciesSlug: string;
  canonicalEvolutionLevel: number | null;
  evolutionTrigger: string | null;
}

/**
 * Walks a linear PokéAPI evolution chain starting from the base starter species.
 */
export function flattenEvolutionChain(root: PokeApiChainLink): FlattenedChainNode[] {
  const result: FlattenedChainNode[] = [];
  let current: PokeApiChainLink | undefined = root;

  while (current) {
    const firstDetail = current.evolution_details?.[0];
    result.push({
      speciesSlug: current.species.name.toLowerCase(),
      canonicalEvolutionLevel: firstDetail?.min_level ?? null,
      evolutionTrigger: translateEvolutionTrigger(firstDetail?.trigger?.name),
    });
    current = current.evolves_to?.[0];
  }

  return result;
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 8000): Promise<unknown> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      throw new Error(`PokéAPI retornou status ${response.status} em ${url}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Fetches and validates the full evolution chain and stats from PokéAPI v2.
 */
export async function fetchEvolutionChain(
  starterId: StarterPokemonId
): Promise<PokeApiEvolutionStageData[]> {
  const speciesRaw = await fetchJsonWithTimeout(
    `${POKEAPI_BASE_URL}/pokemon-species/${starterId}`
  );
  const speciesData = speciesResponseSchema.parse(speciesRaw);

  const chainRaw = await fetchJsonWithTimeout(speciesData.evolution_chain.url);
  const chainData = evolutionChainResponseSchema.parse(chainRaw);
  const flattenedNodes = flattenEvolutionChain(chainData.chain);

  const stageDetails = await Promise.all(
    flattenedNodes.map(async (node) => {
      const pokemonRaw = await fetchJsonWithTimeout(
        `${POKEAPI_BASE_URL}/pokemon/${node.speciesSlug}`
      );
      const pokemon = pokemonResponseSchema.parse(pokemonRaw);

      const getStat = (statName: string): number =>
        pokemon.stats.find((s) => s.stat.name === statName)?.base_stat ?? 0;

      const sortedTypes = [...pokemon.types]
        .sort((a, b) => a.slot - b.slot)
        .map((t) => translatePokemonType(t.type.name));

      return {
        speciesSlug: node.speciesSlug,
        name: capitalizeSlug(pokemon.name),
        pokedexNumber: pokemon.id,
        canonicalEvolutionLevel: node.canonicalEvolutionLevel,
        evolutionTrigger: node.evolutionTrigger,
        types: sortedTypes,
        heightMeters: Number((pokemon.height / 10).toFixed(1)),
        weightKg: Number((pokemon.weight / 10).toFixed(1)),
        baseStats: {
          hp: getStat('hp'),
          attack: getStat('attack'),
          defense: getStat('defense'),
          speed: getStat('speed'),
        },
        officialArtworkUrl:
          pokemon.sprites?.other?.['official-artwork']?.front_default ?? null,
      };
    })
  );

  return stageDetails;
}
