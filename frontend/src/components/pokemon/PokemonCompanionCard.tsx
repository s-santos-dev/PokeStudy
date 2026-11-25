import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Shield,
  Flame,
  Droplets,
  Leaf,
  ArrowUpRight,
  ArrowRight,
  ArrowDown,
  CheckCircle2,
  Lock,
  Loader2,
} from 'lucide-react';
import { EnrichedEvolutionStage, PokemonSpecies } from '@/types/domain';
import { usePokemonEvolution } from '@/hooks/usePokemonEvolution';
import {
  getActiveEvolutionStage,
  getLevelProgress,
  LEVEL_THRESHOLDS,
} from '@/utils/gamification';
import { cn } from '@/utils/cn';

interface PokemonCompanionCardProps {
  species: PokemonSpecies;
  nickname?: string;
  totalXp: number;
  compact?: boolean;
  showProfileLink?: boolean;
  showEvolutionLine?: boolean;
}

export const PokemonCompanionCard: React.FC<PokemonCompanionCardProps> = ({
  species,
  nickname,
  totalXp,
  compact = false,
  showProfileLink = true,
  showEvolutionLine = true,
}) => {
  const progress = getLevelProgress(totalXp);
  const evolution = getActiveEvolutionStage(species, progress.level);
  const { stages, isLoading, isFromApi } = usePokemonEvolution(species.id);
  const activeStage: EnrichedEvolutionStage =
    stages.find((s) => s.stage === evolution.stage) ?? evolution;

  const ElementIcon =
    species.element === 'Fogo'
      ? Flame
      : species.element === 'Água'
      ? Droplets
      : Leaf;

  return (
    <div
      className={cn(
        'relative rounded-2xl border bg-white p-6 shadow-subtle transition-all',
        species.borderClass
      )}
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div
            className={cn(
              'relative rounded-2xl border shrink-0',
              species.surfaceClass,
              species.borderClass,
              compact ? 'w-20 h-20' : 'w-28 h-28'
            )}
          >
            <img
              src={activeStage.imageUrl}
              alt={activeStage.name}
              className={cn(
                'w-full h-full rounded-[15px]',
                activeStage.imageFit === 'contain'
                  ? 'object-contain bg-white p-1.5'
                  : 'object-cover'
              )}
              style={
                activeStage.artFocus
                  ? { objectPosition: activeStage.artFocus }
                  : undefined
              }
            />
            <span className="absolute -bottom-2 -right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-slate-900 text-amber-400 border border-slate-700 shadow-sm">
              Nv. {progress.level}
            </span>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xl font-bold text-slate-900">
                {nickname || activeStage.name}
              </h3>
              {activeStage.apiData?.pokedexNumber && (
                <span className="text-xs font-mono font-bold text-slate-500">
                  #{String(activeStage.apiData.pokedexNumber).padStart(3, '0')}
                </span>
              )}
              <span
                className={cn(
                  'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border',
                  species.badgeClass
                )}
              >
                <ElementIcon className="w-3.5 h-3.5" />
                {activeStage.apiData?.types?.length
                  ? activeStage.apiData.types.join(' / ')
                  : `Tipo ${species.element}`}
              </span>
            </div>

            <p className="mt-1 text-sm font-medium text-slate-700">
              Estágio {activeStage.stage}: {activeStage.apiData?.name || activeStage.name} ({activeStage.title})
            </p>
            {!compact && (
              <p className="mt-1 text-xs text-slate-600 max-w-md">
                {species.tagline}
              </p>
            )}
          </div>
        </div>

        {showProfileLink && (
          <Link
            to="/app/profile"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:text-brand-800 bg-brand-50 hover:bg-brand-100 px-3 py-2 rounded-xl transition-colors"
          >
            <span>Evolução e Perfil</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>

      {/* XP Progress Bar */}
      <div className="mt-5 pt-4 border-t border-slate-100">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Experiência Acumulada: {progress.currentXp} XP</span>
          </span>
          {progress.isMaxLevel ? (
            <span className="text-emerald-700 font-bold">
              Nível Máximo do MVP Alcançado!
            </span>
          ) : (
            <span className="font-mono text-slate-600">
              Faltam <strong className="text-slate-900">{progress.xpRequiredForNextLevel} XP</strong> para o Nível {progress.level + 1} ({progress.nextLevelXp} XP)
            </span>
          )}
        </div>

        <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200/80">
          <div
            className="h-full bg-emerald-600 transition-all duration-500 rounded-full"
            style={{ width: `${progress.progressPercent}%` }}
            role="progressbar"
            aria-valuenow={progress.progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </div>

        {!compact && showEvolutionLine && (
          <div className="mt-4 pt-4 border-t border-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <Shield className="w-4 h-4 text-brand-600" />
                  <span>Linha evolutiva</span>
                </span>
                {isLoading && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-brand-700">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    <span>Consultando PokéAPI...</span>
                  </span>
                )}
                {isFromApi && (
                  <span className="px-2 py-0.5 rounded-md bg-blue-50 text-brand-700 border border-blue-200 text-[11px] font-semibold">
                    PokéAPI
                  </span>
                )}
              </div>
              <span className="font-mono text-xs text-slate-600">
                Progresso do nível: {progress.progressPercent}%
              </span>
            </div>

            <div className="mt-3 grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-2.5">
              {stages.map((ev, idx) => {
                const isUnlocked = progress.level >= ev.minLevel;
                const isCurrent = ev.stage === activeStage.stage;
                const threshold = LEVEL_THRESHOLDS.find(
                  (t) => t.level === ev.minLevel
                );
                const nextStageUnlocked =
                  idx < stages.length - 1 &&
                  progress.level >= stages[idx + 1].minLevel;

                return (
                  <React.Fragment key={ev.stage}>
                    <div
                      className={cn(
                        'flex items-center gap-3 p-2.5 rounded-xl border transition-colors min-w-0',
                        isCurrent
                          ? 'border-brand-600 bg-brand-50/40 ring-1 ring-brand-600/20'
                          : isUnlocked
                          ? 'border-emerald-200 bg-emerald-50/30'
                          : 'border-slate-200 bg-slate-50/70'
                      )}
                    >
                      <div
                        className={cn(
                          'w-14 h-14 rounded-xl border shrink-0 overflow-hidden',
                          ev.imageFit === 'contain'
                            ? 'bg-white border-slate-200 p-1'
                            : cn(species.surfaceClass, species.borderClass)
                        )}
                      >
                        <img
                          src={ev.imageUrl}
                          alt={ev.apiData?.name || ev.name}
                          className={cn(
                            'w-full h-full',
                            ev.imageFit === 'contain'
                              ? 'object-contain'
                              : 'object-cover',
                            !isUnlocked && 'grayscale opacity-70'
                          )}
                          style={
                            ev.artFocus
                              ? { objectPosition: ev.artFocus }
                              : undefined
                          }
                        />
                      </div>

                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className={cn(
                              'text-sm font-bold truncate',
                              isUnlocked ? 'text-slate-900' : 'text-slate-700'
                            )}
                          >
                            {ev.apiData?.name || ev.name}
                          </span>
                          {ev.apiData?.pokedexNumber && (
                            <span className="text-[11px] font-mono text-slate-600 shrink-0">
                              #{String(ev.apiData.pokedexNumber).padStart(3, '0')}
                            </span>
                          )}
                        </div>

                        {isCurrent ? (
                          <p className="text-xs font-semibold text-brand-700 truncate">
                            Atual • Nv.{ev.minLevel}
                          </p>
                        ) : isUnlocked ? (
                          <p className="inline-flex items-center gap-1 text-xs font-medium text-emerald-800 truncate max-w-full">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span className="truncate">
                              Nv.{ev.minLevel} • {threshold?.minXp ?? 0} XP
                            </span>
                          </p>
                        ) : (
                          <p className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 truncate max-w-full">
                            <Lock className="w-3 h-3 text-slate-500 shrink-0" />
                            <span className="truncate">
                              Nv.{ev.minLevel} ({threshold?.minXp ?? 0} XP)
                            </span>
                          </p>
                        )}

                        {ev.apiData && (
                          <p className="text-[11px] text-slate-600 truncate">
                            {ev.apiData.canonicalEvolutionLevel
                              ? `PokéAPI: Nv.${ev.apiData.canonicalEvolutionLevel}`
                              : 'Forma base'}
                            {ev.apiData.types.length
                              ? ` • ${ev.apiData.types.join('/')}`
                              : ''}
                          </p>
                        )}
                      </div>
                    </div>

                    {idx < stages.length - 1 && (
                      <div className="flex justify-center" aria-hidden="true">
                        <ArrowRight
                          className={cn(
                            'hidden sm:block w-4 h-4',
                            nextStageUnlocked
                              ? 'text-emerald-600'
                              : 'text-slate-400'
                          )}
                        />
                        <ArrowDown
                          className={cn(
                            'block sm:hidden w-4 h-4',
                            nextStageUnlocked
                              ? 'text-emerald-600'
                              : 'text-slate-400'
                          )}
                        />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        )}

        {!compact && !showEvolutionLine && (
          <div className="mt-3 flex justify-end">
            <span className="font-mono text-[11px] text-slate-600">
              Progresso do nível: {progress.progressPercent}%
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
