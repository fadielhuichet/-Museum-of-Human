export type EraType = 'HISTORICAL_FACT' | 'FICTIONAL_FUTURE';
export type Role = 'VISITOR' | 'ADMIN';
export type DataNature = 'OBSERVED_HISTORICAL' | 'SIMULATED_PROJECTION';

export interface Category {
  id: number;
  slug: string;
  name: string;
  description: string;
  accentColor: string;
  iconKey: string;
}

export interface Exhibition {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  atmosphereSummary: string;
  themeColor: string;
  visualMotif: string;
  heroImageUrl: string;
  displayOrder: number;
  featured: boolean;
  category: Category;
}

export interface Invention {
  id: number;
  slug: string;
  title: string;
  discoveryYear: number;
  eraType: EraType;
  exhibition: Exhibition;
  category: Category;
  summary: string;
  problemSolved: string;
  howItWorks: string;
  humanImpact: string;
  ethicsChallenges: string;
  story2046: string;
  imageUrl: string;
  featured: boolean;
  createdAt: string;
}

export interface TimelineEvent {
  id: number;
  year: number;
  title: string;
  description: string;
  eraType: EraType;
  category: Category;
  invention: Invention | null;
  significanceLevel: string;
}

export interface FutureScenario {
  id: number;
  slug: string;
  promptQuestion: string;
  title: string;
  summary: string;
  positiveImpacts: string;
  risksAndChallenges: string;
  keyVariables: string;
  domainTag: string;
  hypothetical: boolean;
}

export interface ImpactIndicator {
  id: number;
  domain: string;
  metricLabel: string;
  year: number;
  value: number;
  unit: string;
  dataNature: DataNature;
  methodologyNote: string;
}

export interface QuizQuestion {
  id: number;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  displayOrder: number;
}

export interface Quiz {
  id: number;
  slug: string;
  title: string;
  description: string;
  difficulty: string;
  exhibition: Exhibition | null;
  questions: QuizQuestion[];
}

export interface QuizSubmissionResponse {
  score: number;
  totalQuestions: number;
  percentage: number;
  feedback: {
    questionId: number;
    selectedIndex: number;
    correctIndex: number;
    correct: boolean;
    explanation: string;
  }[];
  newlyEarnedBadges: string[];
}

export interface Badge {
  id: number;
  code: string;
  title: string;
  description: string;
  criteriaType: string;
  iconKey: string;
  accentColor: string;
}

export interface EarnedBadge {
  code: string;
  title: string;
  description: string;
  iconKey: string;
  accentColor: string;
  earned: boolean;
  earnedAt: string | null;
}

export interface InventionCard {
  id: number;
  slug: string;
  title: string;
  discoveryYear: number;
  eraType: EraType;
  summary: string;
  imageUrl: string;
  exhibitionSlug: string;
  exhibitionTitle: string;
  categoryName: string;
  accentColor: string;
}

export interface UserSummary {
  id: number;
  email: string;
  displayName: string;
  role: Role;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: UserSummary;
}

export interface PassportSummary {
  user: UserSummary | null;
  totalInventions: number;
  visitedInventionsCount: number;
  totalExhibitions: number;
  visitedExhibitionsCount: number;
  favoritesCount: number;
  visitedInventionIds: number[];
  visitedExhibitionIds: number[];
  favoriteInventionIds: number[];
  earnedBadges: EarnedBadge[];
  recommendedInventions: InventionCard[];
  quizzesCompleted: number;
  explorerTitle: string;
}

export interface CuratorCitation {
  title: string;
  slug: string;
  year: number;
  eraType: EraType;
  exhibitionTitle: string;
}

export interface CuratorAskResponse {
  answer: string;
  mode: string;
  modeNotice: string;
  citations: CuratorCitation[];
  suggestedFollowUps: string[];
}

export interface TimeCapsuleMessage {
  id: number;
  authorAlias: string;
  focusTheme: string;
  message: string;
  featured: boolean;
  createdAt: string;
}

export interface AdminStats {
  totalUsers: number;
  totalExhibitions: number;
  totalInventions: number;
  historicalInventions: number;
  fictionalInventions: number;
  totalTimelineEvents: number;
  totalQuizzes: number;
  totalQuizAttempts: number;
  totalVisitedEvents: number;
  totalFavorites: number;
  totalTimeCapsuleMessages: number;
}
