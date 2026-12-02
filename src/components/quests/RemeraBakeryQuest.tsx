import { useState } from 'react';
import { Croissant } from 'lucide-react';
import { computeQuestSynergy, evaluateBakeryRun } from '../../game/engine';
import { ASSET_PATHS, formatRwf, formatRwfSigned } from '../../game/questsData';
import { playCoinSound, playSuccessChime } from '../../game/sound';
import type { JarBalances, QuestId, SplitRatios } from '../../game/types';
import { IllustratedAsset } from '../IllustratedAsset';
import { QuestHeaderBar } from '../QuestHeaderBar';
import { QuestSplitReward } from '../QuestSplitReward';

interface RemeraBakeryQuestProps {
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

export function RemeraBakeryQuest({
  soundEnabled,
  defaultRatios,
  completedQuests,
  onBack,
  onNavigateQuest,
  onComplete,
}: RemeraBakeryQuestProps) {
  const [flourTier, setFlourTier] = useState<'bulk' | 'standard' | 'fancy'>('bulk');
  const [comboPrice, setComboPrice] = useState<500 | 1000 | 1500>(1000);
  const [done, setDone] = useState(false);

  const evalResult = evaluateBakeryRun(flourTier, comboPrice);
  const synergy = computeQuestSynergy('remera-bakery', completedQuests);
  const xpReward = evalResult.lessonMastered ? 70 : 45;

  const handleBake = () => {
    playSuccessChime(soundEnabled);
    setDone(true);
  };

  return (
    <div className="space-y-6">
      <QuestHeaderBar
        questId="remera-bakery"
        completedQuests={completedQuests}
        onBack={onBack}
        onNavigateQuest={onNavigateQuest}
      />

      {done ? (
        <QuestSplitReward
          questId="remera-bakery"
          questTitle="Remera Mandazi Micro-Bakery"
          earnedAmount={evalResult.earnedTotal}
          smartBonus={evalResult.smartBonus}
          synergyBonus={synergy.bonusRwf}
          xpReward={xpReward}
          lessonMastered={evalResult.lessonMastered}
          congratsHeadline="Smart Unit-Cost Baker!"
          congratsMessage={`Buying bulk flour lowered your unit cost to just ${formatRwf(Math.round(3000 / 14))} per pack, earning ${formatRwf(evalResult.profit)} profit + a +1,500 RWF Bakery Mastery Bonus!`}
          coachTip="Try Bulk Flour (14 packs for 3,000 RWF) paired with a fair 1,000 RWF pack price to maximize profit and win the +1,500 RWF Bonus!"
          defaultRatios={defaultRatios}
          summaryText={`Sold ${evalResult.batchesSold} mandazi & sambusa packs for ${formatRwf(evalResult.revenue)} minus ${formatRwf(evalResult.supplyCost)} ingredients = ${formatRwf(evalResult.profit)} profit.`}
          onConfirm={(split, continueNext, jumpTo) =>
            onComplete(
              evalResult.earnedTotal + synergy.bonusRwf,
              split,
              'Remera Mandazi Micro-Bakery Profit',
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
                src={ASSET_PATHS.mandaziBakery}
                alt="Smiling Rwandan young baker serving golden mandazi and sambusa in Remera Kigali"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-5 space-y-3">
              <h2 className="font-display text-2xl font-bold text-[#14231A]">
                Remera Mandazi Micro-Bakery
              </h2>
              <p className="text-sm text-[#4A5B51]">
                Smart entrepreneurs lower ingredient costs per unit before setting a fair price for
                morning commuters.
              </p>
              <div className="bg-[#FAF9F5] border border-[#E5E2D9] rounded-xl p-4 text-sm tabular-nums space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#526057]">Ingredient Cost</span>
                  <span className="font-mono font-bold text-[#14231A]">
                    {formatRwf(evalResult.supplyCost)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#526057]">Estimated Net Profit</span>
                  <span className="font-mono font-bold text-emerald-800">
                    {formatRwf(evalResult.profit)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#E5E2D9] rounded-2xl p-6 space-y-6">
            <div>
              <h3 className="font-display text-lg font-bold text-[#14231A] mb-2">
                Step 1: Choose Ingredient Pack
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(
                  [
                    {
                      id: 'bulk' as const,
                      title: 'Bulk Cooperative Flour',
                      cost: 3000,
                      note: 'Makes 14 packs (~214 RWF/pack)! Lowest cost.',
                    },
                    {
                      id: 'standard' as const,
                      title: 'Small Retail Bags',
                      cost: 4000,
                      note: 'Makes 10 packs (400 RWF/pack). Higher cost.',
                    },
                    {
                      id: 'fancy' as const,
                      title: 'Luxury Gold Gift Boxes',
                      cost: 5500,
                      note: 'Makes 10 packs. Fancy boxes eat up profit.',
                    },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      playCoinSound(soundEnabled);
                      setFlourTier(opt.id);
                    }}
                    className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                      flourTier === opt.id
                        ? 'border-emerald-700 bg-emerald-50/70'
                        : 'border-[#E2DFD5] bg-[#FAF9F5] hover:bg-[#F1EEE5]'
                    }`}
                  >
                    <p className="font-semibold text-sm text-[#14231A]">{opt.title}</p>
                    <p className="font-mono text-xs font-bold text-amber-800 my-1">
                      {formatRwf(opt.cost)}
                    </p>
                    <p className="text-xs text-[#526057]">{opt.note}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-display text-lg font-bold text-[#14231A] mb-2">
                Step 2: Set Morning Mandazi Pack Price
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(
                  [
                    { price: 500 as const, label: '500 RWF / pack', note: 'High volume, low margin' },
                    { price: 1000 as const, label: '1,000 RWF / pack', note: 'Fair commuter price!' },
                    { price: 1500 as const, label: '1,500 RWF / pack', note: 'Too steep for commuters' },
                  ] as const
                ).map((p) => (
                  <button
                    key={p.price}
                    type="button"
                    onClick={() => {
                      playCoinSound(soundEnabled);
                      setComboPrice(p.price);
                    }}
                    className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                      comboPrice === p.price
                        ? 'border-emerald-700 bg-emerald-50/70'
                        : 'border-[#E2DFD5] bg-[#FAF9F5] hover:bg-[#F1EEE5]'
                    }`}
                  >
                    <p className="font-mono font-bold text-sm text-[#14231A]">{p.label}</p>
                    <p className="text-xs text-[#526057] mt-1">{p.note}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-[#FAF9F5] border border-[#E5E2D9] rounded-xl p-4 text-xs text-[#4A5B51] flex items-center justify-between gap-3">
              <span>{evalResult.feedback}</span>
              {synergy.active && (
                <span className="font-mono font-bold text-amber-800 shrink-0">
                  {formatRwfSigned(synergy.bonusRwf)} Juice Synergy
                </span>
              )}
            </div>

            <div className="flex justify-end pt-2 border-t border-[#EFECE4]">
              <button
                type="button"
                onClick={handleBake}
                className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold transition-colors cursor-pointer"
              >
                <Croissant className="w-4 h-4" aria-hidden="true" />
                <span>Open Morning Bakery &amp; Tally Profit</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
