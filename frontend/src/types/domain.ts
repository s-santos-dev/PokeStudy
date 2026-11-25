export type StarterPokemonId = 'charmander' | 'squirtle' | 'bulbasaur';

export type PokemonElementType = 'Fogo' | 'Água' | 'Planta';

export interface PokemonEvolutionStage {
  stage: 1 | 2 | 3;
  speciesSlug: string;
  name: string;
  minLevel: number;
  title: string;
  imageUrl: string;
  imageFit: 'cover' | 'contain';
  artFocus?: string;
}

export interface PokeApiEvolutionStageData {
  speciesSlug: string;
  name: string;
  pokedexNumber: number;
  canonicalEvolutionLevel: number | null;
  evolutionTrigger: string | null;
  types: string[];
  heightMeters: number;
  weightKg: number;
  baseStats: {
    hp: number;
    attack: number;
    defense: number;
    speed: number;
  };
  officialArtworkUrl: string | null;
}

export interface EnrichedEvolutionStage extends PokemonEvolutionStage {
  apiData?: PokeApiEvolutionStageData;
}

export interface PokemonSpecies {
  id: StarterPokemonId;
  name: string;
  element: PokemonElementType;
  tagline: string;
  description: string;
  imageUrl: string;
  /** CSS object-position that keeps the creature centred when the portrait art is cropped. */
  artFocus: string;
  accentColor: string;
  badgeClass: string;
  surfaceClass: string;
  borderClass: string;
  evolutions: PokemonEvolutionStage[];
}

export interface CompanionPokemonState {
  speciesId: StarterPokemonId;
  nickname?: string;
  selectedAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  course: string;
  institution: string;
  createdAt: string;
}

export type SubjectColorKey = 'blue' | 'emerald' | 'amber' | 'rose' | 'indigo' | 'teal';

export type SubjectIconKey = 'book' | 'code' | 'cpu' | 'calculator' | 'flask' | 'globe';

export interface Subject {
  id: string;
  name: string;
  description: string;
  color: SubjectColorKey;
  icon: SubjectIconKey;
  createdAt: string;
}

export type StudyContentType = 'text' | 'note' | 'pdf';

export interface StudyContent {
  id: string;
  subjectId: string;
  title: string;
  type: StudyContentType;
  body: string;
  fileName?: string;
  fileSizeKb?: number;
  keyTopics: string[];
  createdAt: string;
  updatedAt: string;
}

export type ActivityDifficulty = 'easy' | 'medium' | 'hard';

export type QuestionFormat = 'multiple_choice' | 'true_false' | 'discursive' | 'mixed';

export type SingleQuestionType = 'multiple_choice' | 'true_false' | 'discursive';

export interface ActivityQuestion {
  id: string;
  type: SingleQuestionType;
  difficulty: ActivityDifficulty;
  prompt: string;
  options?: string[];
  correctAnswer: string;
  expectedKeywords?: string[];
  explanation: string;
  userAnswer?: string;
  isCorrect?: boolean;
  xpEarned?: number;
}

export type ActivityStatus = 'in_progress' | 'completed';

export interface Activity {
  id: string;
  subjectId: string;
  contentId: string;
  title: string;
  difficulty: ActivityDifficulty;
  format: QuestionFormat;
  questions: ActivityQuestion[];
  currentIndex: number;
  status: ActivityStatus;
  correctCount: number;
  totalQuestions: number;
  xpEarned: number;
  xpClaimed: boolean;
  createdAt: string;
  completedAt?: string;
}

export type XPHistorySource = 'question' | 'activity_completion';

export interface XPHistoryEntry {
  id: string;
  activityId: string;
  activityTitle: string;
  subjectName: string;
  xpAmount: number;
  reason: string;
  createdAt: string;
}

export interface LevelProgressInfo {
  level: number;
  currentXp: number;
  currentLevelFloorXp: number;
  nextLevelXp: number | null;
  xpIntoLevel: number;
  xpRequiredForNextLevel: number;
  progressPercent: number;
  isMaxLevel: boolean;
}
