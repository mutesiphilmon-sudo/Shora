import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { computeQuestSynergy, evaluateRainyDayShield } from '../../game/engine';
import { RAINY_EVENTS, formatRwf } from '../../game/questsData';
import { playCoinSound, playNudgeTone, playSuccessChime } from '../../game/sound';
import type { JarBalances, QuestId, SplitRatios } from '../../game/types';
import { QuestHeaderBar } from '../QuestHeaderBar';
import { QuestSplitReward } from '../QuestSplitReward';

interface RainyDayShieldQuestProps {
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

const STARTING_FUND = 8000;

export function RainyDayShieldQuest({
  soundEnabled,
  defaultRatios,
  completedQuests,
  onBack,
  onNavigateQuest,
  onComplete,
}: RainyDayShieldQuestProps) {
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);

  const evalResult = evaluateRainyDayShield(selections, RAINY_EVENTS, STARTING_FUND);
  const synergy = computeQuestSynergy('kigali-rainy-fund', completedQuests);
  const xpReward = evalResult.lessonMastered ? 70 : 45;

  const pickDecision = (eventId: string, optionId: string, isSmart: boolean) => {
    setSelections((prev) => ({ ...prev, [eventId]: optionId }));
    if (isSmart) {
      playCoinSound(soundEnabled);
    } else {
      playNudgeTone(soundEnabled);
    }
  };

  const handleFinish = () => {
    if (!evalResult.allHandled) return;
    playSuccessChime(soundEnabled);
    setDone(true);
  };

  return (
    <div className="space-y-6">
      <QuestHeaderBar
        questId="kigali-rainy-fund"
        completedQuests={completedQuests}
        onBack={onBack}
        onNavigateQuest={onNavigateQuest}
      />

      {done ? (
        <QuestSplitReward
          questId="kigali-rainy-fund"
          questTitle="Kigali Rainy-Day Emergency Shield"
          earnedAmount={evalResult.earnedTotal}
          smartBonus={evalResult.smartBonus}
          synergyBonus={synergy.bonusRwf}
          xpReward={xpReward}
          lessonMastered={evalResult.lessonMastered}
          congratsHeadline="Debt-Free Emergency Guardian!"
          congratsMessage={`You repaired everything calmly out of your ${formatRwf(STARTING_FUND)} Rainy-Day Shield with ZERO borrowing fees, keeping ${formatRwf(evalResult.remainingFund)} + a +2,000 RWF Guardian Bonus!`}
          coachTip="Handle all 3 rainy surprises using affordable repairs from your savings rather than high-fee lenders or delaying fixes!"
          defaultRatios={defaultRatios}
          summaryText={`You paid ${formatRwf(evalResult.totalPaid)} total across 3 surprises (lender/delay fees: ${formatRwf(evalResult.feesLost)}) and preserved ${formatRwf(evalResult.remainingFund)}!`}
          onConfirm={(split, continueNext, jumpTo) =>
            onComplete(
              evalResult.earnedTotal + synergy.bonusRwf,
              split,
              'Kigali Rainy-Day Emergency Shield Protection',
              continueNext,
              evalResult.lessonMastered,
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
                Kigali Rainy-Day Emergency Shield
              </h2>
              <p className="text-sm text-[#4A5B51] mt-1">
                Start with {formatRwf(STARTING_FUND)} in your Emergency Reserve. Pick smart repairs
                and dodge costly lender fees!
              </p>
            </div>
            <div className="bg-[#FAF9F5] border border-[#E5E2D9] rounded-xl px-4 py-2.5 text-sm tabular-nums">
              <span className="text-[#526057] mr-2">Shield Remaining:</span>
              <span className="font-mono font-bold text-emerald-800">
                {formatRwf(evalResult.remainingFund)}
              </span>
            </div>
          </div>

          <div className="space-y-5">
            {RAINY_EVENTS.map((evt) => (
              <div
                key={evt.id}
                className="rounded-xl border border-[#E5E2D9] bg-[#FAF9F5] p-5 space-y-3"
              >
                <div>
                  <h3 className="font-semibold text-base text-[#14231A]">{evt.title}</h3>
                  <p className="text-xs text-[#526057]">{evt.description}</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {evt.options.map((opt) => {
                    const active = selections[evt.id] === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => pickDecision(evt.id, opt.id, opt.isSmart)}
                        className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-emerald-700 bg-emerald-50'
                            : 'border-[#DCD7C9] bg-white hover:bg-[#F3F0E7]'
                        }`}
                      >
                        <p className="font-semibold text-sm text-[#14231A]">{opt.label}</p>
                        <p className="text-xs text-[#526057] mt-1">{opt.outcomeNote}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-2 border-t border-[#EFECE4]">
            <button
              type="button"
              disabled={!evalResult.allHandled}
              onClick={handleFinish}
              className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 text-white font-semibold transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Resolve Emergencies &amp; Collect Shield Bonus</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
