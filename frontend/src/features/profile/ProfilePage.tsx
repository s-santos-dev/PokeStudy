import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Sparkles,
  Clock,
  CheckCircle2,
  Shield,
  Save,
  Loader2,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { usePokemonStore } from '@/store/usePokemonStore';
import { useGamificationStore } from '@/store/useGamificationStore';
import { useAcademicStore } from '@/store/useAcademicStore';
import { usePokemonEvolution } from '@/hooks/usePokemonEvolution';
import { STARTER_POKEMON_CATALOG } from '@/services/mocks/seedData';
import { StarterPokemonId } from '@/types/domain';
import { PokemonCompanionCard } from '@/components/pokemon/PokemonCompanionCard';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import {
  getLevelProgress,
  LEVEL_THRESHOLDS,
  getDifficultyLabel,
} from '@/utils/gamification';
import { formatDateTime, cn } from '@/utils/cn';

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, updateProfile, changePassword } = useAuthStore();
  const { companion, getSpecies, updateNickname, selectPokemon } =
    usePokemonStore();
  const { totalXp, xpHistory } = useGamificationStore();
  const { activities, subjects } = useAcademicStore();

  const species = getSpecies();
  const progress = getLevelProgress(totalXp);
  const {
    stages,
    isLoading: isEvoLoading,
    isError: isEvoError,
    isFromApi,
  } = usePokemonEvolution(species?.id);

  const [name, setName] = useState(user?.name || '');
  const [course, setCourse] = useState(user?.course || '');
  const [institution, setInstitution] = useState(user?.institution || '');
  const [nickname, setNickname] = useState(companion?.nickname || '');
  const [savedNotice, setSavedNotice] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    setIsSavingProfile(true);
    try {
      await updateProfile({
        name: name.trim() || user?.name,
        course: course.trim() || user?.course,
        institution: institution.trim() || user?.institution,
      });
      if (nickname.trim()) {
        updateNickname(nickname.trim());
      }
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : 'Não foi possível salvar o perfil.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    if (newPassword.length < 8) {
      setPasswordError('A nova senha precisa ter pelo menos 8 caracteres.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError('A confirmação não corresponde à nova senha.');
      return;
    }
    setIsChangingPassword(true);
    try {
      await changePassword(currentPassword, newPassword);
      navigate('/login', { replace: true });
    } catch (error) {
      setPasswordError(error instanceof Error ? error.message : 'Não foi possível alterar a senha.');
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleSwitchStarter = (id: StarterPokemonId) => {
    selectPokemon(id, STARTER_POKEMON_CATALOG[id].name);
    setNickname(STARTER_POKEMON_CATALOG[id].name);
  };

  return (
    <div className="space-y-8 animate-enter">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Perfil Acadêmico e Evolução
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Acompanhe seus dados universitários, estágios evolutivos do seu Pokémon e histórico de XP.
        </p>
      </div>

      {/* Companion Card */}
      {species && (
        <PokemonCompanionCard
          species={species}
          nickname={companion?.nickname}
          totalXp={totalXp}
          showProfileLink={false}
          showEvolutionLine={false}
        />
      )}

      {/* Evolution Roadmap & Level Table */}
      {species && (
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-subtle space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Shield className="w-5 h-5 text-brand-600" />
                <span>Estágios de Evolução de {species.name}</span>
              </h2>
              <p className="text-xs text-slate-600">
                Cada marco de nível desbloqueia um novo estágio evolutivo para o seu companheiro.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {isEvoLoading && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 bg-brand-50 border border-brand-200 px-3 py-1.5 rounded-xl">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Consultando PokéAPI...
                </span>
              )}
              {isFromApi && (
                <span className="text-xs font-bold text-brand-700 bg-brand-50 border border-brand-200 px-3 py-1.5 rounded-xl">
                  Dados via PokéAPI
                </span>
              )}
              {isEvoError && !isFromApi && (
                <span className="text-xs font-medium text-slate-600 bg-slate-100 px-3 py-1.5 rounded-xl">
                  Modo offline (catálogo local)
                </span>
              )}
              <span className="text-xs font-mono font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-xl">
                Nível Atual: {progress.level} ({totalXp} XP)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {stages.map((evo) => {
              const isUnlocked = progress.level >= evo.minLevel;
              const threshold = LEVEL_THRESHOLDS.find(
                (t) => t.level === evo.minLevel
              );

              return (
                <div
                  key={evo.stage}
                  className={cn(
                    'p-5 rounded-2xl border transition-all flex flex-col justify-between',
                    isUnlocked
                      ? 'border-emerald-300 bg-emerald-50/40'
                      : 'border-slate-200 bg-slate-50/60 opacity-85'
                  )}
                >
                  <div>
                    <div
                      className={cn(
                        'aspect-[4/3] rounded-xl border overflow-hidden mb-4',
                        evo.imageFit === 'contain'
                          ? 'bg-white border-slate-200 p-3'
                          : cn(species.surfaceClass, species.borderClass)
                      )}
                    >
                      <img
                        src={evo.imageUrl}
                        alt={evo.apiData?.name || evo.name}
                        className={cn(
                          'w-full h-full transition-all',
                          evo.imageFit === 'contain'
                            ? 'object-contain'
                            : 'object-cover',
                          !isUnlocked && 'grayscale opacity-65'
                        )}
                        style={
                          evo.artFocus ? { objectPosition: evo.artFocus } : undefined
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Estágio {evo.stage}
                        {evo.apiData?.pokedexNumber
                          ? ` • #${String(evo.apiData.pokedexNumber).padStart(3, '0')}`
                          : ''}
                      </span>
                      <span
                        className={cn(
                          'px-2.5 py-0.5 rounded-full text-xs font-bold',
                          isUnlocked
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-200 text-slate-700'
                        )}
                      >
                        {isUnlocked ? 'Desbloqueado' : `Requer Nv. ${evo.minLevel}`}
                      </span>
                    </div>

                    <h3 className="mt-3 text-xl font-extrabold text-slate-900">
                      {evo.apiData?.name || evo.name}
                    </h3>
                    <p className="text-xs font-semibold text-brand-700 mt-0.5">
                      Título: {evo.title}
                    </p>

                    {evo.apiData?.types && evo.apiData.types.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {evo.apiData.types.map((typeName) => (
                          <span
                            key={typeName}
                            className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-semibold text-slate-700"
                          >
                            {typeName}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200/80 space-y-2">
                    <p className="text-xs font-mono text-slate-700">
                      Meta PokéStudy: Nv. {evo.minLevel} • {threshold?.minXp ?? 0} XP
                    </p>

                    {evo.apiData && (
                      <>
                        <p className="text-xs text-slate-600">
                          {evo.apiData.canonicalEvolutionLevel
                            ? `PokéAPI: Evolui no Nv. ${evo.apiData.canonicalEvolutionLevel}`
                            : 'PokéAPI: Forma inicial'}
                          {` • ${evo.apiData.heightMeters} m • ${evo.apiData.weightKg} kg`}
                        </p>
                        <div className="grid grid-cols-4 gap-1.5 text-center text-[11px] font-mono">
                          <div className="bg-white rounded-lg border border-slate-200 py-1">
                            <span className="block text-[10px] text-slate-500">HP</span>
                            <span className="font-bold text-slate-900">{evo.apiData.baseStats.hp}</span>
                          </div>
                          <div className="bg-white rounded-lg border border-slate-200 py-1">
                            <span className="block text-[10px] text-slate-500">ATK</span>
                            <span className="font-bold text-slate-900">{evo.apiData.baseStats.attack}</span>
                          </div>
                          <div className="bg-white rounded-lg border border-slate-200 py-1">
                            <span className="block text-[10px] text-slate-500">DEF</span>
                            <span className="font-bold text-slate-900">{evo.apiData.baseStats.defense}</span>
                          </div>
                          <div className="bg-white rounded-lg border border-slate-200 py-1">
                            <span className="block text-[10px] text-slate-500">VEL</span>
                            <span className="font-bold text-slate-900">{evo.apiData.baseStats.speed}</span>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Split: Student Form + XP History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Student Data Form */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-subtle space-y-5">
          <div className="flex items-center gap-2.5">
            <User className="w-5 h-5 text-brand-600" />
            <h2 className="text-lg font-bold text-slate-900">
              Dados do Estudante
            </h2>
          </div>

          {savedNotice && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Perfil atualizado com sucesso!</span>
            </div>
          )}
          {profileError && <p role="alert" className="text-xs font-semibold text-red-700">{profileError}</p>}

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <Input
              label="Nome completo"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              label="E-mail"
              value={user?.email || ''}
              disabled
              hint="E-mail vinculado à sessão atual."
            />
            <Input
              label="Curso"
              value={course}
              onChange={(e) => setCourse(e.target.value)}
            />
            <Input
              label="Instituição de Ensino"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
            />
            <Input
              label="Apelido do Pokémon Companheiro"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
            />

            <div className="pt-2 space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Trocar espécie de Pokémon companheiro (mantém seu XP atual)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {Object.values(STARTER_POKEMON_CATALOG).map((poke) => (
                  <button
                    key={poke.id}
                    type="button"
                    onClick={() => handleSwitchStarter(poke.id)}
                    className={cn(
                      'p-2 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all',
                      companion?.speciesId === poke.id
                        ? 'border-brand-600 bg-brand-50 text-brand-800'
                        : 'border-slate-200 text-slate-600 hover:border-slate-300'
                    )}
                  >
                    <img
                      src={poke.imageUrl}
                      alt={poke.name}
                      className="w-10 h-10 rounded-lg object-cover"
                      style={{ objectPosition: poke.artFocus }}
                    />
                    <span>{poke.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              className="w-full"
              leftIcon={<Save className="w-4 h-4" />}
              isLoading={isSavingProfile}
            >
              Salvar Alterações do Perfil
            </Button>
          </form>
        </section>

        <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-subtle space-y-4">
          <div className="flex items-center gap-2.5">
            <Shield className="w-5 h-5 text-brand-600" />
            <h2 className="text-lg font-bold text-slate-900">Segurança da conta</h2>
          </div>
          <p className="text-xs text-slate-600">Ao trocar a senha, todas as sessões serão encerradas e você precisará entrar novamente.</p>
          {passwordError && <p role="alert" className="text-xs font-semibold text-red-700">{passwordError}</p>}
          <form onSubmit={handleChangePassword} className="space-y-3">
            <Input label="Senha atual" type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required />
            <Input label="Nova senha (mínimo 8 caracteres)" type="password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required minLength={8} maxLength={128} />
            <Input label="Confirmar nova senha" type="password" autoComplete="new-password" value={confirmNewPassword} onChange={(event) => setConfirmNewPassword(event.target.value)} required minLength={8} maxLength={128} />
            <Button type="submit" variant="secondary" className="w-full" isLoading={isChangingPassword}>Alterar senha</Button>
          </form>
        </section>

        {/* History Tabs: XP History & Activity History */}
        <section className="lg:col-span-7 space-y-6">
          {/* XP Ledger */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-subtle space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                <h2 className="text-lg font-bold text-slate-900">
                  Histórico de Experiência (XP)
                </h2>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                Total: {totalXp} XP
              </span>
            </div>

            {xpHistory.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                Nenhum registro de XP ainda. Conclua atividades para ganhar experiência.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {xpHistory.map((item) => (
                  <div
                    key={item.id}
                    className="py-3 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {item.activityTitle}
                      </p>
                      <p className="text-xs text-slate-600">
                        {item.subjectName} • {item.reason}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {formatDateTime(item.createdAt)}
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-mono text-xs font-bold shrink-0">
                      +{item.xpAmount} XP
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Activity History */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-subtle space-y-4">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-brand-600" />
              <h2 className="text-lg font-bold text-slate-900">
                Histórico de Atividades Realizadas
              </h2>
            </div>

            {activities.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                Nenhuma atividade registrada.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {activities.map((act) => {
                  const sub = subjects.find((s) => s.id === act.subjectId);
                  return (
                    <div
                      key={act.id}
                      className="py-3 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {act.title}
                        </p>
                        <p className="text-xs text-slate-600">
                          {sub?.name} • {getDifficultyLabel(act.difficulty)} •{' '}
                          {act.correctCount}/{act.totalQuestions} acertos
                        </p>
                      </div>
                      <Link
                        to={
                          act.status === 'completed'
                            ? `/app/activities/${act.id}/result`
                            : `/app/activities/${act.id}/play`
                        }
                      >
                        <Button variant="outline" size="sm">
                          {act.status === 'completed' ? 'Ver Resultado' : 'Continuar'}
                        </Button>
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
