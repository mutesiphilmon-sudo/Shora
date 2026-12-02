import { useState } from 'react';
import { HeartHandshake } from 'lucide-react';
import { computeQuestSynergy, evaluateUmugandaCircle } from '../../game/engine';
import { ASSET_PATHS, UMUGANDA_CAUSES, formatRwf } from '../../game/questsData';
import { playCoinSound, playSuccessChime } from '../../game/sound';
import type { JarBalances, QuestId, SplitRatios } from '../../game/types';
import { IllustratedAsset } from '../IllustratedAsset';
import { QuestHeaderBar } from '../QuestHeaderBar';
import { QuestSplitReward } from '../QuestSplitReward';

interface UmugandaShareQuestProps {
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

const COMMUNITY_FUND = 6000;

export function UmugandaShareQuest({
  soundEnabled,
  defaultRatios,
  completedQuests,
  onBack,
  onNavigateQuest,
  onComplete,
}: UmugandaShareQuestProps) {
  const [allocations, setAllocations] = useState<Record<string, number>>({
    'jacaranda-trees': 1500,
    'solar-lamps': 1500,
    'water-filter': 1500,
  });
  const [done, setDone] = useState(false);

  const evalResult = evaluateUmugandaCircle(allocations, COMMUNITY_FUND);
  const synergy = computeQuestSynergy('umuganda-share-circle', completedQuests);
  const xpReward = evalResult.lessonMastered ? 75 : 50;

  const updateCause = (id: string, nextVal: number) => {
    const otherTotal = Object.entries(allocations)
      .filter(([k]) => k !== id)
      .reduce((sum, [, v]) => sum + v, 0);
    const maxForThis = COMMUNITY_FUND - otherTotal;
    const clamped = Math.max(0, Math.min(maxForThis, nextVal));
    playCoinSound(soundEnabled);
    setAllocations((prev) => ({ ...prev, [id]: clamped }));
  };

  const handleConfirm = () => {
    playSuccessChime(soundEnabled);
    setDone(true);
  };

  return (
    <div className="space-y-6">
      <QuestHeaderBar
        questId="umuganda-share-circle"
        completedQuests={completedQuests}
        onBack={onBack}
        onNavigateQuest={onNavigateQuest}
      />

      {done ? (
        <QuestSplitReward
          questId="umuganda-share-circle"
          questTitle="Umuganda Community Share Circle"
          earnedAmount={evalResult.earnedTotal}
          smartBonus={evalResult.smartBonus}
          synergyBonus={synergy.bonusRwf}
          xpReward={xpReward}
          lessonMastered={evalResult.lessonMastered}
          congratsHeadline="Sustainable Umuganda Steward!"
          congratsMessage={`You funded all 3 Kigali neighborhood projects with ${formatRwf(evalResult.totalAllocated)} AND kept ${formatRwf(evalResult.reserveLeft)} as an upkeep reserve so everything keeps shining all year!`}
          coachTip="Fund at least 1,500 RWF for all 3 projects while leaving at least 1,500 RWF in upkeep reserve to unlock the +2,000 RWF Steward Bonus!"
          defaultRatios={defaultRatios}
          summaryText={`Allocated ${formatRwf(evalResult.totalAllocated)} across Jacaranda trees, classroom solar lamps & water filter with ${formatRwf(evalResult.reserveLeft)} upkeep reserve.`}
          onConfirm={(split, continueNext, jumpTo) =>
            onComplete(
              evalResult.earnedTotal + synergy.bonusRwf,
              split,
              'Umuganda Community Share Circle Impact',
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
                src={ASSET_PATHS.artUmuganda}
                alt="Kigali kids planting jacaranda saplings during joyful Umuganda day"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-5 space-y-3">
              <h2 className="font-display text-2xl font-bold text-[#14231A]">
                Umuganda Fund: {formatRwf(COMMUNITY_FUND)}
              </h2>
              <p className="text-sm text-[#4A5B51]">
                Give at least <strong>1,500 RWF</strong> to all 3 community projects while saving{' '}
                <strong>1,500 RWF</strong> in Upkeep Reserve!
              </p>
              <div className="bg-[#FAF9F5] border border-[#E5E2D9] rounded-xl p-4 text-sm tabular-nums space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#526057]">Projects Funded</span>
                  <span className="font-mono font-bold text-[#14231A]">
                    {formatRwf(evalResult.totalAllocated)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#526057]">Upkeep Reserve</span>
                  <span
                    className={`font-mono font-bold ${
                      evalResult.sustainableReserve ? 'text-emerald-800' : 'text-amber-800'
                    }`}
                  >
                    {formatRwf(evalResult.reserveLeft)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 bg-white border border-[#E5E2D9] rounded-2xl p-6 space-y-5">
            {UMUGANDA_CAUSES.map((cause) => {
              const currentVal = allocations[cause.id] ?? 0;
              return (
                <div
                  key={cause.id}
                  className="rounded-xl border border-[#E5E2D9] bg-[#FAF9F5] p-4 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-base text-[#14231A]">{cause.title}</h3>
                      <p className="text-xs text-[#526057]">{cause.description}</p>
                    </div>
                    <span className="font-mono text-base font-bold text-emerald-800 tabular-nums">
                      {formatRwf(currentVal)}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[0, 1000, 1500, 2000, 2500].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => updateCause(cause.id, amt)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
                          currentVal === amt
                            ? 'bg-emerald-700 text-white border-emerald-700'
                            : 'bg-white text-[#1C241E] border-[#D4D0C4] hover:bg-[#EFECE4]'
                        }`}
                      >
                        {formatRwf(amt)}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}

            <div className="flex justify-end pt-2 border-t border-[#EFECE4]">
              <button
                type="button"
                onClick={handleConfirm}
                className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold transition-colors cursor-pointer"
              >
                <HeartHandshake className="w-4 h-4" aria-hidden="true" />
                <span>Launch Umuganda Projects</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
