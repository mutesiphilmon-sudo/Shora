import { useState } from 'react';
import { CheckCircle2, Heart, Zap } from 'lucide-react';
import { computeQuestSynergy, evaluateChorePlan } from '../../game/engine';
import { CHORE_OPTIONS, formatRwf, formatRwfSigned } from '../../game/questsData';
import { playCoinSound, playNudgeTone, playSuccessChime } from '../../game/sound';
import type { JarBalances, QuestId, SplitRatios } from '../../game/types';
import { QuestHeaderBar } from '../QuestHeaderBar';
import { QuestSplitReward } from '../QuestSplitReward';

interface ChoreSprintQuestProps {
  soundEnabled: boolean;
  defaultRatios: SplitRatios;
  completedQuests: QuestId[];
  onBack: () => void;
  onNavigateQuest: (id: QuestId) => void;
  onComplete: (
    earned: number,
    split: JarBalances,
    summary: string,
    continueNext?: boolean,
    lessonMastered?: boolean,
    xpReward?: number,
    jumpToQuestId?: QuestId
  ) => void;
}

const MAX_ENERGY = 4;

export function ChoreSprintQuest({
  soundEnabled,
  defaultRatios,
  completedQuests,
  onBack,
  onNavigateQuest,
  onComplete,
}: ChoreSprintQuestProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [phase, setPhase] = useState<'plan' | 'work' | 'reward'>('plan');
  const [choreProgress, setChoreProgress] = useState<Record<string, number>>({});

  const plan = evaluateChorePlan(selectedIds, CHORE_OPTIONS, MAX_ENERGY);
  const synergy = computeQuestSynergy('chore-sprint', completedQuests);
  const earnedWithBonus = plan.totalPay + plan.smartBonus;
  const xpReward = plan.lessonMastered ? 65 : 45;

  const toggleChore = (id: string, energyCost: number) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        playNudgeTone(soundEnabled);
        return prev.filter((c) => c !== id);
      }
      if (plan.energyUsed + energyCost > MAX_ENERGY) {
        playNudgeTone(soundEnabled);
        return prev;
      }
      playCoinSound(soundEnabled);
      return [...prev, id];
    });
  };

  const beginChores = () => {
    if (plan.selectedChores.length === 0) return;
    const initial: Record<string, number> = {};
    plan.selectedChores.forEach((c) => {
      initial[c.id] = 0;
    });
    setChoreProgress(initial);
    setPhase('work');
    playCoinSound(soundEnabled);
  };

  const doChoreStep = (choreId: string, stepsRequired: number) => {
    setChoreProgress((prev) => {
      const current = prev[choreId] ?? 0;
      if (current >= stepsRequired) return prev;
      const updated = { ...prev, [choreId]: current + 1 };
      playCoinSound(soundEnabled);

      const allDone = plan.selectedChores.every(
        (c) => (updated[c.id] ?? 0) >= c.stepsRequired
      );
      if (allDone) {
        playSuccessChime(soundEnabled);
        setTimeout(() => setPhase('reward'), 220);
      }
      return updated;
    });
  };

  return (
    <div className="space-y-6">
      <QuestHeaderBar
        questId="chore-sprint"
        completedQuests={completedQuests}
        onBack={onBack}
        onNavigateQuest={onNavigateQuest}
      />

      {phase === 'reward' ? (
        <QuestSplitReward
          questId="chore-sprint"
          questTitle="Kigali Neighbor Chore Sprint"
          earnedAmount={earnedWithBonus}
          smartBonus={plan.smartBonus}
          synergyBonus={synergy.bonusRwf}
          xpReward={xpReward}
          lessonMastered={plan.lessonMastered}
          congratsHeadline="Top Effort-to-Pay Planner!"
          congratsMessage={`You picked high-value chores earning ${formatRwf(plan.totalPay)} with just 4 Energy Hearts and won a +1,500 RWF Efficiency Bonus!`}
          coachTip="Aim for 9,000+ RWF across your 4 Energy Hearts by picking the highest RWF-per-heart chores to win the +1,500 RWF Efficiency Bonus!"
          defaultRatios={defaultRatios}
          summaryText={`You completed ${plan.selectedChores.length} Saturday chores across Kigali using ${plan.energyUsed} of ${MAX_ENERGY} Energy Hearts and earned ${formatRwf(plan.totalPay)} in wages!`}
          onConfirm={(split, continueNext, jumpTo) =>
            onComplete(
              earnedWithBonus + synergy.bonusRwf,
              split,
              'Kigali Neighbor Chore Sprint Wages',
              continueNext,
              plan.lessonMastered,
              xpReward,
              jumpTo
            )
          }
        />
      ) : (
        <div className="bg-white border border-[#E5E2D9] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#EFECE4]">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#14231A]">
                Kigali Neighbor Chore Sprint
              </h2>
              <p className="text-sm text-[#4A5B51] mt-1">
                {phase === 'plan'
                  ? 'You have 4 Energy Hearts for the weekend. Compare RWF per heart and hit 9,000+ RWF for a Smart-Choice Bonus!'
                  : 'Tap each chore button to finish the job and collect your earned RWF!'}
              </p>
            </div>

            <div className="flex items-center gap-4 bg-[#FAF9F5] border border-[#E5E2D9] rounded-xl px-4 py-2.5 tabular-nums">
              <div className="flex items-center gap-1.5" aria-label={`Energy used ${plan.energyUsed} of ${MAX_ENERGY}`}>
                {Array.from({ length: MAX_ENERGY }).map((_, idx) => (
                  <Heart
                    key={idx}
                    className={`w-4 h-4 ${
                      idx < plan.energyUsed
                        ? 'text-rose-600 fill-rose-600'
                        : 'text-[#CFCAC0]'
                    }`}
                    aria-hidden="true"
                  />
                ))}
                <span className="text-xs font-semibold text-[#3C4A41] ml-1">
                  {plan.energyUsed}/{MAX_ENERGY} Energy
                </span>
              </div>
              <span className="text-[#D4D0C4]" aria-hidden="true">|</span>
              <span className="font-mono font-bold text-emerald-800 text-sm">
                Pay: {formatRwf(plan.totalPay)}
              </span>
            </div>
          </div>

          {phase === 'plan' ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {CHORE_OPTIONS.map((chore) => {
                  const selected = selectedIds.includes(chore.id);
                  const disabled = !selected && plan.energyUsed + chore.energyCost > MAX_ENERGY;
                  const payPerHeart = Math.round(chore.pay / chore.energyCost);

                  return (
                    <button
                      key={chore.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => toggleChore(chore.id, chore.energyCost)}
                      className={`p-4 rounded-xl border text-left transition-colors flex items-center justify-between gap-4 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                        selected
                          ? 'border-emerald-700 bg-emerald-50/70'
                          : 'border-[#E2DFD5] bg-[#FAF9F5] hover:bg-[#F1EEE5]'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-semibold text-[#526057] tabular-nums mb-1">
                          {chore.energyCost} Energy Heart{chore.energyCost > 1 ? 's' : ''} ·{' '}
                          {formatRwf(payPerHeart)}/heart
                        </p>
                        <h3 className="font-semibold text-base text-[#14231A]">{chore.title}</h3>
                        <p className="text-xs text-[#526057] mt-0.5">{chore.tip}</p>
                      </div>
                      <span className="font-mono text-base font-bold text-amber-800 shrink-0 tabular-nums">
                        {formatRwfSigned(chore.pay)}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <span className="text-xs text-[#526057]">
                  Tip: A 2,500 RWF job for 1 heart earns more per heart than a 1,500 RWF job for 1 heart.
                </span>
                <button
                  type="button"
                  disabled={plan.selectedChores.length === 0}
                  onClick={beginChores}
                  className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 text-white font-semibold transition-colors cursor-pointer"
                >
                  <Zap className="w-4 h-4" aria-hidden="true" />
                  <span>Start Selected Chores</span>
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              {plan.selectedChores.map((chore) => {
                const doneSteps = choreProgress[chore.id] ?? 0;
                const finished = doneSteps >= chore.stepsRequired;
                const pct = Math.round((doneSteps / chore.stepsRequired) * 100);

                return (
                  <div
                    key={chore.id}
                    className="rounded-xl border border-[#E5E2D9] bg-[#FAF9F5] p-4 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="flex-1 min-w-[220px]">
                      <div className="flex items-center justify-between text-sm font-semibold mb-2">
                        <span className="text-[#14231A]">{chore.title}</span>
                        <span className="font-mono text-emerald-800 tabular-nums">
                          {doneSteps}/{chore.stepsRequired} steps · {formatRwfSigned(chore.pay)}
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[#E5E2D9] overflow-hidden">
                        <div
                          className="h-full bg-emerald-600 transition-all duration-150"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={finished}
                      onClick={() => doChoreStep(chore.id, chore.stepsRequired)}
                      className={`min-h-[44px] px-5 py-2 rounded-xl font-semibold text-sm transition-colors shrink-0 cursor-pointer ${
                        finished
                          ? 'bg-emerald-100 text-emerald-900 cursor-default'
                          : 'bg-amber-600 hover:bg-amber-700 text-white'
                      }`}
                    >
                      {finished ? (
                        <span className="inline-flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          Done
                        </span>
                      ) : (
                        'Work Step (+1)'
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
