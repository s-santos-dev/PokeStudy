import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Sparkles,
  Award,
  CheckCircle2,
  ArrowRight,
  Flame,
  Droplets,
  Leaf,
  BrainCircuit,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { STARTER_POKEMON_CATALOG } from '@/services/mocks/seedData';
import { useAuthStore } from '@/store/useAuthStore';
import { usePokemonStore } from '@/store/usePokemonStore';
import { cn } from '@/utils/cn';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loginWithDemo } = useAuthStore();
  const { companion, selectPokemon } = usePokemonStore();

  const handleQuickDemo = async () => {
    await loginWithDemo();
    if (!companion) {
      selectPokemon('charmander', 'Charmander');
    }
    navigate('/app/dashboard');
  };

  const starters = Object.values(STARTER_POKEMON_CATALOG);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <img
              src="/icons/pokestudy-mark.svg"
              alt="Logo PokéStudy"
              className="w-9 h-9"
            />
            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              Poké<span className="text-brand-600">Study</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-700">
            <a href="#como-funciona" className="hover:text-brand-600 transition-colors">
              Como Funciona
            </a>
            <a href="#companheiros" className="hover:text-brand-600 transition-colors">
              Pokémon Iniciais
            </a>
            <a href="#demonstracao" className="hover:text-brand-600 transition-colors">
              Experiência Acadêmica
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Button
                variant="primary"
                onClick={() =>
                  navigate(companion ? '/app/dashboard' : '/onboarding')
                }
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Acessar Plataforma
              </Button>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost">Entrar</Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary">Criar Conta</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative isolate overflow-hidden py-20 sm:py-28 px-4 sm:px-8 bg-slate-950">
        <img
          src="/images/charizard-sunset.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-10 h-full w-full object-cover object-[75%_center]"
        />
        {/* Scrim keeps the headline legible over the sunset */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-slate-950/10"
        />
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 animate-enter">
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.15] text-balance">
              Transforme sua rotina universitária em uma jornada de evolução.
            </h1>

            <p className="text-lg text-slate-200 max-w-2xl leading-relaxed">
              O PokéStudy organiza suas disciplinas, converte anotações e materiais de aula em listas de exercícios interativas e evolui seu companheiro Pokémon a cada questão dominada.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link to="/register">
                <Button
                  variant="primary"
                  size="lg"
                  rightIcon={<ArrowRight className="w-5 h-5" />}
                >
                  Começar Agora Gratuitamente
                </Button>
              </Link>
              <Button
                variant="outline"
                size="lg"
                onClick={handleQuickDemo}
              >
                Explorar Conta Demo
              </Button>
            </div>

            <div className="pt-4 grid grid-cols-3 gap-4 max-w-lg border-t border-white/15 text-xs text-slate-300">
              <div>
                <p className="text-lg font-extrabold text-white">+10 a +30 XP</p>
                <p>Por questão resolvida com acerto</p>
              </div>
              <div>
                <p className="text-lg font-extrabold text-white">3 Estágios</p>
                <p>De evolução por companheiro</p>
              </div>
              <div>
                <p className="text-lg font-extrabold text-white">100% Ativo</p>
                <p>Estudo orientado a resolução</p>
              </div>
            </div>
          </div>

          {/* Interactive Preview Card */}
          <div id="demonstracao" className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 shadow-elevated space-y-5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <div className="flex items-center gap-3">
                  <img
                    src={STARTER_POKEMON_CATALOG.charmander.imageUrl}
                    alt="Charmander"
                    className="w-14 h-14 rounded-xl border border-orange-200 object-cover"
                    style={{ objectPosition: STARTER_POKEMON_CATALOG.charmander.artFocus }}
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">Charmander</span>
                      <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-slate-900 text-amber-400">
                        Nv. 2
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Estruturas de Dados e Algoritmos
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                  +20 XP / acerto
                </span>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-brand-700">
                    Questão Simulada • Dificuldade Média
                  </span>
                  <span>1 de 3</span>
                </div>
                <p className="text-sm font-semibold text-slate-900">
                  Qual é a complexidade de tempo no pior caso da Busca Binária em um vetor ordenado de n elementos?
                </p>
                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-lg border border-emerald-500 bg-emerald-50/70 text-emerald-950 font-semibold flex items-center justify-between">
                    <span>O(log n), dividindo o espaço pela metade.</span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  </div>
                  <div className="p-2.5 rounded-lg border border-slate-200 text-slate-600">
                    O(n), percorrendo sequencialmente o vetor.
                  </div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1.5">
                  <span>Progresso para Nível 3 (Charmeleon)</span>
                  <span className="font-mono">180 / 250 XP</span>
                </div>
                <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-600 w-[72%] rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="como-funciona" className="py-16 sm:py-20 px-4 sm:px-8 max-w-7xl mx-auto">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-extrabold text-slate-900">
            Ciclo de estudo estruturado para retenção real
          </h2>
          <p className="mt-2 text-base text-slate-600">
            Substitua a leitura passiva por prática deliberada com feedback imediato e métricas claras de domínio por disciplina.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-subtle space-y-3">
            <div className="w-11 h-11 rounded-xl bg-brand-50 border border-brand-200 text-brand-700 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              1. Cadastre Disciplinas e Materiais
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Organize suas matérias do semestre, adicione resumos teóricos, anotações de aula e indexe apostilas em PDF em um único repositório.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-subtle space-y-3">
            <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              2. Gere Atividades Sob Medida
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Configure a dificuldade (Fácil, Médio ou Difícil) e o formato das questões (Múltipla Escolha, Verdadeiro/Falso ou Discursiva) com base no conteúdo.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-subtle space-y-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              3. Ganhe XP e Evolua seu Pokémon
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Receba correção comentada a cada resposta, acumule pontos de experiência e acompanhe seu parceiro evoluir conforme seu desempenho acadêmico.
            </p>
          </div>
        </div>
      </section>

      {/* Starter Pokemon Showcase */}
      <section
        id="companheiros"
        className="py-16 sm:py-20 px-4 sm:px-8 bg-white border-t border-slate-200"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-extrabold text-slate-900">
                Escolha seu companheiro de jornada acadêmica
              </h2>
              <p className="mt-2 text-base text-slate-600 max-w-2xl">
                No onboarding do PokéStudy, você seleciona um dos três Pokémon iniciais clássicos para acompanhar seu progresso ao longo do semestre.
              </p>
            </div>
            <Link to="/register">
              <Button variant="primary" rightIcon={<Sparkles className="w-4 h-4" />}>
                Escolher meu Pokémon
              </Button>
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {starters.map((poke) => {
              const ElementIcon =
                poke.element === 'Fogo'
                  ? Flame
                  : poke.element === 'Água'
                  ? Droplets
                  : Leaf;

              return (
                <div
                  key={poke.id}
                  className={cn(
                    'group rounded-2xl border bg-white p-6 shadow-subtle flex flex-col justify-between overflow-hidden transition-transform duration-300 hover:-translate-y-0.5',
                    poke.borderClass
                  )}
                >
                  <div>
                    <div
                      className={cn(
                        'relative -mx-6 -mt-6 mb-5 aspect-[5/4] overflow-hidden border-b',
                        poke.surfaceClass,
                        poke.borderClass
                      )}
                    >
                      <img
                        src={poke.imageUrl}
                        alt={poke.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                        style={{ objectPosition: poke.artFocus }}
                      />
                      <span
                        className={cn(
                          'absolute top-4 right-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border',
                          poke.badgeClass
                        )}
                      >
                        <ElementIcon className="w-3.5 h-3.5" />
                        Tipo {poke.element}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-slate-900">
                      {poke.name}
                    </h3>
                    <p className="mt-1 text-xs font-semibold text-slate-700">
                      {poke.tagline}
                    </p>
                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                      {poke.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100">
                    <p className="text-xs font-semibold text-slate-500 mb-2">
                      Estágios de Evolução:
                    </p>
                    <div className="flex items-center justify-between gap-1 text-xs font-medium text-slate-800 bg-slate-50 px-2.5 py-2 rounded-xl border border-slate-200/70">
                      {poke.evolutions.map((ev, i) => (
                        <React.Fragment key={ev.stage}>
                          <span className="inline-flex items-center gap-1.5 min-w-0">
                            <img
                              src={ev.imageUrl}
                              alt={ev.name}
                              loading="lazy"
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
                            <span className="truncate">
                              {ev.name}{' '}
                              <span className="text-slate-500 font-mono">
                                (Nv.{ev.minLevel})
                              </span>
                            </span>
                          </span>
                          {i < poke.evolutions.length - 1 && (
                            <span className="text-slate-400 shrink-0">→</span>
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-8 px-4 sm:px-8 bg-slate-900 text-slate-400 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <img
              src="/icons/pokestudy-mark.svg"
              alt="PokéStudy"
              className="w-6 h-6"
            />
            <span className="font-bold text-white">PokéStudy MVP</span>
            <span>— Plataforma Educacional Gamificada (Ambiente Frontend Simulado)</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/login" className="hover:text-white transition-colors">
              Login
            </Link>
            <Link to="/register" className="hover:text-white transition-colors">
              Cadastro
            </Link>
            <button
              type="button"
              onClick={handleQuickDemo}
              className="text-amber-400 hover:text-amber-300 font-semibold"
            >
              Acesso Demo Rápido
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
