import type {
  ChoreOption,
  JarBalances,
  JarType,
  LedgerEntry,
  MarketItem,
  PlayerState,
  QuestId,
  QuizAttemptSummary,
  QuizDifficulty,
  QuizQuestion,
  QuizTopic,
  RainyEvent,
  RepairSupplierOption,
  SavingsGoal,
  SplitRatios,
  TransitLeg,
} from './types';
import { DEFAULT_GOALS, KIGALI_WEEK_THEMES, QUESTS, formatRwf } from './questsData';
import { QUIZ_QUESTIONS } from './quizData';

export function createInitialPlayerState(explorerName = 'Keza'): PlayerState {
  return {
    explorerName,
    started: false,
    soundEnabled: true,
    weekNumber: 1,
    totalQuestsCompletedAllTime: 0,
    jars: {
      save: 5000,
      spend: 4000,
      share: 2000,
    },
    xp: 20,
    completedQuests: [],
    masteredQuests: [],
    questBestProfits: {},
    goals: DEFAULT_GOALS.map((g) => ({ ...g })),
    ledger: [
      {
        id: 'seed-1',
        title: 'Welcome Explorer Starter Coins',
        category: 'save',
        amount: 11000,
        timestamp: 'Week 1',
      },
    ],
    unlockedBadges: [],
    splitRatios: {
      save: 50,
      spend: 40,
      share: 10,
    },
    quizHistory: [],
  };
}

export function getWeekTheme(weekNumber: number): string {
  const safeWeek = Math.max(1, Math.floor(weekNumber));
  return KIGALI_WEEK_THEMES[(safeWeek - 1) % KIGALI_WEEK_THEMES.length];
}

export function getTotalCoins(jars: JarBalances): number {
  return jars.save + jars.spend + jars.share;
}

export function calculateLevelInfo(xp: number): {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPct: number;
} {
  const safeXp = Math.max(0, Math.floor(xp));
  const level = Math.floor(safeXp / 100) + 1;
  const titles = [
    'Seedling Saver',
    'Coin Explorer',
    'Budget Builder',
    'Sprout Captain',
    'Kigali Master',
  ];
  const title = titles[Math.min(level - 1, titles.length - 1)];
  const currentLevelXp = safeXp % 100;
  const nextLevelXp = 100;
  return {
    level,
    title,
    currentLevelXp,
    nextLevelXp,
    progressPct: Math.min(100, Math.round((currentLevelXp / nextLevelXp) * 100)),
  };
}

/**
 * Splits an integer RWF amount across Save, Spend, and Share jars cleanly in 100 RWF
 * coin increments (with exact remainder handling) so save + spend + share === amount.
 */
export function splitAmountByRatios(amount: number, ratios: SplitRatios): JarBalances {
  const safeAmount = Math.max(0, Math.round(amount));
  const ratioSum = ratios.save + ratios.spend + ratios.share;
  if (safeAmount === 0 || ratioSum <= 0) {
    return { save: 0, spend: 0, share: 0 };
  }

  const unit = safeAmount >= 300 ? 100 : 1;
  const totalUnits = Math.floor(safeAmount / unit);
  const dust = safeAmount - totalUnits * unit;

  const saveExact = (totalUnits * ratios.save) / ratioSum;
  const spendExact = (totalUnits * ratios.spend) / ratioSum;
  const shareExact = (totalUnits * ratios.share) / ratioSum;

  const unitCounts: JarBalances = {
    save: Math.floor(saveExact),
    spend: Math.floor(spendExact),
    share: Math.floor(shareExact),
  };

  let remainder = totalUnits - (unitCounts.save + unitCounts.spend + unitCounts.share);
  const remainders: { jar: JarType; frac: number }[] = [
    { jar: 'save' as const, frac: saveExact - unitCounts.save },
    { jar: 'spend' as const, frac: spendExact - unitCounts.spend },
    { jar: 'share' as const, frac: shareExact - unitCounts.share },
  ].sort((a, b) => b.frac - a.frac);

  let idx = 0;
  while (remainder > 0) {
    unitCounts[remainders[idx % 3].jar] += 1;
    remainder -= 1;
    idx += 1;
  }

  return {
    save: unitCounts.save * unit + dust,
    spend: unitCounts.spend * unit,
    share: unitCounts.share * unit,
  };
}

export function computeQuestSynergy(
  questId: QuestId,
  completedQuests: QuestId[]
): { active: boolean; bonusRwf: number; sourceTitle?: string; description?: string } {
  const quest = QUESTS.find((q) => q.id === questId);
  if (!quest || !quest.synergyFromQuestId || !quest.synergyBonusRwf) {
    return { active: false, bonusRwf: 0 };
  }
  const source = QUESTS.find((q) => q.id === quest.synergyFromQuestId);
  const active = completedQuests.includes(quest.synergyFromQuestId);
  return {
    active,
    bonusRwf: active ? quest.synergyBonusRwf : 0,
    sourceTitle: source?.title,
    description: quest.synergyDescription,
  };
}

export type WeatherType = 'sunny' | 'hot' | 'breezy';

export interface LemonadeRoundResult {
  weather: WeatherType;
  demand: number;
  cupsSold: number;
  revenue: number;
  tip: string;
}

export function simulateLemonadeRound(
  cupPrice: 500 | 1000 | 1500,
  cupsAvailable: number,
  weather: WeatherType
): LemonadeRoundResult {
  const baseDemandByPrice: Record<500 | 1000 | 1500, number> = {
    500: 9,
    1000: 6,
    1500: 3,
  };
  const weatherMod: Record<WeatherType, number> = {
    breezy: -1,
    sunny: 1,
    hot: 3,
  };

  const rawDemand = Math.max(1, baseDemandByPrice[cupPrice] + weatherMod[weather]);
  const cupsSold = Math.min(rawDemand, Math.max(0, cupsAvailable));
  const revenue = cupsSold * cupPrice;

  let tip = 'Balanced pricing brought steady neighbors!';
  if (cupsAvailable < rawDemand) {
    tip = 'You sold out fast! Stocking a few extra cups boosts profit.';
  } else if (cupPrice === 1500 && cupsSold <= 3) {
    tip = `At ${formatRwf(1500)} per cup, only a few neighbors bought one.`;
  } else if (cupPrice === 1000 && cupsSold >= 6) {
    tip = `Smart choice! ${formatRwf(1000)} hit the sweet spot between volume and profit.`;
  }

  return {
    weather,
    demand: rawDemand,
    cupsSold,
    revenue,
    tip,
  };
}

export interface MarketEvaluation {
  valid: boolean;
  withinBudget: boolean;
  allNeedsCovered: boolean;
  totalCost: number;
  remaining: number;
  missingNeeds: string[];
  wantsCount: number;
  bonusCoins: number;
  smartBonus: number;
  lessonMastered: boolean;
  feedback: string;
}

export function evaluateMarketCart(
  selectedIds: string[],
  catalog: MarketItem[],
  budgetLimit = 10000
): MarketEvaluation {
  const selectedSet = new Set(selectedIds);
  const selectedItems = catalog.filter((item) => selectedSet.has(item.id));
  const totalCost = selectedItems.reduce((sum, item) => sum + item.price, 0);
  const remaining = budgetLimit - totalCost;
  const withinBudget = totalCost <= budgetLimit;

  const allNeeds = catalog.filter((item) => item.kind === 'need');
  const missingNeeds = allNeeds
    .filter((need) => !selectedSet.has(need.id))
    .map((need) => need.name);
  const allNeedsCovered = missingNeeds.length === 0;
  const wantsCount = selectedItems.filter((item) => item.kind === 'want').length;

  const valid = withinBudget && allNeedsCovered;
  let bonusCoins = 0;
  let smartBonus = 0;
  let lessonMastered = false;
  let feedback = '';

  if (!withinBudget) {
    feedback = `Over budget by ${formatRwf(Math.abs(remaining))}. Remove a Want so your basket stays at or under ${formatRwf(budgetLimit)}.`;
  } else if (!allNeedsCovered) {
    feedback = `You still need: ${missingNeeds.join(', ')}. Pack every Need before checking out!`;
  } else {
    lessonMastered = wantsCount === 0 || remaining >= 1000;
    smartBonus = lessonMastered ? 1500 : 0;
    bonusCoins = 2500 + remaining + smartBonus;
    feedback = lessonMastered
      ? `Lesson mastered! You covered all 3 Needs, resisted costly impulse Wants, kept ${formatRwf(remaining)} unspent, and earned a +${formatRwf(smartBonus)} Smart Shopper Bonus!`
      : `All Needs packed under budget! Skip extra Wants next time to unlock the +${formatRwf(1500)} Smart Shopper Bonus.`;
  }

  return {
    valid,
    withinBudget,
    allNeedsCovered,
    totalCost,
    remaining,
    missingNeeds,
    wantsCount,
    bonusCoins,
    smartBonus,
    lessonMastered,
    feedback,
  };
}

export function evaluateChorePlan(
  selectedIds: string[],
  options: ChoreOption[],
  maxEnergy = 4
): {
  energyUsed: number;
  withinEnergy: boolean;
  totalPay: number;
  smartBonus: number;
  lessonMastered: boolean;
  selectedChores: ChoreOption[];
} {
  const map = new Map(options.map((c) => [c.id, c]));
  const selectedChores = selectedIds
    .map((id) => map.get(id))
    .filter((c): c is ChoreOption => Boolean(c));
  const energyUsed = selectedChores.reduce((sum, c) => sum + c.energyCost, 0);
  const totalPay = selectedChores.reduce((sum, c) => sum + c.pay, 0);
  const lessonMastered = energyUsed <= maxEnergy && totalPay >= 9000;
  const smartBonus = lessonMastered ? 1500 : 0;

  return {
    energyUsed,
    withinEnergy: energyUsed <= maxEnergy,
    totalPay,
    smartBonus,
    lessonMastered,
    selectedChores,
  };
}

export interface SproutWeekOutcome {
  previousBalance: number;
  action: 'plant' | 'treat';
  treatSpent: number;
  growthAdded: number;
  nextBalance: number;
}

export function stepCompoundSproutWeek(
  currentBalance: number,
  action: 'plant' | 'treat',
  matchRate = 0.2,
  treatCost = 2000
): SproutWeekOutcome {
  const safeBalance = Math.max(0, currentBalance);
  if (action === 'treat') {
    const actualSpend = Math.min(safeBalance, treatCost);
    const afterSpend = safeBalance - actualSpend;
    const rawGrowth = Math.round((afterSpend * matchRate) / 100) * 100;
    const growthAdded = afterSpend > 0 ? Math.max(100, rawGrowth) : 0;
    return {
      previousBalance: safeBalance,
      action,
      treatSpent: actualSpend,
      growthAdded,
      nextBalance: afterSpend + growthAdded,
    };
  }

  const rawGrowth = Math.round((safeBalance * matchRate) / 100) * 100;
  const growthAdded = safeBalance > 0 ? Math.max(100, rawGrowth) : 0;
  return {
    previousBalance: safeBalance,
    action,
    treatSpent: 0,
    growthAdded,
    nextBalance: safeBalance + growthAdded,
  };
}

export function evaluateTreehouseRepair(
  selections: Partial<Record<'timber' | 'paint' | 'nails', string>>,
  catalog: RepairSupplierOption[],
  grantBudget = 12500
): {
  completeSelection: boolean;
  allQualityOk: boolean;
  withinBudget: boolean;
  valid: boolean;
  totalCost: number;
  leftover: number;
  smartBonus: number;
  lessonMastered: boolean;
  issues: string[];
} {
  const chosen: RepairSupplierOption[] = [];
  (['timber', 'paint', 'nails'] as const).forEach((mat) => {
    const opt = catalog.find((item) => item.material === mat && item.id === selections[mat]);
    if (opt) chosen.push(opt);
  });

  const completeSelection = chosen.length === 3;
  const totalCost = chosen.reduce((sum, c) => sum + c.price, 0);
  const leftover = grantBudget - totalCost;
  const withinBudget = totalCost <= grantBudget;
  const poorItems = chosen.filter((c) => !c.qualityOk);
  const allQualityOk = poorItems.length === 0;
  const valid = completeSelection && allQualityOk && withinBudget;
  const lessonMastered = valid && leftover >= 3000;
  const smartBonus = lessonMastered ? 2000 : 0;

  const issues: string[] = [];
  if (!completeSelection) {
    issues.push('Choose one option for Timber, Paint, and Nails.');
  }
  poorItems.forEach((item) => {
    issues.push(`${item.label}: ${item.note}`);
  });
  if (!withinBudget) {
    issues.push(`Over the ${formatRwf(grantBudget)} grant by ${formatRwf(Math.abs(leftover))}.`);
  }

  return {
    completeSelection,
    allQualityOk,
    withinBudget,
    valid,
    totalCost,
    leftover,
    smartBonus,
    lessonMastered,
    issues,
  };
}

export function evaluateTransitJourney(
  selections: Record<string, string>,
  legs: TransitLeg[],
  budget = 6000
): {
  allSelected: boolean;
  totalSpent: number;
  remaining: number;
  withinBudget: boolean;
  smartCount: number;
  lessonMastered: boolean;
  smartBonus: number;
  earnedTotal: number;
} {
  let totalSpent = 0;
  let smartCount = 0;
  let selectedCount = 0;

  legs.forEach((leg) => {
    const chosenId = selections[leg.id];
    const opt = leg.options.find((o) => o.id === chosenId);
    if (opt) {
      selectedCount += 1;
      totalSpent += opt.cost;
      if (opt.isSmart) smartCount += 1;
    }
  });

  const allSelected = selectedCount === legs.length;
  const remaining = budget - totalSpent;
  const withinBudget = remaining >= 0;
  const lessonMastered = allSelected && smartCount === legs.length && remaining >= 4000;
  const smartBonus = lessonMastered ? 1500 : 0;
  const baseReward = Math.max(1500, Math.max(0, remaining));

  return {
    allSelected,
    totalSpent,
    remaining,
    withinBudget,
    smartCount,
    lessonMastered,
    smartBonus,
    earnedTotal: baseReward + smartBonus,
  };
}

export function evaluateBakeryRun(
  flourTier: 'bulk' | 'standard' | 'fancy',
  comboPrice: 500 | 1000 | 1500
): {
  supplyCost: number;
  batchesSold: number;
  revenue: number;
  profit: number;
  smartBonus: number;
  lessonMastered: boolean;
  earnedTotal: number;
  feedback: string;
} {
  const costMap = { bulk: 3000, standard: 4000, fancy: 5500 };
  const unitsMap = { bulk: 14, standard: 10, fancy: 10 };
  const demandMap: Record<500 | 1000 | 1500, number> = {
    500: 14,
    1000: 10,
    1500: 5,
  };

  const supplyCost = costMap[flourTier];
  const batchesSold = Math.min(unitsMap[flourTier], demandMap[comboPrice]);
  const revenue = batchesSold * comboPrice;
  const profit = Math.max(2000, revenue - supplyCost);
  const lessonMastered = flourTier === 'bulk' && comboPrice === 1000;
  const smartBonus = lessonMastered ? 1500 : 0;

  let feedback =
    'Try buying Bulk Flour to lower cost per mandazi and charging a fair 1,000 RWF pack price!';
  if (lessonMastered) {
    feedback =
      'Brilliant bakery math! Bulk flour lowered your unit cost and 1,000 RWF packs sold fast for top profit!';
  } else if (flourTier === 'fancy') {
    feedback = 'Fancy wrappers raised your costs without adding extra demand.';
  } else if (comboPrice === 1500) {
    feedback = 'At 1,500 RWF per pack, many school commuters walked past.';
  }

  return {
    supplyCost,
    batchesSold,
    revenue,
    profit,
    smartBonus,
    lessonMastered,
    earnedTotal: profit + smartBonus,
    feedback,
  };
}

export function evaluateRainyDayShield(
  selections: Record<string, string>,
  events: RainyEvent[],
  startingFund = 8000
): {
  allHandled: boolean;
  totalPaid: number;
  feesLost: number;
  remainingFund: number;
  smartCount: number;
  lessonMastered: boolean;
  smartBonus: number;
  earnedTotal: number;
} {
  let totalPaid = 0;
  let feesLost = 0;
  let smartCount = 0;
  let handled = 0;

  events.forEach((evt) => {
    const opt = evt.options.find((o) => o.id === selections[evt.id]);
    if (opt) {
      handled += 1;
      totalPaid += opt.immediateCost + opt.extraFeePenalty;
      feesLost += opt.extraFeePenalty;
      if (opt.isSmart) smartCount += 1;
    }
  });

  const allHandled = handled === events.length;
  const remainingFund = Math.max(0, startingFund - totalPaid);
  const lessonMastered = allHandled && smartCount === events.length;
  const smartBonus = lessonMastered ? 2000 : 0;
  const earnedTotal = Math.max(2000, remainingFund) + smartBonus;

  return {
    allHandled,
    totalPaid,
    feesLost,
    remainingFund,
    smartCount,
    lessonMastered,
    smartBonus,
    earnedTotal,
  };
}

export function evaluateArtisanFair(
  qualityChecked: boolean,
  pricingModel: 'too-cheap' | 'bundle-fair' | 'overpriced'
): {
  buyers: number;
  revenue: number;
  materialCost: number;
  baseProfit: number;
  smartBonus: number;
  lessonMastered: boolean;
  earnedTotal: number;
  feedback: string;
} {
  const materialCost = 2500;
  const revenueByPricing = {
    'too-cheap': qualityChecked ? 4500 : 3000,
    'bundle-fair': qualityChecked ? 8500 : 5000,
    overpriced: qualityChecked ? 4500 : 3000,
  };
  const buyersByPricing = {
    'too-cheap': 9,
    'bundle-fair': 10,
    overpriced: 3,
  };

  const revenue = revenueByPricing[pricingModel];
  const baseProfit = Math.max(2000, revenue - materialCost);
  const lessonMastered = qualityChecked && pricingModel === 'bundle-fair';
  const smartBonus = lessonMastered ? 1500 : 0;

  let feedback = 'Inspect every piece for quality and offer a fair 2-item bundle to earn top rewards.';
  if (lessonMastered) {
    feedback =
      'Visitors loved your high-quality Imigongo craftwork and smart bundle deal—repeat buyers lined up!';
  } else if (!qualityChecked) {
    feedback = 'Skipping quality inspection led to unhappy returns and lower sales.';
  } else if (pricingModel === 'overpriced') {
    feedback = 'Very high prices scared away festival families.';
  }

  return {
    buyers: buyersByPricing[pricingModel],
    revenue,
    materialCost,
    baseProfit,
    smartBonus,
    lessonMastered,
    earnedTotal: baseProfit + smartBonus,
    feedback,
  };
}

export function evaluateUmugandaCircle(
  allocations: Record<string, number>,
  totalFund = 6000
): {
  totalAllocated: number;
  reserveLeft: number;
  fundedAllCauses: boolean;
  sustainableReserve: boolean;
  lessonMastered: boolean;
  smartBonus: number;
  earnedTotal: number;
} {
  const values = Object.values(allocations);
  const totalAllocated = values.reduce((sum, v) => sum + v, 0);
  const reserveLeft = totalFund - totalAllocated;
  const fundedAllCauses = values.length >= 3 && values.every((v) => v >= 1500);
  const sustainableReserve = reserveLeft >= 1500;
  const lessonMastered = fundedAllCauses && sustainableReserve;
  const smartBonus = lessonMastered ? 2000 : 0;
  const baseReward = Math.max(2500, fundedAllCauses ? 5000 : 3000);

  return {
    totalAllocated,
    reserveLeft,
    fundedAllCauses,
    sustainableReserve,
    lessonMastered,
    smartBonus,
    earnedTotal: baseReward + smartBonus,
  };
}

export function projectAllowanceWeeks(
  weeklyAllowance: number,
  savePct: number,
  weeks = 12,
  weeklyBonusRate = 0.05
): { week: number; savedWithoutBonus: number; savedWithBonus: number }[] {
  const weeklyDeposit = (weeklyAllowance * savePct) / 100;
  let plainTotal = 0;
  let bonusTotal = 0;
  const points: { week: number; savedWithoutBonus: number; savedWithBonus: number }[] = [];

  for (let w = 1; w <= weeks; w += 1) {
    plainTotal += weeklyDeposit;
    bonusTotal = (bonusTotal + weeklyDeposit) * (1 + weeklyBonusRate);
    points.push({
      week: w,
      savedWithoutBonus: Math.round(plainTotal),
      savedWithBonus: Math.round(bonusTotal),
    });
  }
  return points;
}

export function computeUnlockedBadges(state: PlayerState): string[] {
  const badges = new Set(state.unlockedBadges);
  if (state.completedQuests.includes('lemonade-stand')) badges.add('first-profit');
  if (state.completedQuests.includes('market-day')) badges.add('needs-first');
  if (state.completedQuests.includes('chore-sprint')) badges.add('hard-worker');
  if (state.completedQuests.includes('compound-sprout')) badges.add('compound-wizard');
  if (state.completedQuests.includes('treehouse-repair')) badges.add('smart-shopper');
  if (state.completedQuests.includes('nyabugogo-bus')) badges.add('transit-planner');
  if (state.completedQuests.includes('remera-bakery')) badges.add('master-baker');
  if (state.completedQuests.includes('kigali-rainy-fund')) badges.add('rainy-shield');
  if (state.completedQuests.includes('inema-art-fair')) badges.add('artisan-pro');
  if (state.completedQuests.includes('umuganda-share-circle')) badges.add('umuganda-leader');
  if (state.goals.some((g) => g.claimed)) badges.add('goal-achiever');
  const quizzes = state.quizHistory ?? [];
  if (quizzes.length >= 1) badges.add('quiz-starter');
  if (quizzes.some((q) => q.accuracyPct >= 80)) badges.add('quiz-scholar');
  return Array.from(badges);
}

export function applyQuestCompletion(
  state: PlayerState,
  questId: QuestId,
  earnedAmount: number,
  customSplit: JarBalances,
  xpReward: number,
  summaryTitle: string,
  lessonMastered = false
): PlayerState {
  const safeEarned = Math.max(0, Math.round(earnedAmount));
  const nextJars: JarBalances = {
    save: state.jars.save + customSplit.save,
    spend: state.jars.spend + customSplit.spend,
    share: state.jars.share + customSplit.share,
  };

  const completedQuests = state.completedQuests.includes(questId)
    ? state.completedQuests
    : [...state.completedQuests, questId];

  const existingMastered = state.masteredQuests ?? [];
  const masteredQuests =
    lessonMastered && !existingMastered.includes(questId)
      ? [...existingMastered, questId]
      : existingMastered;

  const prevBest = state.questBestProfits[questId] ?? 0;
  const questBestProfits = {
    ...state.questBestProfits,
    [questId]: Math.max(prevBest, safeEarned),
  };

  const newEntry: LedgerEntry = {
    id: `quest-${questId}-${Date.now()}`,
    title: summaryTitle,
    category: 'earn',
    amount: safeEarned,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };

  const nextState: PlayerState = {
    ...state,
    jars: nextJars,
    xp: state.xp + xpReward,
    totalQuestsCompletedAllTime: (state.totalQuestsCompletedAllTime ?? 0) + 1,
    completedQuests,
    masteredQuests,
    questBestProfits,
    ledger: [newEntry, ...state.ledger].slice(0, 40),
  };

  return {
    ...nextState,
    unlockedBadges: computeUnlockedBadges(nextState),
  };
}

export function calculateWeeklySaveInterest(saveBalance: number): number {
  if (saveBalance <= 0) return 0;
  const rounded = Math.round((saveBalance * 0.05) / 100) * 100;
  return Math.max(100, rounded);
}

/**
 * Advances the continuous Kigali game loop to the next Week:
 * - Rewards +5% compound interest (minimum 100 RWF if Save > 0) directly into Save Jar
 * - Refreshes the 10 Kigali quests so kids can play continuously
 */
export function advanceToNextWeek(state: PlayerState): PlayerState {
  const nextWeek = (state.weekNumber ?? 1) + 1;
  const interestEarned = calculateWeeklySaveInterest(state.jars.save);

  const entry: LedgerEntry = {
    id: `week-${nextWeek}-${Date.now()}`,
    title: `Week ${nextWeek} Start · Save Jar +5% Interest`,
    category: 'save',
    amount: interestEarned,
    jar: 'save',
    timestamp: `Week ${nextWeek}`,
  };

  return {
    ...state,
    weekNumber: nextWeek,
    completedQuests: [],
    jars: {
      ...state.jars,
      save: state.jars.save + interestEarned,
    },
    xp: state.xp + 25,
    ledger: interestEarned > 0 ? [entry, ...state.ledger].slice(0, 40) : state.ledger,
  };
}

export function contributeToSavingsGoal(
  state: PlayerState,
  goalId: string,
  requestedAmount: number
): PlayerState {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal || goal.claimed || requestedAmount <= 0 || state.jars.save <= 0) {
    return state;
  }

  const remainingNeeded = Math.max(0, goal.targetAmount - goal.savedAmount);
  const actualTransfer = Math.min(requestedAmount, state.jars.save, remainingNeeded);
  if (actualTransfer <= 0) return state;

  const updatedGoals: SavingsGoal[] = state.goals.map((g) =>
    g.id === goalId ? { ...g, savedAmount: g.savedAmount + actualTransfer } : g
  );

  const entry: LedgerEntry = {
    id: `goal-dep-${Date.now()}`,
    title: `Saved toward ${goal.name}`,
    category: 'goal',
    amount: actualTransfer,
    jar: 'save',
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };

  const nextState: PlayerState = {
    ...state,
    jars: {
      ...state.jars,
      save: state.jars.save - actualTransfer,
    },
    goals: updatedGoals,
    xp: state.xp + Math.max(5, Math.round(actualTransfer / 200)),
    ledger: [entry, ...state.ledger].slice(0, 40),
  };

  return {
    ...nextState,
    unlockedBadges: computeUnlockedBadges(nextState),
  };
}

export function claimCompletedGoal(state: PlayerState, goalId: string): PlayerState {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal || goal.claimed || goal.savedAmount < goal.targetAmount) {
    return state;
  }

  const updatedGoals = state.goals.map((g) =>
    g.id === goalId ? { ...g, claimed: true } : g
  );

  const entry: LedgerEntry = {
    id: `goal-claim-${Date.now()}`,
    title: `Reached & Claimed: ${goal.name}`,
    category: 'goal',
    amount: goal.targetAmount,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };

  const nextState: PlayerState = {
    ...state,
    goals: updatedGoals,
    xp: state.xp + 50,
    ledger: [entry, ...state.ledger].slice(0, 40),
  };

  return {
    ...nextState,
    unlockedBadges: computeUnlockedBadges(nextState),
  };
}

export function selectQuizQuestions(
  topic: QuizTopic,
  difficulty: QuizDifficulty | 'mixed',
  limit = 5
): QuizQuestion[] {
  const safeLimit = Math.max(1, Math.min(20, Math.round(limit)));
  const pool = QUIZ_QUESTIONS.filter((q) => {
    const topicMatch = topic === 'all' || q.topic === topic;
    const diffMatch = difficulty === 'mixed' || q.difficulty === difficulty;
    return topicMatch && diffMatch;
  });

  if (pool.length >= safeLimit) {
    return pool.slice(0, safeLimit);
  }

  // Top up from same topic or general pool if strict filter has fewer questions than limit
  const fallback = QUIZ_QUESTIONS.filter(
    (q) => !pool.some((existing) => existing.id === q.id) && (topic === 'all' || q.topic === topic)
  );
  const combined = [...pool, ...fallback];
  if (combined.length >= safeLimit) {
    return combined.slice(0, safeLimit);
  }

  const remaining = QUIZ_QUESTIONS.filter((q) => !combined.some((e) => e.id === q.id));
  return [...combined, ...remaining].slice(0, safeLimit);
}

export function evaluateQuizScore(
  correctCount: number,
  totalQuestions: number
): {
  accuracyPct: number;
  baseRewardRwf: number;
  masteryBonusRwf: number;
  totalRewardRwf: number;
  xpReward: number;
  mastered: boolean;
  congratsHeadline: string;
  congratsMessage: string;
} {
  const safeTotal = Math.max(1, Math.round(totalQuestions));
  const safeCorrect = Math.max(0, Math.min(safeTotal, Math.round(correctCount)));
  const accuracyPct = Math.round((safeCorrect / safeTotal) * 100);
  const baseRewardRwf = safeCorrect * 300;
  const mastered = accuracyPct >= 80;
  const masteryBonusRwf = mastered ? 500 : 0;
  const totalRewardRwf = baseRewardRwf + masteryBonusRwf;
  const xpReward = safeCorrect * 10 + (mastered ? 20 : 5);

  return {
    accuracyPct,
    baseRewardRwf,
    masteryBonusRwf,
    totalRewardRwf,
    xpReward,
    mastered,
    congratsHeadline: mastered
      ? `Congratulations! Quiz Lesson Well Learned (${accuracyPct}%)`
      : `Good Practice! ${safeCorrect} of ${safeTotal} Correct`,
    congratsMessage: mastered
      ? `You scored ${accuracyPct}% and unlocked the +${formatRwf(masteryBonusRwf)} Scholar Mastery Bonus!`
      : `Review Guide Aline’s notes on the missed questions or ask the Chatbot, then try again to reach 80%+ for the Mastery Bonus.`,
  };
}

export function applyQuizCompletion(
  state: PlayerState,
  attempt: QuizAttemptSummary
): PlayerState {
  const split = splitAmountByRatios(attempt.rewardRwf, state.splitRatios);
  const nextJars: JarBalances = {
    save: state.jars.save + split.save,
    spend: state.jars.spend + split.spend,
    share: state.jars.share + split.share,
  };

  const xpGain = attempt.correctCount * 10 + (attempt.accuracyPct >= 80 ? 20 : 5);
  const nextQuizHistory = [attempt, ...(state.quizHistory ?? [])].slice(0, 30);

  const entry: LedgerEntry = {
    id: `quiz-${attempt.id}`,
    title: `Quiz Academy (${attempt.topic.toUpperCase()} · ${attempt.accuracyPct}%)`,
    category: 'earn',
    amount: attempt.rewardRwf,
    timestamp: attempt.timestamp,
  };

  const nextState: PlayerState = {
    ...state,
    jars: nextJars,
    xp: state.xp + xpGain,
    quizHistory: nextQuizHistory,
    ledger: attempt.rewardRwf > 0 ? [entry, ...state.ledger].slice(0, 40) : state.ledger,
  };

  return {
    ...nextState,
    unlockedBadges: computeUnlockedBadges(nextState),
  };
}

