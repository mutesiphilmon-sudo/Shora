import { useState } from 'react';
import { Palette } from 'lucide-react';
import { computeQuestSynergy, evaluateArtisanFair } from '../../game/engine';
import { ASSET_PATHS, formatRwf } from '../../game/questsData';
import { playCoinSound, playSuccessChime } from '../../game/sound';
import type { JarBalances, QuestId, SplitRatios } from '../../game/types';
import { IllustratedAsset } from '../IllustratedAsset';
import { QuestHeaderBar } from '../QuestHeaderBar';
import { QuestSplitReward } from '../QuestSplitReward';

interface InemaArtFairQuestProps {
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

export function InemaArtFairQuest({
  soundEnabled,
  defaultRatios,
  completedQuests,
  onBack,
  onNavigateQuest,
  onComplete,
}: InemaArtFairQuestProps) {
  const [qualityChecked, setQualityChecked] = useState(true);
  const [pricingModel, setPricingModel] = useState<'too-cheap' | 'bundle-fair' | 'overpriced'>('bundle-fair');
  const [done, setDone] = useState(false);

  const evalResult = evaluateArtisanFair(qualityChecked, pricingModel);
  const synergy = computeQuestSynergy('inema-art-fair', completedQuests);
  const xpReward = evalResult.lessonMastered ? 70 : 45;

  const handleOpenFair = () => {
    playSuccessChime(soundEnabled);
    setDone(true);
  };

  return (
    <div className="space-y-6">
      <QuestHeaderBar
        questId="inema-art-fair"
        completedQuests={completedQuests}
        onBack={onBack}
        onNavigateQuest={onNavigateQuest}
      />

      {done ? (
        <QuestSplitReward
          questId="inema-art-fair"
          questTitle="Inema Young Artisans Stall"
          earnedAmount={evalResult.earnedTotal}
          smartBonus={evalResult.smartBonus}
          synergyBonus={synergy.bonusRwf}
          xpReward={xpReward}
          lessonMastered={evalResult.lessonMastered}
          congratsHeadline="Trusted Kigali Artisan & Bundle Pro!"
          congratsMessage="Checking craftsmanship quality and offering a fair 2-item family bundle attracted 10 happy buyers and won you a +1,500 RWF Artisan Bonus!"
          coachTip="Inspect every piece carefully and pick the fair 2-for-1,500 RWF Bundle option to earn the +1,500 RWF Artisan Bonus!"
          defaultRatios={defaultRatios}
          summaryText={`Served ${evalResult.buyers} visitors at the Inema Art Fair for ${formatRwf(evalResult.revenue)} sales minus ${formatRwf(evalResult.materialCost)} paint & reeds = ${formatRwf(evalResult.baseProfit)} profit.`}
          onConfirm={(split, continueNext, jumpTo) =>
            onComplete(
              evalResult.earnedTotal + synergy.bonusRwf,
              split,
              'Inema Young Artisans Fair Sales & Craft Bonus',
              continueNext,
              evalResult.lessonMastered,
              xpReward,
              jumpTo
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-[#E5E2D9] rounded-2xl overflow-hidden">
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#F2EFE6]">
              <IllustratedAsset
                src={ASSET_PATHS.artUmuganda}
                alt="Rwandan kids painting bright geometric Imigongo boards together in Kigali"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-5 space-y-2">
              <h2 className="font-display text-2xl font-bold text-[#14231A]">
                Inema Young Artisans Stall
              </h2>
              <p className="text-sm text-[#4A5B51]">
                Great artists combine proud quality inspection with fair bundle deals that make
                families excited to buy two gifts at once.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#E5E2D9] rounded-2xl p-6 space-y-6">
            <div>
              <h3 className="font-display text-lg font-bold text-[#14231A] mb-2">
                Step 1: Craft Quality Decision
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    playCoinSound(soundEnabled);
                    setQualityChecked(true);
                  }}
                  className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                    qualityChecked
                      ? 'border-emerald-700 bg-emerald-50/70'
                      : 'border-[#E2DFD5] bg-[#FAF9F5] hover:bg-[#F1EEE5]'
                  }`}
                >
                  <p className="font-semibold text-sm text-[#14231A]">
                    Inspect &amp; Polish Every Piece
                  </p>
                  <p className="text-xs text-[#526057] mt-1">
                    Clean edges and bright Imigongo lines build glowing word-of-mouth!
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playCoinSound(soundEnabled);
                    setQualityChecked(false);
                  }}
                  className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                    !qualityChecked
                      ? 'border-emerald-700 bg-emerald-50/70'
                      : 'border-[#E2DFD5] bg-[#FAF9F5] hover:bg-[#F1EEE5]'
                  }`}
                >
                  <p className="font-semibold text-sm text-[#14231A]">
                    Rush Without Checking Paint
                  </p>
                  <p className="text-xs text-[#526057] mt-1">
                    Faster prep, but smudged boards cause refunds.
                  </p>
                </button>
              </div>
            </div>

            <div>
              <h3 className="font-display text-lg font-bold text-[#14231A] mb-2">
                Step 2: Choose Stall Pricing Strategy
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(
                  [
                    {
                      id: 'too-cheap' as const,
                      title: '500 RWF Flat',
                      note: 'Sells fast, barely covers supplies.',
                    },
                    {
                      id: 'bundle-fair' as const,
                      title: '1,500 RWF Bundle Deal',
                      note: 'Buy 2 bookmarks/bracelets together — huge hit!',
                    },
                    {
                      id: 'overpriced' as const,
                      title: '4,000 RWF Each',
                      note: 'Too expensive for most families.',
                    },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      playCoinSound(soundEnabled);
                      setPricingModel(opt.id);
                    }}
                    className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                      pricingModel === opt.id
                        ? 'border-emerald-700 bg-emerald-50/70'
                        : 'border-[#E2DFD5] bg-[#FAF9F5] hover:bg-[#F1EEE5]'
                    }`}
                  >
                    <p className="font-mono font-bold text-sm text-[#14231A]">{opt.title}</p>
                    <p className="text-xs text-[#526057] mt-1">{opt.note}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-[#EFECE4]">
              <button
                type="button"
                onClick={handleOpenFair}
                className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold transition-colors cursor-pointer"
              >
                <Palette className="w-4 h-4" aria-hidden="true" />
                <span>Open Inema Art Fair Stall</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
