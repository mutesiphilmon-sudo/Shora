import { useState } from 'react';
import { AlertCircle, Check, ShoppingBasket } from 'lucide-react';
import { computeQuestSynergy, evaluateMarketCart } from '../../game/engine';
import { ASSET_PATHS, MARKET_ITEMS, formatRwf } from '../../game/questsData';
import { playCoinSound, playNudgeTone, playSuccessChime } from '../../game/sound';
import type { JarBalances, QuestId, SplitRatios } from '../../game/types';
import { IllustratedAsset } from '../IllustratedAsset';
import { QuestHeaderBar } from '../QuestHeaderBar';
import { QuestSplitReward } from '../QuestSplitReward';

interface MarketQuestProps {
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

const BUDGET_LIMIT = 10000;

export function MarketQuest({
  soundEnabled,
  defaultRatios,
  completedQuests,
  onBack,
  onNavigateQuest,
  onComplete,
}: MarketQuestProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [submittedError, setSubmittedError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const evaluation = evaluateMarketCart(selectedIds, MARKET_ITEMS, BUDGET_LIMIT);
  const synergy = computeQuestSynergy('market-day', completedQuests);
  const xpReward = evaluation.lessonMastered ? 65 : 45;

  const toggleItem = (id: string) => {
    setSubmittedError(null);
    setSelectedIds((prev) => {
      const exists = prev.includes(id);
      if (exists) {
        playNudgeTone(soundEnabled);
        return prev.filter((item) => item !== id);
      }
      playCoinSound(soundEnabled);
      return [...prev, id];
    });
  };

  const handleCheckout = () => {
    if (!evaluation.valid) {
      setSubmittedError(evaluation.feedback);
      playNudgeTone(soundEnabled);
      return;
    }
    playSuccessChime(soundEnabled);
    setDone(true);
  };

  const budgetPct = Math.min(100, Math.round((evaluation.totalCost / BUDGET_LIMIT) * 100));

  return (
    <div className="space-y-6">
      <QuestHeaderBar
        questId="market-day"
        completedQuests={completedQuests}
        onBack={onBack}
        onNavigateQuest={onNavigateQuest}
      />

      {done ? (
        <QuestSplitReward
          questId="market-day"
          questTitle="Kimironko Market: Needs vs. Wants"
          earnedAmount={evaluation.bonusCoins}
          smartBonus={evaluation.smartBonus}
          synergyBonus={synergy.bonusRwf}
          xpReward={xpReward}
          lessonMastered={evaluation.lessonMastered}
          congratsHeadline="Kimironko Needs-First Champion!"
          congratsMessage={`You packed all 3 essential Needs and kept ${formatRwf(evaluation.remaining)} unspent instead of chasing impulse Wants!`}
          coachTip="Skip impulse Wants (or keep at least 1,000 RWF left over) to earn the +1,500 RWF Smart Shopper Bonus and Congratulations!"
          defaultRatios={defaultRatios}
          summaryText={evaluation.feedback}
          onConfirm={(split, continueNext, jumpTo) =>
            onComplete(
              evaluation.bonusCoins + synergy.bonusRwf,
              split,
              'Kimironko Market Smart Budget Bonus & Unspent RWF',
              continueNext,
              evaluation.lessonMastered,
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
                src={ASSET_PATHS.groceryMarket}
                alt="Kimironko market stall with smiling African vendor, mangoes, bread, and woven baskets"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-5 space-y-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#14231A]">
                  Kimironko Market Budget
                </h2>
                <p className="text-sm text-[#4A5B51] mt-1">
                  You have <strong>{formatRwf(BUDGET_LIMIT)}</strong>. Pack all 3{' '}
                  <strong>Needs</strong> first, then keep unspent RWF to earn bonus rewards!
                </p>
              </div>

              <div className="bg-[#FAF9F5] border border-[#E5E2D9] rounded-xl p-4">
                <div className="flex items-center justify-between text-sm font-semibold mb-2 tabular-nums">
                  <span className="text-[#1C241E]">Basket Total</span>
                  <span
                    className={
                      evaluation.withinBudget ? 'text-emerald-800 font-mono' : 'text-red-700 font-mono'
                    }
                  >
                    {formatRwf(evaluation.totalCost)} / {formatRwf(BUDGET_LIMIT)}
                  </span>
                </div>
                <div className="h-3 w-full rounded-full bg-[#E6E2D6] overflow-hidden">
                  <div
                    className={`h-full transition-all duration-200 ${
                      evaluation.withinBudget ? 'bg-sky-600' : 'bg-red-600'
                    }`}
                    style={{ width: `${budgetPct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-[#526057] mt-2 tabular-nums">
                  <span>
                    {evaluation.allNeedsCovered
                      ? 'All 3 Needs packed'
                      : `${evaluation.missingNeeds.length} Need(s) still missing`}
                  </span>
                  <span>
                    {evaluation.withinBudget
                      ? `${formatRwf(evaluation.remaining)} left to save`
                      : `Over by ${formatRwf(Math.abs(evaluation.remaining))}`}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#E5E2D9] rounded-2xl p-6 space-y-5">
            <div>
              <h3 className="font-display text-xl font-bold text-[#14231A]">
                Pick Items for Your Basket
              </h3>
              <p className="text-xs text-[#526057] mt-0.5">
                Any unspent RWF under {formatRwf(BUDGET_LIMIT)} become bonus money you keep—plus
                +1,500 RWF bonus if you save 1,000+ RWF or skip Wants!
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {MARKET_ITEMS.map((item) => {
                const inCart = selectedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    aria-pressed={inCart}
                    className={`p-4 rounded-xl border text-left transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                      inCart
                        ? 'border-emerald-700 bg-emerald-50/70'
                        : 'border-[#E2DFD5] bg-[#FAF9F5] hover:bg-[#F1EEE5]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs font-semibold mb-1">
                        <span
                          className={
                            item.kind === 'need' ? 'text-emerald-800' : 'text-amber-800'
                          }
                        >
                          {item.kind === 'need' ? 'Need' : 'Want'}
                        </span>
                        <span className="text-[#9CA59E]" aria-hidden="true">·</span>
                        <span className="font-mono text-[#1C241E]">{formatRwf(item.price)}</span>
                      </div>
                      <span className="block font-semibold text-sm text-[#14231A]">
                        {item.name}
                      </span>
                      <span className="block text-xs text-[#526057] mt-0.5">{item.note}</span>
                    </div>

                    <span
                      className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${
                        inCart
                          ? 'bg-emerald-700 border-emerald-700 text-white'
                          : 'bg-white border-[#C8C3B4] text-transparent'
                      }`}
                      aria-hidden="true"
                    >
                      <Check className="w-4 h-4" />
                    </span>
                  </button>
                );
              })}
            </div>

            {submittedError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-900"
              >
                <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{submittedError}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#EFECE4]">
              <span className="text-xs text-[#526057] tabular-nums">
                Selected: {selectedIds.length} items · Needs covered:{' '}
                {3 - evaluation.missingNeeds.length}/3
              </span>
              <button
                type="button"
                onClick={handleCheckout}
                className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold transition-colors cursor-pointer"
              >
                <ShoppingBasket className="w-4 h-4" aria-hidden="true" />
                <span>Check Out Basket</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
