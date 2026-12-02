export type JarType = 'save' | 'spend' | 'share';

export type AppView = 'quests' | 'quizzes' | 'budget-lab' | 'goals' | 'dashboard';

export type QuestCategory = 'earn' | 'budget' | 'save';

export type QuestId =
  | 'lemonade-stand'
  | 'market-day'
  | 'chore-sprint'
  | 'compound-sprout'
  | 'treehouse-repair'
  | 'nyabugogo-bus'
  | 'remera-bakery'
  | 'kigali-rainy-fund'
  | 'inema-art-fair'
  | 'umuganda-share-circle';

export interface JarBalances {
  save: number;
  spend: number;
  share: number;
}

export interface SplitRatios {
  save: number;
  spend: number;
  share: number;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  savedAmount: number;
  category: 'toy' | 'science' | 'bike' | 'gift' | 'custom';
  claimed: boolean;
  createdAt: string;
}

export interface LedgerEntry {
  id: string;
  title: string;
  category: 'earn' | 'save' | 'spend' | 'share' | 'goal';
  amount: number;
  jar?: JarType;
  timestamp: string;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  requirementLabel: string;
  accent: 'emerald' | 'amber' | 'sky';
}

export interface PlayerState {
  explorerName: string;
  started: boolean;
  soundEnabled: boolean;
  weekNumber: number;
  totalQuestsCompletedAllTime: number;
  jars: JarBalances;
  xp: number;
  completedQuests: QuestId[];
  masteredQuests: QuestId[];
  questBestProfits: Partial<Record<QuestId, number>>;
  goals: SavingsGoal[];
  ledger: LedgerEntry[];
  unlockedBadges: string[];
  splitRatios: SplitRatios;
  quizHistory?: QuizAttemptSummary[];
}

export interface QuestDefinition {
  id: QuestId;
  order: number;
  title: string;
  category: QuestCategory;
  duration: string;
  rewardRange: string;
  summary: string;
  lessonTitle: string;
  lessonTip: string;
  imagePath: string;
  relatedQuestIds: QuestId[];
  synergyFromQuestId?: QuestId;
  synergyBonusRwf?: number;
  synergyDescription?: string;
}

export interface LessonRewardFeedback {
  baseEarned: number;
  smartBonus: number;
  synergyBonus: number;
  totalEarned: number;
  xpReward: number;
  lessonMastered: boolean;
  congratsHeadline: string;
  congratsMessage: string;
}

export interface MarketItem {
  id: string;
  name: string;
  price: number;
  kind: 'need' | 'want';
  note: string;
}

export interface ChoreOption {
  id: string;
  title: string;
  energyCost: number;
  pay: number;
  stepsRequired: number;
  tip: string;
}

export interface RepairSupplierOption {
  id: string;
  material: 'timber' | 'paint' | 'nails';
  label: string;
  price: number;
  qualityOk: boolean;
  note: string;
}

export interface TransitOption {
  id: string;
  label: string;
  cost: number;
  isSmart: boolean;
  note: string;
}

export interface TransitLeg {
  id: string;
  routeTitle: string;
  context: string;
  options: TransitOption[];
}

export interface RainyEventOption {
  id: string;
  label: string;
  immediateCost: number;
  extraFeePenalty: number;
  isSmart: boolean;
  outcomeNote: string;
}

export interface RainyEvent {
  id: string;
  title: string;
  description: string;
  options: RainyEventOption[];
}

export interface UmugandaCause {
  id: string;
  title: string;
  minSmartAmount: number;
  description: string;
}

export type QuizTopic = 'all' | 'earn' | 'budget' | 'save' | 'share';

export type QuizDifficulty = 'starter' | 'smart-saver';

export interface QuizQuestion {
  id: string;
  topic: Exclude<QuizTopic, 'all'>;
  difficulty: QuizDifficulty;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  relatedQuestId: QuestId;
}

export interface QuizAttemptSummary {
  id: string;
  topic: QuizTopic;
  difficulty: QuizDifficulty;
  correctCount: number;
  totalQuestions: number;
  accuracyPct: number;
  rewardRwf: number;
  timestamp: string;
}

