import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Flame,
  Droplets,
  Leaf,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { STARTER_POKEMON_CATALOG } from '@/services/mocks/seedData';
import { StarterPokemonId } from '@/types/domain';
import { usePokemonEvolution } from '@/hooks/usePokemonEvolution';
import { usePokemonStore } from '@/store/usePokemonStore';
import { useAuthStore } from '@/store/useAuthStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { cn } from '@/utils/cn';

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { companion, selectPokemon } = usePokemonStore();

  const [selectedId, setSelectedId] = useState<StarterPokemonId>(
    companion?.speciesId || 'charmander'
  );
  const [nickname, setNickname] = useState<string>(companion?.nickname || '');
  const [isConfirming, setIsConfirming] = useState(false);

  const starters = Object.values(STARTER_POKEMON_CATALOG);
  const activePokemon = STARTER_POKEMON_CATALOG[selectedId];
  const {
    stages: selectedStages,
    isLoading: isEvoLoading,
    isFromApi,
  } = usePokemonEvolution(selectedId);

  const handleConfirmSelection = () => {
    setIsConfirming(true);
    selectPokemon(selectedId, nickname.trim() || activePokemon.name);
    setTimeout(() => {
      navigate('/app/dashboard');
    }, 750);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-8 flex flex-col justify-center">
      <div className="max-w-5xl mx-auto w-full space-y-8 animate-enter">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Laboratório Acadêmico PokéStudy</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            Olá, {user?.name?.split(' ')[0] || 'Estudante'}! Escolha seu Pokémon inicial
          </h1>
          <p className="text-base text-slate-600">
            Seu companheiro acompanhará sua rotina de estudos e evoluirá conforme você responde questões e acumula XP nas disciplinas.
          </p>
        </div>

        {/* Starter Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {starters.map((poke) => {
            const isSelected = selectedId === poke.id;
            const ElementIcon =
              poke.element === 'Fogo'
                ? Flame
                : poke.element === 'Água'
                ? Droplets
                : Leaf;

            return (
              <button
                key={poke.id}
                type="button"
                onClick={() => {
                  setSelectedId(poke.id);
                  if (!nickname) setNickname('');
                }}
                className={cn(
                  'text-left rounded-2xl border-2 p-6 transition-all flex flex-col justify-between bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600',
                  isSelected
                    ? 'border-brand-600 shadow-elevated ring-4 ring-brand-600/10 -translate-y-1'
                    : 'border-slate-200 hover:border-slate-300 shadow-subtle'
                )}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className={cn(
                        'w-28 h-28 rounded-2xl border overflow-hidden',
                        poke.surfaceClass,
                        poke.borderClass
                      )}
                    >
                      <img
                        src={poke.imageUrl}
                        alt={poke.name}
                        className="w-full h-full object-cover"
                        style={{ objectPosition: poke.artFocus }}
                      />
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border',
                          poke.badgeClass
                        )}
                      >
                        <ElementIcon className="w-3.5 h-3.5" />
                        Tipo {poke.element}
                      </span>
                      {isSelected && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 bg-brand-50 px-2.5 py-0.5 rounded-full border border-brand-200">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Selecionado
                        </span>
                      )}
                    </div>
                  </div>

                  <h2 className="mt-5 text-2xl font-extrabold text-slate-900">
                    {poke.name}
                  </h2>
                  <p className="mt-1 text-xs font-bold text-slate-700">
                    {poke.tagline}
                  </p>
                  <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                    {poke.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Linha Evolutiva
                  </p>
                  <div className="flex items-center justify-between gap-1 text-xs font-semibold text-slate-700 bg-slate-50 px-2.5 py-2 rounded-xl border border-slate-200/80">
                    {poke.evolutions.map((ev, idx) => (
                      <React.Fragment key={ev.stage}>
                        <span className="inline-flex items-center gap-1.5 min-w-0">
                          <img
                            src={ev.imageUrl}
                            alt={ev.name}
                            className={cn(
                              'w-8 h-8 rounded-lg border border-slate-200 shrink-0',
                              ev.imageFit === 'contain'
                                ? 'object-contain bg-white p-0.5'
                                : 'object-cover'
                            )}
                            style={
                              ev.artFocus ? { objectPosition: ev.artFocus } : undefined
                            }
                          />
                          <span className="truncate">{ev.name}</span>
                        </span>
                        {idx < poke.evolutions.length - 1 && (
                          <span className="text-slate-400 shrink-0">→</span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Confirmation Panel */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-subtle space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-end justify-between gap-6">
            <div className="flex-1 max-w-md">
              <Input
                label={`Apelido opcional para seu ${activePokemon.name}`}
                placeholder={`Padrão: ${activePokemon.name}`}
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                hint="Você poderá alterar o apelido ou trocar de companheiro depois no seu Perfil."
              />
            </div>

            <div className="flex items-center gap-4">
              {isConfirming ? (
                <div className="inline-flex items-center gap-2.5 px-5 py-3 rounded-xl bg-emerald-600 text-white text-sm font-bold shadow-subtle">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>{activePokemon.name} escolhido! Iniciando jornada...</span>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  onClick={handleConfirmSelection}
                  rightIcon={<ArrowRight className="w-5 h-5" />}
                  className="w-full sm:w-auto"
                >
                  Confirmar {activePokemon.name} e Ir ao Dashboard
                </Button>
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs text-slate-600">
            {isEvoLoading ? (
              <span className="inline-flex items-center gap-1.5 text-brand-700 font-medium">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Carregando cadeia evolutiva na PokéAPI...
              </span>
            ) : isFromApi ? (
              <>
                <span className="px-2 py-0.5 rounded-md bg-blue-50 text-brand-700 border border-blue-200 font-bold">
                  PokéAPI
                </span>
                {selectedStages[0]?.apiData?.pokedexNumber && (
                  <span className="font-mono font-bold text-slate-800">
                    #{String(selectedStages[0].apiData.pokedexNumber).padStart(3, '0')}
                  </span>
                )}
                {selectedStages[0]?.apiData?.types?.length ? (
                  <span>
                    • Tipos: <strong>{selectedStages[0].apiData.types.join(' / ')}</strong>
                  </span>
                ) : null}
                <span>
                  • Evolução canônica:{' '}
                  <strong>
                    {selectedStages
                      .filter((s) => s.apiData?.canonicalEvolutionLevel)
                      .map((s) => `${s.apiData?.name} (Nv. ${s.apiData?.canonicalEvolutionLevel})`)
                      .join(' → ')}
                  </strong>
                </span>
              </>
            ) : (
              <span>
                Linha evolutiva: {selectedStages.map((s) => s.name).join(' → ')}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
