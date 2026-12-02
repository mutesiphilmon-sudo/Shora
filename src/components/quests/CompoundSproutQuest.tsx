import { useState } from 'react';
import { Sparkles, Sprout } from 'lucide-react';
import {
  computeQuestSynergy,
  stepCompoundSproutWeek,
  type SproutWeekOutcome,
} from '../../game/engine';
import { formatRwf, formatRwfSigned } from '../../game/questsData';
import { playCoinSound, playNudgeTone, playSuccessChime } from '../../game/sound';
import type { JarBalances, QuestId, SplitRatios } from '../../game/types';
import { QuestHeaderBar } from '../QuestHeaderBar';
import { QuestSplitReward } from '../QuestSplitReward';

interface CompoundSproutQuestProps {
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

const TOTAL_WEEKS = 4;

export function CompoundSproutQuest({
  soundEnabled,
  defaultRatios,
  completedQuests,
  onBack,
  onNavigateQuest,
  onComplete,
}: CompoundSproutQuestProps) {
  const [balance, setBalance] = useState(5000);
  const [history, setHistory] = useState<SproutWeekOutcome[]>([]);
  const [phase, setPhase] = useState<'playing' | 'reward'>('playing');

  const currentWeek = history.length + 1;
  const maxReference = 12000;
  const sproutScale = Math.min(1, balance / maxReference);

  const chooseAction = (action: 'plant' | 'treat') => {
    const outcome = stepCompoundSproutWeek(balance, action, 0.2, 2000);
    setBalance(outcome.nextBalance);
    setHistory((prev) => [...prev, outcome]);

    if (action === 'plant') {
      playCoinSound(soundEnabled);
    } else {
      playNudgeTone(soundEnabled);
    }

    if (history.length + 1 >= TOTAL_WEEKS) {
      playSuccessChime(soundEnabled);
      setPhase('reward');
    }
  };

  const plantedAllWeeks = history.length === TOTAL_WEEKS && history.every((h) => h.action === 'plant');
  const smartBonus = plantedAllWeeks ? 2000 : 0;
  const synergy = computeQuestSynergy('compound-sprout', completedQuests);
  const baseHarvest = Math.max(2000, balance);
  const totalEarned = baseHarvest + smartBonus;
  const xpReward = plantedAllWeeks ? 70 : 50;

  return (
    <div className="space-y-6">
      <QuestHeaderBar
        questId="compound-sprout"
        completedQuests={completedQuests}
        onBack={onBack}
        onNavigateQuest={onNavigateQuest}
      />

      {phase === 'reward' ? (
        <QuestSplitReward
          questId="compound-sprout"
          questTitle="The Agaseke Patience Sprout"
          earnedAmount={totalEarned}
          smartBonus={smartBonus}
          synergyBonus={synergy.bonusRwf}
          xpReward={xpReward}
          lessonMastered={plantedAllWeeks}
          congratsHeadline="Patience & Compounding Champion!"
          congratsMessage={`Leaving all 5,000 RWF planted for 4 straight weeks grew it into ${formatRwf(balance)} and unlocked a +2,000 RWF Shora Patience Bonus!`}
          coachTip="Skip quick snack treats for all 4 weeks so your full principal earns +20% compound matches and unlocks the +2,000 RWF Patience Bonus!"
          defaultRatios={defaultRatios}
          summaryText={`Your 5,000 RWF seed finished Week 4 at ${formatRwf(balance)}! Leaving money planted earned bigger +20% Shora Community Bank bonuses each week.`}
          onConfirm={(split, continueNext, jumpTo) =>
            onComplete(
              totalEarned + synergy.bonusRwf,
              split,
              'Agaseke Patience Sprout 4-Week Compound Harvest',
              continueNext,
              plantedAllWeeks,
              xpReward,
              jumpTo
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 bg-white border border-[#E5E2D9] rounded-2xl p-6 flex flex-col items-center justify-between text-center">
            <div>
              <p className="text-xs font-semibold text-emerald-800 mb-1">
                Week {currentWeek} of {TOTAL_WEEKS}
              </p>
              <h2 className="font-display text-2xl font-bold text-[#14231A]">
                Sprout Jar Balance
              </h2>
              <p className="font-mono text-3xl sm:text-4xl font-bold text-emerald-800 mt-2 tabular-nums">
                {formatRwf(balance)}
              </p>
            </div>

            <svg
              viewBox="0 0 200 200"
              className="w-52 h-52 my-4"
              role="img"
              aria-label={`Sprout jar holding ${formatRwf(balance)}`}
            >
              <rect
                x="48"
                y="48"
                width="104"
                height="126"
                rx="18"
                fill="#FAF9F5"
                stroke="#2E4A39"
                strokeWidth="3.5"
              />
              <rect x="60" y="34" width="80" height="14" rx="5" fill="#D4A373" stroke="#2E4A39" strokeWidth="3" />
              <rect
                x="52"
                y={170 - Math.round(92 * sproutScale)}
                width="96"
                height={Math.round(92 * sproutScale)}
                rx="12"
                fill="#FDE68A"
                className="transition-all duration-300"
              />
              <path
                d={`M100 165 V${115 - Math.round(52 * sproutScale)}`}
                stroke="#059669"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <ellipse
                cx="86"
                cy={115 - Math.round(45 * sproutScale)}
                rx="14"
                ry="8"
                transform={`rotate(-25 86 ${115 - Math.round(45 * sproutScale)})`}
                fill="#10B981"
                stroke="#065F46"
                strokeWidth="2"
              />
              <ellipse
                cx="114"
                cy={110 - Math.round(45 * sproutScale)}
                rx="14"
                ry="8"
                transform={`rotate(25 114 ${110 - Math.round(45 * sproutScale)})`}
                fill="#10B981"
                stroke="#065F46"
                strokeWidth="2"
              />
            </svg>

            <p className="text-xs text-[#526057]">
              Shora Community Bank adds <strong>+20%</strong> every week to whatever stays inside
              your jar!
            </p>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#E5E2D9] rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-6">
            <div>
              <h3 className="font-display text-xl font-bold text-[#14231A] mb-1">
                Week {currentWeek} Choice: Spend Now or Let It Grow?
              </h3>
              <p className="text-sm text-[#4A5B51]">
                A passing snack cart offers a 2,000 RWF treat today. Choose what happens to your{' '}
                {formatRwf(balance)}:
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => chooseAction('plant')}
                className="p-5 rounded-xl border-2 border-emerald-700 bg-emerald-50/70 hover:bg-emerald-100/70 text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2 font-semibold text-emerald-900 mb-2">
                  <Sprout className="w-5 h-5" aria-hidden="true" />
                  <span>Keep It Planted</span>
                </div>
                <p className="text-sm text-[#36473D] mb-3">
                  Wait patiently this week and earn the full +20% Shora Bank match.
                </p>
                <span className="font-mono text-sm font-bold text-emerald-800 tabular-nums">
                  Projected Next: {formatRwf(stepCompoundSproutWeek(balance, 'plant', 0.2, 2000).nextBalance)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => chooseAction('treat')}
                className="p-5 rounded-xl border border-[#D4D0C4] bg-[#FAF9F5] hover:bg-[#F1EEE5] text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2 font-semibold text-amber-900 mb-2">
                  <Sparkles className="w-5 h-5" aria-hidden="true" />
                  <span>Buy 2,000 RWF Quick Treat</span>
                </div>
                <p className="text-sm text-[#4A5B51] mb-3">
                  Spend 2,000 RWF right now, leaving less principal to grow this week.
                </p>
                <span className="font-mono text-sm font-bold text-[#3C4A41] tabular-nums">
                  Projected Next: {formatRwf(stepCompoundSproutWeek(balance, 'treat', 0.2, 2000).nextBalance)}
                </span>
              </button>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#EFECE4]">
              <h4 className="text-xs font-semibold text-[#526057]">Weekly Growth Log</h4>
              {history.length === 0 ? (
                <p className="text-xs text-[#6B7970]">
                  Make your Week 1 decision above to start growing your seed money.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {history.map((item, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between text-xs bg-[#FAF9F5] px-3 py-2 rounded-lg tabular-nums"
                    >
                      <span className="text-[#1C241E]">
                        Week {i + 1}:{' '}
                        {item.action === 'plant'
                          ? `Planted all ${formatRwf(item.previousBalance)}`
                          : `Spent ${formatRwf(item.treatSpent)} treat`}
                      </span>
                      <span className="font-mono font-bold text-emerald-800">
                        {formatRwfSigned(item.growthAdded)} match → {formatRwf(item.nextBalance)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
