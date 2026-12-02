import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceToNextWeek,
  applyQuestCompletion,
  applyQuizCompletion,
  calculateLevelInfo,
  calculateWeeklySaveInterest,
  claimCompletedGoal,
  computeQuestSynergy,
  contributeToSavingsGoal,
  createInitialPlayerState,
  evaluateArtisanFair,
  evaluateBakeryRun,
  evaluateChorePlan,
  evaluateMarketCart,
  evaluateQuizScore,
  evaluateRainyDayShield,
  evaluateTransitJourney,
  evaluateTreehouseRepair,
  evaluateUmugandaCircle,
  getTotalCoins,
  projectAllowanceWeeks,
  selectQuizQuestions,
  simulateLemonadeRound,
  splitAmountByRatios,
  stepCompoundSproutWeek,
} from './engine';
import {
  CHORE_OPTIONS,
  MARKET_ITEMS,
  RAINY_EVENTS,
  REPAIR_SUPPLIERS,
  TRANSIT_LEGS,
} from './questsData';

test('splitAmountByRatios preserves exact RWF sum in 100 RWF increments without rounding drift', () => {
  const split = splitAmountByRatios(8500, { save: 50, spend: 35, share: 15 });
  assert.equal(split.save + split.spend + split.share, 8500);
  assert.equal(split.save % 100, 0);
  assert.equal(split.spend % 100, 0);
  assert.equal(split.share % 100, 0);
});

test('simulateLemonadeRound caps cups sold and computes RWF revenue', () => {
  const soldOut = simulateLemonadeRound(1000, 4, 'hot');
  assert.equal(soldOut.cupsSold, 4);
  assert.equal(soldOut.revenue, 4000);

  const normal = simulateLemonadeRound(1000, 20, 'sunny');
  assert.equal(normal.demand, 7);
  assert.equal(normal.cupsSold, 7);
  assert.equal(normal.revenue, 7000);
});

test('evaluateMarketCart enforces 10,000 RWF budget, Needs first, and smart shopper bonus', () => {
  const missingNeed = evaluateMarketCart(['apples-bread', 'school-notebook', 'comic-book'], MARKET_ITEMS, 10000);
  assert.equal(missingNeed.valid, false);
  assert.equal(missingNeed.allNeedsCovered, false);

  const overBudget = evaluateMarketCart(
    ['apples-bread', 'school-notebook', 'warm-socks', 'mega-candy'],
    MARKET_ITEMS,
    10000
  );
  assert.equal(overBudget.valid, false);
  assert.equal(overBudget.withinBudget, false);

  const smartCart = evaluateMarketCart(
    ['apples-bread', 'school-notebook', 'warm-socks'],
    MARKET_ITEMS,
    10000
  );
  assert.equal(smartCart.valid, true);
  assert.equal(smartCart.totalCost, 7500);
  assert.equal(smartCart.remaining, 2500);
  assert.equal(smartCart.lessonMastered, true);
  assert.equal(smartCart.smartBonus, 1500);
  assert.equal(smartCart.bonusCoins, 6500);
});

test('evaluateChorePlan enforces 4 energy hearts and awards smart efficiency bonus at >= 9,000 RWF', () => {
  const plan = evaluateChorePlan(['walk-dog', 'water-garden', 'bake-cookies'], CHORE_OPTIONS, 4);
  assert.equal(plan.energyUsed, 4);
  assert.equal(plan.withinEnergy, true);
  assert.equal(plan.totalPay, 9000);
  assert.equal(plan.lessonMastered, true);
  assert.equal(plan.smartBonus, 1500);

  const tooTired = evaluateChorePlan(['bake-cookies', 'wash-bike', 'walk-dog'], CHORE_OPTIONS, 4);
  assert.equal(tooTired.withinEnergy, false);
});

test('stepCompoundSproutWeek compounds planted RWF savings faster than spending treats', () => {
  const w1Plant = stepCompoundSproutWeek(5000, 'plant', 0.2, 2000);
  assert.equal(w1Plant.growthAdded, 1000);
  assert.equal(w1Plant.nextBalance, 6000);

  const w1Treat = stepCompoundSproutWeek(5000, 'treat', 0.2, 2000);
  assert.equal(w1Treat.nextBalance, 3600);
});

test('evaluateTreehouseRepair catches poor materials and awards smart builder bonus', () => {
  const poor = evaluateTreehouseRepair(
    { timber: 'timber-scrap', paint: 'paint-weather', nails: 'nails-box' },
    REPAIR_SUPPLIERS,
    12500
  );
  assert.equal(poor.valid, false);

  const smart = evaluateTreehouseRepair(
    { timber: 'timber-bundle', paint: 'paint-weather', nails: 'nails-box' },
    REPAIR_SUPPLIERS,
    12500
  );
  assert.equal(smart.valid, true);
  assert.equal(smart.totalCost, 9500);
  assert.equal(smart.leftover, 3000);
  assert.equal(smart.lessonMastered, true);
  assert.equal(smart.smartBonus, 2000);
});

test('new quests 6-10 award smart-choice bonuses when better options are selected', () => {
  const transitSmart = evaluateTransitJourney(
    { 'leg-kimironko': 'bus-tapgo', 'leg-downtown': 'bus-transfer', 'leg-remera': 'bus-and-walk' },
    TRANSIT_LEGS,
    6000
  );
  assert.equal(transitSmart.totalSpent, 1500);
  assert.equal(transitSmart.lessonMastered, true);
  assert.equal(transitSmart.smartBonus, 1500);
  assert.equal(transitSmart.earnedTotal, 6000);

  const bakerySmart = evaluateBakeryRun('bulk', 1000);
  assert.equal(bakerySmart.profit, 7000);
  assert.equal(bakerySmart.lessonMastered, true);
  assert.equal(bakerySmart.smartBonus, 1500);

  const rainySmart = evaluateRainyDayShield(
    { 'event-tire': 'tire-emergency', 'event-raincoat': 'coat-tailor', 'event-notebook': 'folder-cover' },
    RAINY_EVENTS,
    8000
  );
  assert.equal(rainySmart.feesLost, 0);
  assert.equal(rainySmart.lessonMastered, true);
  assert.equal(rainySmart.smartBonus, 2000);

  const artisanSmart = evaluateArtisanFair(true, 'bundle-fair');
  assert.equal(artisanSmart.lessonMastered, true);
  assert.equal(artisanSmart.smartBonus, 1500);

  const umugandaSmart = evaluateUmugandaCircle(
    { 'jacaranda-trees': 1500, 'solar-lamps': 1500, 'water-filter': 1500 },
    6000
  );
  assert.equal(umugandaSmart.reserveLeft, 1500);
  assert.equal(umugandaSmart.lessonMastered, true);
  assert.equal(umugandaSmart.smartBonus, 2000);
});

test('computeQuestSynergy activates bonus when linked quest is completed', () => {
  const inactive = computeQuestSynergy('remera-bakery', []);
  assert.equal(inactive.active, false);
  assert.equal(inactive.bonusRwf, 0);

  const active = computeQuestSynergy('remera-bakery', ['lemonade-stand']);
  assert.equal(active.active, true);
  assert.equal(active.bonusRwf, 1500);
});

test('quest completion, savings goal contribution, and goal claim update RWF jars and badges', () => {
  let state = createInitialPlayerState('Keza');
  assert.equal(getTotalCoins(state.jars), 11000);

  state = applyQuestCompletion(
    state,
    'lemonade-stand',
    6000,
    { save: 3000, spend: 2400, share: 600 },
    65,
    'Kimihurura Juice Stand Profit',
    true
  );

  assert.equal(state.jars.save, 8000);
  assert.equal(state.jars.spend, 6400);
  assert.equal(state.jars.share, 2600);
  assert.ok(state.unlockedBadges.includes('first-profit'));
  assert.ok(state.masteredQuests.includes('lemonade-stand'));

  state = contributeToSavingsGoal(state, 'goal-art-kit', 6000);
  const artGoal = state.goals.find((g) => g.id === 'goal-art-kit');
  assert.equal(artGoal?.savedAmount, 9000);
  assert.equal(state.jars.save, 2000);

  state = claimCompletedGoal(state, 'goal-art-kit');
  assert.ok(state.unlockedBadges.includes('goal-achiever'));
  assert.ok(calculateLevelInfo(state.xp).level >= 2);
});

test('projectAllowanceWeeks models compounding interest above flat saving in RWF', () => {
  const proj = projectAllowanceWeeks(5000, 50, 12, 0.05);
  assert.equal(proj.length, 12);
  assert.equal(proj[11].savedWithoutBonus, 30000);
  assert.ok(proj[11].savedWithBonus > 30000);
});

test('advanceToNextWeek grants +5% Save Jar interest in RWF and refreshes weekly quests', () => {
  let state = createInitialPlayerState('Keza');
  assert.equal(calculateWeeklySaveInterest(5000), 300); // 5% = 250 -> rounded to nearest 100 = 300
  state = applyQuestCompletion(
    state,
    'lemonade-stand',
    5000,
    { save: 5000, spend: 0, share: 0 },
    45,
    'Kimihurura Juice Stand',
    true
  );
  assert.equal(state.jars.save, 10000);

  state = advanceToNextWeek(state);
  assert.equal(state.weekNumber, 2);
  assert.equal(state.completedQuests.length, 0);
  assert.equal(state.totalQuestsCompletedAllTime, 1);
  assert.equal(state.jars.save, 10500); // 10,000 + 5% = 10,500 RWF
});

test('selectQuizQuestions, evaluateQuizScore, and applyQuizCompletion award RWF and quiz badges', () => {
  const earnQuestions = selectQuizQuestions('earn', 'mixed', 5);
  assert.equal(earnQuestions.length, 5);
  assert.ok(earnQuestions.every((q) => q.topic === 'earn'));

  const starterBudget = selectQuizQuestions('budget', 'starter', 5);
  assert.equal(starterBudget.length, 5);

  const highScore = evaluateQuizScore(4, 5);
  assert.equal(highScore.accuracyPct, 80);
  assert.equal(highScore.mastered, true);
  assert.equal(highScore.masteryBonusRwf, 500);
  assert.equal(highScore.totalRewardRwf, 1700);
  assert.ok(highScore.congratsHeadline.includes('Congratulations!'));

  let state = createInitialPlayerState('Keza');
  state = applyQuizCompletion(state, {
    id: 'qa_test_1',
    topic: 'earn',
    difficulty: 'starter',
    correctCount: 4,
    totalQuestions: 5,
    accuracyPct: 80,
    rewardRwf: 1700,
    timestamp: '10:00 AM',
  });

  assert.equal(getTotalCoins(state.jars), 11000 + 1700);
  assert.equal(state.quizHistory?.length, 1);
  assert.ok(state.unlockedBadges.includes('quiz-starter'));
  assert.ok(state.unlockedBadges.includes('quiz-scholar'));
});

