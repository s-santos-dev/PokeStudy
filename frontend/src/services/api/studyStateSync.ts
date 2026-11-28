import { Activity, CompanionPokemonState, StudyContent, Subject, XPHistoryEntry } from '@/types/domain';
import { useAcademicStore } from '@/store/useAcademicStore';
import { useGamificationStore } from '@/store/useGamificationStore';
import { usePokemonStore } from '@/store/usePokemonStore';

interface StudyStatePayload {
  subjects: Subject[];
  contents: StudyContent[];
  activities: Activity[];
  companion: CompanionPokemonState | null;
  totalXp: number;
  claimedActivityIds: string[];
  xpHistory: XPHistoryEntry[];
}

interface StudyStateResponse {
  state: StudyStatePayload;
  updated_at: string;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || (
  import.meta.env.PROD ? window.location.origin : 'http://localhost:8000'
);

let stopListeners: Array<() => void> = [];
let saveTimer: ReturnType<typeof setTimeout> | undefined;
let tokenProvider: (() => string | null) | undefined;
let isApplyingServerState = false;
let saveQueue: Promise<void> = Promise.resolve();

async function requestStudyState(
  accessToken: string,
  method: 'GET' | 'PUT',
  state?: StudyStatePayload
): Promise<StudyStateResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v1/study-state`, {
    method,
    credentials: 'include',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(state ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(state ? { body: JSON.stringify(state) } : {}),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.state) {
    throw new Error(payload?.detail || 'Não foi possível sincronizar seu progresso com o banco de dados.');
  }
  return payload as StudyStateResponse;
}

function snapshot(): StudyStatePayload {
  const academic = useAcademicStore.getState();
  const gamification = useGamificationStore.getState();
  const pokemon = usePokemonStore.getState();
  return {
    subjects: academic.subjects,
    contents: academic.contents,
    activities: academic.activities,
    companion: pokemon.companion,
    totalXp: gamification.totalXp,
    claimedActivityIds: gamification.claimedActivityIds,
    xpHistory: gamification.xpHistory,
  };
}

function scheduleSave(): void {
  if (isApplyingServerState || !tokenProvider) return;
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveTimer = undefined;
    saveQueue = saveQueue.then(async () => {
      const accessToken = tokenProvider?.();
      if (!accessToken) return;
      try {
        await requestStudyState(accessToken, 'PUT', snapshot());
      } catch (error) {
        console.error('Falha ao salvar progresso acadêmico:', error);
      }
    });
  }, 500);
}

export async function hydrateStudyState(
  accessToken: string,
  getLatestAccessToken: () => string | null
): Promise<void> {
  stopStudyStateSync();
  const { state } = await requestStudyState(accessToken, 'GET');

  isApplyingServerState = true;
  useAcademicStore.setState({
    subjects: state.subjects ?? [],
    contents: state.contents ?? [],
    activities: state.activities ?? [],
  });
  usePokemonStore.setState({ companion: state.companion ?? null });
  useGamificationStore.setState({
    totalXp: state.totalXp ?? 0,
    claimedActivityIds: state.claimedActivityIds ?? [],
    xpHistory: state.xpHistory ?? [],
    lastXpToast: null,
  });
  isApplyingServerState = false;

  tokenProvider = getLatestAccessToken;
  stopListeners = [
    useAcademicStore.subscribe(scheduleSave),
    usePokemonStore.subscribe(scheduleSave),
    useGamificationStore.subscribe(scheduleSave),
  ];
}

export function stopStudyStateSync(): void {
  stopListeners.forEach((unsubscribe) => unsubscribe());
  stopListeners = [];
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = undefined;
  tokenProvider = undefined;
  isApplyingServerState = false;
}

export function resetStudyState(): void {
  stopStudyStateSync();
  useAcademicStore.setState({ subjects: [], contents: [], activities: [] });
  usePokemonStore.setState({ companion: null });
  useGamificationStore.setState({
    totalXp: 0,
    claimedActivityIds: [],
    xpHistory: [],
    lastXpToast: null,
  });
}
