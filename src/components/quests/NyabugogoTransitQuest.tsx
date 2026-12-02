import { useState } from 'react';
import { Bus, CheckCircle2 } from 'lucide-react';
import { computeQuestSynergy, evaluateTransitJourney } from '../../game/engine';
import { ASSET_PATHS, TRANSIT_LEGS, formatRwf } from '../../game/questsData';
import { playCoinSound, playNudgeTone, playSuccessChime } from '../../game/sound';
import type { JarBalances, QuestId, SplitRatios } from '../../game/types';
import { IllustratedAsset } from '../IllustratedAsset';
import { QuestHeaderBar } from '../QuestHeaderBar';
import { QuestSplitReward } from '../QuestSplitReward';

interface NyabugogoTransitQuestProps {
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

const TRAVEL_BUDGET = 6000;

export function NyabugogoTransitQuest({
  soundEnabled,
  defaultRatios,
  completedQuests,
  onBack,
  onNavigateQuest,
  onComplete,
}: NyabugogoTransitQuestProps) {
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);

  const evalResult = evaluateTransitJourney(selections, TRANSIT_LEGS, TRAVEL_BUDGET);
  const synergy = computeQuestSynergy('nyabugogo-bus', completedQuests);
  const xpReward = evalResult.lessonMastered ? 65 : 45;

  const chooseOption = (legId: string, optionId: string, isSmart: boolean) => {
    setSelections((prev) => ({ ...prev, [legId]: optionId }));
    if (isSmart) {
      playCoinSound(soundEnabled);
    } else {
      playNudgeTone(soundEnabled);
    }
  };

  const handleFinish = () => {
    if (!evalResult.allSelected) return;
    playSuccessChime(soundEnabled);
    setDone(true);
  };

  return (
    <div className="space-y-6">
      <QuestHeaderBar
        questId="nyabugogo-bus"
        completedQuests={completedQuests}
        onBack={onBack}
        onNavigateQuest={onNavigateQuest}
      />

      {done ? (
        <QuestSplitReward
          questId="nyabugogo-bus"
          questTitle="Nyabugogo Smart Transit Challenge"
          earnedAmount={evalResult.earnedTotal}
          smartBonus={evalResult.smartBonus}
          synergyBonus={synergy.bonusRwf}
          xpReward={xpReward}
          lessonMastered={evalResult.lessonMastered}
          congratsHeadline="Tap&Go Transit Master!"
          congratsMessage={`By choosing smart public buses across all 3 Kigali routes, you spent just ${formatRwf(evalResult.totalSpent)} and kept ${formatRwf(evalResult.remaining)} unspent + won a +1,500 RWF Transit Bonus!`}
          coachTip="Choose Tap&Go public buses on all 3 stops so you keep 4,500 RWF of your 6,000 RWF budget and earn the +1,500 RWF Transit Bonus!"
          defaultRatios={defaultRatios}
          summaryText={`You completed 3 Kigali errands spending ${formatRwf(evalResult.totalSpent)} out of ${formatRwf(TRAVEL_BUDGET)}. Unspent transit money boosts your Kimironko Market & Kiosk Repair quests!`}
          onConfirm={(split, continueNext, jumpTo) =>
            onComplete(
              evalResult.earnedTotal + synergy.bonusRwf,
              split,
              'Nyabugogo Tap&Go Smart Transit Savings',
              continueNext,
              evalResult.lessonMastered,
              xpReward,
              jumpTo
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-white border border-[#E5E2D9] rounded-2xl overflow-hidden">
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#F2EFE6]">
              <IllustratedAsset
                src={ASSET_PATHS.cityTransit}
                alt="Rwandan schoolchildren holding yellow Tap&Go transit cards beside a green Kigali bus"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-5 space-y-3">
              <h2 className="font-display text-2xl font-bold text-[#14231A]">
                Travel Budget: {formatRwf(TRAVEL_BUDGET)}
              </h2>
              <p className="text-sm text-[#4A5B51]">
                Plan your 3 Kigali stops wisely. Picking public Tap&amp;Go buses saves thousands of
                RWF for your Save Jar!
              </p>
              <div className="bg-[#FAF9F5] border border-[#E5E2D9] rounded-xl p-4 tabular-nums text-sm space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#526057]">Fares Chosen</span>
                  <span className="font-mono font-bold text-[#14231A]">
                    {formatRwf(evalResult.totalSpent)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#526057]">Saved to Keep</span>
                  <span className="font-mono font-bold text-emerald-800">
                    {formatRwf(Math.max(0, evalResult.remaining))}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 bg-white border border-[#E5E2D9] rounded-2xl p-6 space-y-6">
            {TRANSIT_LEGS.map((leg) => (
              <div key={leg.id} className="space-y-2.5">
                <div>
                  <h3 className="font-semibold text-base text-[#14231A]">{leg.routeTitle}</h3>
                  <p className="text-xs text-[#526057]">{leg.context}</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {leg.options.map((opt) => {
                    const active = selections[leg.id] === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => chooseOption(leg.id, opt.id, opt.isSmart)}
                        className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-emerald-700 bg-emerald-50/70'
                            : 'border-[#E2DFD5] bg-[#FAF9F5] hover:bg-[#F1EEE5]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-semibold text-sm text-[#14231A]">{opt.label}</span>
                          {active && <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />}
                        </div>
                        <span className="inline-block font-mono text-xs font-bold text-amber-800 mb-1">
                          {formatRwf(opt.cost)}
                        </span>
                        <p className="text-xs text-[#526057]">{opt.note}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="flex justify-end pt-2 border-t border-[#EFECE4]">
              <button
                type="button"
                disabled={!evalResult.allSelected}
                onClick={handleFinish}
                className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 text-white font-semibold transition-colors cursor-pointer"
              >
                <Bus className="w-4 h-4" aria-hidden="true" />
                <span>Complete Kigali Route &amp; Collect Savings</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
