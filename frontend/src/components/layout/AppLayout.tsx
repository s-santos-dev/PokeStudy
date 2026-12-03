import React, { useEffect } from 'react';
import {
  NavLink,
  Outlet,
  useNavigate,
  Link,
} from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Sparkles,
  User,
  LogOut,
  Award,
  X,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { getCustomPokemonNickname, usePokemonStore } from '@/store/usePokemonStore';
import { useGamificationStore } from '@/store/useGamificationStore';
import { getActiveEvolutionStage, getLevelProgress } from '@/utils/gamification';
import { cn } from '@/utils/cn';

const NAV_ITEMS = [
  {
    to: '/app/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
  },
  {
    to: '/app/subjects',
    label: 'Disciplinas',
    icon: BookOpen,
  },
  {
    to: '/app/activities/new',
    label: 'Gerar Atividade',
    icon: Sparkles,
  },
  {
    to: '/app/profile',
    label: 'Perfil e Evolução',
    icon: User,
  },
];

export const AppLayout: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { getSpecies, companion } = usePokemonStore();
  const { totalXp, lastXpToast, dismissXpToast } = useGamificationStore();

  const species = getSpecies();
  const levelInfo = getLevelProgress(totalXp);
  const activeEvolution = species
    ? getActiveEvolutionStage(species, levelInfo.level)
    : null;
  const displayPokemonName =
    getCustomPokemonNickname(companion) || activeEvolution?.name || species?.name;

  useEffect(() => {
    if (!lastXpToast) return;
    const timer = setTimeout(() => {
      dismissXpToast();
    }, 5000);
    return () => clearTimeout(timer);
  }, [lastXpToast, dismissXpToast]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 lg:w-72 md:flex-col md:fixed md:inset-y-0 bg-[#1d4ed8] text-white border-r border-[#1e40af] z-30">
        <div className="h-16 flex items-center justify-between px-6 border-b border-white/15">
          <Link to="/app/dashboard" className="flex items-center gap-2.5">
            <img
              src="/icons/pokestudy-mark.svg"
              alt="PokéStudy"
              className="w-8 h-8 rounded-lg ring-1 ring-white/25"
            />
            <div>
              <span className="text-lg font-extrabold tracking-tight text-white">
                Poké<span className="text-amber-300">Study</span>
              </span>
              <span className="ml-1.5 px-1.5 py-0.5 text-[10px] font-bold bg-white/20 text-white rounded">
                Estudos
              </span>
            </div>
          </Link>
        </div>

        {/* Companion Mini Summary */}
        {species && (
            <div className="p-4 mx-4 mt-4 rounded-xl border border-white/20 bg-[#1e40af]">
            <div className="flex items-center gap-3">
              <img
                src={activeEvolution?.imageUrl || species.imageUrl}
                alt={activeEvolution?.name || species.name}
                className={cn(
                  'w-11 h-11 rounded-lg border border-white/30 shrink-0',
                  activeEvolution?.imageFit === 'contain'
                    ? 'object-contain bg-white p-0.5'
                    : 'object-cover'
                )}
                style={
                  activeEvolution?.artFocus
                    ? { objectPosition: activeEvolution.artFocus }
                    : undefined
                }
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-white truncate">
                    {displayPokemonName}
                  </p>
                  <span className="text-xs font-bold text-slate-950 bg-amber-400 px-2 py-0.5 rounded-md">
                    Nv. {levelInfo.level}
                  </span>
                </div>
                <p className="text-xs text-blue-50 font-mono mt-0.5">
                  {levelInfo.currentXp} XP total
                </p>
              </div>
            </div>
            <div className="mt-2.5 w-full h-2 bg-white/25 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-400 rounded-full transition-all duration-300"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Navigation Links */}
        <nav className="flex-1 px-4 py-5 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80',
                    isActive
                      ? 'bg-white text-[#0b5ec7] shadow-subtle'
                      : 'text-white/95 hover:bg-white/15 hover:text-white active:bg-white/20'
                  )
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom User Footer */}
        <div className="p-4 border-t border-white/15">
          <div className="flex items-center justify-between gap-2 px-2 py-1.5">
            <div className="min-w-0">
              <p className="text-sm font-bold text-white truncate">
                {user?.name}
              </p>
              <p className="text-xs text-blue-50/90 truncate">{user?.course}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Encerrar sessão"
              className="p-2 rounded-lg text-blue-50 hover:text-white hover:bg-white/15 active:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 lg:pl-72 flex flex-col min-h-screen pb-20 md:pb-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3 md:hidden">
            <Link to="/app/dashboard" className="flex items-center gap-2">
              <img
                src="/icons/pokestudy-mark.svg"
                alt="PokéStudy"
                className="w-7 h-7"
              />
              <span className="text-base font-extrabold text-slate-900">
                Poké<span className="text-brand-600">Study</span>
              </span>
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-2 text-sm text-slate-600">
            <span>Ambiente Universitário Gamificado</span>
            <span className="text-slate-300">•</span>
            <span className="font-medium text-slate-800">
              {user?.institution}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
              <Award className="w-4 h-4 text-amber-600" />
              <span>Nv. {levelInfo.level}</span>
              <span className="text-amber-300">|</span>
              <span className="font-mono">{totalXp} XP</span>
            </div>

            <Link
              to="/app/profile"
              className="flex items-center gap-2.5 pl-2 pr-3 py-1 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"
            >
              {species && (
                <img
                  src={activeEvolution?.imageUrl || species.imageUrl}
                  alt={activeEvolution?.name || species.name}
                  className={cn(
                    'w-7 h-7 rounded-lg',
                    activeEvolution?.imageFit === 'contain'
                      ? 'object-contain bg-white p-0.5'
                      : 'object-cover'
                  )}
                  style={
                    activeEvolution?.artFocus
                      ? { objectPosition: activeEvolution.artFocus }
                      : undefined
                  }
                />
              )}
              <span className="text-xs font-semibold text-slate-800 hidden sm:inline">
                {user?.name?.split(' ')[0]}
              </span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sair"
              className="md:hidden p-2 rounded-lg text-slate-600 hover:text-red-600 hover:bg-red-50"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Global XP Gain Banner */}
        {lastXpToast && (
          <div className="mx-4 sm:mx-8 mt-4 p-4 rounded-2xl bg-emerald-900 text-white shadow-elevated flex items-center justify-between gap-4 animate-enter">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-700 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <p className="text-sm font-bold">
                  +{lastXpToast.xpAmount} XP conquistados na atividade!
                  {lastXpToast.leveledUp && (
                    <span className="ml-2 px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-xs font-extrabold">
                      SUBIU PARA O NÍVEL {lastXpToast.newLevel}!
                    </span>
                  )}
                </p>
                <p className="text-xs text-emerald-100">
                  Seu companheiro {displayPokemonName} absorveu a experiência de estudo.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={dismissXpToast}
              className="p-1.5 rounded-lg text-emerald-200 hover:text-white hover:bg-emerald-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Page Outlet */}
        <main className="flex-1 px-4 sm:px-8 py-6 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 z-30 flex items-center justify-around py-2 px-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center justify-center py-1.5 px-3 rounded-xl text-[11px] font-semibold transition-colors',
                  isActive
                    ? 'text-brand-600 bg-brand-50'
                    : 'text-slate-600 hover:text-slate-900'
                )
              }
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span>{item.label.split(' ')[0]}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
};
